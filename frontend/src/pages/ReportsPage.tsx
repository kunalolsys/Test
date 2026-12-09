import React from "react";
import { Download, FileSpreadsheet } from "lucide-react";
import api from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import { PageHeader } from "@/components/PageHeader";
import { COMMON_UI } from "@/theme/tokens";

export const ReportsPage: React.FC = () => {
  const toast = useToast();

  const downloadExcel = async (type: string, label: string) => {
    try {
      const res = await api.get(`/erp/reports/export/${type}`, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = `HMQ_${type}_report.xlsx`;
      a.click();
      toast.success(`${label} downloaded`);
    } catch {
      toast.error("Failed to download report");
    }
  };

  const reports = [
    { type: "stock-summary", title: "Raw Material Stock & Valuation Report", desc: "Live stock balance, min/reorder levels, weighted average rate, and total inventory value." },
    { type: "orders", title: "Customer Orders & Fulfillment Reconciliation", desc: "Ordered vs Produced vs Packed vs Dispatched quantities across all customer orders." },
    { type: "production", title: "Machine & Shift Production Report", desc: "Job card targets, good sole pairs produced, rejections, and material wastage." },
    { type: "dispatch", title: "Finished Goods Dispatch Register", desc: "Complete vehicle-wise and LR-wise dispatch statement." },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="MIS & ANALYTICS"
        title="HMQ Shoes Venture Reports"
        description="Export reconciled Excel (.xlsx) registers for inventory valuation, orders, floor production, and dispatch."
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reports.map((rep) => (
          <div key={rep.type} className={`${COMMON_UI.bentoCard} p-6 flex flex-col justify-between gap-4`}>
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-2xl bg-[#10B981]/15 text-[#059669] flex items-center justify-center shrink-0">
                <FileSpreadsheet size={20} />
              </div>
              <div>
                <h3 className="font-heading font-extrabold text-base text-[var(--text-primary)]">{rep.title}</h3>
                <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">{rep.desc}</p>
              </div>
            </div>
            <div>
              <button type="button" onClick={() => downloadExcel(rep.type, rep.title)} className={COMMON_UI.pillBtnPrimary}>
                <Download size={14} /> Download Excel (.xlsx)
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
