import React from "react";
import { motion } from "framer-motion";

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  eyebrow,
  title,
  description,
  actions,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6"
    >
      <div>
        {eyebrow && (
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/12 border border-emerald-500/20 text-[#059669] dark:text-[#34D399] px-3 py-1 text-[11px] font-bold uppercase tracking-wider mb-1.5 leading-none">
            <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
            {eyebrow}
          </div>
        )}
        <h1 className="text-2xl md:text-[26px] font-extrabold tracking-tight text-[var(--text-primary)] m-0 leading-tight">
          {title}
        </h1>
        {description && (
          <p className="text-[13px] text-[var(--text-secondary)] mt-1 m-0">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </motion.div>
  );
};
