import React, { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import api from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import { PageHeader } from "@/components/PageHeader";
import { GridColumn, CommonDataGrid } from "@/components/CommonDataGrid";
import { CodePill } from "@/components/CodePill";
import { SlideOverDrawer } from "@/components/SlideOverDrawer";
import { COMMON_UI } from "@/theme/tokens";

export const PlantMastersPage: React.FC = () => {
  const toast = useToast();
  const [tab, setTab] = useState<"machines" | "sole-products" | "colours" | "die-moulds">("machines");
  const [rows, setRows] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState<any>({ name: "", capacityPerShift: 1200, soleType: "EVA Phylon", hexCode: "#111827", compatibleProduct: "", sizeLabel: "6-10" });

  const loadData = async () => {
    setLoading(true);
    try {
      const [res, pRes] = await Promise.all([
        api.get(`/erp/masters/${tab}`, { params: { limit: 100 } }),
        api.get("/erp/masters/sole-products", { params: { limit: 100 } }),
      ]);
      setRows(res.data?.data || []);
      setProducts(pRes.data?.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [tab]);

  const columns: GridColumn[] = [
    { key: "code", title: "Code", width: 140, pinned: true, locked: true, render: (r) => <CodePill code={r.code} /> },
    { key: "name", title: "Name", width: 240, render: (r) => <strong>{r.name}</strong> },
    {
      key: "details", title: "Specifications", width: 280,
      render: (r) => tab === "machines" ? `Shift Capacity: ${r.capacityPerShift} ${r.capacityUnit}`
        : tab === "sole-products" ? `Type: ${r.soleType} | FG Stock: ${r.finishedStock} pairs`
        : tab === "colours" ? `Hex: ${r.hexCode}`
        : `Compatible Sole: ${r.compatibleProduct?.name || "—"} | Size: ${r.sizeLabel}`,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="ENGINEERING & PLANT CATALOG"
        title="Machines, Sole Products, Colours & Die/Moulds"
        description="Configure production machinery capacities, sole BOMs, colours, and product-compatible moulds."
        actions={<button type="button" onClick={() => setDrawerOpen(true)} className={COMMON_UI.pillBtnPrimary}><Plus size={15} /> Add Record</button>}
      />

      <div className="flex flex-wrap gap-2">
        {(["machines", "sole-products", "colours", "die-moulds"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={tab === t ? COMMON_UI.pillBtnPrimary : COMMON_UI.pillBtnGhost}
          >
            {t.replace("-", " ").toUpperCase()}
          </button>
        ))}
      </div>

      <CommonDataGrid gridId={`hmq_master_${tab}`} columns={columns} data={rows} loading={loading} onRefresh={loadData} />

      <SlideOverDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title={`Add ${tab.toUpperCase()}`}>
        <form onSubmit={async (e) => { e.preventDefault(); await api.post(`/erp/masters/${tab}`, form); toast.success("Master record saved"); setDrawerOpen(false); loadData(); }} className="flex flex-col gap-4">
          <div><label className="block text-xs font-bold mb-1">Name *</label><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={COMMON_UI.inputBase} /></div>
          {tab === "machines" && <div><label className="block text-xs font-bold mb-1">Capacity Per Shift (Pairs)</label><input type="number" value={form.capacityPerShift} onChange={(e) => setForm({ ...form, capacityPerShift: Number(e.target.value) })} className={COMMON_UI.inputBase} /></div>}
          {tab === "sole-products" && <div><label className="block text-xs font-bold mb-1">Sole Type</label><input value={form.soleType} onChange={(e) => setForm({ ...form, soleType: e.target.value })} className={COMMON_UI.inputBase} /></div>}
          {tab === "die-moulds" && (
            <div>
              <label className="block text-xs font-bold mb-1">Compatible Sole Product *</label>
              <select required value={form.compatibleProduct} onChange={(e) => setForm({ ...form, compatibleProduct: e.target.value })} className={COMMON_UI.inputBase}>
                <option value="">Select Sole Product</option>
                {products.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
              </select>
            </div>
          )}
          <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border-color)]">
            <button type="button" onClick={() => setDrawerOpen(false)} className={COMMON_UI.pillBtnGhost}>Cancel</button>
            <button type="submit" className={COMMON_UI.pillBtnPrimary}>Save</button>
          </div>
        </form>
      </SlideOverDrawer>
    </div>
  );
};
