import React from "react";
import Link from "next/link";
import { MenuIcon, SparklesIcon, BookOpenIcon } from "@/components/ui/icons";

interface ChatHeaderProps {
  onOpenMobileSidebar: () => void;
}

export function ChatHeader({ onOpenMobileSidebar }: ChatHeaderProps) {
  return (
    <header className="h-16 px-4 border-b border-slate-200 bg-white sticky top-0 z-10 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-surface transition-colors"
          aria-label="Open sidebar menu"
        >
          <MenuIcon size={20} />
        </button>

        <div className="w-8 h-8 rounded-theme bg-surface-soft border border-surface-soft-dark flex items-center justify-center text-primary shrink-0">
          <SparklesIcon size={18} />
        </div>

        <div>
          <h1 className="text-sm sm:text-base font-bold text-primary leading-tight">
            AI Assistant
          </h1>
          <p className="text-xs text-muted-foreground hidden sm:block">
            Ask questions about your organization&apos;s knowledge base
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Link
          href="/knowledge"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
        >
          <BookOpenIcon size={14} />
          <span>Knowledge</span>
        </Link>
        <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-secondary-muted text-secondary border border-secondary-light">
          <span className="w-2 h-2 rounded-full bg-secondary animate-pulse"></span>
          <span>Knowledge Assistant</span>
        </span>
      </div>
    </header>
  );
}
