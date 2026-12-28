/*
  Mock KPI API.

  Shaped like the responses we expect from the analytics API, so swapping to real
  data means replacing the two accessors at the bottom with fetch calls:

    GET /api/kpis          → KpiListResponse
    GET /api/kpis/:kpiId   → KpiDetailResponse

  Values for Revenue & Financial Health mirror SAMPARKISU PRIVATE LIMITED's
  MCA filings (FY 2022-23 to FY 2024-25). Talent Pool's are illustrative, worked out from ./talent.ts. Coming-soon
  KPIs carry metadata only.
*/
import type { SourceKind } from "@/data/report";
import {
  COVERED_SERIES,
  CRITICAL_COVERED,
  CRITICAL_SKILLS,
  DEPARTMENTS as TP_DEPARTMENTS,
  FLOW,
  FOUNDER_FIT,
  HIRES_BY_DEPT,
  HIRES_LATEST_YEAR,
  HIRES_PREVIOUS_YEAR,
  HIRES_SERIES,
  LEFT_LATEST_YEAR,
  RETENTION_LATEST,
  RETENTION_PREVIOUS,
} from "./talent";
import { BOARD_RULE } from "@/config/compliance-scoring";
import type { AssessedFiling, BoardYear } from "@/lib/compliance";
import { COMPLIANCE_BEFORE, COMPLIANCE_NOW, filingsMeasure, governanceMeasure, scoreChange } from "./compliance";
import { fmtDay } from "@/lib/day";

export type KpiStatus = "live" | "coming_soon";
export type Direction = "up" | "down" | "flat";
export type HealthTone = "critical" | "weak" | "developing" | "healthy" | "strong";

export interface DisplayValue {
  /** Machine value; null when not available. */
  raw: number | null;
  /** Pre-formatted for display, in the API's locale (₹ lakh, %, days). */
  display: string;
  unit?: string;
  /** A short line under the value, e.g. "67% of needed departments". */
  note?: string;
}

export interface Change {
  direction: Direction;
  /** Whether this direction is good for this metric (fewer days is good, so "down" can be positive). null for a
      metric read as an observation: the change is shown in a neutral colour. */
  isPositive: boolean | null;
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
  /** Shorter label for tight chart axes, e.g. "Own money" for "Own money in the first round". */
  shortLabel?: string;
  value: number;
  maxValue: number;
  /** Points this slice adds to the metric's score, when the score is built from its slices. */
  points?: number;
}

export interface MetricDTO {
  id: string;
  name: string;
  definition: string;
  /** "compact": on the KPI page the chart explains the metric, so the definition isn't shown and the facts (current
      value, change, cohort median) sit beside the title. Every Talent Pool metric uses it. */
  layout?: "compact";
  value: DisplayValue;
  change: Change | null;
  target: Target | null;
  status: { tone: HealthTone | "not_scored"; label: string };
  /** Where the current value comes from. Left out when there is no value, or when it is sample data. */
  source?: SourceKind;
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
  /** Part-of-whole split: concentration and coverage metrics, or a series metric's latest year by category. */
  breakdown?: BreakdownSlice[];
  /** Caption for the breakdown when it gets its own chart beside the series, e.g. "Hires in FY 2024-25, by department". */
  breakdownTitle?: string;
  /** true when the chart shows illustrative data because the real metric isn't available yet. */
  isSample?: boolean;
  /** The cohort's median, shown beside the value as a neutral reference (never a target). Metrics with no target
      show this in its place. */
  peer?: PeerMedian;
  /** Founder fit: each founder against the skills the company needs (lib/skill-fit.ts). */
  founderFit?: FounderFitDTO;
  /** Expert density: the critical skills and who on the founding team has them. */
  criticalSkills?: CriticalSkillDTO[];
  /** Role coverage: each needed department, covered or not at every quarter's end. */
  departments?: DepartmentDTO[];
  /** Set on a metric that explains a measure and has no score of its own: the measure's name. */
  partOf?: string;
  /** Compliance: the filings or meetings behind the metric, one by one. */
  records?: ComplianceRecordsDTO;
  /** Retention: per quarter, of the people there at its start, who stayed through it and who left. */
  flow?: TeamFlowDTO[];
  /** What the numbers point to, with a suggestion where one helps. Shown as text under the chart, never in it. */
  notes?: { title: string; body: string }[];
}

/* ---------------- Market claims: the RFH report's section 02, not a KPI (see ./claims.ts) ---------------- */

/** TAM, SAM and SOM are only ever what the deck itself labels; we never assign a tier. */
export type ClaimTier = "tam" | "sam" | "som" | "unlabelled";
export type ClaimType = "customer_count" | "market_size" | "price" | "revenue_claim" | "growth" | "target_customer_text" | "geography";
/** How a quote was verified. A quote not found on its page is rejected and never reaches the founder. */
export type QuoteCheck = "verbatim" | "image_only";

/** A market claim, in the deck's own words. Nothing is paraphrased. */
export interface DeckClaimDTO {
  id: string;
  type: ClaimType;
  tier: ClaimTier;
  /** The claim in a few words, for lists and charts: "75,000+ schools", "₹2,000 Cr market". Ours, not the deck's. */
  label: string;
  /** A market size claim in ₹ crore a year, so it can be drawn against the market. */
  inr?: number;
  /** Exact words from the deck, one page. */
  quote: string;
  /** The number as printed, highlighted inside the quote. */
  figure?: string;
  page: number;
  quoteCheck: QuoteCheck;
  /** Who or what is counted or priced, in the deck's words. */
  scope?: string;
  geography?: string;
  /** The source the deck cites, shown as "Deck cites: …". */
  sourceNote?: string;
}

/** A group the deck says will buy or use the product, matched to the market data we hold. Bases are never merged. */
export interface CustomerBaseDTO {
  id: string;
  wording: string;
  page: number;
  quoteCheck: QuoteCheck;
  match: {
    market: "edtech" | "manufacturing" | "none";
    quality: "exact" | "partial" | "none";
    /** What our data lacks, for a partial match. */
    missing?: string;
    rationale: string;
    /** We inferred the base because the deck doesn't state one: always labelled as our interpretation. */
    interpretation: boolean;
  };
}

/** One figure about a pool (its count, spend per customer or ₹ size), or the reason it's missing. */
export interface PoolFigureDTO {
  /** "1.15 Cr", "₹9,000 Cr"; null when not available. */
  display: string | null;
  /** The same figure as a number (₹ crore for a size), and its range, for charts. */
  value?: number;
  low?: number;
  high?: number;
  /** Words after the figure: "students", "a year". */
  unit?: string;
  /** The range, when the figure has one: "₹7,800–10,400 Cr". */
  range?: string;
  /** Survey sampling error, kept apart from the range: "± 3%". */
  sampling?: string;
  /** Source chip: "UDISE+ 2025-26 school census". */
  source?: string;
  /** The figure is only a floor, so going above it proves nothing. */
  floor?: boolean;
  /** The figure's unit isn't the customer (spend per person of any age): read as a comparison only. */
  comparisonOnly?: boolean;
  /** Estimated from a wider counted group, and from which. */
  estimatedFrom?: string;
  /** Why it isn't available, in plain words. */
  reason?: string;
}

/** One countable group cut from a matched base. Pools are never added together. */
export interface CustomerPoolDTO {
  id: string;
  baseId: string;
  label: string;
  market: "edtech" | "manufacturing";
  /** "Students", "Schools", "Factories". */
  unitLabel: string;
  model: "b2c" | "b2b_institution" | "b2g" | "b2b_factory";
  /** The cut in one line: "K-12 · Karnataka · Classes 1 to 5 · all managements". */
  cut: string;
  /** 0–1: our judgement that this is what the deck means. Pools under 0.5 are for operators only and never sent here. */
  confidence: number;
  count: PoolFigureDTO;
  spend: PoolFigureDTO;
  size: PoolFigureDTO;
}

/**
 * The outcome of one check. Against a counted figure a claim is impossible, near the limit or fits; only against an
 * estimate is it above or below. Lower bound and comparison only test no limit; not available and not comparable
 * carry a reason instead of a figure.
 */
export type ClaimVerdict =
  | "impossible"
  | "above_estimate"
  | "below_estimate"
  | "near_limit"
  | "fits"
  | "lower_bound"
  | "comparison_only"
  | "not_available"
  | "not_comparable";

export interface ClaimCheckDTO {
  id: string;
  claimId: string;
  poolId: string;
  kind: "claim_check" | "units_to_target" | "growth_check";
  verdict: ClaimVerdict;
  /** One computed sentence: "The claim is 95.7% of the pool." */
  text: string;
  /** The claim as a share of the market figure, e.g. 95.7. */
  share?: number;
  /** What the claim is compared on, in one unit, so both can be drawn on one scale. For growth, a yearly %. */
  claim?: { value: number; display: string };
  market?: {
    /** "Karnataka primary-school students", or the counted parent group for a reference check. */
    label: string;
    value: number;
    low?: number;
    high?: number;
    display: string;
    range?: string;
    source: string;
    basis: "counted" | "estimate" | "floor" | "comparison";
  };
  /** Why there's no figure, for not available and not comparable. */
  reason?: string;
  /** An estimated pool's second check, against the counted group it was cut from: shown under the main one. */
  reference?: ClaimCheckDTO;
}

export interface ClaimAnalysisDTO {
  deck: { name: string; pages: number; uploaded: string };
  claims: DeckClaimDTO[];
  bases: CustomerBaseDTO[];
  /** Founder-visible pools only (confidence 0.5 or more), most confident first. */
  pools: CustomerPoolDTO[];
  checks: ClaimCheckDTO[];
}

/** A neutral reference: the median of similar companies. Median, not average, so a few outliers can't skew it. */
export interface PeerMedian {
  value: number;
  display: string;
  /** Unit words after the value, e.g. "of needed departments". */
  note?: string;
  groupSize: number;
}

export interface FounderFitDTO {
  founders: {
    id: string;
    name: string;
    role: string;
    summary: string;
    /** The founder's own score, on their own. */
    score: number;
    foundedBefore: boolean;
    /** The roles their months come from, and what each counted towards. */
    career: { title: string; org: string; months: number; counts: string[] }[];
  }[];
  /** The skills the company needs, most important first. `months` is per founder, in the order above. `points`
      is what the team earns from the skill, out of `maxPoints` (its weight × 100). */
  skills: { id: string; name: string; importance: 1 | 2 | 3; weightPct: number; from: string[]; months: number[]; best: number; points: number; maxPoints: number }[];
  /** Business experience: running a team, a budget or a P&L. Its weight depends on the company. */
  business: { weightPct: number; months: number[]; best: number; points: number; maxPoints: number };
  /** The sector and offerings the needed skills come from. */
  needsFrom: { sector: string; offerings: string[] };
  /** Points for having founded a company before (0 when no founder has), and who has. */
  foundedPoints: number;
  foundedBy: string[];
  blended: number;
  /** Months at which a skill counts in full. */
  fullMonths: number;
  /** Months that count as having a skill, for Expert density. */
  relevantMonths: number;
}

export interface CriticalSkillDTO {
  id: string;
  name: string;
  /** Core to the business (importance 3), not only critical. */
  core: boolean;
  covered: boolean;
  /** The founder with the most experience in it, if anyone has some. */
  by: { name: string; months: number } | null;
}

export interface DepartmentDTO {
  id: string;
  name: string;
  critical: boolean;
  /** Ways to get someone into it, for when it's empty. Shown for critical departments only; never a headcount. */
  cover: string;
  /** One per quarter of the metric's series. */
  covered: boolean[];
  /** The quarter it last changed, when it has. */
  since: string | null;
  /** A founder works in it. */
  byFounder: boolean;
  /** The founders who work in it. */
  founders: string[];
  /** Everyone hired into it, by index into the series: the quarter they joined and the one they left in. */
  people: { role: string; joined: number; left: number | null }[];
  /** What last changed its coverage: the first person in or the last one out. */
  lastChange: { index: number; kind: "joined" | "left"; role: string } | null;
}

/** What a Compliance metric lists. Each filing, meeting and director is kept, so a flag can always be traced. */
export type ComplianceRecordsDTO =
  | { view: "status"; filings: AssessedFiling[] }
  | { view: "timing"; filings: AssessedFiling[] }
  | { view: "meetings"; years: BoardYear[]; minGapDays: number }
  | { view: "attendance"; years: BoardYear[]; minDirectors: number };

/** One line under a measure's score: what helped it, what held it back or what's missing. Never how it's calculated. */
export interface FindingDTO {
  id: string;
  /** serious: needs filing or fixing now. attention: worth fixing. good: in order. missing: we don't have the data. */
  tone: "serious" | "attention" | "good" | "missing";
  text: string;
}

/** A group scored as one measure: its metrics explain the score and have none of their own. */
export interface MeasureDTO {
  score: number | null;
  health: { tone: HealthTone | "not_scored"; label: string };
  change: Change | null;
  /** The result in a few words, e.g. "3 of 4 filed". */
  figure: string;
  findings: FindingDTO[];
  /** Why there's no score, and what to do. */
  unscored?: { reason: string; next: string };
  /** What the result takes for granted, in plain words. */
  assumption?: string;
}

export interface TeamFlowDTO {
  period: string;
  date: string;
  stayed: number;
  left: number;
}

export interface MetricGroupDTO {
  id: string;
  name: string;
  description: string;
  metrics: MetricDTO[];
  /** Set when the group has one score and its metrics don't. */
  measure?: MeasureDTO;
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
    /** null on a KPI's first run, when there's nothing earlier to compare with. */
    change: Change | null;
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
  /** What two or more metrics say together, in words: context the charts leave out on purpose. */
  readings?: ReadingDTO[];
}

export interface ReadingDTO {
  id: string;
  title: string;
  body: string;
  /** The metrics it draws on, linked under it. */
  metricIds: string[];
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
          source: "filed",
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
          source: "inferred",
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
          source: "inferred",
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
          source: "inferred",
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
          source: "inferred",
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
  Talent Pool: the second live KPI. Five metrics in four groups. The figures are illustrative (no filing carries
  them), so every metric is flagged isSample. They're worked out from one set of records in ./talent.ts (the
  founders' careers and every hire and departure), through the skill pipeline in lib/skill-fit.ts, so they agree.

  Talent Pool's metrics are observations: no targets and no good-or-bad colouring on the metrics themselves. Each
  carries its cohort median as a neutral reference. Judgments and suggestions live in the next moves card; the one
  exception is Role coverage, which says how an empty critical department could be covered. The readings below
  are kept but not shown on the page for now.

  Founder conviction is out of the current list (Founder fit took its place); it may come back later.
*/
const TP_COHORT = 64;
const median = (value: number, display: string, note?: string): PeerMedian => ({ value, display, note, groupSize: TP_COHORT });
const tone = (score: number): { tone: HealthTone; label: string } =>
  score >= 80 ? { tone: "strong", label: "Strong" } : score >= 60 ? { tone: "healthy", label: "Healthy" } : score >= 40 ? { tone: "developing", label: "Developing" } : score >= 20 ? { tone: "weak", label: "Weak" } : { tone: "critical", label: "Critical" };
const lastOf = <T,>(xs: T[]) => xs[xs.length - 1];
const listJoin = (xs: string[], and = "and") => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} ${and} ${lastOf(xs)}`);

const deptsNow = lastOf(COVERED_SERIES).value;
const deptsBefore = COVERED_SERIES[7].value;
const deptsTotal = TP_DEPARTMENTS.length;
const deptScore = Math.round((deptsNow / deptsTotal) * 100);
const skillsMissing = CRITICAL_SKILLS.filter((c) => !c.covered);
const criticalScore = Math.round((CRITICAL_COVERED / CRITICAL_SKILLS.length) * 100);
const leavers = LEFT_LATEST_YEAR.map((p) => p.role.toLowerCase());

const TP_METRIC_SCORES = { ff: FOUNDER_FIT.blended, rc: deptScore, ed: criticalScore, hv: 66, ret: RETENTION_LATEST.rate };
/** FY 2023-24's KPI score, for the change: all six departments were covered then, and retention was higher. */
const TP_PREVIOUS = 72;
const TP_SCORE = Math.round(Object.values(TP_METRIC_SCORES).reduce((a, b) => a + b, 0) / Object.keys(TP_METRIC_SCORES).length);

const TP: KpiDetailDTO = {
  id: "talent-pool",
  code: "TP",
  name: "Talent Pool",
  description: "Whether the founders and team have the skills the company needs, and whether people stay.",
  status: "live",
  headline: {
    value: { raw: TP_SCORE, display: String(TP_SCORE), unit: "/100" },
    change: { direction: "down", isPositive: false, display: `−${TP_PREVIOUS - TP_SCORE} pts`, comparedTo: COMPARED_TO },
    target: { value: 80, display: "80 · Strong", met: false },
    health: tone(TP_SCORE),
  },
  period: { label: "FY 2024-25", comparedTo: COMPARED_TO, asOf: "06 Nov 2026" },
  peers: { aheadOfShare: 0.58, groupSize: TP_COHORT },
  metricGroups: [
    {
      id: "founders",
      name: "Founders",
      description: "Whether the founders' experience matches what the company does.",
      metrics: [
        {
          id: "ff",
          name: "Founder fit",
          layout: "compact",
          definition:
            "How closely the founders' past work matches the skills your sector and product need. Each founder's roles are counted as months of experience per skill, with business experience and any company founded before.",
          value: { raw: FOUNDER_FIT.blended, display: `${FOUNDER_FIT.blended} / 100`, note: `Blended from ${FOUNDER_FIT.founders.length} founders` },
          change: null,
          target: null,
          peer: median(61, "61 / 100"),
          status: tone(FOUNDER_FIT.blended),
          score: FOUNDER_FIT.blended,
          seriesUnit: "Experience in each skill the company needs",
          isSample: true,
          series: [],
          founderFit: FOUNDER_FIT,
          // For the Metrics page's mini bars: each founder's own score, then the blend.
          breakdown: [
            ...FOUNDER_FIT.founders.map((f) => ({ label: f.name, value: f.score, maxValue: 100 })),
            { label: "Blended", value: FOUNDER_FIT.blended, maxValue: 100 },
          ],
        },
      ],
    },
    {
      id: "strength",
      name: "Team strength",
      description: "Whether every department the company needs has someone in it, and whether the founders have the critical skills.",
      metrics: [
        {
          id: "rc",
          name: "Role coverage",
          layout: "compact",
          definition:
            "Whether each department your company needs has at least one person in it, founders included. A department is covered or it isn't: more people in one doesn't raise the score.",
          value: { raw: deptScore, display: `${deptsNow} of ${deptsTotal}`, note: `${deptScore}% of needed departments` },
          change: { direction: deptsNow < deptsBefore ? "down" : deptsNow > deptsBefore ? "up" : "flat", isPositive: null, display: `${deptsNow - deptsBefore < 0 ? "−" : "+"}${Math.abs(deptsNow - deptsBefore)} departments`, comparedTo: COMPARED_TO },
          target: null,
          peer: median(83, "83%", "of needed departments"),
          status: tone(deptScore),
          score: deptScore,
          seriesUnit: "Departments covered at each quarter's end",
          isSample: true,
          series: COVERED_SERIES,
          // The chart itself names each empty department and, for a critical one, a way to cover it, so no notes.
          departments: TP_DEPARTMENTS,
        },
        {
          id: "ed",
          name: "Expert density",
          layout: "compact",
          definition:
            "The skills most critical to your sector and product, and whether at least one founder has two or more years in each. For now only founders are read; employees' experience comes later.",
          value: { raw: criticalScore, display: `${CRITICAL_COVERED} of ${CRITICAL_SKILLS.length}`, note: `${criticalScore}% of critical skills` },
          change: null,
          target: null,
          peer: median(57, "57%", "of critical skills"),
          status: tone(criticalScore),
          score: criticalScore,
          seriesUnit: "Critical skills on the founding team",
          isSample: true,
          series: [],
          criticalSkills: CRITICAL_SKILLS,
          breakdown: [{ label: "Critical skills a founder has", value: CRITICAL_COVERED, maxValue: CRITICAL_SKILLS.length }],
        },
      ],
    },
    {
      id: "hiring",
      name: "Hiring",
      description: "How many people joined, and where.",
      metrics: [
        {
          id: "hv",
          name: "Hiring velocity",
          layout: "compact",
          definition: "People hired each quarter, counted when the offer is accepted.",
          value: { raw: HIRES_LATEST_YEAR, display: `${HIRES_LATEST_YEAR} hires`, note: "in FY 2024-25" },
          change: { direction: "up", isPositive: null, display: `+${HIRES_LATEST_YEAR - HIRES_PREVIOUS_YEAR}`, comparedTo: COMPARED_TO },
          target: null,
          peer: median(6, "6 a year"),
          status: tone(TP_METRIC_SCORES.hv),
          score: TP_METRIC_SCORES.hv,
          seriesUnit: "Hires each quarter",
          isSample: true,
          series: HIRES_SERIES,
          breakdownTitle: "Hires in FY 2024-25, by department",
          breakdown: HIRES_BY_DEPT.map((d) => ({ ...d, maxValue: HIRES_LATEST_YEAR })),
        },
      ],
    },
    {
      id: "retention",
      name: "Retention",
      description: "Who stays and who leaves, quarter by quarter.",
      metrics: [
        {
          id: "ret",
          name: "Retention",
          layout: "compact",
          definition:
            "Of the people on the team when the year began, the share still here at its end. The chart shows every quarter since the company started: who stayed through it and who left during it.",
          value: { raw: RETENTION_LATEST.rate, display: `${RETENTION_LATEST.rate}%`, unit: "%", note: `${RETENTION_LATEST.stayed} of the ${RETENTION_LATEST.start} here in April 2024` },
          change: { direction: "down", isPositive: null, display: `−${RETENTION_PREVIOUS.rate - RETENTION_LATEST.rate} pts`, comparedTo: COMPARED_TO },
          target: null,
          peer: median(71, "71%"),
          status: tone(RETENTION_LATEST.rate),
          score: RETENTION_LATEST.rate,
          seriesUnit: "People on the team at the start of each quarter",
          isSample: true,
          // Each quarter's own retention, for the Metrics page sparkline. The chart draws `flow`.
          series: FLOW.map((f) => ({ period: f.period, date: f.date, value: f.stayed + f.left ? Math.round((f.stayed / (f.stayed + f.left)) * 100) : 100 })),
          flow: FLOW,
        },
      ],
    },
  ],
  moves: [
    {
      id: "tech-cover",
      rank: 1,
      kind: "Close a gap",
      title: "Get product and engineering onto the team",
      why: `Neither founder has worked in ${listJoin(skillsMissing.map((s) => s.name.toLowerCase()), "or")}, and Product & tech has had no one since Q3 FY25. A technical co-founder, a fractional CTO or a contract team would cover both while you hire.`,
      metricId: "rc",
    },
    {
      id: "exits",
      rank: 2,
      kind: "Keep people",
      title: "Find out why people left this year",
      why: `${LEFT_LATEST_YEAR.length} of the ${RETENTION_LATEST.start} people here in April 2024 have gone: the ${listJoin(leavers)}. Short conversations with them would show whether it was pay, the role or something else.`,
      metricId: "ret",
    },
    {
      id: "marketing",
      rank: 3,
      kind: "Decide",
      title: "Choose whether marketing needs an owner",
      why: "Marketing has had no one since the marketer left in Q1 FY25. Schools reach you through partnerships today, so leaving it empty may be fine; it's worth deciding on purpose.",
      metricId: "rc",
    },
  ],
  readings: [
    {
      id: "coverage-retention",
      title: "Coverage fell as people left",
      body: `Role coverage went from ${deptsBefore} of ${deptsTotal} departments to ${deptsNow} of ${deptsTotal} in FY 2024-25, and retention from ${RETENTION_PREVIOUS.rate}% to ${RETENTION_LATEST.rate}%. The same departures explain both: the marketer left in Q1, the tech lead in Q2 and the developer in Q3, and no one has joined Marketing or Product & tech since. Those departments were staffed before; they emptied when those people went.`,
      metricIds: ["rc", "ret"],
    },
    {
      id: "founders-team",
      title: "The team's gap is the founders' gap",
      body: `${listJoin(skillsMissing.map((s, i) => (i ? s.name.toLowerCase() : s.name)))} are the critical skills neither founder has, and Product & tech is the department that's empty now. With no technical founder, that work depended on two hires, so when they left there was no one to pick it up.`,
      metricIds: ["ed", "rc"],
    },
  ],
};

/*
  Compliance: the third KPI. Two measures are scored, Statutory filings and
  Governance; the metrics inside each one explain it. The results are worked out in lib/compliance.ts from the sample
  records in ./compliance.ts, with provisional weights (config/compliance-scoring.ts).
*/
const cp = COMPLIANCE_NOW;
const cpFilings = filingsMeasure(cp, COMPLIANCE_BEFORE);
const cpGovernance = governanceMeasure(cp, COMPLIANCE_BEFORE);
const cpChange = scoreChange(cp.score, COMPLIANCE_BEFORE.score);
const cpDue = cp.filings.current.filter((f) => f.daysLate !== null);
const cpFiled = cpDue.filter((f) => f.filedOn).length;
const cpOnTime = cp.filings.history.filter((f) => f.status === "on_time").length;
const cpYear = cp.governance.year;
const cpFull = cpYear?.meetings.filter((m) => m.quorate).length ?? 0;
const partOf = (name: string) => ({ partOf: name, change: null, target: null, score: null, status: { tone: "not_scored" as const, label: "" }, seriesUnit: "", isSample: true, series: [], layout: "compact" as const });
const noReturn = { raw: null, display: "—" };

const CP: KpiDetailDTO = {
  id: "compliance",
  code: "CP",
  name: "Compliance",
  description: "Whether the company’s statutory filings are in on time, and whether the board meets and directors attend.",
  status: "live",
  headline:
    cp.score === null
      ? null
      : {
          value: { raw: cp.score, display: String(cp.score), unit: "/100" },
          change: cpChange,
          target: { value: 80, display: "80 · Strong", met: cp.score >= 80 },
          health: tone(cp.score),
        },
  period: { label: "06 Nov 2026", comparedTo: "18 Aug 2026", asOf: "06 Nov 2026" },
  peers: { aheadOfShare: 0.62, groupSize: TP_COHORT },
  metricGroups: [
    {
      id: "filings",
      name: "Statutory filings",
      description: "What the company has to file with MCA, and whether it went in by its deadline.",
      measure: cpFilings,
      metrics: [
        {
          ...partOf("Statutory filings"),
          id: "fs",
          name: "Filings up to date",
          definition: "The latest year of each annual filing, and any filing set off by an event.",
          value: cpDue.length ? { raw: cpFiled, display: `${cpFiled} of ${cpDue.length}`, note: "filings due so far" } : noReturn,
          records: { view: "status", filings: cp.filings.current },
        },
        {
          ...partOf("Statutory filings"),
          id: "ot",
          name: "Filed on time",
          definition: "Every filing that has fallen due. Forms filed every year have a line for each year.",
          value: cp.filings.history.length ? { raw: cpOnTime, display: `${cpOnTime} of ${cp.filings.history.length}`, note: `since ${fmtDay(lastOf(cp.filings.history).dueOn!)}` } : noReturn,
          records: { view: "timing", filings: cp.filings.history },
        },
      ],
    },
    {
      id: "governance",
      name: "Governance",
      description: "Whether the board met when it should, and whether enough directors attended.",
      measure: cpGovernance,
      metrics: [
        {
          ...partOf("Governance"),
          id: "bm",
          name: "Board meetings",
          definition: `Whether the board met in each half of the calendar year, with at least ${BOARD_RULE.minGapDays} days between the two meetings.`,
          value: cpYear ? { raw: cpYear.meetings.length, display: `${cpYear.meetings.length} ${cpYear.meetings.length === 1 ? "meeting" : "meetings"}`, note: `in ${cpYear.year}` } : noReturn,
          records: { view: "meetings", years: cp.governance.years, minGapDays: BOARD_RULE.minGapDays },
          ...(cpGovernance.unscored ? { unavailableReason: cpGovernance.unscored.reason } : {}),
        },
        {
          ...partOf("Governance"),
          id: "gr",
          name: "Governance records",
          definition: "Who attended each of those board meetings, as recorded in the annual return.",
          value: cpYear ? { raw: cpFull, display: `${cpFull} of ${cpYear.meetings.length}`, note: `with enough directors in ${cpYear.year}` } : noReturn,
          records: { view: "attendance", years: cp.governance.years, minDirectors: BOARD_RULE.minDirectors },
          ...(cpGovernance.unscored ? { unavailableReason: cpGovernance.unscored.reason } : {}),
        },
      ],
    },
  ],
  moves: [
    {
      id: "file-accounts",
      rank: 1,
      kind: "File",
      title: "File your FY 2025-26 accounts",
      why: "Form AOC-4 is past its deadline and gets later every day. Once MCA has it, check for new filings at the top of the page.",
      metricId: "fs",
    },
    {
      id: "return",
      rank: 2,
      kind: "Prevent",
      title: "Get your FY 2025-26 annual return ready",
      why: "MGT-7A is due on 29 Nov 2026. It’s also where your board meetings are recorded, so without it Governance can’t be scored.",
      metricId: "fs",
    },
    {
      id: "meetings",
      rank: 3,
      kind: "Close a gap",
      title: "Space out your board meetings",
      why: `In 2024 the two meetings were held 73 days apart. Leave at least ${BOARD_RULE.minGapDays} days between them, one in each half of the year.`,
      metricId: "bm",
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

const DETAILS: Record<string, KpiDetailDTO> = { rfh: RFH, "talent-pool": TP, compliance: CP };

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
  data: [toListItem(RFH), toListItem(TP), toListItem(CP), ...COMING_SOON],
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
