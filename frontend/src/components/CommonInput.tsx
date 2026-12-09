import React, { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Eye, EyeOff, X } from "lucide-react";

export interface CommonInputProps
    extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
    label?: string;
    error?: string;
    helperText?: string;
    leftIcon?: React.ReactNode;
    rightElement?: React.ReactNode;
    prefixText?: string;
    suffixText?: string;
    clearable?: boolean;
    onClear?: () => void;
    size?: "sm" | "md";
    variant?: "rounded" | "pill";
    containerClassName?: string;
}

export const CommonInput = React.forwardRef<HTMLInputElement, CommonInputProps>(
    (
        {
            label,
            required,
            error,
            helperText,
            leftIcon,
            rightElement,
            prefixText,
            suffixText,
            clearable = false,
            onClear,
            size = "md",
            variant = "rounded",
            type = "text",
            value,
            onChange,
            disabled,
            className = "",
            containerClassName = "",
            ...rest
        },
        ref
    ) => {
        const id = useId();
        const [showPassword, setShowPassword] = useState(false);

        const isPassword = type === "password";
        const resolvedType = isPassword ? (showPassword ? "text" : "password") : type;

        const hasValue =
            value !== undefined && value !== null && String(value).length > 0;

        const sizeClasses =
            size === "sm" ? "h-9 px-3.5 text-xs" : "h-[42px] px-4 text-[13px]";
        const shapeClasses = variant === "pill" ? "rounded-full" : "rounded-2xl";

        const handleClear = () => {
            if (onClear) {
                onClear();
                return;
            }
            if (onChange) {
                const syntheticEvent = {
                    target: { value: "" },
                    currentTarget: { value: "" },
                } as React.ChangeEvent<HTMLInputElement>;
                onChange(syntheticEvent);
            }
        };

        return (
            <div className={`w-full ${containerClassName}`}>
                {label && (
                    <label
                        htmlFor={id}
                        className="block text-xs font-bold text-[var(--text-primary)] mb-1.5"
                    >
                        {label} {required && <span className="text-rose-500">*</span>}
                    </label>
                )}

                <div
                    className={`group flex items-center gap-2 border transition-all ${sizeClasses} ${shapeClasses} ${disabled
                        ? "opacity-55 cursor-not-allowed bg-[var(--bg-subtle)]/50 border-[var(--border-color)]"
                        : error
                            ? "bg-rose-500/[0.04] border-rose-500 ring-2 ring-rose-500/15"
                            : "bg-[var(--bg-subtle)]/80 focus-within:bg-[var(--bg-card)] border-[var(--border-color)] hover:border-[#10B981]/50 focus-within:border-[#10B981] focus-within:ring-2 focus-within:ring-[#10B981]/18"
                        }`}
                >
                    {leftIcon && (
                        <span
                            className={`transition-colors shrink-0 ${error
                                ? "text-rose-500"
                                : "text-[var(--text-muted)] group-focus-within:text-[#10B981]"
                                }`}
                        >
                            {leftIcon}
                        </span>
                    )}

                    {prefixText && (
                        <span className="text-xs font-bold text-[var(--text-muted)] border-r border-[var(--border-color)] pr-2 select-none shrink-0">
                            {prefixText}
                        </span>
                    )}

                    <input
                        ref={ref}
                        id={id}
                        type={resolvedType}
                        value={value}
                        onChange={onChange}
                        disabled={disabled}
                        aria-invalid={Boolean(error)}
                        className={`w-full bg-transparent text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none disabled:cursor-not-allowed ${className}`}
                        {...rest}
                    />

                    {clearable && hasValue && !disabled && (
                        <button
                            type="button"
                            onClick={handleClear}
                            title="Clear"
                            className="p-0.5 rounded-full text-[var(--text-muted)] hover:bg-rose-500/10 hover:text-rose-500 transition-colors cursor-pointer shrink-0"
                        >
                            <X size={13} />
                        </button>
                    )}

                    {isPassword && (
                        <button
                            type="button"
                            onClick={() => setShowPassword((s) => !s)}
                            tabIndex={-1}
                            title={showPassword ? "Hide password" : "Show password"}
                            className="p-0.5 text-[var(--text-muted)] hover:text-[#10B981] transition-colors cursor-pointer shrink-0"
                        >
                            {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                    )}

                    {suffixText && (
                        <span className="text-[11px] font-bold text-[var(--text-muted)] pl-1.5 border-l border-[var(--border-color)] select-none shrink-0">
                            {suffixText}
                        </span>
                    )}

                    {rightElement && <div className="shrink-0">{rightElement}</div>}
                </div>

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

CommonInput.displayName = "CommonInput";