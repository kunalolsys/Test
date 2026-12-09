import React, { useEffect, useState } from "react";
import { Download, Plus, Upload } from "lucide-react";
import api from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import { useAuth } from "@/context/AuthContext";
import { PageHeader } from "@/components/PageHeader";
import { GridColumn, CommonDataGrid } from "@/components/CommonDataGrid";
import { CodePill } from "@/components/CodePill";
import { SlideOverDrawer } from "@/components/SlideOverDrawer";
import { COMMON_UI } from "@/theme/tokens";

export const RawMaterialsPage: React.FC = () => {
  const toast = useToast();
  const { hasPermission } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState({
    code: "", name: "", category: "EVA compound", unit: "KG",
    minStock: 100, reorderLevel: 300, maxStock: 2000, currentStock: 0, avgRate: 0, rackLocation: "",
  });

  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await api.get("/inventory/raw-materials", { params: { limit: 200, search: search || undefined } });
      setItems(res.data?.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchItems(); }, [search]);

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await api.post("/inventory/raw-materials/import", fd);
      toast.success(`Imported ${res.data?.data?.inserted || 0} materials`);
      fetchItems();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Import failed");
    }
    e.target.value = "";
  };

  const handleExport = async () => {
    const res = await api.get("/erp/reports/export/stock-summary", { responseType: "blob" });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement("a");
    a.href = url;
    a.download = "HMQ_Raw_Material_Stock.xlsx";
    a.click();
  };

  const columns: GridColumn[] = [
    { key: "code", title: "Material Code", width: 135, pinned: true, locked: true, render: (r) => <CodePill code={r.code} /> },
    { key: "name", title: "Material Name", width: 240, render: (r) => <span className="font-bold">{r.name}</span> },
    { key: "category", title: "Category", width: 150 },
    { key: "currentStock", title: "Available Stock", width: 150, render: (r) => <span className="font-extrabold">{r.currentStock} {r.unit}</span> },
    {
      key: "alertStatus", title: "Stock Health", width: 150,
      render: (r) => {
        if (r.currentStock <= r.minStock) return <span className="px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-600 text-[11px] font-extrabold">CRITICAL STOCK</span>;
        if (r.currentStock <= r.reorderLevel) return <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700 text-[11px] font-extrabold">LOW STOCK</span>;
        return <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 text-[11px] font-bold">HEALTHY</span>;
      },
    },
    { key: "minStock", title: "Min / Reorder", width: 140, render: (r) => `${r.minStock} / ${r.reorderLevel}` },
    { key: "avgRate", title: "Avg Rate", width: 110, render: (r) => `₹${r.avgRate}` },
    { key: "rackLocation", title: "Rack", width: 110 },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="INVENTORY MASTER"
        title="Raw Material Master & Stock Alerts"
        description="Manage EVA compounds, rubber, chemicals, pigments, and packing materials with automatic Low & Critical stock alerts."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {hasPermission("raw-materials.import") && (
              <label className={COMMON_UI.pillBtnGhost}>
                <Upload size={14} className="text-[#10B981]" />
                <span>Import Excel/CSV</span>
                <input type="file" accept=".xlsx,.xls,.csv" onChange={handleImport} className="hidden" />
              </label>
            )}
            {hasPermission("raw-materials.export") && (
              <button type="button" onClick={handleExport} className={COMMON_UI.pillBtnGhost}><Download size={14} /> Export</button>
            )}
            {hasPermission("raw-materials.create") && (
              <button type="button" onClick={() => setDrawerOpen(true)} className={COMMON_UI.pillBtnPrimary}><Plus size={15} /> Add Material</button>
            )}
          </div>
        }
      />

      <CommonDataGrid gridId="hmq_raw_materials" columns={columns} data={items} loading={loading} searchValue={search} onSearchChange={setSearch} onRefresh={fetchItems} />

      <SlideOverDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Add Raw Material">
        <form onSubmit={async (e) => { e.preventDefault(); await api.post("/inventory/raw-materials", form); toast.success("Added"); setDrawerOpen(false); fetchItems(); }} className="flex flex-col gap-4">
          <div><label className="block text-xs font-bold mb-1">Material Name *</label><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={COMMON_UI.inputBase} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Category *</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={COMMON_UI.inputBase}>
                <option>EVA compound</option><option>rubber compound</option><option>chemical</option><option>pigment/colour</option><option>packing material</option><option>feed/other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Unit *</label>
              <select value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className={COMMON_UI.inputBase}>
                <option>KG</option><option>gram</option><option>bag</option><option>drum</option><option>packet</option>
              </select>
            </div>
            <div><label className="block text-xs font-bold mb-1">Min Stock (Critical)</label><input type="number" value={form.minStock} onChange={(e) => setForm({ ...form, minStock: Number(e.target.value) })} className={COMMON_UI.inputBase} /></div>
            <div><label className="block text-xs font-bold mb-1">Reorder Level (Low)</label><input type="number" value={form.reorderLevel} onChange={(e) => setForm({ ...form, reorderLevel: Number(e.target.value) })} className={COMMON_UI.inputBase} /></div>
            <div><label className="block text-xs font-bold mb-1">Opening Stock</label><input type="number" value={form.currentStock} onChange={(e) => setForm({ ...form, currentStock: Number(e.target.value) })} className={COMMON_UI.inputBase} /></div>
            <div><label className="block text-xs font-bold mb-1">Rate (₹)</label><input type="number" value={form.avgRate} onChange={(e) => setForm({ ...form, avgRate: Number(e.target.value) })} className={COMMON_UI.inputBase} /></div>
            <div className="col-span-2"><label className="block text-xs font-bold mb-1">Rack / Location</label><input value={form.rackLocation} onChange={(e) => setForm({ ...form, rackLocation: e.target.value })} className={COMMON_UI.inputBase} /></div>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border-color)]">
            <button type="button" onClick={() => setDrawerOpen(false)} className={COMMON_UI.pillBtnGhost}>Cancel</button>
            <button type="submit" className={COMMON_UI.pillBtnPrimary}>Save Material</button>
          </div>
        </form>
      </SlideOverDrawer>
    </div>
  );
};
