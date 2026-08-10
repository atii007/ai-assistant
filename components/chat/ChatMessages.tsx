import React, { useEffect, useRef, useState } from "react";
import { ChatMessage as ChatMessageType } from "@/types/chatTypes";
import { ChatMessage } from "./ChatMessage";
import { ChatEmptyState } from "./ChatEmptyState";
import { TypingIndicator } from "./TypingIndicator";
import { ArrowDownIcon } from "@/components/ui/icons";

interface ChatMessagesProps {
  messages: ChatMessageType[];
  isLoading: boolean;
  onSelectPrompt: (prompt: string) => void;
}

export function ChatMessages({
  messages,
  isLoading,
  onSelectPrompt,
}: ChatMessagesProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const scrollToBottom = (smooth = true) => {
    bottomRef.current?.scrollIntoView({
      behavior: smooth ? "smooth" : "auto",
    });
  };

  // Scroll to bottom when messages or loading state changes
  useEffect(() => {
    scrollToBottom(false);
  }, [messages.length, isLoading]);

  const handleScroll = () => {
    const el = containerRef.current;
    if (!el) return;
    const isUp = el.scrollHeight - el.scrollTop - el.clientHeight > 120;
    setShowScrollBottom(isUp);
  };

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      className="flex-1 overflow-y-auto px-4 py-6 relative scroll-smooth"
    >
      <div className="max-w-3xl mx-auto min-h-full flex flex-col justify-between">
        {messages.length === 0 ? (
          <ChatEmptyState onSelectPrompt={onSelectPrompt} />
        ) : (
          <div className="space-y-4 pb-4">
            {messages.map((message, index) => (
              <ChatMessage key={message._id || `msg-${index}`} message={message} />
            ))}

            {isLoading && <TypingIndicator />}

            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {showScrollBottom && (
        <button
          onClick={() => scrollToBottom(true)}
          className="fixed bottom-24 right-6 z-20 w-9 h-9 rounded-full bg-white border border-slate-300 text-slate-700 shadow-md flex items-center justify-center hover:bg-slate-50 transition-all focus:outline-hidden"
          aria-label="Scroll to bottom"
        >
          <ArrowDownIcon size={18} />
        </button>
      )}
    </div>
  );
}
