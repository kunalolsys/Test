import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

export const CodePill: React.FC<{ code: string }> = ({ code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title="Click to copy code"
      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/25 bg-emerald-500/8 hover:border-[#10B981] hover:bg-emerald-500/15 px-2.5 py-1 font-mono text-[11.5px] font-semibold text-[#059669] dark:text-[#34D399] leading-none transition-all cursor-pointer whitespace-nowrap shrink-0"
    >
      <span>{code}</span>
      {copied ? (
        <Check size={12} className="text-[#10B981]" />
      ) : (
        <Copy size={11} className="opacity-70" />
      )}
    </button>
  );
};
