import React, { useEffect, useRef } from "react";
import { SendIcon } from "@/components/ui/icons";

interface ChatComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  isLoading: boolean;
  inputRef?: React.RefObject<HTMLTextAreaElement | null>;
}

export function ChatComposer({
  value,
  onChange,
  onSend,
  isLoading,
  inputRef,
}: ChatComposerProps) {
  const localRef = useRef<HTMLTextAreaElement>(null);
  const textareaRef = inputRef || localRef;

  // Auto resize textarea height based on content
  useEffect(() => {
    const el = textareaRef.current;
    if (el) {
      el.style.height = "auto";
      const newHeight = Math.min(el.scrollHeight, 160);
      el.style.height = `${newHeight}px`;
    }
  }, [value, textareaRef]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (value.trim() && !isLoading) {
        onSend();
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim() && !isLoading) {
      onSend();
    }
  };

  return (
    <div className="border-t border-slate-200 bg-white/95 backdrop-blur-xs p-3 sm:p-4 sticky bottom-0 z-10">
      <div className="max-w-3xl mx-auto">
        <form
          onSubmit={handleSubmit}
          className="relative flex items-end gap-2 bg-surface border border-slate-300 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary-muted rounded-2xl p-2 transition-all shadow-xs"
        >
          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            placeholder="Ask anything about HRMS..."
            className="flex-1 bg-transparent text-sm text-slate-800 placeholder-slate-400 border-none outline-hidden resize-none px-2 py-1.5 min-h-[40px] max-h-40 leading-relaxed font-sans"
            aria-label="Message composer"
          />

          <button
            type="submit"
            disabled={!value.trim() || isLoading}
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all shrink-0 font-medium ${
              value.trim() && !isLoading
                ? "bg-primary hover:bg-deep-blue text-primary-foreground shadow-xs"
                : "bg-slate-200 text-slate-400 cursor-not-allowed"
            }`}
            aria-label="Send message"
          >
            <SendIcon size={16} />
          </button>
        </form>
        <p className="text-[11px] text-center text-muted-foreground mt-2">
          HRMS AI Assistant provides instant policy guidance based on official company documentation.
        </p>
      </div>
    </div>
  );
}
