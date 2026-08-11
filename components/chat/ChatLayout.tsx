"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ChatMessage as ChatMessageType,
  Conversation,
} from "@/types/chatTypes";
import {
  deleteConversation as deleteConversationApi,
  fetchConversationDetail,
  fetchConversations,
  sendChatMessage,
} from "@/services/api/chatApiClient";
import { ChatSidebar } from "./ChatSidebar";
import { ChatHeader } from "./ChatHeader";
import { ChatMessages } from "./ChatMessages";
import { ChatComposer } from "./ChatComposer";
import { DeleteConversationDialog } from "./DeleteConversationDialog";
import { AlertCircleIcon, XIcon } from "@/components/ui/icons";

export function ChatLayout() {
  const [activeConversationId, setActiveConversationId] = useState<
    string | null
  >(null);
  const [messages, setMessages] = useState<ChatMessageType[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);

  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingConversations, setIsLoadingConversations] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Delete dialog state
  const [selectedConversationForDelete, setSelectedConversationForDelete] =
    useState<Conversation | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Mobile drawer state
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const composerInputRef = useRef<HTMLTextAreaElement>(null);

  // Load initial conversations
  const loadConversations = async (showLoading = false) => {
    try {
      if (showLoading) setIsLoadingConversations(true);
      const data = await fetchConversations();
      setConversations(data);
    } catch (err) {
      console.error("Failed to load conversations:", err);
      setError("Unable to load conversation history. Please refresh.");
    } finally {
      setIsLoadingConversations(false);
    }
  };

  useEffect(() => {
    let ignore = false;

    fetchConversations()
      .then((data) => {
        if (!ignore) {
          setConversations(data);
          setIsLoadingConversations(false);
        }
      })
      .catch((err) => {
        if (!ignore) {
          console.error("Failed to load conversations:", err);
          setError("Unable to load conversation history. Please refresh.");
          setIsLoadingConversations(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  // Handle starting a fresh new chat
  const handleNewChat = () => {
    setActiveConversationId(null);
    setMessages([]);
    setError(null);
    setTimeout(() => {
      composerInputRef.current?.focus();
    }, 50);
  };

  // Handle selecting an existing conversation
  const handleSelectConversation = async (conversationId: string) => {
    if (conversationId === activeConversationId) return;

    try {
      setIsLoadingMessages(true);
      setError(null);
      const detail = await fetchConversationDetail(conversationId);
      setActiveConversationId(detail.conversation.conversationId);
      setMessages(detail.messages);
    } catch (err) {
      console.error("Failed to fetch conversation details:", err);
      setError("Unable to open this conversation.");
    } finally {
      setIsLoadingMessages(false);
    }
  };

  // Handle sending a message
  const handleSendMessage = async (customQuery?: string) => {
    const query = (customQuery || inputValue).trim();
    if (!query || isLoading) return;

    // Optimistic user message
    const tempUserMsgId = `user-${Date.now()}`;
    const userMessage: ChatMessageType = {
      _id: tempUserMsgId,
      conversationId: activeConversationId || "temp",
      role: "user",
      content: query,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);
    setError(null);

    try {
      const response = await sendChatMessage({
        query,
        conversationId: activeConversationId || undefined,
      });

      const assistantMessage: ChatMessageType = {
        _id: `assistant-${Date.now()}`,
        conversationId: response.conversationId,
        role: "assistant",
        content: response.answer,
        createdAt: new Date().toISOString(),
        sources: response.sources,
      };

      setMessages((prev) => [...prev, assistantMessage]);

      if (!activeConversationId) {
        setActiveConversationId(response.conversationId);
      }

      // Refresh sidebar conversation list
      loadConversations();
    } catch (err: unknown) {
      console.error("Chat error:", err);
      setError(
        (err as Error).message ||
          "Sorry, I couldn't process your question. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Handle suggested prompt selection from empty state
  const handleSelectPrompt = (prompt: string) => {
    setInputValue(prompt);
    handleSendMessage(prompt);
  };

  // Open delete dialog
  const handleDeleteClick = (conversation: Conversation) => {
    setSelectedConversationForDelete(conversation);
    setIsDeleteDialogOpen(true);
  };

  // Confirm delete conversation
  const handleConfirmDelete = async () => {
    if (!selectedConversationForDelete) return;

    const targetId = selectedConversationForDelete.conversationId;
    setIsDeleting(true);

    try {
      await deleteConversationApi(targetId);

      // Remove from list
      setConversations((prev) =>
        prev.filter((c) => c.conversationId !== targetId),
      );

      // Reset state if current active conversation deleted
      if (activeConversationId === targetId) {
        setActiveConversationId(null);
        setMessages([]);
      }

      setIsDeleteDialogOpen(false);
      setSelectedConversationForDelete(null);
    } catch (err) {
      console.error("Failed to delete conversation:", err);
      setError("Unable to delete conversation. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex h-screen h-dvh w-full bg-surface font-sans overflow-hidden">
      {/* Sidebar (Desktop + Mobile Drawer) */}
      <ChatSidebar
        conversations={conversations}
        activeConversationId={activeConversationId}
        isLoadingConversations={isLoadingConversations}
        onSelectConversation={handleSelectConversation}
        onNewChat={handleNewChat}
        onDeleteClick={handleDeleteClick}
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
      />

      {/* Main Chat Content Area */}
      <main className="flex-1 flex flex-col h-full min-w-0 bg-white relative">
        <ChatHeader onOpenMobileSidebar={() => setIsMobileOpen(true)} />

        {/* Global Error Banner */}
        {error && (
          <div className="bg-red-50 border-b border-red-200 px-4 py-2.5 text-xs text-red-700 flex items-center justify-between z-20">
            <div className="flex items-center gap-2">
              <AlertCircleIcon size={16} className="text-red-600 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              onClick={() => setError(null)}
              className="p-1 text-red-500 hover:text-red-700 hover:bg-red-100 rounded-md transition-colors"
              aria-label="Dismiss error"
            >
              <XIcon size={14} />
            </button>
          </div>
        )}

        {/* Messages Feed */}
        {isLoadingMessages ? (
          <div className="flex-1 flex flex-col items-center justify-center space-y-3">
            <div className="w-8 h-8 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
            <p className="text-xs text-slate-500 font-medium">
              Opening conversation...
            </p>
          </div>
        ) : (
          <ChatMessages
            messages={messages}
            isLoading={isLoading}
            onSelectPrompt={handleSelectPrompt}
          />
        )}

        {/* Composer */}
        <ChatComposer
          value={inputValue}
          onChange={setInputValue}
          onSend={() => handleSendMessage()}
          isLoading={isLoading}
          inputRef={composerInputRef}
        />
      </main>

      {/* Delete Confirmation Modal */}
      <DeleteConversationDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => {
          if (!isDeleting) {
            setIsDeleteDialogOpen(false);
            setSelectedConversationForDelete(null);
          }
        }}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
      />
    </div>
  );
}
