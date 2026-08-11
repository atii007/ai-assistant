import React from "react";
import { BookOpenIcon, SparklesIcon } from "@/components/ui/icons";

interface ChatEmptyStateProps {
  onSelectPrompt: (prompt: string) => void;
}

const SUGGESTED_PROMPTS = [
  {
    title: "Vehicle Warranty & Specs",
    query: "What is covered under the 5-year powertrain warranty?",
    category: "Automotive / Dealership",
  },
  {
    title: "Dev Setup & Tech Stack",
    query: "How do I configure local development and environment variables?",
    category: "IT & Software",
  },
  {
    title: "Company Leave Policy",
    query: "What is the annual leave and sick leave policy?",
    category: "Corporate & HR",
  },
  {
    title: "Customer Refund SOP",
    query: "What is the standard procedure for processing customer refunds?",
    category: "Support & Operations",
  },
];

export function ChatEmptyState({ onSelectPrompt }: ChatEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 py-8 text-center max-w-2xl mx-auto my-auto">
      <div className="w-14 h-14 rounded-theme bg-surface-soft border border-surface-soft-dark flex items-center justify-center text-primary mb-5 shadow-xs">
        <SparklesIcon size={28} />
      </div>

      <h1 className="text-2xl sm:text-3xl font-bold text-primary-dark tracking-tight">
        How can AI Assistant help you today?
      </h1>

      <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-md leading-relaxed">
        Ask questions across your organization&apos;s technical docs, car dealership manuals, corporate SOPs, and policy handbooks.
      </p>

      <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3 w-full text-left">
        {SUGGESTED_PROMPTS.map((item, idx) => (
          <button
            key={idx}
            onClick={() => onSelectPrompt(item.query)}
            className="group p-4 rounded-theme border border-slate-200 bg-white hover:bg-surface-soft hover:border-primary-light transition-all text-left shadow-2xs hover:shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between text-xs text-slate-500 font-medium mb-1.5">
                <span className="inline-flex items-center gap-1 text-primary font-semibold">
                  <BookOpenIcon size={12} />
                  {item.category}
                </span>
                <span className="opacity-0 group-hover:opacity-100 transition-opacity text-primary font-semibold">
                  Ask →
                </span>
              </div>
              <p className="text-sm font-medium text-slate-800 group-hover:text-primary transition-colors">
                &quot;{item.query}&quot;
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
