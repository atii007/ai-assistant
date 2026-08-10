import React, { useState } from "react";
import { ChatMessage as ChatMessageType } from "@/types/chatTypes";
import { MarkdownRenderer } from "./MarkdownRenderer";
import { SourceList } from "./SourceList";
import {
  CheckIcon,
  CopyIcon,
  SparklesIcon,
  UserIcon,
} from "@/components/ui/icons";

interface ChatMessageProps {
  message: ChatMessageType;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const [isCopied, setIsCopied] = useState(false);
  const isUser = message.role === "user";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setIsCopied(true);
      setTimeout(() => {
        setIsCopied(false);
      }, 2000);
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };

  if (isUser) {
    return (
      <div className="flex flex-col items-end my-3">
        <div className="flex items-start gap-2 max-w-[88%] sm:max-w-[78%]">
          <div className="bg-primary text-primary-foreground text-sm leading-relaxed px-4 py-2.5 rounded-2xl rounded-tr-xs shadow-xs">
            <p className="whitespace-pre-wrap font-sans break-words">
              {message.content}
            </p>
          </div>
          <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center shrink-0 text-xs font-semibold mb-0.5">
            <UserIcon size={14} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3 my-4 group max-w-3xl">
      <div className="w-8 h-8 rounded-theme bg-surface-soft border border-surface-soft-dark flex items-center justify-center text-primary shrink-0 mt-0.5 shadow-xs">
        <SparklesIcon size={16} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-xs font-semibold text-primary-dark tracking-tight">
            HRMS AI Assistant
          </span>

          <button
            onClick={handleCopy}
            className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-primary px-2 py-0.5 rounded-md hover:bg-surface-soft border border-transparent"
            title="Copy assistant response"
          >
            {isCopied ? (
              <>
                <CheckIcon size={13} className="text-secondary" />
                <span className="text-secondary font-medium">Copied</span>
              </>
            ) : (
              <>
                <CopyIcon size={13} />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-2xl rounded-tl-xs p-4 text-slate-800 text-sm shadow-2xs">
          <MarkdownRenderer content={message.content} />
          <SourceList sources={message.sources} />
        </div>
      </div>
    </div>
  );
}
