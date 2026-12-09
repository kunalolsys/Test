import React, { useEffect, useId, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle } from "lucide-react";

export interface CommonTextareaProps
    extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
    error?: string;
    helperText?: string;
    showCount?: boolean;
    autoResize?: boolean;
    containerClassName?: string;
}

export const CommonTextarea = React.forwardRef<
    HTMLTextAreaElement,
    CommonTextareaProps
>(
    (
        {
            label,
            required,
            error,
            helperText,
            showCount = false,
            autoResize = false,
            maxLength,
            value,
            onChange,
            disabled,
            rows = 3,
            className = "",
            containerClassName = "",
            ...rest
        },
        forwardedRef
    ) => {
        const id = useId();
        const internalRef = useRef<HTMLTextAreaElement | null>(null);

        const setRefs = (el: HTMLTextAreaElement | null) => {
            internalRef.current = el;
            if (typeof forwardedRef === "function") forwardedRef(el);
            else if (forwardedRef) forwardedRef.current = el;
        };

        useEffect(() => {
            if (!autoResize || !internalRef.current) return;
            const el = internalRef.current;
            el.style.height = "auto";
            el.style.height = `${el.scrollHeight}px`;
        }, [value, autoResize]);

        const currentLength =
            value !== undefined && value !== null ? String(value).length : 0;

        return (
            <div className={`w-full ${containerClassName}`}>
                {(label || (showCount && maxLength)) && (
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                        {label ? (
                            <label
                                htmlFor={id}
                                className="block text-xs font-bold text-[var(--text-primary)]"
                            >
                                {label} {required && <span className="text-rose-500">*</span>}
                            </label>
                        ) : (
                            <span />
                        )}

                        {showCount && (
                            <span
                                className={`font-mono text-[10.5px] font-semibold ${maxLength && currentLength >= maxLength
                                        ? "text-rose-500"
                                        : "text-[var(--text-muted)]"
                                    }`}
                            >
                                {currentLength}
                                {maxLength ? ` / ${maxLength}` : ""}
                            </span>
                        )}
                    </div>
                )}

                <textarea
                    ref={setRefs}
                    id={id}
                    rows={rows}
                    value={value}
                    onChange={onChange}
                    disabled={disabled}
                    maxLength={maxLength}
                    aria-invalid={Boolean(error)}
                    className={`w-full rounded-2xl border px-4 py-2.5 text-[13px] leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none transition-all ${autoResize ? "resize-none overflow-hidden" : "resize-y"
                        } ${disabled
                            ? "opacity-55 cursor-not-allowed bg-[var(--bg-subtle)]/50 border-[var(--border-color)]"
                            : error
                                ? "bg-rose-500/[0.04] border-rose-500 ring-2 ring-rose-500/15"
                                : "bg-[var(--bg-subtle)]/80 focus:bg-[var(--bg-card)] border-[var(--border-color)] hover:border-[#10B981]/50 focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/18"
                        } ${className}`}
                    {...rest}
                />

                <AnimatePresence mode="wait">
                    {error ? (
                        <motion.p
                            key="error"
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ duration: 0.15 }}
                            className="mt-1.5 flex items-center gap-1 text-[11.5px] font-semibold text-rose-500 m-0"
                        >
                            <AlertCircle size={12} className="shrink-0" />
                            <span>{error}</span>
                        </motion.p>
                    ) : helperText ? (
                        <p
                            key="helper"
                            className="mt-1 text-[11px] text-[var(--text-muted)] m-0"
                        >
                            {helperText}
                        </p>
                    ) : null}
                </AnimatePresence>
            </div>
        );
    }
);

CommonTextarea.displayName = "CommonTextarea";