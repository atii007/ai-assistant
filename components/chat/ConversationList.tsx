import React from "react";
import { Conversation } from "@/types/chatTypes";
import { ConversationItem } from "./ConversationItem";
import { MessageSquareIcon, PlusIcon } from "@/components/ui/icons";

interface ConversationListProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  isLoading: boolean;
  onSelectConversation: (conversationId: string) => void;
  onDeleteClick: (conversation: Conversation) => void;
  onNewChat: () => void;
}

export function ConversationList({
  conversations,
  activeConversationId,
  isLoading,
  onSelectConversation,
  onDeleteClick,
  onNewChat,
}: ConversationListProps) {
  if (isLoading) {
    return (
      <div className="space-y-3 px-1 py-2">
        <div className="h-4 w-24 bg-slate-200 rounded-md animate-pulse"></div>
        <div className="space-y-2">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-9 w-full bg-slate-100/90 border border-slate-200/50 rounded-xl animate-pulse"
            ></div>
          ))}
        </div>
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="px-3 py-8 text-center flex flex-col items-center justify-center">
        <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 mb-3">
          <MessageSquareIcon size={18} />
        </div>
        <p className="text-xs font-semibold text-slate-700">No conversations yet</p>
        <p className="text-[11px] text-slate-500 mt-1 max-w-[200px] leading-relaxed">
          Start a new conversation with the HRMS AI Assistant.
        </p>
        <button
          onClick={onNewChat}
          className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 transition-colors"
        >
          <PlusIcon size={14} />
          <span>Start chatting</span>
        </button>
      </div>
    );
  }

  // Date grouping logic
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const yesterdayStart = todayStart - 86400000;
  const sevenDaysAgoStart = todayStart - 86400000 * 6;

  const grouped: {
    today: Conversation[];
    yesterday: Conversation[];
    previous7Days: Conversation[];
    older: Conversation[];
  } = {
    today: [],
    yesterday: [],
    previous7Days: [],
    older: [],
  };

  conversations.forEach((conv) => {
    const time = new Date(conv.updatedAt || conv.createdAt).getTime();
    if (time >= todayStart) {
      grouped.today.push(conv);
    } else if (time >= yesterdayStart) {
      grouped.yesterday.push(conv);
    } else if (time >= sevenDaysAgoStart) {
      grouped.previous7Days.push(conv);
    } else {
      grouped.older.push(conv);
    }
  });

  const sections = [
    { label: "Today", items: grouped.today },
    { label: "Yesterday", items: grouped.yesterday },
    { label: "Previous 7 Days", items: grouped.previous7Days },
    { label: "Older", items: grouped.older },
  ].filter((sec) => sec.items.length > 0);

  return (
    <div className="space-y-4">
      {sections.map((sec) => (
        <div key={sec.label} className="space-y-1">
          <h3 className="px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            {sec.label}
          </h3>
          <div className="space-y-0.5">
            {sec.items.map((conv) => (
              <ConversationItem
                key={conv.conversationId}
                conversation={conv}
                isActive={conv.conversationId === activeConversationId}
                onSelect={onSelectConversation}
                onDeleteClick={onDeleteClick}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
