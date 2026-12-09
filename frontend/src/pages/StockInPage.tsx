import React, { useEffect, useState } from "react";
import { CheckCircle2, PackageCheck, Plus, RotateCcw } from "lucide-react";
import api from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import { useAuth } from "@/context/AuthContext";
import { PageHeader } from "@/components/PageHeader";
import { GridColumn, CommonDataGrid } from "@/components/CommonDataGrid";
import { CodePill } from "@/components/CodePill";
import { SlideOverDrawer } from "@/components/SlideOverDrawer";
import { COMMON_UI } from "@/theme/tokens";

export const StockInPage: React.FC = () => {
  const toast = useToast();
  const { hasPermission } = useAuth();
  const [grns, setGrns] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [pos, setPos] = useState<any[]>([]);
  const [materials, setMaterials] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState({
    poRef: "", supplier: "", invoiceNumber: "", invoiceDate: new Date().toISOString().slice(0, 10),
    material: "", invoiceQty: 500, physicalQty: 500, acceptedQty: 500, damagedQty: 0, rejectedQty: 0, rate: 140, batchNo: "", rackLocation: "",
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [gRes, sRes, poRes, mRes] = await Promise.all([
        api.get("/inventory/stock-in", { params: { limit: 100, search: search || undefined } }),
        api.get("/inventory/suppliers", { params: { limit: 100 } }),
        api.get("/inventory/purchase-orders", { params: { limit: 100 } }),
        api.get("/inventory/raw-materials", { params: { limit: 100 } }),
      ]);
      setGrns(gRes.data?.data || []);
      setSuppliers(sRes.data?.data || []);
      setPos(poRes.data?.data || []);
      setMaterials(mRes.data?.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [search]);

  const handleAction = async (id: string, action: string) => {
    try {
      await api.post(`/inventory/stock-in/${id}/${action}`, { reason: "Store reversal" });
      toast.success(`GRN ${action} completed`);
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Action failed");
    }
  };

  const columns: GridColumn[] = [
    { key: "grnNumber", title: "GRN No", width: 145, pinned: true, locked: true, render: (r) => <CodePill code={r.grnNumber} /> },
    { key: "supplier", title: "Supplier / Invoice", width: 220, render: (r) => <div><div className="font-bold">{r.supplier?.name}</div><div className="text-[11px] text-[var(--text-muted)]">Inv: {r.invoiceNumber} {r.poRef ? `• ${r.poRef.poNumber}` : ""}</div></div> },
    {
      key: "items", title: "Verification (Inv / Phys / Accepted / Dmg)", width: 290,
      render: (r) => r.items?.map((it: any, idx: number) => (
        <div key={idx} className="text-xs">
          <strong>{it.material?.name}</strong>: Inv {it.invoiceQty} | Phys {it.physicalQty} | <span className="text-emerald-600 font-bold">Acc {it.acceptedQty}</span> | <span className="text-rose-500">Dmg/Rej {it.damagedQty + it.rejectedQty}</span>
        </div>
      )),
    },
    { key: "status", title: "Workflow Status", width: 145, render: (r) => <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${r.status === "Posted" ? "bg-emerald-500/15 text-emerald-600" : "bg-amber-500/15 text-amber-700"}`}>{r.status}</span> },
    {
      key: "actions", title: "Workflow Actions", width: 240, align: "right",
      render: (r) => (
        <div className="inline-flex items-center gap-1.5">
          {["Draft", "Submitted"].includes(r.status) && hasPermission("stock-in.approve") && (
            <button type="button" onClick={() => handleAction(r._id, "approve")} className={COMMON_UI.pillBtnGhost}><CheckCircle2 size={13} /> Approve</button>
          )}
          {r.status === "Approved" && hasPermission("stock-in.post") && (
            <button type="button" onClick={() => handleAction(r._id, "post")} className={COMMON_UI.pillBtnPrimary}><PackageCheck size={13} /> Post Stock</button>
          )}
          {r.status === "Posted" && hasPermission("stock-in.cancel") && (
            <button type="button" onClick={() => handleAction(r._id, "reverse")} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-600 text-xs font-bold cursor-pointer"><RotateCcw size={12} /> Reverse</button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="INWARD RECEIVING (GRN)"
        title="Stock In — Raw Material Receiving"
        description="Compare invoice vs physical received quantity, segregate accepted vs damaged/rejected material, and post approved usable stock."
        actions={hasPermission("stock-in.create") && <button type="button" onClick={() => setDrawerOpen(true)} className={COMMON_UI.pillBtnPrimary}><Plus size={15} /> New Stock In (GRN)</button>}
      />
      <CommonDataGrid gridId="hmq_stock_in" columns={columns} data={grns} loading={loading} searchValue={search} onSearchChange={setSearch} onRefresh={loadData} />

      <SlideOverDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Create Stock In (GRN) Entry" widthClass="max-w-2xl">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await api.post("/inventory/stock-in", {
                poRef: form.poRef || null,
                supplier: form.supplier,
                invoiceNumber: form.invoiceNumber,
                invoiceDate: form.invoiceDate,
                status: "Submitted",
                items: [{
                  material: form.material, invoiceQty: form.invoiceQty, physicalQty: form.physicalQty,
                  acceptedQty: form.acceptedQty, damagedQty: form.damagedQty, rejectedQty: form.rejectedQty,
                  rate: form.rate, batchNo: form.batchNo, rackLocation: form.rackLocation,
                }],
              });
              toast.success("GRN saved & submitted for approval");
              setDrawerOpen(false);
              loadData();
            } catch (err: any) {
              toast.error(err.response?.data?.message || "Failed to save GRN");
            }
          }}
          className="flex flex-col gap-4"
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Linked PO (Optional)</label>
              <select value={form.poRef} onChange={(e) => setForm({ ...form, poRef: e.target.value })} className={COMMON_UI.inputBase}>
                <option value="">Direct / Without PO</option>
                {pos.map((p) => <option key={p._id} value={p._id}>{p.poNumber} — {p.supplier?.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Supplier *</label>
              <select required value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })} className={COMMON_UI.inputBase}>
                <option value="">Select Supplier</option>
                {suppliers.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
            </div>
            <div><label className="block text-xs font-bold mb-1">Supplier Invoice No *</label><input required value={form.invoiceNumber} onChange={(e) => setForm({ ...form, invoiceNumber: e.target.value })} className={COMMON_UI.inputBase} /></div>
            <div><label className="block text-xs font-bold mb-1">Invoice Date *</label><input type="date" required value={form.invoiceDate} onChange={(e) => setForm({ ...form, invoiceDate: e.target.value })} className={COMMON_UI.inputBase} /></div>
            <div className="col-span-2">
              <label className="block text-xs font-bold mb-1">Raw Material *</label>
              <select required value={form.material} onChange={(e) => setForm({ ...form, material: e.target.value })} className={COMMON_UI.inputBase}>
                <option value="">Select Material</option>
                {materials.map((m) => <option key={m._id} value={m._id}>{m.name} ({m.code})</option>)}
              </select>
            </div>
            <div><label className="block text-xs font-bold mb-1">Invoice Qty *</label><input type="number" required value={form.invoiceQty} onChange={(e) => setForm({ ...form, invoiceQty: Number(e.target.value) })} className={COMMON_UI.inputBase} /></div>
            <div><label className="block text-xs font-bold mb-1">Physical Received Qty *</label><input type="number" required value={form.physicalQty} onChange={(e) => setForm({ ...form, physicalQty: Number(e.target.value), acceptedQty: Number(e.target.value) })} className={COMMON_UI.inputBase} /></div>
            <div><label className="block text-xs font-bold mb-1 text-emerald-600">Accepted Usable Qty *</label><input type="number" required value={form.acceptedQty} onChange={(e) => setForm({ ...form, acceptedQty: Number(e.target.value) })} className={COMMON_UI.inputBase} /></div>
            <div><label className="block text-xs font-bold mb-1 text-rose-500">Damaged / Rejected Qty</label><input type="number" value={form.damagedQty} onChange={(e) => setForm({ ...form, damagedQty: Number(e.target.value) })} className={COMMON_UI.inputBase} /></div>
            <div><label className="block text-xs font-bold mb-1">Rate (₹) *</label><input type="number" required value={form.rate} onChange={(e) => setForm({ ...form, rate: Number(e.target.value) })} className={COMMON_UI.inputBase} /></div>
            <div><label className="block text-xs font-bold mb-1">Batch / Lot No</label><input value={form.batchNo} onChange={(e) => setForm({ ...form, batchNo: e.target.value })} className={COMMON_UI.inputBase} /></div>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border-color)]">
            <button type="button" onClick={() => setDrawerOpen(false)} className={COMMON_UI.pillBtnGhost}>Cancel</button>
            <button type="submit" className={COMMON_UI.pillBtnPrimary}>Submit GRN</button>
          </div>
        </form>
      </SlideOverDrawer>
    </div>
  );
};
