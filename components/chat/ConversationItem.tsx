import React, { useEffect, useRef, useState } from "react";
import { Conversation } from "@/types/chatTypes";
import {
  MessageSquareIcon,
  MoreHorizontalIcon,
  TrashIcon,
} from "@/components/ui/icons";

interface ConversationItemProps {
  conversation: Conversation;
  isActive: boolean;
  onSelect: (conversationId: string) => void;
  onDeleteClick: (conversation: Conversation) => void;
}

export function ConversationItem({
  conversation,
  isActive,
  onSelect,
  onDeleteClick,
}: ConversationItemProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    if (isMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isMenuOpen]);

  // Generate friendly title if missing
  const displayTitle = conversation.title?.trim()
    ? conversation.title
    : "New Conversation";

  return (
    <div
      onClick={() => onSelect(conversation.conversationId)}
      className={`group relative flex items-center justify-between gap-2 px-3 py-2.5 rounded-theme cursor-pointer transition-all text-xs font-medium ${
        isActive
          ? "bg-primary-muted text-primary border border-surface-soft-dark shadow-2xs font-semibold"
          : "text-slate-700 hover:bg-surface-soft border border-transparent"
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        <MessageSquareIcon
          size={15}
          className={`shrink-0 ${
            isActive
              ? "text-primary"
              : "text-slate-400 group-hover:text-primary"
          }`}
        />
        <span className="truncate">{displayTitle}</span>
      </div>

      <div className="relative shrink-0" ref={menuRef}>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsMenuOpen(!isMenuOpen);
          }}
          className={`p-1 rounded-lg transition-opacity ${
            isMenuOpen || isActive
              ? "opacity-100 hover:bg-surface-soft-dark text-primary"
              : "opacity-0 group-hover:opacity-100 hover:bg-slate-200 text-slate-500"
          }`}
          aria-label="Conversation actions"
        >
          <MoreHorizontalIcon size={14} />
        </button>

        {isMenuOpen && (
          <div className="absolute right-0 top-7 z-30 w-36 bg-white border border-slate-200 rounded-theme shadow-lg py-1 animate-in fade-in zoom-in-95 duration-100">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsMenuOpen(false);
                onDeleteClick(conversation);
              }}
              className="w-full text-left px-3 py-1.5 text-xs font-medium text-error-red hover:bg-error-red-muted flex items-center gap-2 transition-colors"
            >
              <TrashIcon size={14} />
              <span>Delete</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
