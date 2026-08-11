"use client";

import React, { useState, useRef } from "react";
import {
  UploadIcon,
  XIcon,
  FileTextIcon,
  CheckCircle2Icon,
  AlertCircleIcon,
  RefreshCwIcon,
} from "@/components/ui/icons";

interface DocumentUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

type UploadStage =
  | "idle"
  | "uploading"
  | "extracting"
  | "chunking"
  | "embedding"
  | "finishing"
  | "ready"
  | "error";

const STAGE_LABELS: Record<UploadStage, string> = {
  idle: "",
  uploading: "Uploading...",
  extracting: "Extracting content...",
  chunking: "Creating knowledge chunks...",
  embedding: "Generating embeddings...",
  finishing: "Finishing...",
  ready: "Knowledge ready",
  error: "Upload failed",
};

export function DocumentUploadModal({
  isOpen,
  onClose,
  onSuccess,
}: DocumentUploadModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [stage, setStage] = useState<UploadStage>("idle");
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const droppedFiles = e.dataTransfer.files;
    if (droppedFiles && droppedFiles.length > 0) {
      validateAndSetFile(droppedFiles[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (selectedFile: File) => {
    setError(null);
    const ext = selectedFile.name.split(".").pop()?.toLowerCase();
    const validExtensions = ["pdf", "md", "markdown", "txt"];

    if (!ext || !validExtensions.includes(ext)) {
      setError("Unsupported file format. Please choose a PDF, Markdown, or Text file.");
      setFile(null);
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("File size exceeds 10MB limit.");
      setFile(null);
      return;
    }

    setFile(selectedFile);
  };

  const handleUpload = async () => {
    if (!file) return;

    setError(null);
    setStage("uploading");

    const t1 = setTimeout(() => setStage("extracting"), 400);
    const t2 = setTimeout(() => setStage("chunking"), 1200);
    const t3 = setTimeout(() => setStage("embedding"), 2200);
    const t4 = setTimeout(() => setStage("finishing"), 3500);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/knowledge/documents/upload", {
        method: "POST",
        body: formData,
      });

      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to process document");
      }

      setStage("ready");
      setTimeout(() => {
        onSuccess();
        handleClose();
      }, 1000);
    } catch (err) {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);

      setStage("error");
      setError(err instanceof Error ? err.message : "Document upload failed");
    }
  };

  const handleClose = () => {
    if (stage !== "idle" && stage !== "ready" && stage !== "error") return;
    setFile(null);
    setStage("idle");
    setError(null);
    onClose();
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const isUploading = stage !== "idle" && stage !== "ready" && stage !== "error";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-theme shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight">
              Upload your knowledge
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Add new documents to your workspace knowledge base.
            </p>
          </div>
          <button
            onClick={handleClose}
            disabled={isUploading}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <XIcon size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Drag and drop area */}
          {!file && (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-theme p-8 text-center cursor-pointer transition-all ${
                isDragging
                  ? "border-primary bg-surface-soft scale-[1.01]"
                  : "border-slate-200 hover:border-primary hover:bg-surface-soft/40"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.md,.markdown,.txt"
                onChange={handleFileSelect}
                className="hidden"
              />
              <div className="w-12 h-12 rounded-theme bg-surface-soft border border-surface-soft-dark text-primary flex items-center justify-center mx-auto mb-3 shadow-xs">
                <UploadIcon size={24} />
              </div>
              <p className="text-xs font-bold text-slate-800">
                Drag and drop your file here, or <span className="text-primary hover:underline">browse</span>
              </p>
              <div className="flex items-center justify-center gap-2 mt-3">
                <span className="text-[11px] font-semibold text-slate-600 bg-surface-soft border border-surface-soft-dark px-2 py-0.5 rounded-md">
                  PDF
                </span>
                <span className="text-[11px] font-semibold text-slate-600 bg-surface-soft border border-surface-soft-dark px-2 py-0.5 rounded-md">
                  Markdown (.md)
                </span>
                <span className="text-[11px] font-semibold text-slate-600 bg-surface-soft border border-surface-soft-dark px-2 py-0.5 rounded-md">
                  Text (.txt)
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-2">Maximum file size: 10MB</p>
            </div>
          )}

          {/* Selected File Card */}
          {file && (
            <div className="p-4 rounded-theme border border-slate-200 bg-surface flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-theme bg-surface-soft border border-surface-soft-dark text-primary flex items-center justify-center shrink-0">
                  <FileTextIcon size={20} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">
                    {file.name}
                  </p>
                  <p className="text-xs text-slate-500">{formatFileSize(file.size)}</p>
                </div>
              </div>
              {!isUploading && (
                <button
                  onClick={() => {
                    setFile(null);
                    setStage("idle");
                    setError(null);
                  }}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-md hover:bg-slate-200 transition-colors"
                >
                  <XIcon size={16} />
                </button>
              )}
            </div>
          )}

          {/* Progress / Step State */}
          {stage !== "idle" && (
            <div className="p-4 rounded-theme bg-surface border border-slate-200 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="flex items-center gap-2 text-slate-800">
                  {stage === "ready" ? (
                    <CheckCircle2Icon size={16} className="text-emerald-600 shrink-0" />
                  ) : stage === "error" ? (
                    <AlertCircleIcon size={16} className="text-red-600 shrink-0" />
                  ) : (
                    <RefreshCwIcon size={16} className="text-primary animate-spin shrink-0" />
                  )}
                  {STAGE_LABELS[stage]}
                </span>
                {stage === "ready" && (
                  <span className="text-emerald-600 font-bold">100%</span>
                )}
              </div>

              {/* Progress bar */}
              <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    stage === "ready"
                      ? "bg-emerald-600 w-full"
                      : stage === "error"
                      ? "bg-red-600 w-full"
                      : stage === "uploading"
                      ? "bg-primary w-1/5"
                      : stage === "extracting"
                      ? "bg-primary w-2/5"
                      : stage === "chunking"
                      ? "bg-primary w-3/5"
                      : stage === "embedding"
                      ? "bg-primary w-4/5"
                      : "bg-primary w-[95%]"
                  }`}
                />
              </div>
            </div>
          )}

          {/* Error message */}
          {error && (
            <div className="p-3.5 rounded-theme bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-red-700">
              <AlertCircleIcon size={16} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-surface border-t border-slate-100 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={handleClose}
            disabled={isUploading}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200/60 rounded-theme transition-colors disabled:opacity-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleUpload}
            disabled={!file || isUploading}
            className="px-5 py-2 text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary-hover rounded-theme shadow-xs transition-all disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
          >
            {isUploading ? (
              <>
                <RefreshCwIcon size={14} className="animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <>
                <UploadIcon size={14} />
                <span>Upload</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
