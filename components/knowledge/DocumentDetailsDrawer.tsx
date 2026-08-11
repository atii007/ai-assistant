"use client";

import React, { useEffect, useState } from "react";
import {
  XIcon,
  FileTextIcon,
  LayersIcon,
  RefreshCwIcon,
  AlertCircleIcon,
  CheckCircle2Icon,
} from "@/components/ui/icons";

interface ChunkPreview {
  chunkIndex: number;
  title: string;
  section: string;
  subsection?: string;
  content: string;
}

interface DocumentDetail {
  documentId: string;
  workspaceId: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  status: string;
  chunkCount: number;
  embeddingStatus: string;
  createdAt: string;
}

interface DocumentDetailsDrawerProps {
  documentId: string | null;
  onClose: () => void;
}

export function DocumentDetailsDrawer({
  documentId,
  onClose,
}: DocumentDetailsDrawerProps) {
  const [detail, setDetail] = useState<DocumentDetail | null>(null);
  const [chunks, setChunks] = useState<ChunkPreview[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!documentId) return;

    const fetchDetail = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/knowledge/documents/${documentId}`);
        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.message || "Failed to fetch document details");
        }

        setDetail(data.document);
        setChunks(data.chunks || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load document");
      } finally {
        setIsLoading(false);
      }
    };

    fetchDetail();
  }, [documentId]);

  if (!documentId) return null;

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col border-l border-slate-200 animate-in slide-in-from-right duration-200">
        {/* Drawer Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-theme bg-surface-soft border border-surface-soft-dark text-primary flex items-center justify-center shrink-0">
              <FileTextIcon size={20} />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-slate-900 truncate">
                {detail?.fileName || documentId}
              </h3>
              <p className="text-xs text-slate-500">Knowledge Document Details</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <XIcon size={18} />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-16 text-slate-400 text-sm gap-2">
              <RefreshCwIcon size={18} className="animate-spin text-primary" />
              <span>Loading document details...</span>
            </div>
          ) : error ? (
            <div className="p-4 rounded-theme bg-red-50 border border-red-200 flex items-center gap-3 text-xs text-red-700">
              <AlertCircleIcon size={18} className="shrink-0" />
              <span>{error}</span>
            </div>
          ) : detail ? (
            <>
              {/* Metadata Grid */}
              <div className="grid grid-cols-2 gap-3 p-4 rounded-theme bg-surface border border-slate-200 text-xs">
                <div>
                  <span className="text-slate-400 font-medium block mb-1">File Type</span>
                  <span className="font-semibold text-slate-800 uppercase bg-white px-2 py-0.5 rounded-md border border-slate-200">
                    {detail.fileType}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-medium block mb-1">File Size</span>
                  <span className="font-semibold text-slate-800">
                    {formatFileSize(detail.fileSize)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-medium block mb-1">Status</span>
                  <span
                    className={`inline-flex items-center gap-1 font-semibold px-2 py-0.5 rounded-md text-[11px] ${
                      detail.status === "ready"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : detail.status === "failed"
                        ? "bg-red-50 text-red-700 border border-red-200"
                        : "bg-amber-50 text-amber-700 border border-amber-200"
                    }`}
                  >
                    {detail.status === "ready" ? (
                      <CheckCircle2Icon size={12} />
                    ) : (
                      <RefreshCwIcon size={12} className="animate-spin" />
                    )}
                    {detail.status.charAt(0).toUpperCase() + detail.status.slice(1)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-medium block mb-1">Total Chunks</span>
                  <span className="font-semibold text-slate-800 flex items-center gap-1">
                    <LayersIcon size={14} className="text-primary" />
                    {detail.chunkCount} chunks
                  </span>
                </div>
                <div className="col-span-2 pt-2 border-t border-slate-200/60">
                  <span className="text-slate-400 font-medium block mb-0.5">Uploaded</span>
                  <span className="font-medium text-slate-700">
                    {formatDate(detail.createdAt)}
                  </span>
                </div>
              </div>

              {/* Chunks Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Extracted Knowledge Chunks ({chunks.length})
                  </h4>
                </div>

                {chunks.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-4 text-center">
                    No searchable chunks extracted yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {chunks.map((chunk) => (
                      <div
                        key={chunk.chunkIndex}
                        className="p-4 rounded-theme bg-white border border-slate-200 shadow-2xs space-y-2"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-primary bg-surface-soft border border-surface-soft-dark px-2 py-0.5 rounded-md">
                            Chunk #{chunk.chunkIndex + 1}
                          </span>
                          {chunk.section && (
                            <span className="text-slate-500 font-medium text-[11px] truncate max-w-[200px]">
                              {chunk.section}
                            </span>
                          )}
                        </div>
                        {chunk.title && (
                          <h5 className="text-xs font-bold text-slate-900">
                            {chunk.title}
                          </h5>
                        )}
                        <p className="text-xs text-slate-600 leading-relaxed font-mono bg-surface p-2.5 rounded-lg border border-slate-100 whitespace-pre-wrap max-h-48 overflow-y-auto">
                          {chunk.content}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
