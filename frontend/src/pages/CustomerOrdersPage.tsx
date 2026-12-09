import React, { useEffect, useState } from "react";
import { CheckCircle2, Plus, RotateCcw, XCircle } from "lucide-react";
import api from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import { useAuth } from "@/context/AuthContext";
import { PageHeader } from "@/components/PageHeader";
import { GridColumn, CommonDataGrid } from "@/components/CommonDataGrid";
import { CodePill } from "@/components/CodePill";
import { SlideOverDrawer } from "@/components/SlideOverDrawer";
import { COMMON_UI } from "@/theme/tokens";

export const CustomerOrdersPage: React.FC = () => {
  const toast = useToast();
  const { hasPermission } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [colours, setColours] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState({
    customerName: "", customerContact: "", soleProduct: "", colour: "", size: "6-10",
    qty: 500, deliveryDate: "", priority: "Normal", remarks: "",
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [oRes, pRes, cRes] = await Promise.all([
        api.get("/erp/customer-orders", { params: { limit: 100, search: search || undefined } }),
        api.get("/erp/masters/sole-products", { params: { limit: 100 } }),
        api.get("/erp/masters/colours", { params: { limit: 100 } }),
      ]);
      setOrders(oRes.data?.data || []);
      setProducts(pRes.data?.data || []);
      setColours(cRes.data?.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [search]);

  const handleReview = async (id: string, decision: string) => {
    const gmRemarks = decision === "Approved" ? "Approved for production" : window.prompt(`Enter GM remarks for ${decision}:`) || "";
    try {
      await api.post(`/erp/customer-orders/${id}/review`, { decision, gmRemarks });
      toast.success(`Order ${decision}`);
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Action failed");
    }
  };

  const columns: GridColumn[] = [
    { key: "orderNumber", title: "Order No", width: 145, pinned: true, locked: true, render: (r) => <CodePill code={r.orderNumber} /> },
    { key: "customerName", title: "Customer", width: 220, render: (r) => <div><div className="font-bold">{r.customerName}</div><div className="text-[11px] text-[var(--text-muted)]">Due: {new Date(r.deliveryDate).toLocaleDateString("en-IN")} • {r.priority}</div></div> },
    { key: "soleProduct", title: "Sole & Colour", width: 200, render: (r) => `${r.soleProduct?.name} (${r.colour?.name})` },
    { key: "qty", title: "Ordered / Prod / Disp", width: 185, render: (r) => <strong>{r.qty} / {r.producedQty} / {r.dispatchedQty}</strong> },
    {
      key: "rmStatus", title: "Raw Material Check", width: 175,
      render: (r) => r.rmStatus?.hasShortage
        ? <span className="px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-600 text-[11px] font-extrabold">RM SHORTAGE</span>
        : <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 text-[11px] font-bold">RM AVAILABLE</span>,
    },
    { key: "status", title: "GM Status", width: 135, render: (r) => <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${r.status === "Approved" ? "bg-emerald-500/15 text-emerald-600" : r.status === "Rejected" ? "bg-rose-500/15 text-rose-600" : "bg-amber-500/15 text-amber-700"}`}>{r.status}</span> },
    {
      key: "actions", title: "GM Decision", width: 230, align: "right",
      render: (r) => ["Submitted", "Draft", "Returned"].includes(r.status) && hasPermission("customer-orders.approve") ? (
        <div className="inline-flex items-center gap-1">
          <button type="button" onClick={() => handleReview(r._id, "Approved")} className={COMMON_UI.pillBtnPrimary}><CheckCircle2 size={12} /> Approve</button>
          <button type="button" onClick={() => handleReview(r._id, "Returned")} className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-700 text-xs font-bold cursor-pointer"><RotateCcw size={12} /></button>
          <button type="button" onClick={() => handleReview(r._id, "Rejected")} className="px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-600 text-xs font-bold cursor-pointer"><XCircle size={12} /></button>
        </div>
      ) : null,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="ORDER INTAKE & GM GATEWAY"
        title="Customer Orders & GM Approval"
        description="Verify raw material availability against BOM and obtain GM approval before orders enter machine production planning."
        actions={hasPermission("customer-orders.create") && <button type="button" onClick={() => setDrawerOpen(true)} className={COMMON_UI.pillBtnPrimary}><Plus size={15} /> New Customer Order</button>}
      />
      <CommonDataGrid gridId="hmq_customer_orders" columns={columns} data={orders} loading={loading} searchValue={search} onSearchChange={setSearch} onRefresh={loadData} />

      <SlideOverDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Create Customer Sole Order">
        <form onSubmit={async (e) => { e.preventDefault(); await api.post("/erp/customer-orders", { ...form, status: "Submitted" }); toast.success("Order submitted for GM approval"); setDrawerOpen(false); loadData(); }} className="flex flex-col gap-4">
          <div><label className="block text-xs font-bold mb-1">Customer / Brand Name *</label><input required value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} className={COMMON_UI.inputBase} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Sole Product *</label>
              <select required value={form.soleProduct} onChange={(e) => setForm({ ...form, soleProduct: e.target.value })} className={COMMON_UI.inputBase}>
                <option value="">Select Sole</option>
                {products.map((p) => <option key={p._id} value={p._id}>{p.name} ({p.code})</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Colour *</label>
              <select required value={form.colour} onChange={(e) => setForm({ ...form, colour: e.target.value })} className={COMMON_UI.inputBase}>
                <option value="">Select Colour</option>
                {colours.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div><label className="block text-xs font-bold mb-1">Quantity (Pairs) *</label><input type="number" required value={form.qty} onChange={(e) => setForm({ ...form, qty: Number(e.target.value) })} className={COMMON_UI.inputBase} /></div>
            <div><label className="block text-xs font-bold mb-1">Size Range</label><input value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })} className={COMMON_UI.inputBase} /></div>
            <div><label className="block text-xs font-bold mb-1">Delivery Date *</label><input type="date" required value={form.deliveryDate} onChange={(e) => setForm({ ...form, deliveryDate: e.target.value })} className={COMMON_UI.inputBase} /></div>
            <div>
              <label className="block text-xs font-bold mb-1">Priority</label>
              <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className={COMMON_UI.inputBase}>
                <option>Normal</option><option>High</option><option>Urgent</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border-color)]">
            <button type="button" onClick={() => setDrawerOpen(false)} className={COMMON_UI.pillBtnGhost}>Cancel</button>
            <button type="submit" className={COMMON_UI.pillBtnPrimary}>Submit for GM Approval</button>
          </div>
        </form>
      </SlideOverDrawer>
    </div>
  );
};
