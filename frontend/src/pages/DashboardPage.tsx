import React, { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowDownLeft, ArrowUpRight, ClipboardCheck, Factory, Layers, PackageCheck, RefreshCw, ShieldAlert, Truck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "@/lib/api";
import { PageHeader } from "@/components/PageHeader";
import { COMMON_UI } from "@/theme/tokens";

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<any>({
    kpis: {
      totalStockValue: 0, lowStockCount: 0, criticalStockCount: 0, pendingOrderApprovals: 0,
      todayStockIn: 0, todayStockOut: 0, totalProduced: 0, totalRejected: 0,
      totalWastage: 0, packingPending: 0, finishedGoodsStock: 0, dispatchPending: 0,
    },
    machineProduction: [],
    recentMovements: [],
  });

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const res = await api.get("/erp/dashboard/summary");
      if (res.data?.data) setSummary(res.data.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadDashboard(); }, []);
  const k = summary.kpis;

  const kpiCards = [
    { label: "Raw Material Stock Value", value: `₹${Number(k.totalStockValue || 0).toLocaleString("en-IN")}`, sub: `Today In: +${k.todayStockIn} | Out: -${k.todayStockOut}`, icon: <Layers size={18} />, route: "/raw-materials", featured: true },
    { label: "Low & Critical Stock Alerts", value: `${k.criticalStockCount} Critical / ${k.lowStockCount} Low`, sub: "Click to inspect reorder items", icon: <ShieldAlert size={18} />, route: "/raw-materials", danger: k.criticalStockCount > 0 },
    { label: "Pending GM Order Approvals", value: String(k.pendingOrderApprovals), sub: "Awaiting GM review & RM check", icon: <ClipboardCheck size={18} />, route: "/customer-orders" },
    { label: "Sole Output (Good / Reject)", value: `${k.totalProduced} / ${k.totalRejected}`, sub: `Wastage: ${k.totalWastage} units`, icon: <Factory size={18} />, route: "/job-cards" },
    { label: "Finished Goods Ready", value: `${k.finishedGoodsStock} Pairs`, sub: `Packing Pending: ${k.packingPending} pairs`, icon: <PackageCheck size={18} />, route: "/packing" },
    { label: "Dispatch Pending Balance", value: `${k.dispatchPending} Pairs`, sub: "Approved orders balance to ship", icon: <Truck size={18} />, route: "/dispatch" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="HMQ SHOES VENTURE • LIVE COMMAND CENTER"
        title="Sole Manufacturing Operations"
        description="Real-time raw material stock, GM order approvals, machine-wise shift output, packing, and dispatch reconciliation."
        actions={
          <button type="button" onClick={loadDashboard} className={COMMON_UI.pillBtnGhost}>
            <RefreshCw size={14} className={loading ? "animate-spin text-[#10B981]" : ""} />
            <span>Sync Live Metrics</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {kpiCards.map((c) => (
          <div
            key={c.label}
            onClick={() => navigate(c.route)}
            className={`p-5 rounded-[22px] border cursor-pointer transition-all hover:-translate-y-0.5 ${
              c.featured
                ? "bg-gradient-to-br from-[#10B981] to-[#059669] text-white border-transparent shadow-[0_14px_30px_-8px_rgba(16,185,129,0.5)]"
                : c.danger ? "border-rose-500/40 bg-rose-500/5 hover:bg-rose-500/10" : COMMON_UI.bentoCard
            }`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-xs font-semibold ${c.featured ? "text-emerald-50" : "text-[var(--text-secondary)]"}`}>{c.label}</span>
              <span className={`h-9 w-9 rounded-full flex items-center justify-center ${c.featured ? "bg-white/20 text-white" : c.danger ? "bg-rose-500/15 text-rose-500" : "bg-[#10B981]/12 text-[#059669] dark:text-[#34D399]"}`}>
                {c.icon}
              </span>
            </div>
            <div className={`text-2xl font-heading font-extrabold mt-3 tracking-tight ${c.featured ? "text-white" : "text-[var(--text-primary)]"}`}>{c.value}</div>
            <div className={`text-[11px] font-medium mt-1.5 ${c.featured ? "text-emerald-100" : "text-[var(--text-muted)]"}`}>{c.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className={`${COMMON_UI.bentoCard} p-6 xl:col-span-7`}>
          <div className={COMMON_UI.sectionEyebrow}>FLOOR PERFORMANCE</div>
          <h3 className="font-heading text-lg font-extrabold text-[var(--text-primary)] mt-0.5 mb-4">Machine-Wise Planned vs Actual Sole Production</h3>
          <div className="h-[290px] w-full">
            {summary.machineProduction.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[var(--text-muted)]">Create a Production Plan & Job Card to view machine utilization chart.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.machineProduction}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                  <XAxis dataKey="machine" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="planned" name="Planned Target" fill="#94A3B8" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="actual" name="Good Output" fill="#10B981" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="reject" name="Rejected" fill="#F43F5E" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className={`${COMMON_UI.bentoCard} p-6 xl:col-span-5 flex flex-col`}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className={COMMON_UI.sectionEyebrow}>IMMUTABLE LEDGER</div>
              <h3 className="font-heading text-lg font-extrabold text-[var(--text-primary)] mt-0.5">Recent Stock Movements</h3>
            </div>
            <button type="button" onClick={() => navigate("/stock-ledger")} className={COMMON_UI.pillBtnGhost}>Full Ledger</button>
          </div>
          <div className="flex flex-col gap-2.5 overflow-y-auto max-h-[290px]">
            {summary.recentMovements.length === 0 ? (
              <div className="py-12 text-center text-xs text-[var(--text-muted)]">No ledger transactions recorded yet.</div>
            ) : (
              summary.recentMovements.map((mov: any) => {
                const isIn = mov.inQty > 0;
                return (
                  <div key={mov._id} className="flex items-center justify-between p-3 rounded-2xl bg-[var(--bg-subtle)]/75 border border-[var(--border-color)]">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${isIn ? "bg-emerald-500/15 text-emerald-600" : "bg-amber-500/15 text-amber-600"}`}>
                        {isIn ? <ArrowDownLeft size={15} /> : <ArrowUpRight size={15} />}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[var(--text-primary)] truncate">{mov.material?.name} ({mov.txnType})</div>
                        <div className="text-[11px] text-[var(--text-muted)]">Ref: {mov.refNumber} • Bal: {mov.closingBalance} {mov.material?.unit}</div>
                      </div>
                    </div>
                    <span className={`text-xs font-extrabold whitespace-nowrap ${isIn ? "text-emerald-600" : "text-rose-500"}`}>
                      {isIn ? `+${mov.inQty}` : `-${mov.outQty}`} {mov.material?.unit}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
