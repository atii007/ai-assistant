import React, { useState } from "react";
import { ChatSource } from "@/types/chatTypes";
import { BookOpenIcon, ChevronDownIcon, ChevronUpIcon, FileTextIcon } from "@/components/ui/icons";

interface SourceCardProps {
  source: ChatSource;
}

export function SourceCard({ source }: SourceCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const formatSourceType = (type: string) => {
    if (type === "employee_handbook") return "Company Handbook";
    if (type === "hrms_documentation") return "Knowledge Base";
    if (type === "user_upload") return "Uploaded Document";
    return type
      .replace(/_/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
  };

  const relevancePercentage = Math.round((source.score || 0) * 100);

  return (
    <div className="border border-slate-200 rounded-theme p-3 bg-white hover:border-primary-light transition-all text-xs text-slate-700 shadow-2xs">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="mt-0.5 w-6 h-6 rounded-md bg-surface-soft border border-surface-soft-dark flex items-center justify-center text-primary shrink-0">
            {source.sourceType === "employee_handbook" ? (
              <BookOpenIcon size={14} />
            ) : (
              <FileTextIcon size={14} />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-slate-900 truncate">
                {source.title}
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-surface-soft text-primary border border-surface-soft-dark">
                {formatSourceType(source.sourceType)}
              </span>
            </div>

            <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1 font-medium truncate">
              <span>{source.section}</span>
              {source.subsection && (
                <>
                  <span className="text-slate-300">→</span>
                  <span>{source.subsection}</span>
                </>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[11px] font-semibold text-secondary bg-secondary-muted border border-secondary-light px-2 py-0.5 rounded-full">
            {relevancePercentage}% relevance
          </span>
        </div>
      </div>

      <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:text-deep-blue transition-colors focus:outline-hidden"
        >
          {isExpanded ? (
            <>
              <span>Hide source content</span>
              <ChevronUpIcon size={14} />
            </>
          ) : (
            <>
              <span>View source content</span>
              <ChevronDownIcon size={14} />
            </>
          )}
        </button>
      </div>

      {isExpanded && (
        <div className="mt-2.5 p-2.5 rounded-lg bg-surface border border-slate-200 text-slate-700 text-xs leading-relaxed max-h-48 overflow-y-auto whitespace-pre-wrap font-sans">
          {source.content}
        </div>
      )}
    </div>
  );
}
