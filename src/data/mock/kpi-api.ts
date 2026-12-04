/*
  Mock KPI API.

  Shaped like the responses we expect from the analytics API, so swapping to real
  data means replacing the two accessors at the bottom with fetch calls:

    GET /api/kpis          → KpiListResponse
    GET /api/kpis/:kpiId   → KpiDetailResponse

  Values for Revenue & Financial Health mirror SAMPARKISU PRIVATE LIMITED's
  MCA filings (FY 2022-23 to FY 2024-25). Coming-soon KPIs carry metadata only.
*/

export type KpiStatus = "live" | "coming_soon";
export type Direction = "up" | "down" | "flat";
export type HealthTone = "critical" | "weak" | "developing" | "healthy" | "strong";

export interface DisplayValue {
  /** Machine value; null when not available. */
  raw: number | null;
  /** Pre-formatted for display, in the API's locale (₹ lakh, %, days). */
  display: string;
  unit?: string;
}

export interface Change {
  direction: Direction;
  /** Whether this direction is good for this metric (fewer days is good, so "down" can be positive). */
  isPositive: boolean;
  display: string;
  comparedTo: string;
}

export interface Target {
  display: string;
  /** true = met, false = not yet, null = no target set. */
  met: boolean | null;
}

export interface SeriesPoint {
  /** Display label, e.g. "Q1 FY23". */
  period: string;
  /** ISO date of the period end, for time-series charts. */
  date: string;
  value: number;
}

export interface BreakdownSlice {
  label: string;
  value: number;
  maxValue: number;
}

export interface MetricDTO {
  id: string;
  name: string;
  definition: string;
  value: DisplayValue;
  change: Change | null;
  target: Target | null;
  status: { tone: HealthTone | "not_scored"; label: string };
  /** 0–100 score where scored. */
  score: number | null;
  /** Why the metric can't be shown yet, when value.raw is null. */
  unavailableReason?: string;
  /** Quarterly history for the metric's chart. */
  series: SeriesPoint[];
  /** Unit the series is in, for axis and tooltip labels (e.g. "₹ L", "%", "days"). */
  seriesUnit: string;
  /** Expected path for the coming quarters (forecast metrics only). */
  forecast?: SeriesPoint[];
  /** Part-of-whole split (concentration metrics only). */
  breakdown?: BreakdownSlice[];
  /** true when the chart shows illustrative data because the real metric isn't available yet. */
  isSample?: boolean;
}

export interface MetricGroupDTO {
  id: string;
  name: string;
  description: string;
  metrics: MetricDTO[];
}

export interface KpiListItemDTO {
  id: string;
  code: string;
  name: string;
  description: string;
  status: KpiStatus;
  /** true for a KPI shown with illustrative data, as an example of a KPI that isn't live yet. */
  sample?: boolean;
  /** Present for live KPIs only. */
  headline: {
    value: DisplayValue;
    change: Change;
    target: Target & { value: number };
    health: { tone: HealthTone; label: string };
  } | null;
}

export interface KpiDetailDTO extends KpiListItemDTO {
  period: { label: string; comparedTo: string; asOf: string };
  peers: { aheadOfShare: number; groupSize: number };
  metricGroups: MetricGroupDTO[];
}

export interface KpiListResponse {
  data: KpiListItemDTO[];
  meta: { generatedAt: string; company: { name: string; cin: string } };
}

export interface KpiDetailResponse {
  data: KpiDetailDTO;
  meta: { generatedAt: string; source: string };
}

/* ---------------- Mock payloads ---------------- */

/** Quarter ends for FY 2022-23 → FY 2024-25 (Indian fiscal year, April–March). */
const QUARTERS: { period: string; date: string }[] = [22, 23, 24].flatMap((y) => [
  { period: `Q1 FY${y + 1}`, date: `20${y}-06-30` },
  { period: `Q2 FY${y + 1}`, date: `20${y}-09-30` },
  { period: `Q3 FY${y + 1}`, date: `20${y}-12-31` },
  { period: `Q4 FY${y + 1}`, date: `20${y + 1}-03-31` },
]);

/** Twelve quarterly values → series points. Values are dummy but average to the filed yearly figures. */
const quarterly = (values: number[]): SeriesPoint[] => QUARTERS.map((q, i) => ({ ...q, value: values[i] }));

const COMPARED_TO = "FY 2023-24";

const RFH: KpiDetailDTO = {
  id: "rfh",
  code: "RFH",
  name: "Revenue & Financial Health",
  description: "How well your revenue, margins and cash hold up, scored from your MCA filings.",
  status: "live",
  headline: {
    value: { raw: 77, display: "77", unit: "/100" },
    change: { direction: "up", isPositive: true, display: "+35 pts", comparedTo: COMPARED_TO },
    target: { value: 80, display: "80 · Strong", met: false },
    health: { tone: "healthy", label: "Healthy" },
  },
  period: { label: "FY 2024-25", comparedTo: COMPARED_TO, asOf: "06 Nov 2026" },
  peers: { aheadOfShare: 0.92, groupSize: 83 },
  metricGroups: [
    {
      id: "revenue",
      name: "Revenue",
      description: "How much you sell and whether it keeps growing.",
      metrics: [
        {
          id: "ar",
          name: "Adjusted revenue",
          definition: "Sales for the year, counting invoices raised but not yet paid.",
          value: { raw: 990000, display: "₹9.9 L" },
          change: { direction: "up", isPositive: true, display: "+68%", comparedTo: COMPARED_TO },
          target: { display: "₹15 L", met: false },
          status: { tone: "strong", label: "Strong" },
          score: 92,
          seriesUnit: "₹ L",
          series: quarterly([0.02, 0.03, 0.06, 0.09, 0.9, 1.3, 1.6, 2.1, 2.0, 2.3, 2.6, 3.0]),
        },
        {
          id: "growth",
          name: "Growth on track",
          definition: "Latest revenue compared with the growth path of your earlier years.",
          value: { raw: null, display: "—" },
          change: null,
          target: { display: "Within 10% of path", met: null },
          status: { tone: "not_scored", label: "Not scored" },
          score: null,
          unavailableReason: "Needs four years of filings. Upload FY 2021-22 to unlock it.",
          seriesUnit: "₹ L / yr",
          isSample: true,
          // Annualised revenue run-rate, then the path it would need to stay on track.
          series: quarterly([0.1, 0.1, 0.2, 0.4, 3.6, 5.2, 6.4, 8.4, 8.0, 9.2, 10.4, 12.0]),
          forecast: [
            { period: "Q1 FY26", date: "2025-06-30", value: 13.2 },
            { period: "Q2 FY26", date: "2025-09-30", value: 14.5 },
            { period: "Q3 FY26", date: "2025-12-31", value: 15.9 },
            { period: "Q4 FY26", date: "2026-03-31", value: 17.4 },
          ],
        },
      ],
    },
    {
      id: "profitability",
      name: "Profitability",
      description: "What's left from each rupee of sales, and how much room you have.",
      metrics: [
        {
          id: "gm",
          name: "Margins",
          definition: "Share of each rupee of sales left after the direct cost of what you sell.",
          value: { raw: 65.3, display: "65.3%", unit: "%" },
          change: { direction: "down", isPositive: false, display: "−2.2 pts", comparedTo: COMPARED_TO },
          target: { display: "60%", met: true },
          status: { tone: "strong", label: "Strong" },
          score: 91,
          seriesUnit: "%",
          series: quarterly([8, 10, 13, 17, 60, 66, 71, 73, 68, 66, 64, 63]),
        },
        {
          id: "safe",
          name: "Safety margin",
          definition: "How far sales could fall before they stop covering your costs.",
          value: { raw: 4, display: "4%", unit: "%" },
          change: { direction: "up", isPositive: true, display: "+2 pts", comparedTo: COMPARED_TO },
          target: { display: "10%", met: false },
          status: { tone: "strong", label: "Strong" },
          score: 91,
          seriesUnit: "%",
          series: quarterly([-70, -58, -45, -30, -5, 2, 4, 6, 3, 4, 5, 4]),
        },
      ],
    },
    {
      id: "cash",
      name: "Cash & liquidity",
      description: "How fast cash comes back and how quickly you use it.",
      metrics: [
        {
          id: "burn",
          name: "Burn",
          definition: "Cash used in the year compared with the cash you hold.",
          value: { raw: 40000, display: "Cash-positive" },
          change: { direction: "up", isPositive: true, display: "+₹0.3 L EBITDA", comparedTo: COMPARED_TO },
          target: { display: "Break-even or better", met: true },
          status: { tone: "strong", label: "Strong" },
          score: 93,
          seriesUnit: "₹ K EBITDA",
          series: quarterly([-12, -9, -6, -3, -4, 2, 5, 7, 6, 9, 11, 14]),
        },
        {
          id: "ccc",
          name: "Cash conversion",
          definition: "Days for money tied up in stock and unpaid invoices to come back as cash.",
          value: { raw: 41, display: "41 days", unit: "days" },
          change: { direction: "down", isPositive: true, display: "−8 days", comparedTo: COMPARED_TO },
          target: { display: "30 days", met: false },
          status: { tone: "healthy", label: "Healthy" },
          score: 60,
          seriesUnit: "days",
          series: quarterly([62, 60, 57, 54, 52, 50, 48, 46, 44, 42, 40, 38]),
        },
      ],
    },
    {
      id: "customers",
      name: "Customers",
      description: "How much your revenue depends on a few customers.",
      metrics: [
        {
          id: "conc",
          name: "Customer concentration",
          definition: "Share of revenue that comes from your largest customers.",
          value: { raw: null, display: "—" },
          change: null,
          target: { display: "Top 5 under 40%", met: null },
          status: { tone: "not_scored", label: "Not scored" },
          score: null,
          unavailableReason: "Not in MCA filings. Add your top-customer share to your MIS.",
          seriesUnit: "% of revenue",
          isSample: true,
          series: [],
          breakdown: [
            { label: "Largest customer", value: 18, maxValue: 100 },
            { label: "Top 3", value: 34, maxValue: 100 },
            { label: "Top 5", value: 46, maxValue: 100 },
          ],
        },
      ],
    },
  ],
};

/*
  Talent pool: an EXAMPLE KPI with illustrative numbers, so the Metrics page can show what a second live KPI
  looks like. Every metric is flagged isSample and the KPI is flagged sample, so it stays out of the sidebar,
  Overview and Report, and the Metrics page labels it as example data.
*/
const TP: KpiDetailDTO = {
  id: "talent-pool",
  code: "TP",
  name: "Talent Pool",
  description: "Whether you can hire, keep and grow the team the plan needs.",
  status: "live",
  sample: true,
  headline: {
    value: { raw: 64, display: "64", unit: "/100" },
    change: { direction: "up", isPositive: true, display: "+9 pts", comparedTo: COMPARED_TO },
    target: { value: 75, display: "75 · Strong", met: false },
    health: { tone: "developing", label: "Developing" },
  },
  period: { label: "FY 2024-25", comparedTo: COMPARED_TO, asOf: "06 Nov 2026" },
  peers: { aheadOfShare: 0.58, groupSize: 64 },
  metricGroups: [
    {
      id: "team",
      name: "Team",
      description: "How big the team is and how much revenue each person supports.",
      metrics: [
        {
          id: "hc",
          name: "Headcount",
          definition: "People on payroll at the end of each quarter, full-time and contract.",
          value: { raw: 14, display: "14 people" },
          change: { direction: "up", isPositive: true, display: "+5", comparedTo: COMPARED_TO },
          target: { display: "18 by FY26", met: false },
          status: { tone: "healthy", label: "Healthy" },
          score: 68,
          seriesUnit: "people",
          isSample: true,
          series: quarterly([3, 3, 4, 4, 6, 7, 8, 9, 10, 11, 13, 14]),
        },
        {
          id: "rpe",
          name: "Revenue per employee",
          definition: "Yearly revenue divided by the average headcount: how much each person brings in.",
          // FY25 average of the quarterly points below (each quarter's revenue × 4 ÷ its headcount).
          value: { raw: 0.83, display: "₹0.83 L" },
          change: { direction: "up", isPositive: true, display: "+₹0.06 L", comparedTo: COMPARED_TO },
          target: { display: "₹1 L", met: false },
          status: { tone: "developing", label: "Developing" },
          score: 52,
          seriesUnit: "₹ L / person",
          isSample: true,
          series: quarterly([0.03, 0.04, 0.06, 0.09, 0.6, 0.74, 0.8, 0.93, 0.8, 0.84, 0.8, 0.86]),
        },
      ],
    },
    {
      id: "hiring",
      name: "Hiring",
      description: "How quickly open roles get filled, and how often offers are accepted.",
      metrics: [
        {
          id: "tth",
          name: "Time to hire",
          definition: "Days from opening a role to the accepted offer, averaged over the quarter's hires.",
          value: { raw: 38, display: "38 days", unit: "days" },
          change: { direction: "down", isPositive: true, display: "−9 days", comparedTo: COMPARED_TO },
          target: { display: "30 days", met: false },
          status: { tone: "developing", label: "Developing" },
          score: 55,
          seriesUnit: "days",
          isSample: true,
          series: quarterly([64, 60, 58, 55, 52, 50, 49, 47, 45, 42, 40, 38]),
        },
        {
          id: "oar",
          name: "Offer acceptance",
          definition: "Share of offers made that candidates accepted.",
          value: { raw: 78, display: "78%", unit: "%" },
          change: { direction: "up", isPositive: true, display: "+6 pts", comparedTo: COMPARED_TO },
          target: { display: "70%", met: true },
          status: { tone: "strong", label: "Strong" },
          score: 84,
          seriesUnit: "%",
          isSample: true,
          series: quarterly([55, 58, 60, 62, 66, 68, 70, 72, 74, 75, 77, 78]),
        },
      ],
    },
    {
      id: "retention",
      name: "Retention",
      description: "How many people stay, and where the team is thin.",
      metrics: [
        {
          id: "attr",
          name: "Attrition",
          definition: "Share of the team that left in the last twelve months.",
          value: { raw: 21, display: "21%", unit: "%" },
          change: { direction: "down", isPositive: true, display: "−4 pts", comparedTo: COMPARED_TO },
          target: { display: "15% or less", met: false },
          status: { tone: "weak", label: "Weak" },
          score: 38,
          seriesUnit: "% per year",
          isSample: true,
          series: quarterly([40, 38, 35, 33, 30, 29, 27, 25, 25, 24, 22, 21]),
        },
        {
          id: "cover",
          name: "Key-role coverage",
          definition: "Share of critical roles with a trained second person who could step in.",
          value: { raw: 40, display: "40%", unit: "%" },
          change: { direction: "up", isPositive: true, display: "+15 pts", comparedTo: COMPARED_TO },
          target: { display: "70%", met: false },
          status: { tone: "developing", label: "Developing" },
          score: 45,
          seriesUnit: "% of critical roles covered",
          isSample: true,
          series: [],
          breakdown: [
            { label: "Teaching leads", value: 75, maxValue: 100 },
            { label: "Content", value: 50, maxValue: 100 },
            { label: "Overall", value: 40, maxValue: 100 },
          ],
        },
      ],
    },
  ],
};

const COMING_SOON: KpiListItemDTO[] = [
  {
    id: "customer-growth",
    code: "CG",
    name: "Customer Growth",
    description: "New, active and returning customers over time.",
    status: "coming_soon",
    headline: null,
  },
  {
    id: "retention",
    code: "RET",
    name: "Retention",
    description: "How many customers renew and how much revenue they keep.",
    status: "coming_soon",
    headline: null,
  },
  {
    id: "unit-economics",
    code: "UE",
    name: "Unit Economics",
    description: "What a customer costs to win and what they're worth.",
    status: "coming_soon",
    headline: null,
  },
  {
    id: "operational-efficiency",
    code: "OE",
    name: "Operational Efficiency",
    description: "Revenue per person, cost to serve and overheads.",
    status: "coming_soon",
    headline: null,
  },
  {
    id: "product-engagement",
    code: "PE",
    name: "Product Engagement",
    description: "How often learners and schools use what you sell.",
    status: "coming_soon",
    headline: null,
  },
];

const DETAILS: Record<string, KpiDetailDTO> = { rfh: RFH, "talent-pool": TP };

const toListItem = ({ id, code, name, description, status, sample, headline }: KpiListItemDTO): KpiListItemDTO => ({
  id,
  code,
  name,
  description,
  status,
  ...(sample ? { sample } : {}),
  headline,
});

export const KPI_LIST_RESPONSE: KpiListResponse = {
  data: [toListItem(RFH), toListItem(TP), ...COMING_SOON],
  meta: {
    generatedAt: "2026-11-06T09:30:00+05:30",
    company: { name: "SAMPARKISU PRIVATE LIMITED", cin: "U80100KA2021PTC154319" },
  },
};

/* ---------------- Accessors (swap for fetch calls) ---------------- */

export function getKpiList(): KpiListResponse {
  return KPI_LIST_RESPONSE;
}

export function getKpiDetail(kpiId: string): KpiDetailResponse | null {
  const data = DETAILS[kpiId];
  return data ? { data, meta: { generatedAt: "2026-11-06T09:30:00+05:30", source: "DATAGS scoring engine (mock)" } } : null;
}
