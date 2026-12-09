import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check, ChevronDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight,
  Columns3, GripVertical, Pin, PinOff, RefreshCw, RotateCcw, Search,
} from "lucide-react";
import { COMMON_UI } from "@/theme/tokens";

export interface GridColumn<T = any> {
  key: string;
  title: string;
  accessor?: (row: T, index: number) => any;
  render?: (row: T, index: number) => React.ReactNode;
  width?: number;
  align?: "left" | "center" | "right";
  pinned?: boolean;
  locked?: boolean;
  defaultVisible?: boolean;
}

export interface GridPaginationMeta {
  page: number;
  limit: number;
  total?: number;
  totalRecords?: number;
  totalPages: number;
}

interface GridPrefs {
  order: string[];
  hiddenKeys: string[];
  pinnedKeys: string[];
  density: "compact" | "comfortable";
}

interface CommonDataGridProps<T extends Record<string, any>> {
  gridId: string;
  columns: GridColumn<T>[];
  data: T[];
  rowKey?: string;
  loading?: boolean;
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  searchPlaceholder?: string;
  onRefresh?: () => void;
  toolbarExtras?: React.ReactNode;
  enableSelection?: boolean;
  onBulkDelete?: (selectedIds: string[]) => void;
  pagination?: {
    meta: GridPaginationMeta;
    onPageChange: (page: number) => void;
    onLimitChange?: (limit: number) => void;
    pageSizeOptions?: number[];
    showQuickJump?: boolean;
  };
  hidePagination?: boolean;
  tableHeight?: string;
}

export function CommonDataGrid<T extends Record<string, any>>({
  gridId,
  columns,
  data,
  rowKey = "_id",
  loading = false,
  searchValue = "",
  onSearchChange,
  searchPlaceholder = "Search records...",
  onRefresh,
  toolbarExtras,
  enableSelection = false,
  onBulkDelete,
  pagination,
  hidePagination = false,
  tableHeight = "calc(100vh - 335px)",
}: CommonDataGridProps<T>) {
  const storageKey = `hmq_erp_grid_${gridId}`;
  const defaultOrder = useMemo(() => columns.map((c) => c.key), [columns]);
  const defaultOrderSignature = defaultOrder.join("|");
  const defaultHidden = useMemo(() => columns.filter((c) => c.defaultVisible === false).map((c) => c.key), [columns]);
  const defaultPinned = useMemo(() => columns.filter((c) => c.pinned).map((c) => c.key), [columns]);

  const readPrefsFromStorage = useCallback(
    (key: string): GridPrefs => {
      try {
        const raw = localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw);
          const savedOrder: string[] = Array.isArray(parsed.order) ? parsed.order : [];
          if (defaultOrder.length === 0) {
            return {
              order: savedOrder,
              hiddenKeys: parsed.hiddenKeys || defaultHidden,
              pinnedKeys: parsed.pinnedKeys || defaultPinned,
              density: parsed.density === "compact" ? "compact" : "comfortable",
            };
          }
          const savedSet = new Set(savedOrder);
          return {
            order: [...savedOrder.filter((k) => defaultOrder.includes(k)), ...defaultOrder.filter((k) => !savedSet.has(k))],
            hiddenKeys: Array.isArray(parsed.hiddenKeys) ? parsed.hiddenKeys.filter((k: string) => defaultOrder.includes(k)) : defaultHidden,
            pinnedKeys: Array.isArray(parsed.pinnedKeys) ? parsed.pinnedKeys.filter((k: string) => defaultOrder.includes(k)) : defaultPinned,
            density: parsed.density === "compact" ? "compact" : "comfortable",
          };
        }
      } catch {}
      return { order: defaultOrder, hiddenKeys: defaultHidden, pinnedKeys: defaultPinned, density: "comfortable" };
    },
    [defaultOrder, defaultHidden, defaultPinned]
  );

  const [prefs, setPrefs] = useState<GridPrefs>(() => readPrefsFromStorage(storageKey));
  const loadedGridRef = useRef<string>(storageKey);

  useEffect(() => {
    const fresh = readPrefsFromStorage(storageKey);
    loadedGridRef.current = storageKey;
    setPrefs(fresh);
  }, [storageKey, defaultOrderSignature, readPrefsFromStorage]);

  useEffect(() => {
    if (loadedGridRef.current !== storageKey || columns.length === 0) return;
    localStorage.setItem(storageKey, JSON.stringify(prefs));
  }, [prefs, storageKey, columns.length]);

  const [popoverOpen, setPopoverOpen] = useState(false);
  const [colSearch, setColSearch] = useState("");
  const [draggedKey, setDraggedKey] = useState<string | null>(null);
  const [overKey, setOverKey] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [clientPage, setClientPage] = useState(1);
  const [clientLimit, setClientLimit] = useState(10);
  const [limitOpen, setLimitOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const limitDropdownRef = useRef<HTMLDivElement>(null);

  const isServerPaginated = Boolean(pagination);
  const activePage = isServerPaginated ? pagination!.meta.page || 1 : clientPage;
  const activeLimit = isServerPaginated ? pagination!.meta.limit || 10 : clientLimit;
  const activeTotal = isServerPaginated ? pagination!.meta.totalRecords ?? pagination!.meta.total ?? data.length : data.length;
  const activeTotalPages = Math.max(1, isServerPaginated ? pagination!.meta.totalPages || Math.ceil(activeTotal / activeLimit) || 1 : Math.ceil(activeTotal / activeLimit) || 1);
  const pageSizeOptions = pagination?.pageSizeOptions || [5, 10, 20, 50, 100];
  const showQuickJump = pagination?.showQuickJump ?? true;
  const [jumpInput, setJumpInput] = useState(String(activePage));

  useEffect(() => setJumpInput(String(activePage)), [activePage]);
  useEffect(() => { if (!isServerPaginated) setClientPage(1); }, [data.length, searchValue, isServerPaginated]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) setPopoverOpen(false);
      if (limitDropdownRef.current && !limitDropdownRef.current.contains(e.target as Node)) setLimitOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const prevPageRef = useRef<number>(activePage);
  const pageDirection = activePage >= prevPageRef.current ? 1 : -1;
  useEffect(() => { prevPageRef.current = activePage; }, [activePage]);

  const handlePageChange = (newPage: number) => {
    const clamped = Math.max(1, Math.min(activeTotalPages, newPage));
    if (isServerPaginated) pagination!.onPageChange(clamped);
    else setClientPage(clamped);
  };

  const handleLimitChange = (newLimit: number) => {
    if (isServerPaginated) pagination!.onLimitChange?.(newLimit);
    else { setClientLimit(newLimit); setClientPage(1); }
  };

  const reorderColumns = useCallback((fromKey: string, toKey: string) => {
    if (!fromKey || !toKey || fromKey === toKey) return;
    setPrefs((prev) => {
      const next = [...prev.order];
      const fromIdx = next.indexOf(fromKey);
      const toIdx = next.indexOf(toKey);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const [item] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, item);
      const isTargetPinned = prev.pinnedKeys.includes(toKey);
      let nextPinned = prev.pinnedKeys.filter((k) => k !== fromKey);
      if (isTargetPinned) nextPinned = [...nextPinned, fromKey];
      return { ...prev, order: next, pinnedKeys: nextPinned };
    });
  }, []);

  const toggleVisibility = useCallback((key: string) => {
    setPrefs((prev) => ({
      ...prev,
      hiddenKeys: prev.hiddenKeys.includes(key) ? prev.hiddenKeys.filter((k) => k !== key) : [...prev.hiddenKeys, key],
    }));
  }, []);

  const togglePin = useCallback((key: string) => {
    setPrefs((prev) => ({
      ...prev,
      pinnedKeys: prev.pinnedKeys.includes(key) ? prev.pinnedKeys.filter((k) => k !== key) : [...prev.pinnedKeys, key],
    }));
  }, []);

  const resetPrefs = useCallback(() => {
    setPrefs({ order: defaultOrder, hiddenKeys: defaultHidden, pinnedKeys: defaultPinned, density: "comfortable" });
    localStorage.removeItem(storageKey);
  }, [defaultOrder, defaultHidden, defaultPinned, storageKey]);

  const orderedColumns = useMemo(() => {
    const map = new Map(columns.map((c) => [c.key, c]));
    const ordered = prefs.order.map((k) => map.get(k)).filter(Boolean) as GridColumn<T>[];
    return ordered.length === 0 && columns.length > 0 ? columns : ordered;
  }, [columns, prefs.order]);

  const visibleColumns = useMemo(() => {
    const visible = orderedColumns.filter((c) => c.locked || !prefs.hiddenKeys.includes(c.key));
    const pinned = visible.filter((c) => prefs.pinnedKeys.includes(c.key));
    const unpinned = visible.filter((c) => !prefs.pinnedKeys.includes(c.key));
    return [...pinned, ...unpinned];
  }, [orderedColumns, prefs.hiddenKeys, prefs.pinnedKeys]);

  const stickyLeftOffsets = useMemo(() => {
    const offsets: Record<string, number> = {};
    let currentLeft = enableSelection ? 44 : 0;
    for (const col of visibleColumns) {
      if (prefs.pinnedKeys.includes(col.key)) {
        offsets[col.key] = currentLeft;
        currentLeft += col.width || 160;
      }
    }
    return offsets;
  }, [visibleColumns, prefs.pinnedKeys, enableSelection]);

  const paginatedRows = useMemo(() => {
    if (isServerPaginated || hidePagination) return data;
    const start = (activePage - 1) * activeLimit;
    return data.slice(start, start + activeLimit);
  }, [data, activePage, activeLimit, isServerPaginated, hidePagination]);

  const allCurrentSelected = paginatedRows.length > 0 && paginatedRows.every((r) => selectedIds.includes(String(r[rowKey])));
  const toggleSelectAll = () => {
    if (allCurrentSelected) {
      const currentSet = new Set(paginatedRows.map((r) => String(r[rowKey])));
      setSelectedIds((prev) => prev.filter((id) => !currentSet.has(id)));
    } else {
      setSelectedIds(Array.from(new Set([...selectedIds, ...paginatedRows.map((r) => String(r[rowKey]))])));
    }
  };
  const toggleRowSelect = (id: string) => setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const getPageNumbers = (): (number | "...")[] => {
    if (activeTotalPages <= 7) return Array.from({ length: activeTotalPages }, (_, i) => i + 1);
    if (activePage <= 3) return [1, 2, 3, 4, "...", activeTotalPages];
    if (activePage >= activeTotalPages - 2) return [1, "...", activeTotalPages - 3, activeTotalPages - 2, activeTotalPages - 1, activeTotalPages];
    return [1, "...", activePage - 1, activePage, activePage + 1, "...", activeTotalPages];
  };

  const handleQuickJump = (e: React.FormEvent) => {
    e.preventDefault();
    const target = Number(jumpInput);
    if (!Number.isNaN(target) && target >= 1 && target <= activeTotalPages && target !== activePage) handlePageChange(target);
    else setJumpInput(String(activePage));
  };

  const rowPadClass = prefs.density === "compact" ? "py-2.5" : "py-3.5";
  const iconBtnClass = "inline-flex items-center justify-center h-8 w-8 rounded-full border border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[#10B981]/50 hover:bg-[#10B981]/10 hover:text-[#059669] dark:hover:text-[#34D399] disabled:opacity-35 disabled:pointer-events-none transition-all cursor-pointer active:scale-95";
  const startRecord = activeTotal === 0 ? 0 : (activePage - 1) * activeLimit + 1;
  const endRecord = Math.min(activePage * activeLimit, activeTotal);
  const canChangeLimit = !isServerPaginated || Boolean(pagination?.onLimitChange);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {onSearchChange && (
            <div className="relative w-72">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                value={searchValue}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full rounded-full border border-[var(--border-color)] bg-[var(--bg-subtle)]/80 focus:bg-[var(--bg-card)] pl-9 pr-4 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/15 transition-all"
              />
            </div>
          )}
          {toolbarExtras}
        </div>

        <div className="flex items-center gap-2">
          {onRefresh && (
            <button type="button" onClick={onRefresh} title="Refresh dataset" className={COMMON_UI.pillBtnGhost}>
              <RefreshCw size={14} className={loading ? "animate-spin text-[#10B981]" : ""} />
            </button>
          )}
          <div className="relative" ref={popoverRef}>
            <button type="button" onClick={() => setPopoverOpen((o) => !o)} className={COMMON_UI.pillBtnGhost}>
              <Columns3 size={14} className="text-[#10B981]" />
              <span>Columns ({visibleColumns.length}/{columns.length})</span>
            </button>
            <AnimatePresence>
              {popoverOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  className="absolute right-0 mt-2 w-72 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-3.5 shadow-2xl z-40"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-[var(--text-primary)]">Customize & Pin Columns</span>
                    <button type="button" onClick={resetPrefs} className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#059669] dark:text-[#34D399] hover:underline cursor-pointer">
                      <RotateCcw size={11} /> Reset
                    </button>
                  </div>
                  <input type="text" value={colSearch} onChange={(e) => setColSearch(e.target.value)} placeholder="Find column..." className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-xs mb-2 outline-none focus:border-[#10B981]" />
                  <div className="max-h-60 overflow-y-auto flex flex-col gap-1 pr-1">
                    {orderedColumns.filter((c) => c.title.toLowerCase().includes(colSearch.toLowerCase())).map((col) => {
                      const isVis = col.locked || !prefs.hiddenKeys.includes(col.key);
                      const isPin = prefs.pinnedKeys.includes(col.key);
                      return (
                        <div
                          key={col.key}
                          draggable
                          onDragStart={() => setDraggedKey(col.key)}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={() => { if (draggedKey) reorderColumns(draggedKey, col.key); setDraggedKey(null); }}
                          className="flex items-center justify-between px-2 py-1.5 rounded-xl bg-[var(--bg-subtle)]/75 hover:bg-[var(--bg-subtle)] text-xs cursor-grab"
                        >
                          <label className="flex items-center gap-2 cursor-pointer select-none">
                            <GripVertical size={13} className="text-[var(--text-muted)]" />
                            <input type="checkbox" checked={isVis} disabled={col.locked} onChange={() => toggleVisibility(col.key)} className="accent-[#10B981] rounded cursor-pointer" />
                            <span className="font-medium text-[var(--text-primary)]">{col.title}</span>
                          </label>
                          <button type="button" onClick={() => togglePin(col.key)} className="p-1 rounded-lg hover:bg-[var(--bg-card)] cursor-pointer">
                            {isPin ? <Pin size={12} className="text-[#10B981]" /> : <PinOff size={12} className="text-[var(--text-muted)]" />}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div style={{ height: tableHeight, minHeight: "340px" }} className="w-full overflow-auto rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] shadow-[0_2px_12px_-2px_rgba(16,185,129,0.06)] flex flex-col justify-between">
        <table className="w-full border-collapse text-left">
          <thead className="sticky top-0 z-20 bg-[var(--grid-header)] shadow-[0_2px_0_0_rgba(16,185,129,0.28)]">
            <tr>
              {enableSelection && (
                <th className="sticky left-0 z-30 w-11 px-3.5 py-3.5 bg-[var(--grid-header)]">
                  <input type="checkbox" checked={allCurrentSelected} onChange={toggleSelectAll} className="accent-[#10B981] w-3.5 h-3.5 rounded cursor-pointer" />
                </th>
              )}
              {visibleColumns.map((col) => {
                const isPinned = prefs.pinnedKeys.includes(col.key);
                const leftOffset = stickyLeftOffsets[col.key];
                return (
                  <th
                    key={col.key}
                    draggable
                    onDragStart={() => setDraggedKey(col.key)}
                    onDragOver={(e) => { e.preventDefault(); if (draggedKey && draggedKey !== col.key) setOverKey(col.key); }}
                    onDragLeave={() => { if (overKey === col.key) setOverKey(null); }}
                    onDrop={(e) => { e.preventDefault(); if (draggedKey) reorderColumns(draggedKey, col.key); setDraggedKey(null); setOverKey(null); }}
                    onDragEnd={() => { setDraggedKey(null); setOverKey(null); }}
                    style={{ minWidth: col.width || 150, left: isPinned ? leftOffset : undefined }}
                    className={`group px-3.5 py-3.5 text-[11px] font-bold uppercase tracking-[0.06em] text-[#065F46] dark:text-[#A7F3D0] bg-[var(--grid-header)] select-none cursor-grab whitespace-nowrap transition-colors ${isPinned ? "sticky z-30 shadow-[2px_0_8px_-2px_rgba(16,185,129,0.12)]" : ""} ${draggedKey === col.key ? "crm-th-dragging" : ""} ${overKey === col.key ? "crm-th-over" : ""}`}
                  >
                    <div className={`inline-flex items-center gap-1.5 ${col.align === "center" ? "justify-center w-full" : col.align === "right" ? "justify-end w-full" : ""}`}>
                      <GripVertical size={12} className="text-[#10B981]/60 group-hover:text-[#10B981] shrink-0 transition-colors" />
                      <span>{col.title}</span>
                      {isPinned && <Pin size={10} className="text-[#10B981]" />}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--border-color)] text-[13px]">
            {loading ? (
              Array.from({ length: 6 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  {visibleColumns.map((col) => (
                    <td key={col.key} className="px-3.5 py-3.5"><div className="h-4 w-3/4 rounded-md bg-[var(--bg-subtle)]" /></td>
                  ))}
                </tr>
              ))
            ) : paginatedRows.length === 0 ? (
              <tr>
                <td colSpan={visibleColumns.length + (enableSelection ? 1 : 0)} className="py-16 text-center text-sm text-[var(--text-muted)]">No matching records found.</td>
              </tr>
            ) : (
              paginatedRows.map((row, rowIdx) => {
                const id = String(row[rowKey] ?? rowIdx);
                const isSelected = selectedIds.includes(id);
                const isEven = rowIdx % 2 === 1;
                const serialNumber = (activePage - 1) * activeLimit + rowIdx + 1;
                return (
                  <motion.tr
                    key={`${activePage}-${id}`}
                    initial={{ opacity: 0, x: pageDirection * 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ type: "spring", stiffness: 380, damping: 30, delay: Math.min(rowIdx * 0.014, 0.16) }}
                    className={`group transition-colors hover:bg-[var(--grid-hover)] ${isSelected ? "bg-emerald-500/10" : isEven ? "bg-[var(--bg-subtle)]/35" : "bg-[var(--bg-card)]"}`}
                  >
                    {enableSelection && (
                      <td className={`sticky left-0 z-10 px-3.5 ${rowPadClass} bg-inherit`}>
                        <input type="checkbox" checked={isSelected} onChange={() => toggleRowSelect(id)} className="accent-[#10B981] w-3.5 h-3.5 rounded cursor-pointer" />
                      </td>
                    )}
                    {visibleColumns.map((col, colIdx) => {
                      const isPinned = prefs.pinnedKeys.includes(col.key);
                      const leftOffset = stickyLeftOffsets[col.key];
                      const cellContent = col.render ? col.render(row, rowIdx) : col.accessor ? col.accessor(row, rowIdx) : col.key === "srNo" ? String(serialNumber).padStart(2, "0") : row[col.key] ?? "—";
                      return (
                        <td
                          key={col.key}
                          style={{ left: isPinned ? leftOffset : undefined }}
                          className={`relative px-3.5 ${rowPadClass} text-[var(--text-primary)] ${isPinned ? "sticky z-10 bg-inherit shadow-[2px_0_8px_-2px_rgba(0,0,0,0.05)]" : ""} ${col.align === "center" ? "text-center" : col.align === "right" ? "text-right" : ""}`}
                        >
                          {colIdx === 0 && !enableSelection && (
                            <span className="pointer-events-none absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-[#10B981] opacity-0 group-hover:opacity-100 transition-opacity duration-150" />
                          )}
                          {cellContent}
                        </td>
                      );
                    })}
                  </motion.tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {!hidePagination && activeTotal > 0 && (
        <div className="flex flex-col lg:flex-row items-center justify-between gap-3.5 pt-3 border-t border-[var(--border-color)] shrink-0">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-subtle)]/90 border border-[var(--border-color)] px-3.5 py-1.5 text-[var(--text-secondary)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
              <span>Showing <strong>{startRecord}–{endRecord}</strong> of <strong>{activeTotal}</strong></span>
            </div>
            {canChangeLimit && (
              <div className="relative" ref={limitDropdownRef}>
                <button type="button" onClick={() => setLimitOpen((o) => !o)} className="inline-flex items-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--bg-card)] px-3.5 py-1.5 text-xs font-semibold cursor-pointer">
                  <span className="text-[var(--text-muted)]">Rows:</span>
                  <span className="font-bold text-[#059669] dark:text-[#34D399]">{activeLimit}</span>
                  <ChevronDown size={13} />
                </button>
                {limitOpen && (
                  <div className="absolute bottom-full left-0 mb-2 w-36 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-1.5 shadow-xl z-40">
                    {pageSizeOptions.map((size) => (
                      <button key={size} type="button" onClick={() => { handleLimitChange(size); setLimitOpen(false); }} className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${size === activeLimit ? "bg-[#10B981]/15 text-[#059669] font-bold" : "hover:bg-[var(--bg-subtle)]"}`}>
                        <span>{size} / page</span>
                        {size === activeLimit && <Check size={13} className="text-[#10B981]" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <div className="inline-flex items-center gap-1">
              <button type="button" disabled={activePage <= 1} onClick={() => handlePageChange(1)} className={iconBtnClass}><ChevronsLeft size={14} /></button>
              <button type="button" disabled={activePage <= 1} onClick={() => handlePageChange(activePage - 1)} className={iconBtnClass}><ChevronLeft size={14} /></button>
              <div className="relative inline-flex items-center gap-1 rounded-full border border-[var(--border-color)] bg-[var(--bg-subtle)]/75 p-1 mx-0.5">
                {getPageNumbers().map((item, idx) =>
                  item === "..." ? <span key={`ellipsis-${idx}`} className="px-2 text-xs font-bold text-[var(--text-muted)]">•••</span> : (
                    <button key={item} type="button" onClick={() => handlePageChange(item)} className={`relative h-7 min-w-[28px] px-2.5 rounded-full text-xs font-bold cursor-pointer ${activePage === item ? "text-white bg-[#10B981]" : "text-[var(--text-secondary)]"}`}>
                      {item}
                    </button>
                  )
                )}
              </div>
              <button type="button" disabled={activePage >= activeTotalPages} onClick={() => handlePageChange(activePage + 1)} className={iconBtnClass}><ChevronRight size={14} /></button>
              <button type="button" disabled={activePage >= activeTotalPages} onClick={() => handlePageChange(activeTotalPages)} className={iconBtnClass}><ChevronsRight size={14} /></button>
            </div>
            {showQuickJump && activeTotalPages > 1 && (
              <form onSubmit={handleQuickJump} className="hidden sm:inline-flex items-center gap-1.5 pl-2 border-l border-[var(--border-color)] text-xs text-[var(--text-muted)]">
                <span>Go to</span>
                <input type="text" inputMode="numeric" value={jumpInput} onChange={(e) => setJumpInput(e.target.value.replace(/\D/g, ""))} onBlur={handleQuickJump} className="w-11 h-7 rounded-full border border-[var(--border-color)] bg-[var(--bg-card)] text-center text-xs font-bold" />
                <span>/ {activeTotalPages}</span>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
