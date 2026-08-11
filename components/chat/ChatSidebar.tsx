import React from "react";
import Link from "next/link";
import { Conversation } from "@/types/chatTypes";
import { ConversationList } from "./ConversationList";
import {
  PlusIcon,
  SparklesIcon,
  XIcon,
  BookOpenIcon,
  MessageSquareIcon,
} from "@/components/ui/icons";

interface ChatSidebarProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  isLoadingConversations: boolean;
  onSelectConversation: (conversationId: string) => void;
  onNewChat: () => void;
  onDeleteClick: (conversation: Conversation) => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export function ChatSidebar({
  conversations,
  activeConversationId,
  isLoadingConversations,
  onSelectConversation,
  onNewChat,
  onDeleteClick,
  isMobileOpen,
  onCloseMobile,
}: ChatSidebarProps) {
  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 text-slate-800 w-full">
      {/* Header logo / branding */}
      <div className="p-4 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-theme bg-primary text-primary-foreground flex items-center justify-center shadow-xs">
            <SparklesIcon size={18} />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-slate-900 text-base tracking-tight">
                AI Assistant
              </span>
              <span className="text-[10px] font-semibold text-primary bg-surface-soft border border-surface-soft-dark px-1.5 py-0.5 rounded-md uppercase tracking-wider">
                Platform
              </span>
            </div>
          </div>
        </div>

        {/* Mobile close button */}
        <button
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          aria-label="Close sidebar"
        >
          <XIcon size={18} />
        </button>
      </div>

      {/* Primary Area Navigation (Chat / Knowledge) */}
      <div className="p-3 border-b border-slate-100 space-y-1">
        <Link
          href="/chat"
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg bg-surface-soft text-primary font-semibold text-xs transition-colors"
        >
          <MessageSquareIcon size={16} />
          <span>Chat Assistant</span>
        </Link>
        <Link
          href="/knowledge"
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-slate-600 hover:bg-slate-100 font-semibold text-xs transition-colors"
        >
          <BookOpenIcon size={16} />
          <span>Knowledge Base</span>
        </Link>
      </div>

      {/* New Chat Button */}
      <div className="p-3">
        <button
          type="button"
          onClick={() => {
            onNewChat();
            onCloseMobile();
          }}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-theme bg-surface-soft border border-surface-soft-dark text-primary hover:bg-primary-muted font-semibold text-xs tracking-tight transition-all focus:outline-hidden active:scale-[0.99]"
        >
          <PlusIcon size={16} className="text-primary" />
          <span>New Chat</span>
        </button>
      </div>

      {/* Conversations Section */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1">
        <ConversationList
          conversations={conversations}
          activeConversationId={activeConversationId}
          isLoading={isLoadingConversations}
          onSelectConversation={(id) => {
            onSelectConversation(id);
            onCloseMobile();
          }}
          onDeleteClick={onDeleteClick}
          onNewChat={() => {
            onNewChat();
            onCloseMobile();
          }}
        />
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:block w-[280px] shrink-0 h-full">
        {sidebarContent}
      </aside>

      {/* Mobile drawer slide-over */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative flex-1 max-w-[280px] w-full h-full z-50 animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
