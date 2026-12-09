import React, { useEffect, useState } from "react";
import { Plus, Undo2 } from "lucide-react";
import api from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import { useAuth } from "@/context/AuthContext";
import { PageHeader } from "@/components/PageHeader";
import { GridColumn, CommonDataGrid } from "@/components/CommonDataGrid";
import { CodePill } from "@/components/CodePill";
import { SlideOverDrawer } from "@/components/SlideOverDrawer";
import { COMMON_UI } from "@/theme/tokens";

export const StockOutPage: React.FC = () => {
  const toast = useToast();
  const { hasPermission } = useAuth();
  const [issues, setIssues] = useState<any[]>([]);
  const [jobCards, setJobCards] = useState<any[]>([]);
  const [materials, setMaterials] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState({ jobCard: "", material: "", issuedQty: 50, batchNo: "", remarks: "" });

  const loadData = async () => {
    setLoading(true);
    try {
      const [iRes, jcRes, mRes] = await Promise.all([
        api.get("/inventory/stock-out", { params: { limit: 100, search: search || undefined } }),
        api.get("/erp/job-cards", { params: { limit: 100 } }),
        api.get("/inventory/raw-materials", { params: { limit: 100 } }),
      ]);
      setIssues(iRes.data?.data || []);
      setJobCards(jcRes.data?.data || []);
      setMaterials(mRes.data?.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [search]);

  const handleReturn = async (issueId: string, materialId: string) => {
    const qtyStr = window.prompt("Enter unused material return quantity:");
    if (!qtyStr) return;
    try {
      await api.post(`/inventory/stock-out/${issueId}/return`, { materialId, returnQty: Number(qtyStr) });
      toast.success("Unused material returned to store");
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Return failed");
    }
  };

  const columns: GridColumn[] = [
    { key: "issueNumber", title: "Issue No", width: 145, pinned: true, locked: true, render: (r) => <CodePill code={r.issueNumber} /> },
    { key: "jobCard", title: "Job Card & Machine", width: 210, render: (r) => <div><div className="font-bold">{r.jobCard?.jobCardNumber}</div><div className="text-[11px] text-[var(--text-muted)]">{r.machine?.name}</div></div> },
    {
      key: "items", title: "Issued / Returned / Net Consumed", width: 320,
      render: (r) => r.items?.map((it: any, idx: number) => (
        <div key={idx} className="flex items-center justify-between gap-2 text-xs py-0.5">
          <span><strong>{it.material?.name}</strong>: Iss {it.issuedQty} | Ret {it.returnedQty} | <strong>Used {it.consumedQty} {it.material?.unit}</strong></span>
          {it.issuedQty > it.returnedQty && hasPermission("stock-out.post") && (
            <button type="button" onClick={() => handleReturn(r._id, it.material?._id)} className="inline-flex items-center gap-1 text-[11px] font-bold text-[#059669] hover:underline cursor-pointer">
              <Undo2 size={11} /> Return
            </button>
          )}
        </div>
      )),
    },
    { key: "postedBy", title: "Issued By", width: 140, render: (r) => r.postedBy?.fullName || "Store" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="FLOOR MATERIAL ISSUE"
        title="Stock Out & Unused Return"
        description="Issue raw materials against active Job Cards (negative stock blocked) and track unused floor returns separately."
        actions={hasPermission("stock-out.post") && <button type="button" onClick={() => setDrawerOpen(true)} className={COMMON_UI.pillBtnPrimary}><Plus size={15} /> Issue Material</button>}
      />
      <CommonDataGrid gridId="hmq_stock_out" columns={columns} data={issues} loading={loading} searchValue={search} onSearchChange={setSearch} onRefresh={loadData} />

      <SlideOverDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Issue Raw Material to Job Card">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const selectedJc = jobCards.find((j) => j._id === form.jobCard);
            if (!selectedJc) return toast.error("Select a Job Card");
            try {
              await api.post("/inventory/stock-out", {
                jobCard: selectedJc._id,
                machine: selectedJc.machine?._id,
                remarks: form.remarks,
                items: [{ material: form.material, issuedQty: form.issuedQty, batchNo: form.batchNo }],
              });
              toast.success("Material issued & stock updated");
              setDrawerOpen(false);
              loadData();
            } catch (err: any) {
              toast.error(err.response?.data?.message || "Issue failed");
            }
          }}
          className="flex flex-col gap-4"
        >
          <div>
            <label className="block text-xs font-bold mb-1">Job Card *</label>
            <select required value={form.jobCard} onChange={(e) => setForm({ ...form, jobCard: e.target.value })} className={COMMON_UI.inputBase}>
              <option value="">Select Job Card</option>
              {jobCards.map((j) => <option key={j._id} value={j._id}>{j.jobCardNumber} — {j.machine?.name} ({j.order?.orderNumber})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Raw Material (Shows Live Stock) *</label>
            <select required value={form.material} onChange={(e) => setForm({ ...form, material: e.target.value })} className={COMMON_UI.inputBase}>
              <option value="">Select Material</option>
              {materials.map((m) => <option key={m._id} value={m._id}>{m.name} — Avl: {m.currentStock} {m.unit}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs font-bold mb-1">Issue Quantity *</label><input type="number" step="0.01" required value={form.issuedQty} onChange={(e) => setForm({ ...form, issuedQty: Number(e.target.value) })} className={COMMON_UI.inputBase} /></div>
            <div><label className="block text-xs font-bold mb-1">Batch / Lot</label><input value={form.batchNo} onChange={(e) => setForm({ ...form, batchNo: e.target.value })} className={COMMON_UI.inputBase} /></div>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border-color)]">
            <button type="button" onClick={() => setDrawerOpen(false)} className={COMMON_UI.pillBtnGhost}>Cancel</button>
            <button type="submit" className={COMMON_UI.pillBtnPrimary}>Post Material Issue</button>
          </div>
        </form>
      </SlideOverDrawer>
    </div>
  );
};
