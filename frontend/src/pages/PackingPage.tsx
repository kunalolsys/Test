import React, { useEffect, useState } from "react";
import { PackageCheck, Plus } from "lucide-react";
import api from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import { useAuth } from "@/context/AuthContext";
import { PageHeader } from "@/components/PageHeader";
import { GridColumn, CommonDataGrid } from "@/components/CommonDataGrid";
import { CodePill } from "@/components/CodePill";
import { SlideOverDrawer } from "@/components/SlideOverDrawer";
import { COMMON_UI } from "@/theme/tokens";

export const PackingPage: React.FC = () => {
  const toast = useToast();
  const { hasPermission } = useAuth();
  const [entries, setEntries] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [jobCards, setJobCards] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState({ order: "", jobCard: "", packType: "Carton", packedQty: 200, remarks: "" });

  const loadData = async () => {
    setLoading(true);
    try {
      const [pRes, oRes, jcRes] = await Promise.all([
        api.get("/erp/packing", { params: { limit: 100 } }),
        api.get("/erp/customer-orders", { params: { limit: 100 } }),
        api.get("/erp/job-cards", { params: { limit: 100 } }),
      ]);
      setEntries(pRes.data?.data || []);
      setOrders(oRes.data?.data || []);
      setJobCards(jcRes.data?.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const columns: GridColumn[] = [
    { key: "packNumber", title: "Pack ID", width: 140, pinned: true, locked: true, render: (r) => <CodePill code={r.packNumber} /> },
    { key: "order", title: "Order & Sole", width: 220, render: (r) => <div><div className="font-bold">{r.order?.orderNumber} — {r.order?.customerName}</div><div className="text-[11px] text-[var(--text-muted)]">{r.order?.soleProduct?.name}</div></div> },
    { key: "jobCard", title: "Job Card", width: 140, render: (r) => r.jobCard?.jobCardNumber },
    { key: "packedQty", title: "Packed Pairs & Type", width: 170, render: (r) => <strong>{r.packedQty} Pairs ({r.packType})</strong> },
    { key: "status", title: "Status", width: 130, render: (r) => <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${r.status === "Posted" ? "bg-emerald-500/15 text-emerald-600" : "bg-amber-500/15 text-amber-700"}`}>{r.status}</span> },
    {
      key: "actions", title: "FG Stock Approval", width: 180, align: "right",
      render: (r) => r.status !== "Posted" && hasPermission("packing.post") ? (
        <button type="button" onClick={async () => { await api.post(`/erp/packing/${r._id}/post`); toast.success("Finished Goods stock updated"); loadData(); }} className={COMMON_UI.pillBtnPrimary}>
          <PackageCheck size={13} /> Approve & Post FG
        </button>
      ) : null,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="PACKING & FINISHED GOODS"
        title="Packing Entries & FG Stock Update"
        description="Link packed cartons/bags to Job Cards and Orders; posting updates Finished Goods stock for dispatch."
        actions={hasPermission("packing.create") && <button type="button" onClick={() => setDrawerOpen(true)} className={COMMON_UI.pillBtnPrimary}><Plus size={15} /> New Packing Entry</button>}
      />
      <CommonDataGrid gridId="hmq_packing" columns={columns} data={entries} loading={loading} onRefresh={loadData} />

      <SlideOverDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Record Packed Soles">
        <form onSubmit={async (e) => { e.preventDefault(); await api.post("/erp/packing", form); toast.success("Packing entry saved"); setDrawerOpen(false); loadData(); }} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-bold mb-1">Customer Order *</label>
            <select required value={form.order} onChange={(e) => setForm({ ...form, order: e.target.value })} className={COMMON_UI.inputBase}>
              <option value="">Select Order</option>
              {orders.map((o) => <option key={o._id} value={o._id}>{o.orderNumber} — {o.customerName} (Prod: {o.producedQty} / Packed: {o.packedQty})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Source Job Card *</label>
            <select required value={form.jobCard} onChange={(e) => setForm({ ...form, jobCard: e.target.value })} className={COMMON_UI.inputBase}>
              <option value="">Select Job Card</option>
              {jobCards.map((j) => <option key={j._id} value={j._id}>{j.jobCardNumber} (Good: {j.goodQty})</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs font-bold mb-1">Pack Type</label><select value={form.packType} onChange={(e) => setForm({ ...form, packType: e.target.value })} className={COMMON_UI.inputBase}><option>Carton</option><option>Bag</option><option>Bundle</option></select></div>
            <div><label className="block text-xs font-bold mb-1">Packed Pairs *</label><input type="number" required value={form.packedQty} onChange={(e) => setForm({ ...form, packedQty: Number(e.target.value) })} className={COMMON_UI.inputBase} /></div>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border-color)]">
            <button type="button" onClick={() => setDrawerOpen(false)} className={COMMON_UI.pillBtnGhost}>Cancel</button>
            <button type="submit" className={COMMON_UI.pillBtnPrimary}>Submit Packing</button>
          </div>
        </form>
      </SlideOverDrawer>
    </div>
  );
};
