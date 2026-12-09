export const MOCK_LEADS = [];

export const MOCK_DASHBOARD_STATS = {
  byRange: {
    "6m": [
      { label: "Jul", synced: 1240, reconciled: 1180, anomalies: 18 },
      { label: "Aug", synced: 1490, reconciled: 1430, anomalies: 14 },
      { label: "Sep", synced: 1380, reconciled: 1340, anomalies: 11 },
      { label: "Oct", synced: 1790, reconciled: 1750, anomalies: 9 },
      { label: "Nov", synced: 2060, reconciled: 2025, anomalies: 6 },
      { label: "Dec", synced: 2420, reconciled: 2398, anomalies: 3 },
    ],
    "30d": [
      { label: "Wk 1", synced: 540, reconciled: 525, anomalies: 4 },
      { label: "Wk 2", synced: 610, reconciled: 598, anomalies: 2 },
      { label: "Wk 3", synced: 590, reconciled: 584, anomalies: 1 },
      { label: "Wk 4", synced: 680, reconciled: 675, anomalies: 1 },
    ],
    "7d": [
      { label: "Mon", synced: 92, reconciled: 90, anomalies: 1 },
      { label: "Tue", synced: 115, reconciled: 114, anomalies: 0 },
      { label: "Wed", synced: 108, reconciled: 106, anomalies: 1 },
      { label: "Thu", synced: 134, reconciled: 134, anomalies: 0 },
      { label: "Fri", synced: 142, reconciled: 140, anomalies: 1 },
      { label: "Sat", synced: 98, reconciled: 98, anomalies: 0 },
      { label: "Sun", synced: 74, reconciled: 74, anomalies: 0 },
    ],
  },
  sourceHealth: [
    { name: "Direct & Referral", value: 4520, color: "#10B981" },
    { name: "Paid Campaigns", value: 2860, color: "#1E293B" },
    { name: "Webinar Funnel", value: 1861, color: "#6EE7B7" },
  ],
  anomalies: [
    {
      id: "an-1",
      code: "JSA-14416",
      company: "Sharma Agro Equipments",
      issue: "Overdue invoice ₹25,000 crossed 7-day SLA",
      severity: "high",
    },
    {
      id: "an-2",
      code: "JSA-14417",
      company: "Verma Design Studio",
      issue: "Partial payment ₹15,000 awaiting UPI reconciliation",
      severity: "medium",
    },
    {
      id: "an-3",
      code: "JSA-14415",
      company: "Mosaico People Pvt. Ltd.",
      issue: "GSTIN verified & synced with 99.8% match score",
      severity: "resolved",
    },
  ],
};

export const MOCK_SALES_AGENTS = [];

export const MOCK_TAGS = [];

export const MOCK_CATEGORIES = [];

export const MOCK_BUSINESS_CATEGORIES = [];

export const MOCK_ROLES = [];

export const MOCK_PERMISSIONS = [];
