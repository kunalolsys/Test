export type ThemeMode = "light" | "dark";
export type NavLayout = "sidebar" | "topbar";

export const REFINED_PALETTE = {
  brand: {
    primary: "#10B981",
    hover: "#059669",
    mint: "#34D399",
    softLight: "#ECFDF5",
    softDark: "rgba(16, 185, 129, 0.14)",
    forest: "#065F46",
    ink: "#111827",
  },
  light: {
    canvas: "#F6F8F7",
    card: "#FFFFFF",
    subtle: "#F1F5F3",
    border: "#E2E8E5",
    borderStrong: "#CBD5E1",
    textPrimary: "#111827",
    textSecondary: "#4B5563",
    textMuted: "#8B959E",
    gridHeader: "#EEF4F1",
    gridHover: "#F0FDF7",
  },
  dark: {
    canvas: "#101413",
    card: "#171C1B",
    subtle: "#1F2624",
    border: "#28302E",
    borderStrong: "#37423F",
    textPrimary: "#F3F6F5",
    textSecondary: "#A3B0AC",
    textMuted: "#6E7B77",
    gridHeader: "#1C2422",
    gridHover: "rgba(16, 185, 129, 0.08)",
  },
};

export const COMMON_UI = {
  bentoCard:
    "rounded-[22px] border border-[var(--border-color)] bg-[var(--bg-card)] shadow-[0_4px_24px_-4px_rgba(17,24,39,0.04)] dark:shadow-[0_10px_30px_-6px_rgba(0,0,0,0.45)] transition-all duration-200",
  pillBtnPrimary:
    "inline-flex items-center justify-center gap-2 rounded-full bg-[#10B981] hover:bg-[#059669] text-white font-semibold px-4 py-2 text-xs leading-none whitespace-nowrap shrink-0 transition-all cursor-pointer shadow-[0_6px_16px_-3px_rgba(16,185,129,0.4)] active:scale-[0.97]",
  pillBtnInk:
    "inline-flex items-center justify-center gap-2 rounded-full bg-[#111827] hover:bg-[#1F2937] dark:bg-[#F3F6F5] dark:hover:bg-white text-white dark:text-[#111827] font-semibold px-4 py-2 text-xs leading-none whitespace-nowrap shrink-0 transition-all cursor-pointer active:scale-[0.97]",
  pillBtnGhost:
    "inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--bg-card)] hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] font-semibold px-3.5 py-2 text-xs leading-none whitespace-nowrap shrink-0 transition-all cursor-pointer",
  inputBase:
    "w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/75 focus:bg-[var(--bg-card)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/20 transition-all",
  sectionEyebrow:
    "text-[11px] font-bold uppercase tracking-[0.08em] text-[#059669] dark:text-[#34D399]",
};
