import React, { useEffect, useState } from "react";
import { Save } from "lucide-react";
import api from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import { PageHeader } from "@/components/PageHeader";
import { COMMON_UI } from "@/theme/tokens";

export const FactorySettingsPage: React.FC = () => {
  const toast = useToast();
  const [rules, setRules] = useState<any>({
    allowGrnWithoutPo: true,
    valuationMethod: "WEIGHTED_AVG",
    reserveStockOnOrderApproval: false,
    trackDieAsStockItem: false,
    requireDispatchApproval: false,
    requireAdjustmentApproval: true,
  });

  useEffect(() => {
    api.get("/erp/settings").then((res) => { if (res.data?.data) setRules(res.data.data); });
  }, []);

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.put("/erp/settings", rules);
    toast.success("HMQ Factory policy rules updated");
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="OWNER GOVERNANCE"
        title="Factory Policy & Owner Confirmation Rules"
        description="Configure PO requirements, stock valuation method, order material reservation, and approval gates."
      />
      <form onSubmit={saveSettings} className={`${COMMON_UI.bentoCard} p-6 max-w-3xl flex flex-col gap-4`}>
        <label className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-subtle)] cursor-pointer">
          <span className="text-xs font-bold">Allow Stock In (GRN) receiving without a Purchase Order</span>
          <input type="checkbox" checked={rules.allowGrnWithoutPo} onChange={(e) => setRules({ ...rules, allowGrnWithoutPo: e.target.checked })} className="accent-[#10B981] w-4 h-4" />
        </label>
        <label className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-subtle)] cursor-pointer">
          <span className="text-xs font-bold">Reserve Raw Material Stock automatically upon GM Order Approval</span>
          <input type="checkbox" checked={rules.reserveStockOnOrderApproval} onChange={(e) => setRules({ ...rules, reserveStockOnOrderApproval: e.target.checked })} className="accent-[#10B981] w-4 h-4" />
        </label>
        <label className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-subtle)] cursor-pointer">
          <span className="text-xs font-bold">Track Die/Moulds as Inventory Stock Items (instead of Master Catalog only)</span>
          <input type="checkbox" checked={rules.trackDieAsStockItem} onChange={(e) => setRules({ ...rules, trackDieAsStockItem: e.target.checked })} className="accent-[#10B981] w-4 h-4" />
        </label>
        <div>
          <label className="block text-xs font-bold mb-1">Inventory Valuation Method</label>
          <select value={rules.valuationMethod} onChange={(e) => setRules({ ...rules, valuationMethod: e.target.value })} className={COMMON_UI.inputBase}>
            <option value="WEIGHTED_AVG">Weighted Average Rate</option>
            <option value="FIFO">First-In First-Out (FIFO)</option>
          </select>
        </div>
        <div className="pt-2">
          <button type="submit" className={COMMON_UI.pillBtnPrimary}><Save size={14} /> Save Factory Rules</button>
        </div>
      </form>
    </div>
  );
};
