import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Compass,
  Copy,
  KeyRound,
  Lock,
  LogOut,
  Radar,
  ShieldAlert,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { COMMON_UI } from "@/theme/tokens";

interface NoPermissionPageProps {
  requiredPermission?: string;
  mode?: "forbidden" | "not-found";
}

const ALLOWED_DESTINATIONS = [
  { label: "Dashboard", path: "/", perm: "dashboard-view" },
  { label: "Lead List", path: "/leads", perm: "lead-list" },
  { label: "Direct Entry", path: "/leads/direct-entry", perm: "lead-create" },
  { label: "Report Filter", path: "/reports/filter", perm: "report-view" },
  { label: "Due Payments", path: "/reports/due-payments", perm: "report-view" },
  { label: "Sales Agents", path: "/sales-agents", perm: "user-list" },
  { label: "Roles & RBAC", path: "/settings/roles", perm: "role-list" },
  { label: "Audit Logs", path: "/audit-logs", perm: "audit-list" },
];

export const NoPermissionPage: React.FC<NoPermissionPageProps> = ({
  requiredPermission,
  mode = "forbidden",
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, hasPermission, logout } = useAuth();
  const [copied, setCopied] = useState(false);

  const is404 = mode === "not-found";
  const allowedPages = ALLOWED_DESTINATIONS.filter((item) =>
    hasPermission(item.perm)
  );

  const handleCopyRequest = () => {
    const text = `Hi Admin, please grant "${requiredPermission || "module"}" permission to ${
      user?.fullName || "my account"
    } (${user?.email || ""}) for route ${location.pathname}.`;
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative flex items-center justify-center min-h-[78vh] px-4 py-10 overflow-hidden select-none">
      {/* Animated Ambient Glow Orbs */}
      <motion.div
        aria-hidden="true"
        animate={{
          scale: [1, 1.15, 1],
          opacity: [0.35, 0.6, 0.35],
        }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className={`pointer-events-none absolute -top-16 h-80 w-80 rounded-full blur-3xl ${
          is404 ? "bg-[#10B981]/15" : "bg-rose-500/15"
        }`}
      />
      <motion.div
        aria-hidden="true"
        animate={{
          scale: [1.1, 0.95, 1.1],
          opacity: [0.25, 0.45, 0.25],
        }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -bottom-20 h-72 w-72 rounded-full bg-[#10B981]/10 blur-3xl"
      />

      {/* Main Animated Bento Card */}
      <motion.div
        initial={{ opacity: 0, y: 22, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        className="relative w-full max-w-xl rounded-[30px] border border-[var(--border-color)] bg-[var(--bg-card)]/95 backdrop-blur-xl shadow-[0_28px_70px_-15px_rgba(17,24,39,0.18)] overflow-hidden"
      >
        {/* Top Laser Sweep Line */}
        <motion.div
          aria-hidden="true"
          animate={{ x: ["-100%", "200%"] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut", repeatDelay: 1.5 }}
          className={`h-[2px] w-1/2 bg-gradient-to-r from-transparent ${
            is404 ? "via-[#10B981]" : "via-rose-500"
          } to-transparent`}
        />

        {/* Top Telemetry Bar */}
        <div className="flex items-center justify-between border-b border-[var(--border-color)] bg-[var(--bg-subtle)]/60 px-6 py-3">
          <div
            className={`inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-widest ${
              is404 ? "text-[#059669] dark:text-[#34D399]" : "text-rose-500"
            }`}
          >
            <span className="relative flex h-2 w-2">
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  is404 ? "bg-[#10B981]" : "bg-rose-500"
                }`}
              />
              <span
                className={`relative inline-flex rounded-full h-2 w-2 ${
                  is404 ? "bg-[#10B981]" : "bg-rose-500"
                }`}
              />
            </span>
            <span>{is404 ? "404 • Route Lost" : "403 • Security Lock"}</span>
          </div>

          <span className="rounded-full border border-[var(--border-color)] bg-[var(--bg-card)] px-2.5 py-0.5 font-mono text-[10.5px] text-[var(--text-muted)] truncate max-w-[200px]">
            {location.pathname}
          </span>
        </div>

        {/* Center Orbital Radar + Lock Illustration */}
        <div className="px-7 pt-8 pb-7 sm:px-9 text-center">
          <div className="relative mx-auto mb-6 flex h-28 w-28 items-center justify-center">
            {/* Outer Dashed Rotating Orbit */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
              className={`absolute inset-0 rounded-full border border-dashed ${
                is404 ? "border-[#10B981]/40" : "border-rose-500/35"
              }`}
            />

            {/* Middle Counter-Rotating Ring */}
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
              className="absolute inset-3 rounded-full border border-[var(--border-color)]"
            >
              <span
                className={`absolute -top-1 left-1/2 -translate-x-1/2 h-2 w-2 rounded-full ${
                  is404 ? "bg-[#10B981]" : "bg-rose-500"
                }`}
              />
            </motion.div>

            {/* Pulse Wave */}
            <motion.div
              animate={{ scale: [0.85, 1.25], opacity: [0.5, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
              className={`absolute inset-4 rounded-full ${
                is404 ? "bg-[#10B981]/20" : "bg-rose-500/20"
              }`}
            />

            {/* Core Floating Vault Badge */}
            <motion.div
              initial={{ scale: 0.7, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 18, delay: 0.1 }}
              whileHover={{ scale: 1.06, rotate: [0, -4, 4, 0] }}
              className={`relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl border shadow-lg ${
                is404
                  ? "border-[#10B981]/30 bg-gradient-to-br from-[#10B981]/20 to-[#10B981]/5 text-[#10B981]"
                  : "border-rose-500/30 bg-gradient-to-br from-rose-500/20 to-rose-500/5 text-rose-500"
              }`}
            >
              {is404 ? <Compass size={30} /> : <ShieldAlert size={30} />}

              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.25, type: "spring" }}
                className="absolute -bottom-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[var(--bg-card)] bg-[#111827] text-white shadow-sm"
              >
                {is404 ? <Radar size={11} /> : <Lock size={11} />}
              </motion.span>
            </motion.div>
          </div>

          {/* Animated Heading & Subtitle */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
          >
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[var(--text-primary)] m-0">
              {is404 ? "Looks Like You’re Lost" : "Permission Not Allowed"}
            </h1>
            <p className="mt-2 mx-auto max-w-md text-xs sm:text-[13px] leading-relaxed text-[var(--text-secondary)]">
              {is404 ? (
                <>
                  The page you’re trying to reach doesn’t exist or was moved in{" "}
                  <strong className="text-[var(--text-primary)]">JSA CRM</strong>.
                </>
              ) : (
                <>
                  Your role doesn’t have security clearance for this workspace. Ask your{" "}
                  <strong className="text-[var(--text-primary)]">Super Admin</strong> to
                  unlock it.
                </>
              )}
            </p>
          </motion.div>

          {/* Diagnostic Info Pills (Only on 403 Forbidden) */}
          {!is404 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.18 }}
              className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-left"
            >
              <div className="flex items-center gap-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/60 p-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#10B981]/12 text-[#059669] dark:text-[#34D399]">
                  <UserCheck size={16} />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Current Role
                  </div>
                  <div className="truncate text-xs font-extrabold text-[var(--text-primary)]">
                    {user?.role?.name || "Unassigned"}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/60 p-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-500/12 text-rose-500">
                  <KeyRound size={16} />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Required Permission
                  </div>
                  <div className="truncate font-mono text-xs font-bold text-rose-500">
                    {requiredPermission || "restricted-access"}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Quick Jump to Allowed Workspaces */}
          {allowedPages.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.24 }}
              className="mt-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/35 p-4"
            >
              <div className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">
                <Sparkles size={12} className="text-[#10B981]" />
                <span>Jump to Your Allowed Modules</span>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {allowedPages.slice(0, 4).map((dest, idx) => (
                  <motion.button
                    key={dest.path}
                    type="button"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.26 + idx * 0.04 }}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => navigate(dest.path, { replace: true })}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/30 bg-[#10B981]/10 hover:bg-[#10B981] text-[#059669] dark:text-[#34D399] hover:text-white px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <span>{dest.label}</span>
                    <ArrowRight size={12} />
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Bottom Action Controls */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-7 pt-5 border-t border-[var(--border-color)] flex flex-wrap items-center justify-center sm:justify-between gap-2.5"
          >
            {!is404 ? (
              <button
                type="button"
                onClick={handleCopyRequest}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-color)] bg-[var(--bg-subtle)]/80 hover:bg-[var(--bg-subtle)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] transition-all cursor-pointer active:scale-95"
              >
                {copied ? (
                  <>
                    <Check size={13} className="text-[#10B981]" />
                    <span className="text-[#059669] dark:text-[#34D399]">
                      Request Copied!
                    </span>
                  </>
                ) : (
                  <>
                    <Copy size={13} className="text-[var(--text-muted)]" />
                    <span>Copy Access Request</span>
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate(-1)}
                className={COMMON_UI.pillBtnGhost}
              >
                Go Back
              </button>
            )}

            {allowedPages.length > 0 ? (
              <button
                type="button"
                onClick={() => navigate(allowedPages[0].path, { replace: true })}
                className={COMMON_UI.pillBtnPrimary}
              >
                <span>Open {allowedPages[0].label}</span>
                <ArrowRight size={14} />
              </button>
            ) : (
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  navigate("/login", { replace: true });
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-rose-500 hover:bg-rose-600 px-5 py-2 text-xs font-bold text-white shadow-sm transition-all cursor-pointer active:scale-95"
              >
                <LogOut size={13} />
                <span>Sign Out</span>
              </button>
            )}
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};