import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

interface SlideOverDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  maxWidthClass?: string;
}

export const SlideOverDrawer: React.FC<SlideOverDrawerProps> = ({
  open,
  onClose,
  title,
  subtitle,
  icon,
  footer,
  children,
  maxWidthClass = "max-w-lg",
}) => {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#111827]/45 backdrop-blur-[3px]"
          />

          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 320 }}
            className={`relative z-10 flex flex-col w-full ${maxWidthClass} h-full bg-[var(--bg-card)] border-l border-[var(--border-color)] shadow-2xl`}
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--border-color)]">
              <div className="flex items-center gap-3">
                {icon && (
                  <div className="w-10 h-10 rounded-2xl bg-emerald-500/12 border border-emerald-500/20 text-[#059669] dark:text-[#34D399] flex items-center justify-center shrink-0">
                    {icon}
                  </div>
                )}
                <div>
                  <h3 className="text-base font-bold text-[var(--text-primary)] m-0">
                    {title}
                  </h3>
                  {subtitle && (
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5 m-0">
                      {subtitle}
                    </p>
                  )}
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)] cursor-pointer transition-colors shrink-0"
              >
                <X size={17} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 bg-[var(--bg-canvas)]/70">
              {children}
            </div>

            {footer && (
              <div className="px-6 py-4 border-t border-[var(--border-color)] bg-[var(--bg-card)] flex items-center justify-end gap-2.5">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
