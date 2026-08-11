"use client";

import React from "react";
import {
  AlertCircleIcon,
  TrashIcon,
  RefreshCwIcon,
} from "@/components/ui/icons";

interface DeleteConfirmModalProps {
  isOpen: boolean;
  fileName: string;
  onConfirm: () => void;
  onCancel: () => void;
  isDeleting: boolean;
}

export function DeleteConfirmModal({
  isOpen,
  fileName,
  onConfirm,
  onCancel,
  isDeleting,
}: DeleteConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-theme shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden p-6 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
          <AlertCircleIcon size={24} />
        </div>

        <div>
          <h3 className="text-base font-bold text-slate-900">
            Delete knowledge document?
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Are you sure you want to delete{" "}
            <span className="font-semibold text-slate-800">{`"${fileName}"`}</span>
            ? All associated knowledge chunks will be permanently removed and no
            longer available to the AI assistant.
          </p>
        </div>

        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-theme transition-colors disabled:opacity-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="px-4 py-2 text-xs font-semibold bg-red-600 hover:bg-red-700 text-white rounded-theme shadow-xs transition-colors flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
          >
            {isDeleting ? (
              <>
                <RefreshCwIcon size={14} className="animate-spin" />
                <span>Deleting...</span>
              </>
            ) : (
              <>
                <TrashIcon size={14} />
                <span>Delete document</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
