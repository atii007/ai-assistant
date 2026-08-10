import React, { useState } from "react";
import { ChatSource } from "@/types/chatTypes";
import { SourceCard } from "./SourceCard";
import { BookOpenIcon, ChevronDownIcon, ChevronUpIcon } from "@/components/ui/icons";

interface SourceListProps {
  sources?: ChatSource[];
}

export function SourceList({ sources }: SourceListProps) {
  const [isOpen, setIsOpen] = useState(false);

  if (!sources || sources.length === 0) {
    return null;
  }

  return (
    <div className="mt-3.5 pt-3 border-t border-slate-200/80">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-theme text-xs font-medium text-primary hover:text-deep-blue bg-surface-soft hover:bg-primary-muted border border-surface-soft-dark transition-colors focus:outline-hidden"
        aria-expanded={isOpen}
      >
        <BookOpenIcon size={14} className="text-primary" />
        <span>Sources ({sources.length})</span>
        {isOpen ? (
          <ChevronUpIcon size={14} className="text-primary" />
        ) : (
          <ChevronDownIcon size={14} className="text-primary" />
        )}
      </button>

      {isOpen && (
        <div className="mt-3 space-y-2.5">
          {sources.map((source, index) => (
            <SourceCard key={source.documentId ? `${source.documentId}-${index}` : `source-${index}`} source={source} />
          ))}
        </div>
      )}
    </div>
  );
}
