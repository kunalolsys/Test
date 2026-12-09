import React, { useEffect, useState } from "react";
import { Scale } from "lucide-react";
import api from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import { useAuth } from "@/context/AuthContext";
import { PageHeader } from "@/components/PageHeader";
import { GridColumn, CommonDataGrid } from "@/components/CommonDataGrid";
import { CodePill } from "@/components/CodePill";
import { SlideOverDrawer } from "@/components/SlideOverDrawer";
import { COMMON_UI } from "@/theme/tokens";

export const StockLedgerPage: React.FC = () => {
  const toast = useToast();
  const { hasPermission } = useAuth();
  const [ledger, setLedger] = useState<any[]>([]);
  const [materials, setMaterials] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [adjOpen, setAdjOpen] = useState(false);
  const [adjForm, setAdjForm] = useState({ materialId: "", physicalQty: 0, reason: "" });

  const loadData = async () => {
    setLoading(true);
    try {
      const [lRes, mRes] = await Promise.all([
        api.get("/inventory/stock-ledger", { params: { limit: 150 } }),
        api.get("/inventory/raw-materials", { params: { limit: 100 } }),
      ]);
      setLedger(lRes.data?.data || []);
      setMaterials(mRes.data?.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const columns: GridColumn[] = [
    { key: "createdAt", title: "Date & Time", width: 165, pinned: true, locked: true, render: (r) => new Date(r.createdAt).toLocaleString("en-IN") },
    { key: "material", title: "Raw Material", width: 210, render: (r) => <strong>{r.material?.name} ({r.material?.code})</strong> },
    { key: "txnType", title: "Txn Type", width: 120, render: (r) => <CodePill code={r.txnType} /> },
    { key: "refNumber", title: "Reference", width: 130 },
    { key: "openingBalance", title: "Opening", width: 100 },
    { key: "inQty", title: "Inward (+)", width: 100, render: (r) => r.inQty > 0 ? <span className="text-emerald-600 font-bold">+{r.inQty}</span> : "0" },
    { key: "outQty", title: "Outward (-)", width: 100, render: (r) => r.outQty > 0 ? <span className="text-rose-500 font-bold">-{r.outQty}</span> : "0" },
    { key: "closingBalance", title: "Closing Bal", width: 115, render: (r) => <span className="font-extrabold">{r.closingBalance} {r.material?.unit}</span> },
    { key: "remarks", title: "Remarks", width: 250 },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="IMMUTABLE AUDIT LEDGER"
        title="Stock Ledger & Physical Adjustment"
        description="Date-wise opening, inward, outward, floor return, and physical count reconciliation."
        actions={hasPermission("stock-ledger.post") && <button type="button" onClick={() => setAdjOpen(true)} className={COMMON_UI.pillBtnPrimary}><Scale size={15} /> Physical Count Adjustment</button>}
      />
      <CommonDataGrid gridId="hmq_stock_ledger" columns={columns} data={ledger} loading={loading} onRefresh={loadData} />

      <SlideOverDrawer open={adjOpen} onClose={() => setAdjOpen(false)} title="Physical Stock Count Adjustment">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await api.post("/inventory/stock-adjustments", adjForm);
              toast.success("Physical adjustment posted to ledger");
              setAdjOpen(false);
              loadData();
            } catch (err: any) {
              toast.error(err.response?.data?.message || "Adjustment failed");
            }
          }}
          className="flex flex-col gap-4"
        >
          <div>
            <label className="block text-xs font-bold mb-1">Select Material *</label>
            <select required value={adjForm.materialId} onChange={(e) => setAdjForm({ ...adjForm, materialId: e.target.value })} className={COMMON_UI.inputBase}>
              <option value="">Choose Material</option>
              {materials.map((m) => <option key={m._id} value={m._id}>{m.name} — System Stock: {m.currentStock} {m.unit}</option>)}
            </select>
          </div>
          <div><label className="block text-xs font-bold mb-1">Actual Physical Count *</label><input type="number" step="0.01" required value={adjForm.physicalQty} onChange={(e) => setAdjForm({ ...adjForm, physicalQty: Number(e.target.value) })} className={COMMON_UI.inputBase} /></div>
          <div><label className="block text-xs font-bold mb-1">Mandatory Adjustment Reason *</label><textarea required rows={3} value={adjForm.reason} onChange={(e) => setAdjForm({ ...adjForm, reason: e.target.value })} placeholder="e.g., Monthly physical rack audit variance" className={COMMON_UI.inputBase} /></div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border-color)]">
            <button type="button" onClick={() => setAdjOpen(false)} className={COMMON_UI.pillBtnGhost}>Cancel</button>
            <button type="submit" className={COMMON_UI.pillBtnPrimary}>Post Adjustment</button>
          </div>
        </form>
      </SlideOverDrawer>
    </div>
  );
};
