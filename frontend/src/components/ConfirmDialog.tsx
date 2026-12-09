import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Trash2, X } from "lucide-react";

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title?: string;
  description?: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  loading?: boolean;
  variant?: "danger" | "warning";
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  onClose,
  onConfirm,
  title = "Delete Record?",
  description = "This action cannot be undone.",
  confirmText = "Delete",
  cancelText = "Cancel",
  loading = false,
  variant = "danger",
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, loading, onClose]);

  const isDanger = variant === "danger";

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={() => !loading && onClose()}
            className="fixed inset-0 bg-black/45 backdrop-blur-[3px]"
          />

          {/* Sleek Linear-Style Modal */}
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            role="dialog"
            aria-modal="true"
            className="relative z-10 w-full max-w-[400px] overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] shadow-2xl"
          >
            {/* Subtle Top Accent Line */}
            <div
              className={`h-1 w-full ${
                isDanger
                  ? "bg-gradient-to-r from-rose-500 via-red-500 to-rose-400"
                  : "bg-gradient-to-r from-amber-500 via-orange-400 to-amber-400"
              }`}
            />

            {/* Content Body */}
            <div className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                      isDanger
                        ? "bg-rose-500/12 text-rose-500"
                        : "bg-amber-500/12 text-amber-500"
                    }`}
                  >
                    {isDanger ? <Trash2 size={15} /> : <AlertTriangle size={15} />}
                  </span>
                  <h3 className="text-[14.5px] font-bold text-[var(--text-primary)] m-0">
                    {title}
                  </h3>
                </div>

                <button
                  type="button"
                  disabled={loading}
                  onClick={onClose}
                  className="p-1 rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors cursor-pointer disabled:opacity-40"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="mt-2.5 pl-[42px] text-xs leading-relaxed text-[var(--text-secondary)]">
                {description}
              </div>
            </div>

            {/* Subtle Footer Bar */}
            <div className="flex items-center justify-end gap-2 border-t border-[var(--border-color)] bg-[var(--bg-subtle)]/55 px-5 py-3">
              <button
                type="button"
                disabled={loading}
                onClick={onClose}
                className="rounded-full px-4 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)] border border-transparent hover:border-[var(--border-color)] transition-all cursor-pointer disabled:opacity-40"
              >
                {cancelText}
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={onConfirm}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold text-white transition-all cursor-pointer disabled:opacity-50 active:scale-95 ${
                  isDanger
                    ? "bg-rose-500 hover:bg-rose-600"
                    : "bg-amber-500 hover:bg-amber-600"
                }`}
              >
                {loading ? "Deleting..." : confirmText}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};