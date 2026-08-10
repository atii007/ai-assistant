import React from "react";
import { SparklesIcon } from "@/components/ui/icons";

export function TypingIndicator() {
  return (
    <div className="flex items-start gap-3 my-4 max-w-3xl">
      <div className="w-8 h-8 rounded-theme bg-surface-soft border border-surface-soft-dark flex items-center justify-center text-primary shrink-0 shadow-xs">
        <SparklesIcon size={16} />
      </div>
      <div className="bg-surface-soft border border-surface-soft-dark rounded-2xl px-4 py-3 text-primary text-sm flex items-center gap-1.5 shadow-2xs">
        <span className="text-xs font-semibold text-primary mr-1">Thinking</span>
        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce [animation-delay:-0.3s]"></span>
        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce [animation-delay:-0.15s]"></span>
        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce"></span>
      </div>
    </div>
  );
}
