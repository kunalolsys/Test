import React, { useEffect, useState } from "react";
import {
    Activity,
    ArrowRight,
    Calendar,
    Clock,
    Eye,
    Filter,
    Globe,
    Hash,
    Layers,
    Monitor,
    RotateCcw,
    ShieldAlert,
    UserCheck,
    X,
} from "lucide-react";
import { auditService } from "@/services/audit.service";
import { useToast } from "@/context/ToastContext";
import { PageHeader } from "@/components/PageHeader";
import {
    CommonDataGrid,
    GridColumn,
    GridPaginationMeta,
} from "@/components/CommonDataGrid";
import { SlideOverDrawer } from "@/components/SlideOverDrawer";
import { COMMON_UI } from "@/theme/tokens";

const ACTION_STYLES: Record<string, string> = {
    CREATE: "bg-emerald-500/12 text-[#059669] dark:text-[#34D399] border-emerald-500/25",
    UPDATE: "bg-sky-500/12 text-sky-600 dark:text-sky-400 border-sky-500/25",
    DELETE: "bg-rose-500/12 text-rose-600 dark:text-rose-400 border-rose-500/25",
    RESTORE: "bg-amber-500/12 text-amber-600 dark:text-amber-400 border-amber-500/25",
    LOGIN: "bg-violet-500/12 text-violet-600 dark:text-violet-400 border-violet-500/25",
    LOGOUT: "bg-slate-500/12 text-slate-600 dark:text-slate-300 border-slate-500/25",
    PASSWORD_RESET: "bg-orange-500/12 text-orange-600 dark:text-orange-400 border-orange-500/25",
};

const MODULES = [
    "auth",
    "Role",
    "Permission",
    "User",
    "Lead",
    "Agent",
    "Tag",
    "Category",
    "BusinessCategory",
];

const ACTIONS = [
    "CREATE",
    "UPDATE",
    "DELETE",
    "RESTORE",
    "LOGIN",
    "LOGOUT",
    "PASSWORD_RESET",
];

const formatDateTime = (iso?: string) => {
    if (!iso) return { date: "—", time: "" };
    const d = new Date(iso);
    return {
        date: d.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        }),
        time: d.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
        }),
    };
};

const renderValue = (val: any): string => {
    if (val === null || val === undefined) return "null";
    if (typeof val === "boolean") return val ? "true" : "false";
    if (typeof val === "object") return JSON.stringify(val);
    return String(val);
};

export const AuditLogsPage: React.FC = () => {
    const toast = useToast();

    const [logs, setLogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    // Filters
    const [moduleFilter, setModuleFilter] = useState("");
    const [actionFilter, setActionFilter] = useState("");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [userFilter, setUserFilter] = useState<{ id: string; name: string } | null>(null);

    // Pagination
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(20);
    const [meta, setMeta] = useState<GridPaginationMeta>({
        page: 1,
        limit: 20,
        totalRecords: 0,
        totalPages: 1,
    });

    // Inspector Drawer
    const [selectedLog, setSelectedLog] = useState<any | null>(null);
    const [showRawJson, setShowRawJson] = useState(false);

    const fetchLogs = async (targetPage = page, targetLimit = limit) => {
        setLoading(true);
        try {
            const res = await auditService.list({
                page: targetPage,
                limit: targetLimit,
                module: moduleFilter || undefined,
                action: actionFilter || undefined,
                performedBy: userFilter?.id || undefined,
                fromDate: fromDate ? new Date(`${fromDate}T00:00:00`).toISOString() : undefined,
                toDate: toDate ? new Date(`${toDate}T23:59:59.999`).toISOString() : undefined,
            });

            const list = Array.isArray(res.data) ? res.data : [];
            setLogs(list);

            const rawMeta = res.meta || {};
            const totalCount = rawMeta.totalRecords ?? rawMeta.total ?? list.length;
            setMeta({
                page: rawMeta.page ?? targetPage,
                limit: rawMeta.limit ?? targetLimit,
                totalRecords: totalCount,
                totalPages:
                    rawMeta.totalPages ?? Math.max(1, Math.ceil(totalCount / targetLimit)),
            });
        } catch (err: any) {
            toast.error(err.response?.data?.message || "Failed to load audit logs.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        setPage(1);
        fetchLogs(1, limit);
    }, [moduleFilter, actionFilter, fromDate, toDate, userFilter]);

    const resetFilters = () => {
        setModuleFilter("");
        setActionFilter("");
        setFromDate("");
        setToDate("");
        setUserFilter(null);
    };

    const hasActiveFilters = Boolean(
        moduleFilter || actionFilter || fromDate || toDate || userFilter
    );

    const columns: GridColumn[] = [
        {
            key: "srNo",
            title: "#",
            width: 65,
            locked: true,
            accessor: (_, idx) => (
                <span className="font-mono text-xs text-[var(--text-muted)]">
                    {String((page - 1) * limit + idx + 1).padStart(2, "0")}
                </span>
            ),
        },
        {
            key: "createdAt",
            title: "Timestamp",
            width: 165,
            render: (row) => {
                const { date, time } = formatDateTime(row.createdAt);
                return (
                    <div className="flex flex-col leading-tight">
                        <span className="text-xs font-bold text-[var(--text-primary)]">{date}</span>
                        <span className="font-mono text-[11px] text-[var(--text-muted)] mt-0.5">
                            {time}
                        </span>
                    </div>
                );
            },
        },
        {
            key: "performedByName",
            title: "Performed By",
            width: 210,
            render: (row) => (
                <div className="flex items-center gap-2.5">
                    <div className="h-7 w-7 rounded-full bg-[#10B981]/15 border border-[#10B981]/25 text-[#059669] dark:text-[#34D399] flex items-center justify-center text-xs font-bold shrink-0">
                        {(row.performedByName || "S").charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                        {row.performedBy ? (
                            <button
                                type="button"
                                title="Filter logs by this user"
                                onClick={() =>
                                    setUserFilter({
                                        id: row.performedBy,
                                        name: row.performedByName || "User",
                                    })
                                }
                                className="block truncate text-xs font-bold text-[var(--text-primary)] hover:text-[#10B981] hover:underline cursor-pointer text-left"
                            >
                                {row.performedByName || "System"}
                            </button>
                        ) : (
                            <span className="block truncate text-xs font-bold text-[var(--text-primary)]">
                                {row.performedByName || "System"}
                            </span>
                        )}
                        <span className="block truncate text-[11px] text-[var(--text-muted)]">
                            {row.performedByEmail || "Automated / System"}
                        </span>
                    </div>
                </div>
            ),
        },
        {
            key: "action",
            title: "Action",
            width: 140,
            render: (row) => {
                const style =
                    ACTION_STYLES[row.action] ||
                    "bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-color)]";
                return (
                    <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[10.5px] font-bold tracking-wide leading-none whitespace-nowrap ${style}`}
                    >
                        {row.action}
                    </span>
                );
            },
        },
        {
            key: "module",
            title: "Module / Entity",
            width: 170,
            render: (row) => (
                <div className="flex flex-col">
                    <span className="text-xs font-bold capitalize text-[var(--text-primary)]">
                        {row.module}
                    </span>
                    <span className="font-mono text-[10.5px] text-[var(--text-muted)]">
                        {row.entityType}
                        {row.entityId ? ` • #${String(row.entityId).slice(-6)}` : ""}
                    </span>
                </div>
            ),
        },
        {
            key: "changedFields",
            title: "Summary / Changes",
            width: 250,
            render: (row) => {
                const fields: string[] = (row.changedFields || []).filter(
                    (f: string) => !["updatedAt", "updatedBy", "__v"].includes(f)
                );
                if (fields.length > 0) {
                    return (
                        <div className="flex flex-wrap items-center gap-1">
                            {fields.slice(0, 3).map((f) => (
                                <span
                                    key={f}
                                    className="rounded-md bg-[var(--bg-subtle)] border border-[var(--border-color)] px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[var(--text-secondary)]"
                                >
                                    {f}
                                </span>
                            ))}
                            {fields.length > 3 && (
                                <span className="text-[11px] font-semibold text-[#10B981]">
                                    +{fields.length - 3} more
                                </span>
                            )}
                        </div>
                    );
                }
                return (
                    <span className="text-xs text-[var(--text-secondary)] line-clamp-1">
                        {row.description || `${row.action} on ${row.entityType}`}
                    </span>
                );
            },
        },
        {
            key: "ipAddress",
            title: "IP Address",
            width: 130,
            defaultVisible: true,
            render: (row) => (
                <span className="font-mono text-[11px] text-[var(--text-muted)]">
                    {row.ipAddress || "—"}
                </span>
            ),
        },
        {
            key: "inspect",
            title: "Inspect",
            width: 90,
            align: "right",
            locked: true,
            render: (row) => (
                <button
                    type="button"
                    onClick={() => {
                        setShowRawJson(false);
                        setSelectedLog(row);
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border-color)] bg-[var(--bg-subtle)]/70 hover:border-[#10B981]/50 hover:bg-[#10B981]/10 hover:text-[#059669] dark:hover:text-[#34D399] px-3 py-1 text-[11px] font-bold transition-all cursor-pointer"
                >
                    <Eye size={12} />
                    <span>Diff</span>
                </button>
            ),
        },
    ];

    const diffKeys = selectedLog
        ? Array.from(
            new Set([
                ...(selectedLog.changedFields || []),
                ...Object.keys(selectedLog.oldValues || {}),
                ...Object.keys(selectedLog.newValues || {}),
            ])
        ).filter((k) => !["_id", "__v", "password", "refreshToken"].includes(k))
        : [];

    return (
        <div className="flex flex-col gap-5">
            <PageHeader
                eyebrow="Security & Governance"
                title="System Audit Logs"
                description="Complete immutable trail of user logins, role changes, and record mutations"
                actions={
                    <div className="inline-flex items-center gap-2 rounded-full border border-[#10B981]/25 bg-[#10B981]/10 px-3.5 py-1.5 text-xs font-bold text-[#059669] dark:text-[#34D399]">
                        <ShieldAlert size={14} />
                        <span>{meta.totalRecords ?? 0} Total Events</span>
                    </div>
                }
            />

            {/* Filter Bar Card */}
            <div className={`${COMMON_UI.bentoCard} p-4`}>
                <div className="flex flex-wrap items-center gap-3">
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--text-secondary)] mr-1">
                        <Filter size={14} className="text-[#10B981]" />
                        <span>Filters:</span>
                    </div>

                    {/* Module Selector */}
                    <select
                        value={moduleFilter}
                        onChange={(e) => setModuleFilter(e.target.value)}
                        className="h-9 rounded-full border border-[var(--border-color)] bg-[var(--bg-subtle)]/80 px-3.5 text-xs font-semibold text-[var(--text-primary)] outline-none focus:border-[#10B981] cursor-pointer"
                    >
                        <option value="">All Modules</option>
                        {MODULES.map((m) => (
                            <option key={m} value={m}>
                                {m}
                            </option>
                        ))}
                    </select>

                    {/* Action Selector */}
                    <select
                        value={actionFilter}
                        onChange={(e) => setActionFilter(e.target.value)}
                        className="h-9 rounded-full border border-[var(--border-color)] bg-[var(--bg-subtle)]/80 px-3.5 text-xs font-semibold text-[var(--text-primary)] outline-none focus:border-[#10B981] cursor-pointer"
                    >
                        <option value="">All Actions</option>
                        {ACTIONS.map((a) => (
                            <option key={a} value={a}>
                                {a}
                            </option>
                        ))}
                    </select>

                    {/* Date Range */}
                    <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--bg-subtle)]/80 px-3.5 h-9 text-xs">
                        <Calendar size={13} className="text-[var(--text-muted)]" />
                        <input
                            type="date"
                            value={fromDate}
                            onChange={(e) => setFromDate(e.target.value)}
                            title="From Date"
                            className="bg-transparent text-xs font-medium text-[var(--text-primary)] outline-none cursor-pointer"
                        />
                        <span className="text-[var(--text-muted)]">→</span>
                        <input
                            type="date"
                            value={toDate}
                            onChange={(e) => setToDate(e.target.value)}
                            title="To Date"
                            className="bg-transparent text-xs font-medium text-[var(--text-primary)] outline-none cursor-pointer"
                        />
                    </div>

                    {/* Active User Filter Chip */}
                    {userFilter && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#10B981]/15 border border-[#10B981]/30 px-3 py-1.5 text-xs font-bold text-[#059669] dark:text-[#34D399]">
                            <UserCheck size={13} />
                            <span>User: {userFilter.name}</span>
                            <button
                                type="button"
                                onClick={() => setUserFilter(null)}
                                className="ml-0.5 hover:text-rose-500 cursor-pointer"
                            >
                                <X size={13} />
                            </button>
                        </span>
                    )}

                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/25 bg-rose-500/10 px-3.5 h-9 text-xs font-bold text-rose-500 hover:bg-rose-500/15 transition-colors cursor-pointer ml-auto"
                        >
                            <RotateCcw size={12} />
                            <span>Clear Filters</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Audit Logs Data Grid */}
            <div className={`${COMMON_UI.bentoCard} p-5`}>
                <CommonDataGrid
                    gridId="jsa_audit_logs"
                    columns={columns}
                    data={logs}
                    loading={loading}
                    onRefresh={() => fetchLogs(page, limit)}
                    tableHeight="calc(100vh - 410px)"
                    pagination={{
                        meta,
                        onPageChange: (newPage) => {
                            setPage(newPage);
                            fetchLogs(newPage, limit);
                        },
                        onLimitChange: (newLimit) => {
                            setLimit(newLimit);
                            setPage(1);
                            fetchLogs(1, newLimit);
                        },
                    }}
                />
            </div>

            {/* Forensic Diff Slide-Over Drawer */}
            <SlideOverDrawer
                open={Boolean(selectedLog)}
                onClose={() => setSelectedLog(null)}
                title={selectedLog ? `${selectedLog.action} • ${selectedLog.module}` : "Log Details"}
                subtitle={
                    selectedLog
                        ? `${selectedLog.entityType} (${selectedLog.entityId || "No Entity ID"})`
                        : ""
                }
                icon={<Activity size={18} />}
                footer={
                    <button
                        type="button"
                        onClick={() => setSelectedLog(null)}
                        className={COMMON_UI.pillBtnPrimary}
                    >
                        Close Inspector
                    </button>
                }
            >
                {selectedLog && (
                    <div className="flex flex-col gap-5 text-xs">
                        {/* Metadata Grid */}
                        <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/60 p-3.5">
                            <div>
                                <span className="flex items-center gap-1 text-[10.5px] font-bold uppercase text-[var(--text-muted)]">
                                    <UserCheck size={11} /> Actor
                                </span>
                                <p className="mt-1 font-bold text-[var(--text-primary)] m-0">
                                    {selectedLog.performedByName || "System"}
                                </p>
                                <p className="text-[11px] text-[var(--text-muted)] m-0">
                                    {selectedLog.performedByEmail || "—"}
                                </p>
                            </div>

                            <div>
                                <span className="flex items-center gap-1 text-[10.5px] font-bold uppercase text-[var(--text-muted)]">
                                    <Clock size={11} /> Timestamp
                                </span>
                                <p className="mt-1 font-bold text-[var(--text-primary)] m-0">
                                    {formatDateTime(selectedLog.createdAt).date}
                                </p>
                                <p className="font-mono text-[11px] text-[var(--text-muted)] m-0">
                                    {formatDateTime(selectedLog.createdAt).time}
                                </p>
                            </div>

                            <div>
                                <span className="flex items-center gap-1 text-[10.5px] font-bold uppercase text-[var(--text-muted)]">
                                    <Globe size={11} /> IP Address
                                </span>
                                <p className="mt-1 font-mono font-semibold text-[var(--text-primary)] m-0">
                                    {selectedLog.ipAddress || "—"}
                                </p>
                            </div>

                            <div>
                                <span className="flex items-center gap-1 text-[10.5px] font-bold uppercase text-[var(--text-muted)]">
                                    <Hash size={11} /> Request ID
                                </span>
                                <p className="mt-1 font-mono text-[11px] truncate text-[var(--text-primary)] m-0">
                                    {selectedLog.requestId || "—"}
                                </p>
                            </div>

                            {selectedLog.userAgent && (
                                <div className="col-span-2 pt-2 border-t border-[var(--border-color)]">
                                    <span className="flex items-center gap-1 text-[10.5px] font-bold uppercase text-[var(--text-muted)]">
                                        <Monitor size={11} /> User Agent
                                    </span>
                                    <p className="mt-1 font-mono text-[10.5px] text-[var(--text-secondary)] break-all m-0">
                                        {selectedLog.userAgent}
                                    </p>
                                </div>
                            )}
                        </div>

                        {selectedLog.description && (
                            <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-3.5 py-2.5">
                                <span className="text-[10.5px] font-bold uppercase text-[var(--text-muted)]">
                                    Description
                                </span>
                                <p className="mt-0.5 font-medium text-[var(--text-primary)] m-0">
                                    {selectedLog.description}
                                </p>
                            </div>
                        )}

                        {/* Toggle Diff Table vs Raw JSON */}
                        <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1.5 font-bold text-[var(--text-primary)]">
                                <Layers size={14} className="text-[#10B981]" />
                                <span>Data Snapshot & Field Changes</span>
                            </span>

                            <button
                                type="button"
                                onClick={() => setShowRawJson((s) => !s)}
                                className="text-[11px] font-bold text-[#059669] dark:text-[#34D399] hover:underline cursor-pointer"
                            >
                                {showRawJson ? "View Field Table" : "View Raw JSON"}
                            </button>
                        </div>

                        {showRawJson ? (
                            <pre className="max-h-80 overflow-auto rounded-2xl border border-[var(--border-color)] bg-neutral-950 p-3.5 font-mono text-[11px] text-emerald-300">
                                {JSON.stringify(
                                    {
                                        oldValues: selectedLog.oldValues,
                                        newValues: selectedLog.newValues,
                                        changedFields: selectedLog.changedFields,
                                    },
                                    null,
                                    2
                                )}
                            </pre>
                        ) : diffKeys.length === 0 ? (
                            <p className="rounded-xl border border-dashed border-[var(--border-color)] py-6 text-center text-[var(--text-muted)] m-0">
                                No field-level payload recorded for this event.
                            </p>
                        ) : (
                            <div className="overflow-hidden rounded-2xl border border-[var(--border-color)]">
                                <table className="w-full border-collapse text-left text-[11.5px]">
                                    <thead>
                                        <tr className="bg-[var(--bg-subtle)] border-b border-[var(--border-color)] text-[10.5px] uppercase text-[var(--text-muted)]">
                                            <th className="px-3 py-2 font-bold">Field</th>
                                            <th className="px-3 py-2 font-bold">Before</th>
                                            <th className="px-3 py-2 font-bold">After</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[var(--border-color)]">
                                        {diffKeys.map((key) => {
                                            const oldVal = selectedLog.oldValues?.[key];
                                            const newVal = selectedLog.newValues?.[key];
                                            const isChanged = (selectedLog.changedFields || []).includes(key);
                                            return (
                                                <tr
                                                    key={key}
                                                    className={isChanged ? "bg-amber-500/8" : "bg-[var(--bg-card)]"}
                                                >
                                                    <td className="px-3 py-2 font-mono font-bold text-[var(--text-primary)]">
                                                        {key}
                                                    </td>
                                                    <td className="px-3 py-2 font-mono text-rose-500 break-all">
                                                        {selectedLog.oldValues ? renderValue(oldVal) : "—"}
                                                    </td>
                                                    <td className="px-3 py-2 font-mono text-[#059669] dark:text-[#34D399] break-all">
                                                        <span className="inline-flex items-center gap-1">
                                                            {selectedLog.oldValues && selectedLog.newValues && (
                                                                <ArrowRight size={10} className="shrink-0 opacity-60" />
                                                            )}
                                                            {selectedLog.newValues ? renderValue(newVal) : "—"}
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}
            </SlideOverDrawer>
        </div>
    );
};