import React, { useEffect, useState } from "react";
import { CheckCircle2, Plus } from "lucide-react";
import api from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import { useAuth } from "@/context/AuthContext";
import { PageHeader } from "@/components/PageHeader";
import { GridColumn, CommonDataGrid } from "@/components/CommonDataGrid";
import { CodePill } from "@/components/CodePill";
import { SlideOverDrawer } from "@/components/SlideOverDrawer";
import { COMMON_UI } from "@/theme/tokens";

export const PurchaseOrdersPage: React.FC = () => {
  const toast = useToast();
  const { hasPermission } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [materials, setMaterials] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState({ supplier: "", expectedDeliveryDate: "", material: "", orderedQty: 500, rate: 140, remarks: "" });

  const loadData = async () => {
    setLoading(true);
    try {
      const [poRes, sRes, mRes] = await Promise.all([
        api.get("/inventory/purchase-orders", { params: { limit: 100, search: search || undefined } }),
        api.get("/inventory/suppliers", { params: { limit: 100 } }),
        api.get("/inventory/raw-materials", { params: { limit: 100 } }),
      ]);
      setOrders(poRes.data?.data || []);
      setSuppliers(sRes.data?.data || []);
      setMaterials(mRes.data?.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [search]);

  const columns: GridColumn[] = [
    { key: "poNumber", title: "PO Number", width: 145, pinned: true, locked: true, render: (r) => <CodePill code={r.poNumber} /> },
    { key: "supplier", title: "Supplier", width: 220, render: (r) => <span className="font-bold">{r.supplier?.name}</span> },
    {
      key: "items", title: "Ordered / Received / Pending", width: 260,
      render: (r) => r.items?.map((it: any, idx: number) => (
        <div key={idx} className="text-xs">
          <strong>{it.material?.name}</strong>: Ord {it.orderedQty} | Rec {it.receivedQty} | <span className="text-amber-600 font-bold">Pend {it.pendingQty}</span>
        </div>
      )),
    },
    { key: "totalAmount", title: "PO Value", width: 120, render: (r) => `₹${Number(r.totalAmount || 0).toLocaleString("en-IN")}` },
    { key: "status", title: "Status", width: 150, render: (r) => <span className="px-2.5 py-0.5 rounded-full bg-[#10B981]/15 text-[#059669] text-xs font-bold">{r.status}</span> },
    {
      key: "actions", title: "Approval", width: 130, align: "right",
      render: (r) => ["Draft", "Submitted"].includes(r.status) && hasPermission("purchase-orders.approve") ? (
        <button type="button" onClick={async () => { await api.post(`/inventory/purchase-orders/${r._id}/approve`); toast.success("PO Approved"); loadData(); }} className={COMMON_UI.pillBtnPrimary}>
          <CheckCircle2 size={13} /> Approve
        </button>
      ) : null,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="PURCHASE MANAGEMENT"
        title="Purchase Orders (PO)"
        description="Raise raw material POs and monitor ordered, received, pending, short, and excess quantities."
        actions={hasPermission("purchase-orders.create") && <button type="button" onClick={() => setDrawerOpen(true)} className={COMMON_UI.pillBtnPrimary}><Plus size={15} /> Create PO</button>}
      />
      <CommonDataGrid gridId="hmq_purchase_orders" columns={columns} data={orders} loading={loading} searchValue={search} onSearchChange={setSearch} onRefresh={loadData} />

      <SlideOverDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Create Purchase Order">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await api.post("/inventory/purchase-orders", {
              supplier: form.supplier,
              expectedDeliveryDate: form.expectedDeliveryDate,
              remarks: form.remarks,
              items: [{ material: form.material, orderedQty: form.orderedQty, rate: form.rate }],
            });
            toast.success("Purchase Order created");
            setDrawerOpen(false);
            loadData();
          }}
          className="flex flex-col gap-4"
        >
          <div>
            <label className="block text-xs font-bold mb-1">Supplier *</label>
            <select required value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })} className={COMMON_UI.inputBase}>
              <option value="">Select Supplier</option>
              {suppliers.map((s) => <option key={s._id} value={s._id}>{s.name} ({s.code})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Raw Material *</label>
            <select required value={form.material} onChange={(e) => setForm({ ...form, material: e.target.value })} className={COMMON_UI.inputBase}>
              <option value="">Select Material</option>
              {materials.map((m) => <option key={m._id} value={m._id}>{m.name} ({m.code})</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs font-bold mb-1">Ordered Qty *</label><input type="number" required value={form.orderedQty} onChange={(e) => setForm({ ...form, orderedQty: Number(e.target.value) })} className={COMMON_UI.inputBase} /></div>
            <div><label className="block text-xs font-bold mb-1">Rate (₹) *</label><input type="number" required value={form.rate} onChange={(e) => setForm({ ...form, rate: Number(e.target.value) })} className={COMMON_UI.inputBase} /></div>
            <div className="col-span-2"><label className="block text-xs font-bold mb-1">Expected Delivery Date *</label><input type="date" required value={form.expectedDeliveryDate} onChange={(e) => setForm({ ...form, expectedDeliveryDate: e.target.value })} className={COMMON_UI.inputBase} /></div>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border-color)]">
            <button type="button" onClick={() => setDrawerOpen(false)} className={COMMON_UI.pillBtnGhost}>Cancel</button>
            <button type="submit" className={COMMON_UI.pillBtnPrimary}>Submit PO</button>
          </div>
        </form>
      </SlideOverDrawer>
    </div>
  );
};
