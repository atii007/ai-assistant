"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  SparklesIcon,
  PlusIcon,
  UploadIcon,
  FileTextIcon,
  TrashIcon,
  EyeIcon,
  SearchIcon,
  RefreshCwIcon,
  CheckCircle2Icon,
  AlertCircleIcon,
  LayersIcon,
  MessageSquareIcon,
  BookOpenIcon,
} from "@/components/ui/icons";
import { DocumentUploadModal } from "@/components/knowledge/DocumentUploadModal";
import { DocumentDetailsDrawer } from "@/components/knowledge/DocumentDetailsDrawer";
import { DeleteConfirmModal } from "@/components/knowledge/DeleteConfirmModal";

interface KnowledgeDoc {
  documentId: string;
  workspaceId: string;
  fileName: string;
  originalFileName: string;
  fileType: "pdf" | "markdown" | "text";
  mimeType: string;
  fileSize: number;
  sourceType: string;
  title: string;
  status: "uploaded" | "processing" | "ready" | "failed";
  chunkCount: number;
  embeddingStatus: "pending" | "processing" | "completed" | "failed";
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export default function KnowledgePage() {
  const [documents, setDocuments] = useState<KnowledgeDoc[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [deletingDoc, setDeletingDoc] = useState<KnowledgeDoc | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const fetchDocuments = useCallback(async () => {
    try {
      const res = await fetch("/api/knowledge/documents");
      const data = await res.json();

      if (res.ok && data.success) {
        setDocuments(data.documents || []);
      }
    } catch (err) {
      console.error("Failed to load documents:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    fetch("/api/knowledge/documents")
      .then((res) => res.json())
      .then((data) => {
        if (isMounted && data.success) {
          setDocuments(data.documents || []);
        }
      })
      .catch((err) => {
        console.error("Failed to load documents:", err);
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const showToast = (type: "success" | "error", message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingDoc) return;

    setIsDeleting(true);
    try {
      const res = await fetch(
        `/api/knowledge/documents/${deletingDoc.documentId}`,
        {
          method: "DELETE",
        },
      );
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to delete document");
      }

      showToast("success", `Deleted "${deletingDoc.fileName}" successfully.`);
      setDeletingDoc(null);
      fetchDocuments();
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Failed to delete document",
      );
    } finally {
      setIsDeleting(false);
    }
  };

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
      });
    } catch {
      return dateStr;
    }
  };

  const filteredDocs = documents.filter(
    (doc) =>
      doc.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.fileType.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-surface flex flex-col font-sans">
      {/* Top Bar Navigation */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/chat" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-theme bg-primary text-primary-foreground flex items-center justify-center shadow-xs transition-transform group-hover:scale-105">
                <SparklesIcon size={18} />
              </div>
              <span className="font-extrabold text-primary text-base tracking-tight">
                AI Assistant
              </span>
            </Link>

            {/* Navigation Tabs */}
            <nav className="flex items-center gap-1 bg-surface-soft p-1 rounded-theme border border-surface-soft-dark">
              <Link
                href="/chat"
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-primary transition-colors"
              >
                <MessageSquareIcon size={15} />
                <span>Chat</span>
              </Link>
              <Link
                href="/knowledge"
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold bg-white text-primary shadow-xs"
              >
                <BookOpenIcon size={15} />
                <span>Knowledge</span>
              </Link>
            </nav>
          </div>

          <button
            onClick={() => setIsUploadOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-theme bg-primary text-primary-foreground hover:bg-primary-hover text-xs font-semibold shadow-xs transition-all active:scale-[0.98]"
          >
            <PlusIcon size={16} />
            <span>Upload document</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Notification Toast */}
        {notification && (
          <div
            className={`p-4 rounded-theme border text-xs font-semibold flex items-center justify-between shadow-xs animate-in fade-in duration-200 ${
              notification.type === "success"
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : "bg-red-50 text-red-800 border-red-200"
            }`}
          >
            <span className="flex items-center gap-2">
              {notification.type === "success" ? (
                <CheckCircle2Icon size={16} />
              ) : (
                <AlertCircleIcon size={16} />
              )}
              {notification.message}
            </span>
          </div>
        )}

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Knowledge Base
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Manage the documents that your AI assistant uses to answer
              questions across your workspace.
            </p>
          </div>

          {/* Search Input */}
          <div className="relative max-w-xs w-full">
            <SearchIcon
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-theme text-xs text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-primary transition-all shadow-xs"
            />
          </div>
        </div>

        {/* Documents Grid / Table */}
        {isLoading ? (
          <div className="bg-white rounded-theme border border-slate-200 p-16 text-center shadow-xs">
            <RefreshCwIcon
              size={24}
              className="animate-spin text-primary mx-auto mb-3"
            />
            <p className="text-xs font-semibold text-slate-600">
              Loading knowledge documents...
            </p>
          </div>
        ) : documents.length === 0 ? (
          /* Empty State */
          <div className="bg-white rounded-theme border border-slate-200 p-12 sm:p-16 text-center max-w-lg mx-auto shadow-xs space-y-4">
            <div className="w-16 h-16 rounded-theme bg-surface-soft text-primary border border-surface-soft-dark flex items-center justify-center mx-auto shadow-xs">
              <UploadIcon size={32} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Your knowledge base is empty
              </h3>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                Upload PDF, Markdown, or Text documents to give your AI
                assistant the organization knowledge it needs.
              </p>
            </div>
            <button
              onClick={() => setIsUploadOpen(true)}
              className="px-5 py-2.5 rounded-theme bg-primary text-primary-foreground hover:bg-primary-hover text-xs font-semibold shadow-xs transition-all flex items-center gap-2 mx-auto"
            >
              <PlusIcon size={16} />
              <span>Upload your first document</span>
            </button>
          </div>
        ) : filteredDocs.length === 0 ? (
          <div className="bg-white rounded-theme border border-slate-200 p-12 text-center text-slate-500 text-xs shadow-xs">
            No documents found matching &quot;{searchQuery}&quot;.
          </div>
        ) : (
          /* Documents Table */
          <div className="bg-white rounded-theme border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="py-3.5 px-4 sm:px-6">Document</th>
                    <th className="py-3.5 px-3">Type</th>
                    <th className="py-3.5 px-3">Size</th>
                    <th className="py-3.5 px-3">Chunks</th>
                    <th className="py-3.5 px-3">Status</th>
                    <th className="py-3.5 px-3">Uploaded</th>
                    <th className="py-3.5 px-4 sm:px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {filteredDocs.map((doc) => (
                    <tr
                      key={doc.documentId}
                      className="hover:bg-surface-soft/40 transition-colors"
                    >
                      <td className="py-4 px-4 sm:px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-theme bg-surface-soft border border-surface-soft-dark text-primary flex items-center justify-center shrink-0">
                            <FileTextIcon size={18} />
                          </div>
                          <div className="min-w-0">
                            <button
                              onClick={() => setSelectedDocId(doc.documentId)}
                              className="font-bold text-slate-900 hover:text-primary transition-colors text-xs truncate max-w-xs block text-left"
                            >
                              {doc.fileName}
                            </button>
                            <span className="text-[11px] text-slate-400 font-normal">
                              ID: {doc.documentId}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-3">
                        <span className="uppercase text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                          {doc.fileType}
                        </span>
                      </td>

                      <td className="py-4 px-3 text-slate-500">
                        {formatFileSize(doc.fileSize)}
                      </td>

                      <td className="py-4 px-3 font-semibold">
                        <span className="inline-flex items-center gap-1 text-slate-800">
                          <LayersIcon size={13} className="text-primary" />
                          {doc.chunkCount}
                        </span>
                      </td>

                      <td className="py-4 px-3">
                        <span
                          className={`inline-flex items-center gap-1 font-semibold px-2 py-0.5 rounded-md text-[11px] ${
                            doc.status === "ready"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : doc.status === "failed"
                                ? "bg-red-50 text-red-700 border border-red-200"
                                : "bg-amber-50 text-amber-700 border border-amber-200"
                          }`}
                        >
                          {doc.status === "ready" ? (
                            <CheckCircle2Icon size={12} />
                          ) : doc.status === "failed" ? (
                            <AlertCircleIcon size={12} />
                          ) : (
                            <RefreshCwIcon size={12} className="animate-spin" />
                          )}
                          {doc.status.charAt(0).toUpperCase() +
                            doc.status.slice(1)}
                        </span>
                      </td>

                      <td className="py-4 px-3 text-slate-400 text-[11px]">
                        {formatDate(doc.createdAt)}
                      </td>

                      <td className="py-4 px-4 sm:px-6 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setSelectedDocId(doc.documentId)}
                            className="p-1.5 text-slate-500 hover:text-primary hover:bg-surface-soft rounded-lg transition-colors cursor-pointer"
                            title="View knowledge details & chunks"
                          >
                            <EyeIcon size={16} />
                          </button>
                          <button
                            onClick={() => setDeletingDoc(doc)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            title="Delete document"
                          >
                            <TrashIcon size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Upload Modal */}
      <DocumentUploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onSuccess={() => {
          showToast(
            "success",
            "Document uploaded and knowledge created successfully!",
          );
          fetchDocuments();
        }}
      />

      {/* Document Details Drawer */}
      <DocumentDetailsDrawer
        documentId={selectedDocId}
        onClose={() => setSelectedDocId(null)}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={!!deletingDoc}
        fileName={deletingDoc?.fileName || ""}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeletingDoc(null)}
        isDeleting={isDeleting}
      />
    </div>
  );
}
