import React, { useEffect, useState } from "react";
import { AlertTriangle, Plus } from "lucide-react";
import api from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import { useAuth } from "@/context/AuthContext";
import { PageHeader } from "@/components/PageHeader";
import { GridColumn, CommonDataGrid } from "@/components/CommonDataGrid";
import { CodePill } from "@/components/CodePill";
import { SlideOverDrawer } from "@/components/SlideOverDrawer";
import { COMMON_UI } from "@/theme/tokens";

export const ProductionPlansPage: React.FC = () => {
  const toast = useToast();
  const { hasPermission } = useAuth();
  const [plans, setPlans] = useState<any[]>([]);
  const [approvedOrders, setApprovedOrders] = useState<any[]>([]);
  const [machines, setMachines] = useState<any[]>([]);
  const [dies, setDies] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState({ order: "", machine: "", dieMould: "", planDate: new Date().toISOString().slice(0, 10), shift: "Day", plannedQty: 500, remarks: "" });

  const loadData = async () => {
    setLoading(true);
    try {
      const [pRes, oRes, mRes, dRes] = await Promise.all([
        api.get("/erp/production-plans", { params: { limit: 100 } }),
        api.get("/erp/customer-orders", { params: { status: "Approved", limit: 100 } }),
        api.get("/erp/masters/machines", { params: { limit: 100 } }),
        api.get("/erp/masters/die-moulds", { params: { limit: 100 } }),
      ]);
      setPlans(pRes.data?.data || []);
      setApprovedOrders(oRes.data?.data || []);
      setMachines(mRes.data?.data || []);
      setDies(dRes.data?.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const columns: GridColumn[] = [
    { key: "planNumber", title: "Plan No", width: 145, pinned: true, locked: true, render: (r) => <CodePill code={r.planNumber} /> },
    { key: "order", title: "Approved Order", width: 210, render: (r) => <div><div className="font-bold">{r.order?.orderNumber} — {r.order?.customerName}</div><div className="text-[11px] text-[var(--text-muted)]">{r.order?.soleProduct?.name}</div></div> },
    { key: "machine", title: "Machine & Die", width: 210, render: (r) => `${r.machine?.name} • ${r.dieMould?.code}` },
    { key: "planDate", title: "Date & Shift", width: 160, render: (r) => `${new Date(r.planDate).toLocaleDateString("en-IN")} (${r.shift})` },
    { key: "plannedQty", title: "Planned Pairs", width: 130, render: (r) => <strong>{r.plannedQty} Pairs</strong> },
    {
      key: "capacityWarning", title: "Capacity Check", width: 220,
      render: (r) => r.capacityWarning
        ? <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600"><AlertTriangle size={13} /> Overload Warning</span>
        : <span className="text-xs font-semibold text-emerald-600">Within Shift Capacity</span>,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="PRODUCTION HEAD SCHEDULER"
        title="Machine & Shift Production Planning"
        description="Assign GM-approved customer orders to injection machines, compatible die/moulds, and shifts with automatic capacity overload alerts."
        actions={hasPermission("production-plans.create") && <button type="button" onClick={() => setDrawerOpen(true)} className={COMMON_UI.pillBtnPrimary}><Plus size={15} /> Schedule Production Plan</button>}
      />
      <CommonDataGrid gridId="hmq_production_plans" columns={columns} data={plans} loading={loading} onRefresh={loadData} />

      <SlideOverDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Schedule Approved Order on Machine">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              const res = await api.post("/erp/production-plans", form);
              if (res.data?.data?.capacityWarning) toast.warning(res.data.data.capacityWarning);
              else toast.success("Production plan scheduled");
              setDrawerOpen(false);
              loadData();
            } catch (err: any) {
              toast.error(err.response?.data?.message || "Failed to schedule");
            }
          }}
          className="flex flex-col gap-4"
        >
          <div>
            <label className="block text-xs font-bold mb-1">GM-Approved Order *</label>
            <select required value={form.order} onChange={(e) => setForm({ ...form, order: e.target.value })} className={COMMON_UI.inputBase}>
              <option value="">Select Approved Order</option>
              {approvedOrders.map((o) => <option key={o._id} value={o._id}>{o.orderNumber} — {o.soleProduct?.name} ({o.qty} pairs)</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Machine *</label>
            <select required value={form.machine} onChange={(e) => setForm({ ...form, machine: e.target.value })} className={COMMON_UI.inputBase}>
              <option value="">Select Machine</option>
              {machines.map((m) => <option key={m._id} value={m._id}>{m.name} (Cap: {m.capacityPerShift} {m.capacityUnit}/shift)</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Compatible Die / Mould *</label>
            <select required value={form.dieMould} onChange={(e) => setForm({ ...form, dieMould: e.target.value })} className={COMMON_UI.inputBase}>
              <option value="">Select Die/Mould</option>
              {dies.map((d) => <option key={d._id} value={d._id}>{d.code} — {d.name} ({d.compatibleProduct?.name})</option>)}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="block text-xs font-bold mb-1">Date *</label><input type="date" required value={form.planDate} onChange={(e) => setForm({ ...form, planDate: e.target.value })} className={COMMON_UI.inputBase} /></div>
            <div><label className="block text-xs font-bold mb-1">Shift *</label><select value={form.shift} onChange={(e) => setForm({ ...form, shift: e.target.value })} className={COMMON_UI.inputBase}><option>Day</option><option>Night</option></select></div>
            <div><label className="block text-xs font-bold mb-1">Planned Pairs *</label><input type="number" required value={form.plannedQty} onChange={(e) => setForm({ ...form, plannedQty: Number(e.target.value) })} className={COMMON_UI.inputBase} /></div>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border-color)]">
            <button type="button" onClick={() => setDrawerOpen(false)} className={COMMON_UI.pillBtnGhost}>Cancel</button>
            <button type="submit" className={COMMON_UI.pillBtnPrimary}>Save Plan</button>
          </div>
        </form>
      </SlideOverDrawer>
    </div>
  );
};
