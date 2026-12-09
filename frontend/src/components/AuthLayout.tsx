import React from "react";
import { motion } from "framer-motion";
import { Moon, Sparkles, Sun } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

interface AuthLayoutProps {
    title: string;
    subtitle: string;
    children: React.ReactNode;
    footer?: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({
    title,
    subtitle,
    children,
    footer,
}) => {
    const { isDark, toggleTheme } = useTheme();

    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex items-center justify-center p-5 relative">
            <button
                type="button"
                onClick={toggleTheme}
                title={isDark ? "Switch to Light Mode" : "Switch to Charcoal Dark Mode"}
                className="absolute top-6 right-6 w-10 h-10 rounded-full border border-[var(--border-color)] bg-[var(--bg-card)] hover:bg-[var(--bg-subtle)] flex items-center justify-center cursor-pointer transition-colors"
            >
                {isDark ? <Sun size={16} className="text-[#34D399]" /> : <Moon size={16} />}
            </button>

            <motion.div
                initial={{ opacity: 0, y: 18, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 280, damping: 24 }}
                className="w-full max-w-md rounded-[26px] border border-[var(--border-color)] bg-[var(--bg-card)] p-8 shadow-xl"
            >
                <div className="flex flex-col items-center text-center mb-7">
                    <div className="w-12 h-12 rounded-2xl bg-[#111827] dark:bg-[#10B981] text-[#34D399] dark:text-white flex items-center justify-center mb-3 shadow-md">
                        <Sparkles size={22} />
                    </div>
                    <h1 className="text-2xl font-extrabold m-0 tracking-tight">{title}</h1>
                    <p className="text-xs text-[var(--text-secondary)] mt-1.5 m-0 max-w-xs">
                        {subtitle}
                    </p>
                </div>

                {children}

                {footer && (
                    <div className="mt-6 pt-5 border-t border-[var(--border-color)] text-center text-xs text-[var(--text-secondary)]">
                        {footer}
                    </div>
                )}
            </motion.div>
        </div>
    );
};