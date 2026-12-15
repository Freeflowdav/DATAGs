/*
  Claim analysis, mock: one finished run over SAMPARKISU's pitch deck, shaped like the engine's output (check set
  g1c-4, edtech). Read with docs: "Claim analysis: states and information architecture (UI/UX handoff)".
  It feeds the RFH report's section 02, Market claims and market size. It is not a KPI and has no score.

  Only what a founder may see is here. Pools under 0.5 confidence (this deck had six pools, from 0.2 to 0.7), rejected
  claims, confidence numbers, rules, fact ids, the model, cost and review reasons are for operators and never sent.

  The pool p1 figures (1.15 Cr students, ₹400 a month per person, ₹9,000 Cr, 95.7%) are the handoff's real example.
  The other claims, pools and checks are illustrative, built to agree with them.

  A check's `text` is one short computed line: the claim as a share (or a multiple) of the market figure.
*/
import type { ClaimAnalysisDTO, ClaimCheckDTO, ClaimVerdict } from "./kpi-api";

const pct = (claim: number, market: number) => Math.round((claim / market) * 1000) / 10;
const times = (claim: number, market: number) => (claim / market).toFixed(1);

const UDISE = "UDISE+ 2025-26";
const CENTRAL = "School central view";

/** Karnataka primary-school figures the checks share. */
const STUDENTS = 1_15_00_000;
const SCHOOLS = 76_000;
const PRIVATE = { value: 21_000, low: 18_500, high: 23_500 };

export const CLAIM_ANALYSIS: ClaimAnalysisDTO = {
  deck: { name: "Samparkisu pitch deck", pages: 14, uploaded: "02 Nov 2026" },
  claims: [
    {
      id: "c1",
      type: "target_customer_text",
      tier: "unlabelled",
      label: "Schools and after-school programs",
      quote: "B2B: government and private schools (LKG to Class 5), after-school programs",
      page: 3,
      quoteCheck: "verbatim",
    },
    { id: "c2", type: "geography", tier: "unlabelled", label: "Karnataka first", quote: "Starting in Karnataka, then the rest of South India", page: 3, quoteCheck: "verbatim", geography: "Karnataka" },
    {
      id: "c3",
      type: "market_size",
      tier: "tam",
      label: "₹2,000 Cr market",
      inr: 2_000,
      quote: "Kannada learning for Karnataka's primary schools is a ₹2,000 Cr opportunity",
      figure: "₹2,000 Cr",
      page: 4,
      quoteCheck: "verbatim",
    },
    { id: "c4", type: "growth", tier: "unlabelled", label: "12% growth a year", quote: "a market growing at 12% CAGR", figure: "12% CAGR", page: 4, quoteCheck: "verbatim" },
    {
      id: "c5",
      type: "customer_count",
      tier: "sam",
      label: "1.1 Cr students",
      quote: "1.1 Cr students in Karnataka's primary classes",
      figure: "1.1 Cr",
      page: 5,
      quoteCheck: "verbatim",
      sourceNote: "UDISE+ 2023-24",
    },
    { id: "c6", type: "customer_count", tier: "unlabelled", label: "75,000+ schools", quote: "75,000+ schools across Karnataka", figure: "75,000+", page: 5, quoteCheck: "verbatim" },
    // Read from a chart on the page: kept, but marked as not verified against the page's text.
    { id: "c7", type: "market_size", tier: "som", label: "₹60 Cr by year 3", inr: 60, quote: "SOM ₹60 Cr: 2,500 partner schools by year 3", figure: "₹60 Cr", page: 6, quoteCheck: "image_only" },
    { id: "c8", type: "price", tier: "unlabelled", label: "₹250 a student a month", quote: "₹250 per student per month", figure: "₹250", page: 9, quoteCheck: "verbatim" },
  ],
  bases: [
    {
      id: "b1",
      wording: "government and private schools (LKG to Class 5)",
      page: 3,
      quoteCheck: "verbatim",
      match: {
        market: "edtech",
        quality: "partial",
        missing: "LKG and UKG",
        rationale: "Our school data covers Classes 1 to 5 in Karnataka, by management. It has no counts for LKG and UKG.",
        interpretation: false,
      },
    },
    {
      id: "b2",
      wording: "after-school programs",
      page: 3,
      quoteCheck: "verbatim",
      match: { market: "none", quality: "none", rationale: "We don't hold market data for after-school programs yet.", interpretation: false },
    },
  ],
  pools: [
    {
      id: "p1",
      baseId: "b1",
      label: "Primary-school students",
      market: "edtech",
      unitLabel: "Students",
      model: "b2c",
      cut: "K-12 · Karnataka · Classes 1 to 5 · all managements",
      confidence: 0.7,
      count: { display: "1.15 Cr", value: STUDENTS, unit: "students", source: UDISE },
      spend: { display: "₹400", unit: "a month", sampling: "± 4%", source: "HCES 2023-24", comparisonOnly: true },
      size: { display: "₹9,000 Cr", value: 9_000, low: 7_800, high: 10_400, unit: "a year", range: "₹7,800–10,400 Cr", source: CENTRAL },
    },
    {
      id: "p2",
      baseId: "b1",
      label: "Primary schools",
      market: "edtech",
      unitLabel: "Schools",
      model: "b2b_institution",
      cut: "K-12 · Karnataka · schools with Classes 1 to 5 · all managements",
      confidence: 0.6,
      count: { display: "76,000", value: SCHOOLS, unit: "schools", source: UDISE },
      spend: { display: "₹1.5 L", unit: "a year", source: CENTRAL, floor: true },
      size: { display: "₹1,140 Cr", value: 1_140, unit: "a year", source: CENTRAL, floor: true },
    },
    {
      id: "p3",
      baseId: "b1",
      label: "Private unaided schools",
      market: "edtech",
      unitLabel: "Schools",
      model: "b2b_institution",
      cut: "K-12 · Karnataka · Classes 1 to 5 · private unaided",
      confidence: 0.5,
      count: { display: "21,000", ...PRIVATE, unit: "schools", range: "18,500–23,500", source: `Estimate from ${UDISE}`, estimatedFrom: "the 76,000 primary schools" },
      spend: { display: null, reason: "We don't hold fees for private unaided schools on their own." },
      size: { display: null, reason: "Needs a spend figure we don't hold." },
    },
  ],
  checks: [
    {
      id: "k1",
      claimId: "c6",
      poolId: "p3",
      kind: "claim_check",
      verdict: "above_estimate",
      share: pct(75_000, PRIVATE.value),
      text: `${times(75_000, PRIVATE.value)}× our estimate of private unaided schools`,
      claim: { value: 75_000, display: "75,000" },
      market: { label: "Private unaided schools", ...PRIVATE, display: "21,000", range: "18,500–23,500", source: `Estimate from ${UDISE}`, basis: "estimate" },
      reference: {
        id: "k1r",
        claimId: "c6",
        poolId: "p3",
        kind: "claim_check",
        verdict: "fits",
        share: pct(75_000, SCHOOLS),
        text: `${pct(75_000, SCHOOLS)}% of all 76,000 primary schools`,
        claim: { value: 75_000, display: "75,000" },
        market: { label: "All primary schools", value: SCHOOLS, display: "76,000", source: UDISE, basis: "counted" },
      },
    },
    {
      id: "k2",
      claimId: "c6",
      poolId: "p2",
      kind: "claim_check",
      verdict: "fits",
      share: pct(75_000, SCHOOLS),
      text: `${pct(75_000, SCHOOLS)}% of all 76,000 primary schools`,
      claim: { value: 75_000, display: "75,000" },
      market: { label: "Primary schools", value: SCHOOLS, display: "76,000", source: UDISE, basis: "counted" },
    },
    {
      id: "k3",
      claimId: "c5",
      poolId: "p1",
      kind: "claim_check",
      verdict: "fits",
      share: pct(1_10_00_000, STUDENTS),
      text: `${pct(1_10_00_000, STUDENTS)}% of all primary-school students`,
      claim: { value: 1_10_00_000, display: "1.1 Cr" },
      market: { label: "Primary-school students", value: STUDENTS, display: "1.15 Cr", source: UDISE, basis: "counted" },
    },
    {
      id: "k4",
      claimId: "c3",
      poolId: "p1",
      kind: "claim_check",
      verdict: "fits",
      share: pct(2_000, 9_000),
      text: `${pct(2_000, 9_000)}% of the students' ₹9,000 Cr market`,
      claim: { value: 2_000, display: "₹2,000 Cr" },
      market: { label: "Students' market", value: 9_000, low: 7_800, high: 10_400, display: "₹9,000 Cr", range: "₹7,800–10,400 Cr", source: CENTRAL, basis: "counted" },
    },
    {
      id: "k5",
      claimId: "c3",
      poolId: "p2",
      kind: "claim_check",
      verdict: "lower_bound",
      share: pct(2_000, 1_140),
      text: `${times(2_000, 1_140)}× school fees known so far, a lower bound`,
      claim: { value: 2_000, display: "₹2,000 Cr" },
      market: { label: "School fees", value: 1_140, display: "₹1,140 Cr", source: CENTRAL, basis: "floor" },
    },
    {
      id: "k6",
      claimId: "c7",
      poolId: "p1",
      kind: "units_to_target",
      verdict: "fits",
      share: pct(2_00_000, STUDENTS),
      text: `Needs 2 L students at ₹3,000 a year: ${pct(2_00_000, STUDENTS)}% of all students`,
      claim: { value: 2_00_000, display: "2 L students" },
      market: { label: "Primary-school students", value: STUDENTS, display: "1.15 Cr", source: UDISE, basis: "counted" },
    },
    {
      id: "k7",
      claimId: "c7",
      poolId: "p2",
      kind: "units_to_target",
      verdict: "not_comparable",
      text: "Not comparable",
      reason: "Priced per student, but this group counts schools.",
    },
    {
      id: "k8",
      claimId: "c8",
      poolId: "p1",
      kind: "claim_check",
      verdict: "comparison_only",
      share: pct(250, 400),
      text: `${pct(250, 400)}% of household spend per person, any age`,
      claim: { value: 250, display: "₹250" },
      market: { label: "Household spend per person", value: 400, display: "₹400", source: "HCES 2023-24", basis: "comparison" },
    },
    {
      id: "k9",
      claimId: "c4",
      poolId: "p1",
      kind: "growth_check",
      verdict: "comparison_only",
      text: "Enrolment here changed −1.2% a year, 2022-23 to 2025-26",
      claim: { value: 12, display: "12%" },
      market: { label: "Enrolment", value: -1.2, display: "−1.2%", source: "UDISE+ 2022-23 to 2025-26", basis: "comparison" },
    },
  ],
};

/* ---------------- Roll-ups ---------------- */

/** Worst first. Lower bound, comparison only and the two gaps test no limit, so they rank below a fit. */
export const VERDICT_ORDER: ClaimVerdict[] = ["impossible", "above_estimate", "below_estimate", "near_limit", "fits", "lower_bound", "comparison_only", "not_comparable", "not_available"];
/** Limit-testing verdicts that say the claim is off the data. */
export const FLAGGED: ClaimVerdict[] = ["impossible", "above_estimate", "below_estimate", "near_limit"];

const rank = (v: ClaimVerdict) => VERDICT_ORDER.indexOf(v);

/** The check that decides a claim's verdict: its worst one, a gap only when nothing else ran. */
export function primaryCheck(checks: ClaimCheckDTO[]): ClaimCheckDTO | null {
  return checks.length ? checks.reduce((a, b) => (rank(b.verdict) < rank(a.verdict) ? b : a)) : null;
}

/** One change to the deck: a short kind ("Be specific"), what to do, and why, tied to a number above. */
export interface ClaimFix {
  id: string;
  rank: number;
  kind: string;
  title: string;
  why: string;
}

/** What to change in the deck, most important first. Shown in the RFH report's Market claims section. */
export const CLAIM_MOVES: ClaimFix[] = [
  {
    id: "schools-share",
    rank: 1,
    kind: "Be specific",
    title: "Say how many schools you'll reach",
    why: "75,000+ is nearly every primary school in Karnataka, and 3.6× our estimate of private unaided schools.",
  },
  {
    id: "som-basis",
    rank: 2,
    kind: "Same basis",
    title: "Price the SOM per school",
    why: "It counts schools but prices per student, so we couldn't check it against schools.",
  },
  {
    id: "som-text",
    rank: 3,
    kind: "Make it checkable",
    title: "Write the SOM on the slide",
    why: "It's only in a chart on page 6, so we couldn't confirm the quote.",
  },
];

/** One page of the deck that holds a claim, as the claims panel previews it. */
export interface DeckPage {
  title: string;
  /** The page's text, top to bottom. Each claim's quote appears inside one of these lines, word for word. */
  lines: string[];
  /** A chart on the page. A claim read from the chart (quoteCheck "image_only") is its caption. */
  chart?: { labels: string[]; values: number[]; caption: string };
  footnote?: string;
}

/**
 * The pages behind the claims above, so a founder can see each claim where it sits in their deck.
 * Mock: the engine would send each page's image and the box around the quote. Until then the page is drawn from its
 * text. The quotes are the deck's; the page titles and the chart's first two bars are illustrative.
 */
export const DECK_PAGES: Record<number, DeckPage> = {
  3: {
    title: "Who we serve",
    lines: ["B2B: government and private schools (LKG to Class 5), after-school programs", "Starting in Karnataka, then the rest of South India"],
  },
  4: {
    title: "The opportunity",
    lines: ["Kannada learning for Karnataka's primary schools is a ₹2,000 Cr opportunity, a market growing at 12% CAGR"],
  },
  5: {
    title: "Market size",
    lines: ["1.1 Cr students in Karnataka's primary classes", "75,000+ schools across Karnataka"],
    footnote: "Source: UDISE+ 2023-24",
  },
  6: {
    title: "Our path to year 3",
    lines: [],
    chart: { labels: ["Year 1", "Year 2", "Year 3"], values: [8, 24, 60], caption: "SOM ₹60 Cr: 2,500 partner schools by year 3" },
  },
  9: {
    title: "Pricing",
    lines: ["₹250 per student per month"],
  },
};
