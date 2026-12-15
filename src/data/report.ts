/*
  Report data per KPI. `financialGap` is the scoring-engine-backed "Financial gap and opportunity"
  section: the KPI page's "Next moves" reads its actions from here, so the page and the report never disagree.

  The values are a mock shaped like the engine's response; swap `getKpiReport` for the API call when it is
  available. Every figure below comes from the FY25 filing, the founder's deck, or the DATAgs cohorts as
  given in the report brief. Nothing is estimated here: anything the brief didn't supply is null + TODO.

  Units: amounts in ₹ lakh are suffixed `Lakh`; amounts in rupees are suffixed `Rupees`; percentages are 0–100.
*/
import { investor } from "@/data/overview";
import { CLAIM_ANALYSIS, CLAIM_MOVES, DECK_PAGES, type ClaimFix, type DeckPage } from "@/data/mock/claims";
import type { ClaimAnalysisDTO } from "@/data/mock/kpi-api";

/** Filed = from statutory filings. Inferred = calculated by DATAgs from filed figures. Deck = from the founder's pitch deck. */
export type SourceKind = "filed" | "inferred" | "deck";
export type Confidence = "high" | "medium" | "low";
export interface Provenance {
  source: SourceKind;
  confidence: Confidence;
}

export interface WaterfallRow {
  label: string;
  /** Bar start and end on the ₹ lakh axis. */
  startLakh: number;
  endLakh: number;
  /** Signed value shown at the end of the row. */
  valueLakh: number;
  /** total = neutral solid from 0 · change = floating outline (a cost) · result = accent. */
  kind: "total" | "change" | "result";
}

export interface DeckYear {
  /** As written in the deck. TODO(data): confirm whether the deck's years are calendar or financial years. */
  label: string;
  onlineLakh: number;
  productLakh: number;
}

export interface PeerMeasure {
  id: string;
  label: string;
  unit: "inr" | "days" | "pct";
  you: number;
  /** Cohort median, if the measure has a cohort. */
  median: number | null;
  /** Cohort quartiles. TODO(data): the engine doesn't return p25/p75 yet; strips draw the median only. */
  p25: number | null;
  p75: number | null;
  /** A reference range (not a cohort), e.g. sector benchmarks. */
  range: [number, number] | null;
  /** Display scale only; not data. */
  scale: "log" | "linear";
  domain: [number, number];
  rating: string;
  /** Lower is better (e.g. days to collect cash). */
  lowerIsBetter?: boolean;
  caption: string;
  provenance: Provenance;
}

export type ActionType = "protect" | "grow";

export interface GapAction {
  /** Stable id; also the anchor on the report page (#rfh-gap-<id>). */
  id: string;
  rank: number;
  type: ActionType;
  title: string;
  why: string;
  steps: string[];
  impact: string;
  impactProvenance: Provenance;
}

export interface DataSourceRow {
  id: string;
  missing: string;
  unlocks: string;
  complete: boolean;
  action: { label: string; to: string };
  /** A second step, e.g. checking for the new filing once it's filed. */
  followUp?: { label: string; to: string };
  /** Shown next to the row, e.g. "Latest filed: FY25". */
  dataAge?: string;
  details?: string[];
}

export interface FinancialGap {
  verdict: {
    /** Short status above the headline, e.g. "Profitable in FY25". */
    status: string;
    headline: string;
    /** The part of the headline to highlight (must appear in it verbatim). */
    emphasis: string;
    supporting: string;
  };
  /** FY25, from the AOC-4 filing. */
  revenueLakh: number;
  revenueGrowthPct: number;
  operatingIncomeLakh: number;
  totalExpensesLakh: number;
  breakEven: {
    breakEvenRevenueLakh: number;
    /** Share of each extra rupee of revenue that reaches operating income. */
    contributionMarginPct: number;
    operatingLeverage: number;
    /** Chart scale and slider range: display settings, not data. */
    scaleMaxLakh: number;
    sliderMaxRupees: number;
    sliderStepRupees: number;
  };
  waterfall: WaterfallRow[];
  plan: {
    filedLabel: string;
    years: DeckYear[];
    /** TODO(data): the deck's date isn't in the payload. */
    deckDate: string | null;
  };
  peers: PeerMeasure[];
  actions: GapAction[];
  dataSources: DataSourceRow[];
  notAPriority: { title: string; body: string }[];
  sources: {
    filing: string;
    cohorts: string[];
    reference: string;
  };
}

export interface KpiReport {
  kpiId: string;
  generatedOn: string;
  engine: { name: string; version: string };
  investorReadiness: typeof investor;
  summary: string;
  financialGap: FinancialGap;
  /** Section 02: the deck's market claims checked against market data (the Claim analysis engine's run). */
  marketClaims?: MarketClaims;
  /**
   * Report sections that aren't built yet, in reading order, shown greyed in the report index as "Coming soon".
   * TODO(product): confirm the names and order. These come from what the report already points to: the
   * growth-drivers cross-reference and the summary's gaps (pricing, unit economics, proof the product works).
   */
  upcomingSections: { id: string; title: string }[];
}

export interface MarketClaims {
  analysis: ClaimAnalysisDTO;
  /** The deck's pages that hold a claim, keyed by page number, for the claims panel's page previews. */
  deckPages: Record<number, DeckPage>;
  moves: ClaimFix[];
  /** The verdict that leads the section, written like the Financial gap's: status, headline, its key phrase, one line. */
  verdict: { status: string; headline: string; emphasis: string; supporting: string };
  sources: string;
  engine: string;
}

/** The blocks of the Market claims section, in reading order, with their index titles. */
export const CLAIM_BLOCKS = [
  { id: "claims", title: "Claims against our data" },
  { id: "detail", title: "Claim by claim" },
  { id: "sizes", title: "TAM, SAM and SOM" },
  { id: "customers", title: "Who the deck sells to" },
  { id: "fixes", title: "What to fix" },
] as const;
export type ClaimBlock = (typeof CLAIM_BLOCKS)[number]["id"];

/** The blocks of the Financial gap section, in founder reading order, with their index titles. */
export const GAP_BLOCKS = [
  { id: "break-even", title: "Break-even" },
  { id: "waterfall", title: "Where revenue went" },
  { id: "plan", title: "Deck vs filed" },
  { id: "peers", title: "How you compare" },
  { id: "actions", title: "Where to act" },
  { id: "data", title: "Improve this read" },
] as const;
export type GapBlock = (typeof GAP_BLOCKS)[number]["id"];

const HIGH_FILED: Provenance = { source: "filed", confidence: "high" };
const HIGH_INFERRED: Provenance = { source: "inferred", confidence: "high" };

const RFH_REPORT: KpiReport = {
  kpiId: "rfh",
  generatedOn: "06 Nov 2026",
  engine: { name: "DATAGS scoring engine", version: "mock-2026.11" },
  investorReadiness: investor,
  summary:
    "Revenue has grown each year and the latest filing is cash-positive. The gaps are in unit economics that are not yet on the record: pricing, collections and proof that the product works.",
  financialGap: {
    verdict: {
      status: "Profitable in FY25",
      headline: "FY25 made a profit, but a ₹41,000 dip in revenue would have wiped it out",
      emphasis: "₹41,000 dip",
      // ₹41,000 ÷ (₹9.93L ÷ 52 weeks) ≈ 2.1 weeks, assuming sales spread evenly over the year.
      supporting:
        "That's 4.1% of the year's revenue, about two weeks of average sales. Fixed costs take ₹85 of every ₹100 earned, so a small swing in revenue decides whether the year ends in profit or loss.",
    },
    revenueLakh: 9.93,
    revenueGrowthPct: 68.3,
    operatingIncomeLakh: 0.365,
    totalExpensesLakh: 9.59,
    breakEven: {
      breakEvenRevenueLakh: 9.52,
      contributionMarginPct: 88.8,
      operatingLeverage: 24.1,
      scaleMaxLakh: 10.5,
      sliderMaxRupees: 150000,
      sliderStepRupees: 5000,
    },
    // TODO(data): revenue 9.93 − total expenses 9.59 = 0.34, but the report states operating income 0.365.
    // The rows below use the payload's values as given; don't hard-code a fix here. Pending data engineering.
    waterfall: [
      { label: "Revenue from operations", startLakh: 0, endLakh: 9.93, valueLakh: 9.93, kind: "total" },
      { label: "Variable costs", startLakh: 8.82, endLakh: 9.93, valueLakh: -1.11, kind: "change" },
      { label: "Contribution", startLakh: 0, endLakh: 8.82, valueLakh: 8.82, kind: "total" },
      { label: "Fixed costs", startLakh: 0.365, endLakh: 8.82, valueLakh: -8.48, kind: "change" },
      { label: "Operating income", startLakh: 0, endLakh: 0.365, valueLakh: 0.365, kind: "result" },
    ],
    plan: {
      filedLabel: "FY25 filed",
      years: [
        { label: "Deck 2025", onlineLakh: 20, productLakh: 2 },
        { label: "Deck 2026", onlineLakh: 30, productLakh: 6 },
        { label: "Deck 2027", onlineLakh: 45, productLakh: 12 },
      ],
      deckDate: null,
    },
    peers: [
      {
        id: "revenue",
        label: "Revenue (adjusted)",
        unit: "inr",
        you: 993000,
        median: 133000,
        p25: null,
        p75: null,
        range: null,
        scale: "log",
        domain: [10000, 5000000],
        rating: "Better than typical",
        caption: "Median of 86 early-stage companies · DATAgs cohort",
        provenance: HIGH_FILED,
      },
      {
        id: "ccc",
        label: "Cash conversion cycle",
        unit: "days",
        you: 0,
        median: 21,
        p25: null,
        p75: null,
        range: null,
        scale: "linear",
        domain: [0, 60],
        rating: "Better than typical",
        lowerIsBetter: true,
        // TODO(data): the KPI page's "Cash conversion" metric shows 41 days (−8 vs FY 2023-24) from a different
        // basis. The report uses the engine's 0 days; reconcile the two sources.
        caption: "Median of 80 early-stage companies · DATAgs cohort. Schools, parents and overseas learners pay as you deliver",
        provenance: HIGH_INFERRED,
      },
      {
        id: "gm",
        label: "Gross margin",
        unit: "pct",
        you: 65.3,
        median: null,
        p25: null,
        p75: null,
        range: [60, 75],
        scale: "linear",
        domain: [0, 100],
        rating: "Inside the range",
        caption: "DATAgs EdTech reference ranges, 2025-26",
        provenance: HIGH_INFERRED,
      },
    ],
    actions: [
      {
        id: "school-adoptions",
        rank: 1,
        type: "protect",
        title: "Turn paid-school pilots into full-year Padakattu adoptions billed at the start of the year",
        why: "Your cushion is ₹41,000. One school that doesn't renew can wipe it out.",
        steps: [
          "List every school that ran a paid pilot and offer each a full-year adoption: letter-block kits per classroom plus teacher training",
          "Bill the full year at the start of the academic year, before the akshara and kaagunita modules begin",
          "Book each renewal conversation a term before the school's year ends",
        ],
        impact: "+₹0.65L gross profit a month for each extra ₹1L of monthly school revenue (65.3% gross margin)",
        impactProvenance: HIGH_INFERRED,
      },
      {
        id: "overseas-terms",
        rank: 2,
        type: "grow",
        title: "Sell full-term online classes to overseas learners using teaching time you already pay for",
        why: "Variable costs were only ₹1.11L of ₹9.59L. Most teaching cost is paid whatever you sell.",
        steps: [
          "Package a full term (akshara, kaagunita, vyanjana-swara), paid upfront, instead of per session",
          "Ship a Padakattu magnetic letters kit with every term enrolment",
          "Reach overseas Kannada-speaking parents through the communities and social channels that already bring learners",
          "Each month, track teaching hours sold against hours free, to see when a new batch needs a hire",
        ],
        impact: "About ₹0.89L operating income per ₹1L of new revenue until a new hire is needed",
        impactProvenance: HIGH_INFERRED,
      },
    ],
    dataSources: [
      {
        id: "mis",
        missing: "Cash balance and monthly MIS",
        unlocks: "How many weak months you can survive",
        complete: false,
        action: { label: "Upload MIS", to: "/company#documents" },
        details: [
          "Closing cash",
          "Revenue by stream: paid schools, online classes, Padakattu kits, teacher training, CSR-funded placements",
          "Cost of delivery per stream",
          "Fixed costs marked: teacher salaries, content, depreciation",
          "Monthly revenue back to FY24",
          "Top three customers",
        ],
      },
      {
        id: "streams",
        missing: "Revenue split by stream",
        unlocks: "Margin for every stream and a check on the deck's 70/30 mix",
        complete: false,
        action: { label: "Upload MIS", to: "/company#documents" },
      },
      {
        id: "fy26",
        missing: "FY26 accounts",
        unlocks: "This read reflects FY26 instead of FY25",
        complete: false,
        action: { label: "File FY26 AOC-4", to: "https://www.mca.gov.in" },
        followUp: { label: "Check for new filings", to: "/ask-me" },
        dataAge: "Latest filed: FY25",
      },
      {
        id: "deck",
        missing: "Updated deck",
        unlocks: "Projections compared against current plans",
        complete: false,
        action: { label: "Upload deck", to: "/company#documents" },
      },
    ],
    notAPriority: [
      {
        title: "Cash conversion cycle",
        body: "Debtor days and cash conversion cycle are both 0. Collecting one day sooner frees only ₹2,720, so working capital isn't where effort pays.",
      },
    ],
    sources: {
      filing: "FY25 AOC-4",
      cohorts: ["n=86", "n=80"],
      reference: "EdTech reference ranges 2025-26",
    },
  },
  marketClaims: {
    analysis: CLAIM_ANALYSIS,
    deckPages: DECK_PAGES,
    moves: CLAIM_MOVES,
    verdict: {
      status: "1 claim off the data",
      headline: "3 of 4 claims fit our data, but 75,000+ schools is 3.6× our estimate",
      emphasis: "3.6× our estimate",
      supporting:
        "We estimate 21,000 private unaided primary schools in Karnataka. 75,000 only works if you count nearly every primary school, government ones included, so say which schools you'll reach.",
    },
    sources: `${CLAIM_ANALYSIS.deck.name}, ${CLAIM_ANALYSIS.deck.uploaded} (${CLAIM_ANALYSIS.deck.pages} pages), UDISE+ 2025-26, HCES 2023-24, School central view`,
    engine: "DATAgs claim checks g1c-4",
  },
  upcomingSections: [
    { id: "growth-drivers", title: "Growth drivers" },
    { id: "unit-economics", title: "Unit economics and pricing" },
    { id: "outcomes", title: "Learning outcomes and renewals" },
  ],
};

const REPORTS: Record<string, KpiReport> = { rfh: RFH_REPORT };

export function getKpiReport(kpiId: string): KpiReport | undefined {
  return REPORTS[kpiId];
}

/** Anchor ids on the report page, shared with every link that points into it. */
export const reportAnchors = {
  kpi: (kpiId: string) => `${kpiId}-report`,
  summary: (kpiId: string) => `${kpiId}-summary`,
  /** One block inside the Financial gap section, e.g. #rfh-gap-block-break-even. */
  gapBlock: (kpiId: string, block: GapBlock) => `${kpiId}-gap-block-${block}`,
  financialGap: (kpiId: string) => `${kpiId}-financial-gap`,
  /** The Market claims section, and one block inside it, e.g. #rfh-claims-block-sizes. */
  claims: (kpiId: string) => `${kpiId}-claims`,
  claimsBlock: (kpiId: string, block: ClaimBlock) => `${kpiId}-claims-block-${block}`,
  action: (kpiId: string, actionId: string) => `${kpiId}-gap-${actionId}`,
  investorReadiness: (kpiId: string) => `${kpiId}-investor-readiness`,
};
