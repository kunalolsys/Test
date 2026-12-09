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

export const JobCardsPage: React.FC = () => {
  const toast = useToast();
  const { hasPermission } = useAuth();
  const [cards, setCards] = useState<any[]>([]);
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [outputCard, setOutputCard] = useState<any | null>(null);
  const [planId, setPlanId] = useState("");
  const [outForm, setOutForm] = useState({ goodQty: 0, rejectQty: 0, wastageQty: 0, wastageReason: "", postOutput: true });

  const loadData = async () => {
    setLoading(true);
    try {
      const [jcRes, pRes] = await Promise.all([
        api.get("/erp/job-cards", { params: { limit: 100 } }),
        api.get("/erp/production-plans", { params: { limit: 100 } }),
      ]);
      setCards(jcRes.data?.data || []);
      setPlans(pRes.data?.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const columns: GridColumn[] = [
    { key: "jobCardNumber", title: "Job Card", width: 145, pinned: true, locked: true, render: (r) => <CodePill code={r.jobCardNumber} /> },
    { key: "order", title: "Order & Sole", width: 210, render: (r) => <div><div className="font-bold">{r.order?.orderNumber}</div><div className="text-[11px] text-[var(--text-muted)]">{r.order?.soleProduct?.name}</div></div> },
    { key: "machine", title: "Machine / Shift", width: 185, render: (r) => `${r.machine?.name} (${r.shift})` },
    { key: "output", title: "Target / Good / Reject / Waste", width: 230, render: (r) => <span>Tgt <strong>{r.targetQty}</strong> | <span className="text-emerald-600 font-bold">Good {r.goodQty}</span> | <span className="text-rose-500">Rej {r.rejectQty}</span> | Wst {r.wastageQty}</span> },
    { key: "status", title: "Status", width: 130, render: (r) => <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${r.status === "Posted" ? "bg-emerald-500/15 text-emerald-600" : "bg-amber-500/15 text-amber-700"}`}>{r.status}</span> },
    {
      key: "actions", title: "Floor Reading", width: 160, align: "right",
      render: (r) => r.status !== "Posted" && hasPermission("job-cards.edit") ? (
        <button type="button" onClick={() => { setOutputCard(r); setOutForm({ goodQty: r.goodQty || r.targetQty, rejectQty: r.rejectQty || 0, wastageQty: r.wastageQty || 0, wastageReason: r.wastageReason || "", postOutput: true }); }} className={COMMON_UI.pillBtnPrimary}>
          <CheckCircle2 size={13} /> Enter Output
        </button>
      ) : null,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="FLOOR EXECUTION"
        title="Floor Job Cards & Output Entry"
        description="Generate Job Cards from scheduled plans and log good sole output, rejects, and wastage per shift."
        actions={hasPermission("job-cards.create") && <button type="button" onClick={() => setCreateOpen(true)} className={COMMON_UI.pillBtnPrimary}><Plus size={15} /> Create Job Card</button>}
      />
      <CommonDataGrid gridId="hmq_job_cards" columns={columns} data={cards} loading={loading} onRefresh={loadData} />

      <SlideOverDrawer open={createOpen} onClose={() => setCreateOpen(false)} title="Issue Floor Job Card">
        <form onSubmit={async (e) => { e.preventDefault(); await api.post("/erp/job-cards", { productionPlan: planId }); toast.success("Job Card generated"); setCreateOpen(false); loadData(); }} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-bold mb-1">Approved Production Plan *</label>
            <select required value={planId} onChange={(e) => setPlanId(e.target.value)} className={COMMON_UI.inputBase}>
              <option value="">Select Plan</option>
              {plans.map((p) => <option key={p._id} value={p._id}>{p.planNumber} — {p.machine?.name} ({p.plannedQty} pairs)</option>)}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border-color)]">
            <button type="button" onClick={() => setCreateOpen(false)} className={COMMON_UI.pillBtnGhost}>Cancel</button>
            <button type="submit" className={COMMON_UI.pillBtnPrimary}>Generate Job Card</button>
          </div>
        </form>
      </SlideOverDrawer>

      <SlideOverDrawer open={Boolean(outputCard)} onClose={() => setOutputCard(null)} title={`Record Production: ${outputCard?.jobCardNumber}`}>
        <form onSubmit={async (e) => { e.preventDefault(); await api.put(`/erp/job-cards/${outputCard._id}/output`, outForm); toast.success("Production output recorded"); setOutputCard(null); loadData(); }} className="flex flex-col gap-4">
          <div className="grid grid-cols-3 gap-3">
            <div><label className="block text-xs font-bold mb-1 text-emerald-600">Good Pairs *</label><input type="number" required value={outForm.goodQty} onChange={(e) => setOutForm({ ...outForm, goodQty: Number(e.target.value) })} className={COMMON_UI.inputBase} /></div>
            <div><label className="block text-xs font-bold mb-1 text-rose-500">Rejected Pairs</label><input type="number" value={outForm.rejectQty} onChange={(e) => setOutForm({ ...outForm, rejectQty: Number(e.target.value) })} className={COMMON_UI.inputBase} /></div>
            <div><label className="block text-xs font-bold mb-1">Wastage (KG)</label><input type="number" step="0.1" value={outForm.wastageQty} onChange={(e) => setOutForm({ ...outForm, wastageQty: Number(e.target.value) })} className={COMMON_UI.inputBase} /></div>
          </div>
          <div><label className="block text-xs font-bold mb-1">Wastage / Rejection Reason</label><input value={outForm.wastageReason} onChange={(e) => setOutForm({ ...outForm, wastageReason: e.target.value })} className={COMMON_UI.inputBase} /></div>
          <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
            <input type="checkbox" checked={outForm.postOutput} onChange={(e) => setOutForm({ ...outForm, postOutput: e.target.checked })} className="accent-[#10B981]" />
            <span>Post final output to Customer Order & complete Job Card</span>
          </label>
          <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border-color)]">
            <button type="button" onClick={() => setOutputCard(null)} className={COMMON_UI.pillBtnGhost}>Cancel</button>
            <button type="submit" className={COMMON_UI.pillBtnPrimary}>Save & Post Output</button>
          </div>
        </form>
      </SlideOverDrawer>
    </div>
  );
};
