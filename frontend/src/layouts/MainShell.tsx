import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity, BarChart3, Bell, Boxes, CheckCheck, ChevronDown, ClipboardCheck,
  Clock, Cog, Cpu, Factory, FileCheck2, LayoutDashboard, Layers, LogOut,
  Moon, PackageCheck, PanelLeft, PanelTop, Scale, Settings, ShieldCheck,
  ShoppingCart, Sun, Truck, Users, X,
} from "lucide-react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { useAlerts } from "@/context/AlertContext";

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  group: string;
  permission?: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", path: "/", icon: <LayoutDashboard size={16} />, group: "Command", permission: "dashboard.view" },
  { label: "Raw Materials", path: "/raw-materials", icon: <Layers size={16} />, group: "Inventory", permission: "raw-materials.view" },
  { label: "Suppliers", path: "/suppliers", icon: <Users size={16} />, group: "Inventory", permission: "suppliers.view" },
  { label: "Purchase Orders", path: "/purchase-orders", icon: <ShoppingCart size={16} />, group: "Inventory", permission: "purchase-orders.view" },
  { label: "Stock In (GRN)", path: "/stock-in", icon: <Boxes size={16} />, group: "Inventory", permission: "stock-in.view" },
  { label: "Stock Out (Issue)", path: "/stock-out", icon: <FileCheck2 size={16} />, group: "Inventory", permission: "stock-out.view" },
  { label: "Stock Ledger", path: "/stock-ledger", icon: <Scale size={16} />, group: "Inventory", permission: "stock-ledger.view" },

  { label: "Customer Orders", path: "/customer-orders", icon: <ClipboardCheck size={16} />, group: "Production", permission: "customer-orders.view" },
  { label: "Machine Planning", path: "/production-plans", icon: <Cpu size={16} />, group: "Production", permission: "production-plans.view" },
  { label: "Floor Job Cards", path: "/job-cards", icon: <Factory size={16} />, group: "Production", permission: "job-cards.view" },
  { label: "Shift Closing", path: "/shift-closings", icon: <Clock size={16} />, group: "Production", permission: "shift-closings.view" },
  { label: "Packing & FG", path: "/packing", icon: <PackageCheck size={16} />, group: "Fulfillment", permission: "packing.view" },
  { label: "Dispatch", path: "/dispatch", icon: <Truck size={16} />, group: "Fulfillment", permission: "dispatch.view" },

  { label: "MIS Reports", path: "/reports", icon: <BarChart3 size={16} />, group: "Governance", permission: "reports.view" },
  { label: "Plant Masters", path: "/masters", icon: <Cog size={16} />, group: "Governance", permission: "masters.view" },
  { label: "Employees & Access", path: "/users", icon: <Users size={16} />, group: "Governance", permission: "users.view" },
  { label: "Roles & Matrix", path: "/roles", icon: <ShieldCheck size={16} />, group: "Governance", permission: "roles.view" },
  { label: "Factory Rules", path: "/settings", icon: <Settings size={16} />, group: "Governance", permission: "settings.view" },
  { label: "Audit Trail", path: "/audit-logs", icon: <Activity size={16} />, group: "Governance", permission: "audit-logs.view" },
];

export const MainShell: React.FC = () => {
  const { isDark, toggleTheme, navLayout, toggleNavLayout } = useTheme();
  const { user, logout, hasPermission } = useAuth();
  const { alerts, unreadCount, markAsRead } = useAlerts();
  const navigate = useNavigate();
  const location = useLocation();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [alertDrawerOpen, setAlertDrawerOpen] = useState(false);

  const visibleNavItems = useMemo(
    () => NAV_ITEMS.filter((item) => !item.permission || hasPermission(item.permission)),
    [user, hasPermission]
  );

  const isRouteActive = (targetPath: string) => {
    const current = location.pathname.replace(/\/+$/, "") || "/";
    const target = targetPath.replace(/\/+$/, "") || "/";
    return current === target;
  };

  const groupedNav = useMemo(() => {
    return visibleNavItems.reduce<Record<string, NavItem[]>>((acc, item) => {
      acc[item.group] = acc[item.group] || [];
      acc[item.group].push(item);
      return acc;
    }, {});
  }, [visibleNavItems]);

  const primaryTopNav = useMemo(() => visibleNavItems.filter((i) => i.group !== "Governance"), [visibleNavItems]);
  const dropdownTopNav = useMemo(() => visibleNavItems.filter((i) => i.group === "Governance"), [visibleNavItems]);

  const BrandBadge = () => (
    <div onClick={() => navigate("/")} className="flex items-center gap-2.5 cursor-pointer select-none">
      <div className="h-9 w-9 rounded-xl bg-[#10B981] flex items-center justify-center text-white shadow-[0_6px_16px_-3px_rgba(16,185,129,0.55)] font-heading font-extrabold text-sm">
        HMQ
      </div>
      <div>
        <div className="font-heading font-extrabold text-sm tracking-tight text-[var(--text-primary)] leading-none">
          HMQ Shoes Venture
        </div>
        <div className="text-[10px] font-semibold text-[#059669] dark:text-[#34D399] tracking-wider uppercase mt-0.5">
          Sole Manufacturing ERP
        </div>
      </div>
    </div>
  );

  const AlertBellButton = () => (
    <button
      type="button"
      onClick={() => setAlertDrawerOpen(true)}
      title="Live Manufacturing & Stock Alerts"
      className="relative h-9 w-9 rounded-full border border-[var(--border-color)] bg-[var(--bg-card)] hover:bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-secondary)] cursor-pointer transition-colors"
    >
      <Bell size={15} className={unreadCount > 0 ? "text-amber-500 animate-pulse" : ""} />
      {unreadCount > 0 && (
        <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-extrabold flex items-center justify-center shadow">
          {unreadCount > 9 ? "9+" : unreadCount}
        </span>
      )}
    </button>
  );

  const ControlCluster = () => (
    <div className="flex items-center gap-2">
      <AlertBellButton />
      <button
        type="button"
        onClick={toggleNavLayout}
        title={navLayout === "sidebar" ? "Switch to Top Bar Layout" : "Switch to Sidebar Layout"}
        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-color)] bg-[var(--bg-card)] hover:bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition-colors cursor-pointer"
      >
        {navLayout === "sidebar" ? <PanelTop size={14} className="text-[#10B981]" /> : <PanelLeft size={14} className="text-[#10B981]" />}
        <span className="hidden xl:inline">{navLayout === "sidebar" ? "Top Bar" : "Sidebar"}</span>
      </button>
      <button
        type="button"
        onClick={toggleTheme}
        title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
        className="h-9 w-9 rounded-full border border-[var(--border-color)] bg-[var(--bg-card)] hover:bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-secondary)] cursor-pointer transition-colors"
      >
        {isDark ? <Sun size={15} className="text-amber-400" /> : <Moon size={15} />}
      </button>
      <button
        type="button"
        onClick={async () => { await logout(); navigate("/login"); }}
        title="Sign out"
        className="h-9 w-9 rounded-full border border-[var(--border-color)] bg-[var(--bg-card)] hover:bg-rose-500/10 hover:border-rose-500/30 flex items-center justify-center text-[var(--text-secondary)] hover:text-rose-500 cursor-pointer transition-colors"
      >
        <LogOut size={15} />
      </button>
    </div>
  );

  const renderLiveAlertDrawer = () => (
    <AnimatePresence>
      {alertDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setAlertDrawerOpen(false)}
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 32 }}
            className="relative z-10 w-full max-w-md bg-[var(--bg-card)] border-l border-[var(--border-color)] h-full flex flex-col shadow-2xl"
          >
            <div className="px-5 py-4 border-b border-[var(--border-color)] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#10B981] animate-ping" />
                <div>
                  <h3 className="font-heading font-extrabold text-sm text-[var(--text-primary)]">
                    Live Factory & Stock Alerts
                  </h3>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Real-time feed for {user?.role?.name}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button type="button" onClick={() => markAsRead()} className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#059669] dark:text-[#34D399] hover:underline cursor-pointer">
                    <CheckCheck size={13} /> Mark all read
                  </button>
                )}
                <button type="button" onClick={() => setAlertDrawerOpen(false)} className="p-1.5 rounded-full hover:bg-[var(--bg-subtle)] text-[var(--text-muted)] cursor-pointer">
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2.5">
              {alerts.length === 0 ? (
                <div className="py-16 text-center text-xs text-[var(--text-muted)]">
                  No active plant or inventory alerts right now.
                </div>
              ) : (
                alerts.map((al) => {
                  const badgeStyle =
                    al.severity === "critical"
                      ? "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30"
                      : al.severity === "warning"
                        ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30"
                        : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30";
                  return (
                    <div
                      key={al._id}
                      onClick={() => {
                        markAsRead(al._id);
                        setAlertDrawerOpen(false);
                        if (al.route) navigate(al.route);
                      }}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                        al.isRead ? "border-[var(--border-color)] bg-[var(--bg-subtle)]/40 opacity-75" : "border-[#10B981]/35 bg-[var(--bg-subtle)]/90 shadow-xs"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase ${badgeStyle}`}>
                          {al.type.replace(/_/g, " ")}
                        </span>
                        <span className="text-[10px] text-[var(--text-muted)]">
                          {new Date(al.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-[var(--text-primary)]">{al.title}</div>
                      <div className="text-[11px] text-[var(--text-secondary)] mt-0.5 leading-relaxed">{al.message}</div>
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  if (navLayout === "topbar") {
    return (
      <div className="min-h-screen flex flex-col">
        <header className="sticky top-0 z-30 border-b border-[var(--border-color)] bg-[var(--bg-card)]/90 backdrop-blur-md">
          <div className="max-w-[1600px] mx-auto px-5 h-16 flex items-center justify-between gap-4">
            <BrandBadge />
            <nav className="hidden lg:flex items-center gap-1 overflow-x-auto py-1">
              {primaryTopNav.map((item) => {
                const active = isRouteActive(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`relative inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold whitespace-nowrap transition-all ${
                      active ? "bg-[#111827] text-white dark:bg-[#10B981] dark:text-[#111827] shadow-sm" : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              {dropdownTopNav.length > 0 && (
                <div className="relative">
                  <button type="button" onClick={() => setSettingsOpen((o) => !o)} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer">
                    <span>Masters & Admin</span>
                    <ChevronDown size={13} />
                  </button>
                  {settingsOpen && (
                    <div onMouseLeave={() => setSettingsOpen(false)} className="absolute right-0 mt-2 w-56 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-2 shadow-xl z-40">
                      {dropdownTopNav.map((item) => (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={() => setSettingsOpen(false)}
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                            isRouteActive(item.path) ? "bg-[#10B981]/15 text-[#059669] dark:text-[#34D399]" : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                          }`}
                        >
                          {item.icon}
                          <span>{item.label}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </nav>
            <ControlCluster />
          </div>
        </header>

        <main className="flex-1 max-w-[1600px] w-full mx-auto px-5 py-6">
          <Outlet />
        </main>

        <footer className="border-t border-[var(--border-color)] py-3.5 px-6 text-center text-[11px] text-[var(--text-muted)]">
          © {new Date().getFullYear()} × HMQ Shoes Venture Manufacturing ERP • Powered by Openlogic Systems
        </footer>
        {renderLiveAlertDrawer()}
      </div>
    );
  }

  return (
    <div className="min-h-screen flex">
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-[var(--border-color)] bg-[var(--bg-card)] sticky top-0 h-screen">
        <div className="p-5 border-b border-[var(--border-color)]">
          <BrandBadge />
        </div>

        <div className="flex-1 overflow-y-auto px-3.5 py-4 flex flex-col gap-5">
          {Object.entries(groupedNav).map(([group, items]) => (
            <div key={group}>
              <div className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-[0.09em] text-[var(--text-muted)]">
                {group}
              </div>
              <div className="flex flex-col gap-0.5">
                {items.map((item) => {
                  const active = isRouteActive(item.path);
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`group relative flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                        active ? "text-white dark:text-[#111827] font-bold" : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="hmq_sidebar_active_pill"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                          className="absolute inset-0 rounded-xl bg-[#111827] dark:bg-[#10B981] shadow-sm"
                        />
                      )}
                      <span className={`relative z-10 ${active ? "text-[#34D399] dark:text-[#111827]" : "text-[var(--text-muted)] group-hover:text-[#10B981]"}`}>
                        {item.icon}
                      </span>
                      <span className="relative z-10">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-[var(--border-color)]">
          <div className="flex items-center gap-3 rounded-2xl bg-[var(--bg-subtle)] p-2.5">
            <div className="h-9 w-9 rounded-full bg-[#10B981]/20 text-[#059669] dark:text-[#34D399] flex items-center justify-center font-heading font-bold text-xs">
              {user?.fullName?.slice(0, 2).toUpperCase() || "HQ"}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-[var(--text-primary)] truncate">{user?.fullName || "HMQ Operator"}</div>
              <div className="text-[11px] text-[var(--text-muted)] truncate">{user?.role?.name || "Staff"} {user?.employeeCode ? `• ${user.employeeCode}` : ""}</div>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-14 border-b border-[var(--border-color)] bg-[var(--bg-card)]/85 backdrop-blur-md px-6 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <span className="inline-block h-2 w-2 rounded-full bg-[#10B981]" />
            <span>HMQ Shoes Venture • Sole Manufacturing Unit (Live)</span>
          </div>
          <ControlCluster />
        </header>

        <main className="flex-1 px-6 py-6 max-w-[1480px] w-full mx-auto">
          <Outlet />
        </main>

        <footer className="border-t border-[var(--border-color)] py-3 px-6 text-center text-[11px] text-[var(--text-muted)]">
          © {new Date().getFullYear()} × HMQ Shoes Venture Manufacturing ERP • Powered by Openlogic Systems
        </footer>
      </div>
      {renderLiveAlertDrawer()}
    </div>
  );
};
