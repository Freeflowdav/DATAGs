/*
  Report data per KPI. `financialGap` is the scoring-engine-backed
  "Financial gap and opportunity" section: the RFH page's "Next three moves"
  reads its top suggestions from here, so the page and the report never disagree.

  The values are a mock shaped like the engine's response; swap `getKpiReport`
  for the API call when it is available. Suggestion copy mirrors the live
  portal's report for this company.
*/
import { investor } from "@/data/overview";

export type GapTone = "accent" | "healthy";

export interface GapSuggestion {
  /** Stable id; also the anchor on the report page (#rfh-gap-<id>). */
  id: string;
  rank: number;
  title: string;
  detail: string;
  /** Short, scannable effect of acting on it. */
  impact: string;
  tone: GapTone;
  /** Which part of the score it moves. */
  area: string;
}

export interface KpiReport {
  kpiId: string;
  generatedOn: string;
  engine: { name: string; version: string };
  investorReadiness: typeof investor;
  summary: string;
  financialGap: {
    headline: string;
    suggestions: GapSuggestion[];
  };
}

const RFH_REPORT: KpiReport = {
  kpiId: "rfh",
  generatedOn: "06 Nov 2026",
  engine: { name: "DATAGS scoring engine", version: "mock-2026.11" },
  investorReadiness: investor,
  summary:
    "Revenue has grown each year and the latest filing is cash-positive. The gaps are in unit economics that are not yet on the record: pricing, collections and proof that the product works.",
  financialGap: {
    headline: "Where the numbers leave money on the table, ranked by how much each would move your score.",
    suggestions: [
      {
        id: "price-card",
        rank: 1,
        title: "Publish a price card",
        detail:
          "Set out price per child per year, per school kit and per teacher-training day, with one worked pilot-to-paid example for a school. Without it, revenue per customer can't be scored.",
        impact: "Up to +6 points",
        tone: "healthy",
        area: "Viability",
      },
      {
        id: "collections",
        rank: 2,
        title: "Collect payments faster",
        detail:
          "Cash conversion (60) is your weakest scored measure. Invoice on delivery, offer a small discount for payment within 10 days and chase invoices older than 30 days.",
        impact: "Up to +4 points",
        tone: "healthy",
        area: "Cash conversion",
      },
      {
        id: "outcomes",
        rank: 3,
        title: "Record learning outcomes",
        detail:
          "Collect pre and post reading scores from your 800+ learners. Evidence that the kit works supports renewals and the price you can charge.",
        impact: "Unlocks renewal evidence",
        tone: "accent",
        area: "Execution",
      },
      {
        id: "renewals",
        rank: 4,
        title: "Turn pilots into documented renewals",
        detail: "Record which schools renewed and at what value. Repeat revenue is what lifts the score toward Strong.",
        impact: "Up to +3 points",
        tone: "healthy",
        area: "Execution",
      },
      {
        id: "filings",
        rank: 5,
        title: "Upload your FY 2021-22 filing",
        detail: "It couldn't be read. A clearer copy unlocks Growth on track and gives a four-year trend.",
        impact: "Unlocks 1 measure",
        tone: "accent",
        area: "Coverage",
      },
    ],
  },
};

const REPORTS: Record<string, KpiReport> = { rfh: RFH_REPORT };

export function getKpiReport(kpiId: string): KpiReport | undefined {
  return REPORTS[kpiId];
}

/** Anchor ids on the report page, shared with every link that points into it. */
export const reportAnchors = {
  kpi: (kpiId: string) => `${kpiId}-report`,
  financialGap: (kpiId: string) => `${kpiId}-financial-gap`,
  suggestion: (kpiId: string, suggestionId: string) => `${kpiId}-gap-${suggestionId}`,
  investorReadiness: (kpiId: string) => `${kpiId}-investor-readiness`,
};
