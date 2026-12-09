/*
  Mock KPI API.

  Shaped like the responses we expect from the analytics API, so swapping to real
  data means replacing the two accessors at the bottom with fetch calls:

    GET /api/kpis          → KpiListResponse
    GET /api/kpis/:kpiId   → KpiDetailResponse

  Values for Revenue & Financial Health mirror SAMPARKISU PRIVATE LIMITED's
  MCA filings (FY 2022-23 to FY 2024-25). Talent Pool's are illustrative. Coming-soon KPIs carry metadata only.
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

/** A suggested action that lifts one metric, ranked by how much it lifts the KPI's score. */
export interface NextMoveDTO {
  id: string;
  rank: number;
  /** Short label for the kind of move, e.g. "Close a gap". */
  kind: string;
  title: string;
  why: string;
  /** The metric the move lifts. */
  metricId: string;
}

export interface KpiDetailDTO extends KpiListItemDTO {
  period: { label: string; comparedTo: string; asOf: string };
  peers: { aheadOfShare: number; groupSize: number };
  metricGroups: MetricGroupDTO[];
  /** Next moves for KPIs without a full report (a KPI with a report takes its moves from there). */
  moves?: NextMoveDTO[];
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
  Talent Pool: the second live KPI. Five metrics in four groups, the same shape as Revenue & Financial Health.
  The numbers are illustrative (no filing carries them), so every metric is flagged isSample and its chart says
  "Sample data". They hang together: 14 people at the end of FY 2024-25, 2 of them experts (14%), 8 hires in the
  year, 79% still here after twelve months, 7 of 11 key roles filled (64%).
*/
const TP: KpiDetailDTO = {
  id: "talent-pool",
  code: "TP",
  name: "Talent Pool",
  description: "Whether you can hire, keep and grow the team the plan needs.",
  status: "live",
  headline: {
    value: { raw: 58, display: "58", unit: "/100" },
    change: { direction: "up", isPositive: true, display: "+7 pts", comparedTo: COMPARED_TO },
    target: { value: 75, display: "75 · Healthy", met: false },
    health: { tone: "developing", label: "Developing" },
  },
  period: { label: "FY 2024-25", comparedTo: COMPARED_TO, asOf: "06 Nov 2026" },
  peers: { aheadOfShare: 0.54, groupSize: 64 },
  metricGroups: [
    {
      id: "founders",
      name: "Founders",
      description: "Whether the people who started the company are all in.",
      metrics: [
        {
          id: "fc",
          name: "Founder conviction",
          definition: "How committed the founders are: working on it full-time, still holding their equity, and with their own money in.",
          value: { raw: 82, display: "82 / 100" },
          change: { direction: "up", isPositive: true, display: "+6 pts", comparedTo: COMPARED_TO },
          target: { display: "75 or more", met: true },
          status: { tone: "strong", label: "Strong" },
          score: 82,
          seriesUnit: "Conviction score",
          isSample: true,
          series: [],
          breakdown: [
            { label: "Founders full-time", value: 2, maxValue: 2 },
            { label: "Equity still held", value: 72, maxValue: 100 },
            { label: "Own money in the first round", value: 18, maxValue: 100 },
          ],
        },
      ],
    },
    {
      id: "strength",
      name: "Team strength",
      description: "Whether the roles the plan needs are filled, and by people who know the field.",
      metrics: [
        {
          id: "rc",
          name: "Role coverage",
          definition: "Share of the key roles in your plan that have someone in them today.",
          value: { raw: 64, display: "64%", unit: "%" },
          change: { direction: "up", isPositive: true, display: "+14 pts", comparedTo: COMPARED_TO },
          target: { display: "80%", met: false },
          status: { tone: "developing", label: "Developing" },
          score: 58,
          seriesUnit: "% of key roles filled",
          isSample: true,
          series: [],
          breakdown: [
            { label: "Leadership", value: 100, maxValue: 100 },
            { label: "Teaching", value: 75, maxValue: 100 },
            { label: "Product & tech", value: 50, maxValue: 100 },
            { label: "All key roles", value: 64, maxValue: 100 },
          ],
        },
        {
          id: "ed",
          name: "Expert density",
          definition: "Share of the team with deep experience in your field: five or more years, or specialist training.",
          value: { raw: 14, display: "14%", unit: "%" },
          change: { direction: "up", isPositive: true, display: "+3 pts", comparedTo: COMPARED_TO },
          target: { display: "25% of the team", met: false },
          status: { tone: "weak", label: "Weak" },
          score: 28,
          seriesUnit: "% of the team",
          isSample: true,
          // Experts ÷ headcount each quarter: the first expert joined in Q3 FY23, the second in Q3 FY25, and the
          // share thinned out in between as the team grew from 4 to 11.
          series: quarterly([0, 0, 25, 25, 17, 14, 13, 11, 10, 9, 15, 14]),
        },
      ],
    },
    {
      id: "hiring",
      name: "Hiring",
      description: "How quickly you add the people the plan needs.",
      metrics: [
        {
          id: "hv",
          name: "Hiring velocity",
          definition: "People hired each quarter, counted when the offer is accepted.",
          value: { raw: 8, display: "8 hires" },
          change: { direction: "up", isPositive: true, display: "+3", comparedTo: COMPARED_TO },
          target: { display: "10 a year", met: false },
          status: { tone: "healthy", label: "Healthy" },
          score: 66,
          seriesUnit: "Hires each quarter",
          isSample: true,
          series: quarterly([1, 0, 1, 1, 1, 1, 2, 1, 2, 2, 1, 3]),
        },
      ],
    },
    {
      id: "retention",
      name: "Retention",
      description: "How many people stay once they join.",
      metrics: [
        {
          id: "ret",
          name: "Retention",
          definition: "Share of the team still with you twelve months later.",
          value: { raw: 79, display: "79%", unit: "%" },
          change: { direction: "up", isPositive: true, display: "+4 pts", comparedTo: COMPARED_TO },
          target: { display: "85% or more", met: false },
          status: { tone: "developing", label: "Developing" },
          score: 58,
          seriesUnit: "% still here after a year",
          isSample: true,
          series: quarterly([60, 62, 65, 67, 70, 71, 73, 75, 75, 76, 78, 79]),
        },
      ],
    },
  ],
  moves: [
    {
      id: "expert-hire",
      rank: 1,
      kind: "Close a gap",
      title: "Hire a domain expert",
      why: "Only 2 of your 14 people have deep experience in your field. One senior hire takes expert density from 14% to 20%.",
      metricId: "ed",
    },
    {
      id: "tech-lead",
      rank: 2,
      kind: "Close a gap",
      title: "Fill the product and tech lead",
      why: "Half your product and tech roles are open. Filling the lead role takes key-role coverage from 64% to 73%.",
      metricId: "rc",
    },
    {
      id: "first-year",
      rank: 3,
      kind: "Keep people",
      title: "Check in with first-year hires",
      why: "Most people who left did so in their first year. Keeping two more of them reaches the 85% retention target.",
      metricId: "ret",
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
