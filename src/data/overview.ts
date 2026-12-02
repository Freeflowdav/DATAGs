/*
  Mock data for the Overview page. Shapes are what the page needs from the API;
  values marked "placeholder" were invented for the mockup and must come from
  the real assessment before launch.
*/

export type Band = "critical" | "weak" | "developing" | "healthy" | "strong";

export const BANDS: { id: Band; label: string; from: number }[] = [
  { id: "critical", label: "Critical", from: 0 },
  { id: "weak", label: "Weak", from: 20 },
  { id: "developing", label: "Developing", from: 40 },
  { id: "healthy", label: "Healthy", from: 60 },
  { id: "strong", label: "Strong", from: 80 },
];

export interface ScoredMeasure {
  kind: "scored";
  id: string;
  name: string;
  description: string;
  figure: string;
  score: number;
  band: Band;
  /** Share of comparable companies this one is ahead of, 0–1. null while the group is forming. */
  peerShare: number | null;
  meaning: string;
  basis: string;
  trend: { fy: string; score: number; figure: string }[];
  tips: string[];
}

export interface UnscoredMeasure {
  kind: "unscored";
  id: string;
  name: string;
  description: string;
  reason: string;
  fixLabel: string;
}

export type Measure = ScoredMeasure | UnscoredMeasure;

export const company = {
  user: "Aditiya",
  name: "SAMPARKISU PRIVATE LIMITED",
  cin: "U80100KA2021PTC154319",
  lastChecked: "06 Nov 2026",
};

export const health = {
  score: 77,
  band: "healthy" as Band,
  basis: "From your MCA filings · up to FY 2024-25",
  peerShare: 0.92,
  peerCount: 83,
  previous: { fy: "FY 2023-24", score: 42 },
  changeReason: "driven by higher margins and lower burn in your latest filing.",
};

export const investor = {
  score: 56,
  label: "Operational gap",
  source: "From your pitch deck",
};

export const history = [
  { fy: "FY 22-23", date: new Date(2023, 2, 31), score: 22 },
  { fy: "FY 23-24", date: new Date(2024, 2, 31), score: 42 },
  { fy: "FY 24-25", date: new Date(2025, 2, 31), score: 77 },
];

export const alerts = [
  {
    id: "fy2122",
    title: "We couldn't read your FY 2021-22 filing",
    body: "That year is left out of your score and trend. Upload a clearer copy and we will re-check it.",
    action: "Upload filing",
  },
];

const defaultTips = ["Keep filing on time so each year counts towards your trend"];

export const measures: Measure[] = [
  {
    kind: "scored",
    id: "AR",
    name: "Adjusted revenue",
    description: "Sales, counting credit not yet collected",
    figure: "₹9.9 lakh",
    score: 92,
    band: "strong",
    peerShare: 0.95,
    meaning: "Your sales for the year, adjusted for invoices you have raised but not yet been paid for.",
    basis: "Revenue from operations and trade receivables in your filings.",
    trend: [
      { fy: "FY 22-23", score: 30, figure: "₹0.2 L" },
      { fy: "FY 23-24", score: 64, figure: "₹5.9 L" },
      { fy: "FY 24-25", score: 92, figure: "₹9.9 L" },
    ],
    tips: ["Keep growing repeat school contracts", ...defaultTips],
  },
  {
    kind: "scored",
    id: "GM",
    name: "Margins",
    description: "Left from each rupee after direct costs",
    figure: "65.3%",
    score: 91,
    band: "strong",
    peerShare: null,
    meaning: "How much of each rupee of sales is left after paying for what you sell.",
    basis: "Gross margin from your filings: 12.1%, 67.5%, 65.3%.",
    trend: [
      { fy: "FY 22-23", score: 35, figure: "12.1%" },
      { fy: "FY 23-24", score: 50, figure: "67.5%" },
      { fy: "FY 24-25", score: 91, figure: "65.3%" },
    ],
    tips: ["Review kit material costs each year", "Price teacher training to cover trainer time"],
  },
  {
    kind: "scored",
    id: "BURN",
    name: "Burn",
    description: "Cash used compared with cash held",
    figure: "Cash-positive",
    score: 93,
    band: "strong",
    peerShare: 0.95,
    meaning: "How quickly you use up the cash you hold. You earned more than you spent last year.",
    basis: "EBITDA and cash balances in your filings.",
    trend: [
      { fy: "FY 22-23", score: 40, figure: "−₹0.3 L" },
      { fy: "FY 23-24", score: 70, figure: "₹0.1 L" },
      { fy: "FY 24-25", score: 93, figure: "₹0.4 L" },
    ],
    tips: ["Keep three months of costs in reserve", ...defaultTips],
  },
  {
    kind: "scored",
    id: "SAFE",
    name: "Safety margin",
    description: "How far sales can fall before a loss",
    figure: "4% cushion", // placeholder
    score: 91,
    band: "strong",
    peerShare: 0.95,
    meaning: "How far your sales could drop before they stop covering your costs.",
    basis: "Revenue, fixed and variable costs in your filings.",
    trend: [
      { fy: "FY 22-23", score: 20, figure: "−50%" },
      { fy: "FY 23-24", score: 55, figure: "2%" },
      { fy: "FY 24-25", score: 91, figure: "4%" },
    ],
    tips: ["Turn one-off orders into yearly contracts", "Keep fixed costs flat as you grow"],
  },
  {
    kind: "scored",
    id: "CCC",
    name: "Cash conversion",
    description: "How fast stock and credit turn into cash",
    figure: "41 days", // placeholder
    score: 60,
    band: "healthy",
    peerShare: 0.64,
    meaning:
      "On average, money tied up in stock and unpaid invoices takes 41 days to come back as cash. Fewer days is better.",
    basis: "Worked out from trade receivables, inventories and payables in your filings.",
    trend: [
      { fy: "FY 22-23", score: 38, figure: "58 days" },
      { fy: "FY 23-24", score: 52, figure: "49 days" },
      { fy: "FY 24-25", score: 60, figure: "41 days" },
    ],
    tips: [
      "Invoice on delivery instead of at month-end",
      "Offer a small discount for payment within 10 days",
      "Follow up on invoices older than 30 days",
    ],
  },
  {
    kind: "unscored",
    id: "GROWTH",
    name: "Growth on track",
    description: "Latest revenue against your past growth",
    reason: "Needs four years of filings. Upload FY 2021-22 to unlock it.",
    fixLabel: "Upload filing",
  },
  {
    kind: "unscored",
    id: "CONC",
    name: "Customer concentration",
    description: "Share of revenue from your biggest customers",
    reason: "Not in MCA filings. Add your top-customer share to your MIS.",
    fixLabel: "Add to MIS",
  },
];

export function bandLabel(band: Band) {
  return BANDS.find((b) => b.id === band)?.label ?? band;
}

export function peerLabel(share: number | null) {
  if (share === null) return "Ranking not ready";
  if (share >= 0.95) return "Top 5%";
  return `Ahead of ${Math.round(share * 100)}%`;
}
