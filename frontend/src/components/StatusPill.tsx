import React from "react";

export const StatusPill: React.FC<{ status?: string | boolean }> = ({ status }) => {
  const label =
    typeof status === "boolean" ? (status ? "Active" : "Inactive") : status || "NA";
  const norm = label.toLowerCase();

  const isGreen =
    norm === "paid" || norm === "active" || norm === "direct" || norm === "resolved";
  const isAmber = norm === "due" || norm === "partial" || norm === "medium";
  const isRed = norm === "inactive" || norm === "overdue" || norm === "high";

  if (isGreen) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 border border-emerald-500/25 text-[#059669] dark:text-[#34D399] px-2.5 py-1 text-[11.5px] font-semibold leading-none whitespace-nowrap">
        <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
        {label}
      </span>
    );
  }

  if (isRed) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/12 border border-rose-500/25 text-rose-600 dark:text-rose-400 px-2.5 py-1 text-[11.5px] font-semibold leading-none whitespace-nowrap">
        <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
        {label}
      </span>
    );
  }

  if (isAmber) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/12 border border-amber-500/25 text-amber-700 dark:text-amber-300 px-2.5 py-1 text-[11.5px] font-semibold leading-none whitespace-nowrap">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
        {label}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-color)] text-[var(--text-secondary)] px-2.5 py-1 text-[11.5px] font-semibold leading-none whitespace-nowrap">
      <span className="w-1.5 h-1.5 rounded-full bg-[#8B959E]" />
      {label}
    </span>
  );
};
