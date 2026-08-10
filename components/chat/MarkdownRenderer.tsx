import React from "react";

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export function MarkdownRenderer({ content, className = "" }: MarkdownRendererProps) {
  const parseMarkdown = (text: string) => {
    if (!text) return [];

    // Split text into block elements by double newlines or single newlines with headings/lists
    const lines = text.split("\n");
    const blocks: React.ReactNode[] = [];
    let currentList: { type: "ul" | "ol"; items: string[] } | null = null;
    let inCodeBlock = false;
    let codeBlockContent: string[] = [];
    let codeBlockLanguage = "";

    const flushList = () => {
      if (currentList) {
        const ListTag = currentList.type;
        blocks.push(
          <ListTag
            key={`list-${blocks.length}`}
            className={`my-2 space-y-1 pl-5 ${
              currentList.type === "ul" ? "list-disc" : "list-decimal"
            } text-slate-700`}
          >
            {currentList.items.map((item, idx) => (
              <li key={idx} className="leading-relaxed">
                {renderInline(item)}
              </li>
            ))}
          </ListTag>
        );
        currentList = null;
      }
    };

    const flushCodeBlock = () => {
      if (codeBlockContent.length > 0) {
        blocks.push(
          <div key={`code-${blocks.length}`} className="my-3 rounded-lg overflow-hidden border border-slate-700 bg-slate-900 text-slate-100 text-xs font-mono">
            {codeBlockLanguage && (
              <div className="bg-slate-800 px-3 py-1.5 text-slate-400 font-sans text-[11px] border-b border-slate-700 uppercase tracking-wider">
                {codeBlockLanguage}
              </div>
            )}
            <pre className="p-3.5 overflow-x-auto leading-relaxed">
              <code>{codeBlockContent.join("\n")}</code>
            </pre>
          </div>
        );
        codeBlockContent = [];
        codeBlockLanguage = "";
      }
    };

    lines.forEach((line, index) => {
      // Code blocks ```
      if (line.trim().startsWith("```")) {
        if (inCodeBlock) {
          inCodeBlock = false;
          flushCodeBlock();
        } else {
          flushList();
          inCodeBlock = true;
          codeBlockLanguage = line.trim().slice(3).trim();
        }
        return;
      }

      if (inCodeBlock) {
        codeBlockContent.push(line);
        return;
      }

      const trimmed = line.trim();

      // Empty lines
      if (!trimmed) {
        flushList();
        return;
      }

      // Headings
      if (trimmed.startsWith("# ")) {
        flushList();
        blocks.push(
          <h1 key={`h1-${index}`} className="text-xl font-bold text-slate-900 mt-4 mb-2 first:mt-0 tracking-tight">
            {renderInline(trimmed.slice(2))}
          </h1>
        );
        return;
      }
      if (trimmed.startsWith("## ")) {
        flushList();
        blocks.push(
          <h2 key={`h2-${index}`} className="text-lg font-semibold text-slate-900 mt-3.5 mb-1.5 first:mt-0 tracking-tight">
            {renderInline(trimmed.slice(3))}
          </h2>
        );
        return;
      }
      if (trimmed.startsWith("### ")) {
        flushList();
        blocks.push(
          <h3 key={`h3-${index}`} className="text-base font-semibold text-slate-900 mt-3 mb-1 first:mt-0">
            {renderInline(trimmed.slice(4))}
          </h3>
        );
        return;
      }
      if (trimmed.startsWith("#### ")) {
        flushList();
        blocks.push(
          <h4 key={`h4-${index}`} className="text-sm font-semibold text-slate-800 mt-2 mb-1">
            {renderInline(trimmed.slice(5))}
          </h4>
        );
        return;
      }

      // Unordered list items (- or *)
      const ulMatch = trimmed.match(/^[-*]\s+(.+)/);
      if (ulMatch) {
        if (!currentList || currentList.type !== "ul") {
          flushList();
          currentList = { type: "ul", items: [] };
        }
        currentList.items.push(ulMatch[1]);
        return;
      }

      // Ordered list items (1. 2. etc)
      const olMatch = trimmed.match(/^\d+\.\s+(.+)/);
      if (olMatch) {
        if (!currentList || currentList.type !== "ol") {
          flushList();
          currentList = { type: "ol", items: [] };
        }
        currentList.items.push(olMatch[1]);
        return;
      }

      // Normal paragraph line
      flushList();
      blocks.push(
        <p key={`p-${index}`} className="my-1.5 leading-relaxed text-slate-800 first:mt-0 last:mb-0">
          {renderInline(line)}
        </p>
      );
    });

    flushList();
    if (inCodeBlock) flushCodeBlock();

    return blocks;
  };

  const renderInline = (text: string): React.ReactNode[] => {
    // Helper to process inline formatting: bold (**text**), italic (*text*), inline code (`code`), links ([text](url))
    const tokens: React.ReactNode[] = [];
    let remaining = text;
    let keyIdx = 0;

    while (remaining.length > 0) {
      // Bold **text**
      const boldMatch = remaining.match(/\*\*(.*?)\*\*/);
      // Inline code `text`
      const codeMatch = remaining.match(/`(.*?)`/);
      // Link [text](url)
      const linkMatch = remaining.match(/\[(.*?)\]\((.*?)\)/);
      // Italic *text*
      const italicMatch = remaining.match(/\*(.*?)\*/);

      // Find which match comes first
      const matches = [
        boldMatch ? { type: "bold", index: boldMatch.index!, match: boldMatch } : null,
        codeMatch ? { type: "code", index: codeMatch.index!, match: codeMatch } : null,
        linkMatch ? { type: "link", index: linkMatch.index!, match: linkMatch } : null,
        italicMatch ? { type: "italic", index: italicMatch.index!, match: italicMatch } : null,
      ]
        .filter(Boolean)
        .sort((a, b) => a!.index - b!.index);

      if (matches.length === 0) {
        tokens.push(remaining);
        break;
      }

      const first = matches[0]!;

      // Push text before match
      if (first.index > 0) {
        tokens.push(remaining.slice(0, first.index));
      }

      if (first.type === "bold") {
        tokens.push(
          <strong key={`b-${keyIdx++}`} className="font-semibold text-slate-900">
            {first.match[1]}
          </strong>
        );
        remaining = remaining.slice(first.index + first.match[0].length);
      } else if (first.type === "code") {
        tokens.push(
          <code
            key={`c-${keyIdx++}`}
            className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-[0.85em] text-indigo-700 font-normal"
          >
            {first.match[1]}
          </code>
        );
        remaining = remaining.slice(first.index + first.match[0].length);
      } else if (first.type === "link") {
        tokens.push(
          <a
            key={`l-${keyIdx++}`}
            href={first.match[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-indigo-600 underline underline-offset-2 hover:text-indigo-800 transition-colors"
          >
            {first.match[1]}
          </a>
        );
        remaining = remaining.slice(first.index + first.match[0].length);
      } else if (first.type === "italic") {
        tokens.push(
          <em key={`i-${keyIdx++}`} className="italic text-slate-800">
            {first.match[1]}
          </em>
        );
        remaining = remaining.slice(first.index + first.match[0].length);
      }
    }

    return tokens;
  };

  return <div className={`prose-slate text-sm font-sans ${className}`}>{parseMarkdown(content)}</div>;
}
