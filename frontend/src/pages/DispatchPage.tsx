import React, { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import api from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import { useAuth } from "@/context/AuthContext";
import { PageHeader } from "@/components/PageHeader";
import { GridColumn, CommonDataGrid } from "@/components/CommonDataGrid";
import { CodePill } from "@/components/CodePill";
import { SlideOverDrawer } from "@/components/SlideOverDrawer";
import { COMMON_UI } from "@/theme/tokens";

export const DispatchPage: React.FC = () => {
  const toast = useToast();
  const { hasPermission } = useAuth();
  const [dispatches, setDispatches] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState({ order: "", dispatchedQty: 200, vehicleNumber: "", transporterName: "", lrNumber: "", remarks: "" });

  const loadData = async () => {
    setLoading(true);
    try {
      const [dRes, oRes] = await Promise.all([
        api.get("/erp/dispatch", { params: { limit: 100 } }),
        api.get("/erp/customer-orders", { params: { status: "Approved", limit: 100 } }),
      ]);
      setDispatches(dRes.data?.data || []);
      setOrders(oRes.data?.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const columns: GridColumn[] = [
    { key: "dispatchNumber", title: "Dispatch No", width: 145, pinned: true, locked: true, render: (r) => <CodePill code={r.dispatchNumber} /> },
    { key: "order", title: "Order & Customer", width: 230, render: (r) => <div><div className="font-bold">{r.order?.orderNumber} — {r.customerName}</div><div className="text-[11px] text-[var(--text-muted)]">{r.order?.soleProduct?.name}</div></div> },
    { key: "dispatchedQty", title: "Dispatched Pairs", width: 150, render: (r) => <strong className="text-emerald-600">{r.dispatchedQty} Pairs</strong> },
    { key: "transport", title: "Vehicle / LR", width: 200, render: (r) => `${r.vehicleNumber || "—"} ${r.lrNumber ? `(LR: ${r.lrNumber})` : ""}` },
    { key: "dispatchDate", title: "Dispatch Date", width: 140, render: (r) => new Date(r.dispatchDate).toLocaleDateString("en-IN") },
    { key: "status", title: "Status", width: 120 },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="OUTBOUND LOGISTICS"
        title="Finished Goods Dispatch"
        description="Execute partial or full order dispatches (strictly validated against available finished goods stock and order balance)."
        actions={hasPermission("dispatch.post") && <button type="button" onClick={() => setDrawerOpen(true)} className={COMMON_UI.pillBtnPrimary}><Plus size={15} /> Create & Post Dispatch</button>}
      />
      <CommonDataGrid gridId="hmq_dispatch" columns={columns} data={dispatches} loading={loading} onRefresh={loadData} />

      <SlideOverDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Post Finished Goods Dispatch">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await api.post("/erp/dispatch", form);
              toast.success("Dispatch posted & stock reconciled");
              setDrawerOpen(false);
              loadData();
            } catch (err: any) {
              toast.error(err.response?.data?.message || "Dispatch blocked");
            }
          }}
          className="flex flex-col gap-4"
        >
          <div>
            <label className="block text-xs font-bold mb-1">Approved Order *</label>
            <select required value={form.order} onChange={(e) => setForm({ ...form, order: e.target.value })} className={COMMON_UI.inputBase}>
              <option value="">Select Order</option>
              {orders.map((o) => (
                <option key={o._id} value={o._id}>
                  {o.orderNumber} — {o.customerName} (Bal: {o.qty - o.dispatchedQty} | FG Stock: {o.soleProduct?.finishedStock || 0})
                </option>
              ))}
            </select>
          </div>
          <div><label className="block text-xs font-bold mb-1">Dispatch Quantity (Pairs) *</label><input type="number" required value={form.dispatchedQty} onChange={(e) => setForm({ ...form, dispatchedQty: Number(e.target.value) })} className={COMMON_UI.inputBase} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs font-bold mb-1">Vehicle Number</label><input value={form.vehicleNumber} onChange={(e) => setForm({ ...form, vehicleNumber: e.target.value })} className={COMMON_UI.inputBase} /></div>
            <div><label className="block text-xs font-bold mb-1">LR / Bilty No</label><input value={form.lrNumber} onChange={(e) => setForm({ ...form, lrNumber: e.target.value })} className={COMMON_UI.inputBase} /></div>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border-color)]">
            <button type="button" onClick={() => setDrawerOpen(false)} className={COMMON_UI.pillBtnGhost}>Cancel</button>
            <button type="submit" className={COMMON_UI.pillBtnPrimary}>Post Dispatch</button>
          </div>
        </form>
      </SlideOverDrawer>
    </div>
  );
};
