/*
  Assessment history: every time a KPI, or some of its measures, was recalculated.

  Sample runs. The newest scores and figures are read from the KPI data (kpi-api.ts), so this page and the KPI pages
  can't disagree; the earlier ones match that data's previous year. Changes are never written down here: each run's
  "before" is looked up from the run before it (`changesFor`), the way the real service should work it out.

  A run starts in one of two ways: something happened ("event"), or it was due ("scheduled"). A founder can't start a
  full reassessment yet. It's planned, so the page says so, and it would become a third kind here.
*/
import { getKpiDetail } from "@/data/mock/kpi-api";
import { metricAnchor } from "@/config/kpis";
import type { ComplianceAssessment } from "@/lib/compliance";
import { COMPLIANCE_BEFORE, COMPLIANCE_NOW, filingsMeasure, governanceMeasure } from "@/data/mock/compliance";
import { measures as rfhMeasures } from "@/data/overview";
import { FILING_ANCHOR } from "@/lib/uploads";

export type RunKind = "event" | "scheduled";
export type RunStatus = "running" | "completed" | "partial" | "failed";

/** One measure in a run: what it came out as, or why it couldn't be scored. */
export type MeasureResult =
  | { metricId: string; score: number; figure: string; /** What moved it, in one sentence, when there's something to say. */ why?: string }
  | { metricId: string; failure: RunFailure };

export interface RunFailure {
  /** What went wrong, in one plain sentence. */
  reason: string;
  /** What happens now, or what the founder can do. */
  next: string;
  /** Where to fix it, when it's the founder's to fix. */
  fix?: { label: string; to: string };
}

export interface AssessmentRun {
  id: string;
  kpiId: string;
  kind: RunKind;
  trigger: string;
  /** Local time the run started. */
  startedAt: string;
  /** How long it took, in seconds. Null while it runs. */
  seconds: number | null;
  status: RunStatus;
  /** The latest filing the figures come from. */
  basis: string;
  /** "kpi": every measure the KPI's sources can score. "measures": only the ones listed in `results`. */
  scope: "kpi" | "measures";
  /** The KPI's score after the run. Null when the run failed before scoring, so the earlier score stands. */
  score: number | null;
  results: MeasureResult[];
  /** The whole run stopped, rather than one measure in it. */
  failure?: RunFailure;
}

const metricsOf = (kpiId: string) => getKpiDetail(kpiId)?.data.metricGroups.flatMap((g) => g.metrics) ?? [];
const scoreOf = (kpiId: string) => getKpiDetail(kpiId)?.data.headline?.value.raw ?? null;

/** What a run scores: a KPI's metrics, or its groups where a group is scored as one measure (Compliance). */
const measuresOf = (kpiId: string) =>
  getKpiDetail(kpiId)?.data.metricGroups.flatMap((g) =>
    g.measure ? [{ id: g.id, name: g.name, anchor: `group-${g.id}` }] : g.metrics.map((m) => ({ id: m.id, name: m.name, anchor: metricAnchor(m) })),
  ) ?? [];

/** Both Compliance measures as assessed on one day. A missing annual return shows as a failure the founder can fix. */
const complianceResults = (on: ComplianceAssessment, before: ComplianceAssessment | null): MeasureResult[] =>
  [
    { metricId: "filings", m: filingsMeasure(on, before) },
    { metricId: "governance", m: governanceMeasure(on, before) },
  ].map(({ metricId, m }) =>
    m.score === null
      ? { metricId, failure: { ...(m.unscored ?? { reason: "There’s nothing to score yet.", next: "Nothing for you to do." }), fix: { label: "Go to documents", to: "/company#documents" } } }
      : { metricId, score: m.score, figure: m.figure, why: m.change ? m.findings.find((f) => f.tone !== "good")?.text : undefined },
  );

/** Today's result for each measure, as the KPI page shows it. */
const now = (kpiId: string, ids?: string[]): MeasureResult[] =>
  metricsOf(kpiId).flatMap((m) => (m.score === null || (ids && !ids.includes(m.id)) ? [] : [{ metricId: m.id, score: m.score, figure: m.value.display }]));

/** Revenue & Financial Health in one year of its trend: 1 is FY 2023-24, 2 is FY 2024-25. */
const rfhYear = (i: number): MeasureResult[] =>
  rfhMeasures.flatMap((m) => (m.kind === "scored" ? [{ metricId: m.id.toLowerCase(), score: m.trend[i]!.score, figure: m.trend[i]!.figure }] : []));
const rfhBefore = rfhYear(1);

const UNREADABLE: RunFailure = {
  reason: "We couldn’t read your FY 2021-22 filing, and this measure needs four years of filings.",
  next: "Upload a clearer copy and this measure is scored on its own. The rest of your score isn’t affected.",
  fix: { label: "Upload the filing", to: `/company#${FILING_ANCHOR}` },
};
const MCA_DOWN: RunFailure = {
  reason: "The MCA portal didn’t respond, so we couldn’t check for new filings.",
  next: "Nothing for you to do. We tried again automatically.",
};

/** Newest first. */
export const RUNS: AssessmentRun[] = [
  {
    id: "run-11",
    kpiId: "compliance",
    kind: "scheduled",
    trigger: "Scheduled recalculation",
    startedAt: "2026-11-06T15:00",
    seconds: 34,
    status: "completed",
    basis: "FY 2024-25",
    scope: "kpi",
    score: scoreOf("compliance"),
    results: complianceResults(COMPLIANCE_NOW, COMPLIANCE_BEFORE),
  },
  {
    id: "run-10",
    kpiId: "talent-pool",
    kind: "event",
    trigger: "Founder experience updated",
    startedAt: "2026-11-06T14:20",
    seconds: 18,
    status: "completed",
    basis: "FY 2024-25",
    scope: "measures",
    score: scoreOf("talent-pool"),
    results: now("talent-pool", ["ff"]),
  },
  {
    id: "run-09",
    kpiId: "rfh",
    kind: "event",
    trigger: "New MCA filing found for FY 2024-25",
    startedAt: "2026-11-06T09:12",
    seconds: 164,
    status: "partial",
    basis: "FY 2024-25",
    scope: "kpi",
    score: scoreOf("rfh"),
    results: [...rfhYear(2), { metricId: "growth", failure: UNREADABLE }],
  },
  {
    id: "run-08",
    kpiId: "rfh",
    kind: "scheduled",
    trigger: "Scheduled filing check",
    startedAt: "2026-11-06T06:00",
    seconds: 60,
    status: "failed",
    basis: "FY 2023-24",
    scope: "kpi",
    score: null,
    results: [],
    failure: { ...MCA_DOWN, next: "Nothing for you to do. We tried again at 09:12 and it went through." },
  },
  {
    id: "run-07",
    kpiId: "rfh",
    kind: "scheduled",
    trigger: "Scheduled filing check",
    startedAt: "2026-11-05T06:00",
    seconds: 60,
    status: "failed",
    basis: "FY 2023-24",
    scope: "kpi",
    score: null,
    results: [],
    failure: MCA_DOWN,
  },
  {
    id: "run-06",
    kpiId: "talent-pool",
    kind: "scheduled",
    trigger: "Scheduled recalculation",
    startedAt: "2026-11-03T06:00",
    seconds: 47,
    status: "completed",
    basis: "FY 2024-25",
    scope: "kpi",
    score: 66,
    results: [{ metricId: "ff", score: 68, figure: "68 / 100" }, ...now("talent-pool", ["rc", "ed", "hv", "ret"])],
  },
  {
    id: "run-05",
    kpiId: "rfh",
    kind: "event",
    trigger: "MIS-FY25-26.xlsx uploaded",
    startedAt: "2026-11-02T16:45",
    seconds: 31,
    status: "failed",
    basis: "FY 2023-24",
    scope: "measures",
    score: null,
    results: [
      {
        metricId: "conc",
        failure: {
          reason: "Your MIS doesn’t say how much revenue comes from your largest customers.",
          next: "Add your top-customer share to the MIS and upload it again. The rest of your score isn’t affected.",
          fix: { label: "Go to documents", to: "/company#documents" },
        },
      },
    ],
  },
  {
    id: "run-04",
    kpiId: "rfh",
    kind: "scheduled",
    trigger: "Scheduled recalculation",
    startedAt: "2026-10-01T06:00",
    seconds: 52,
    status: "completed",
    basis: "FY 2023-24",
    scope: "kpi",
    score: 42,
    results: rfhBefore,
  },
  {
    id: "run-03",
    kpiId: "compliance",
    kind: "event",
    trigger: "First assessment after sign-up",
    startedAt: "2026-08-18T11:08",
    seconds: 41,
    status: "completed",
    basis: "FY 2024-25",
    scope: "kpi",
    score: COMPLIANCE_BEFORE.score,
    results: complianceResults(COMPLIANCE_BEFORE, null),
  },
  {
    id: "run-02",
    kpiId: "talent-pool",
    kind: "event",
    trigger: "First assessment after sign-up",
    startedAt: "2026-08-18T11:06",
    seconds: 58,
    status: "completed",
    basis: "FY 2023-24",
    scope: "kpi",
    score: 72,
    results: [
      { metricId: "ff", score: 68, figure: "68 / 100" },
      { metricId: "rc", score: 100, figure: "6 of 6" },
      { metricId: "ed", score: 71, figure: "5 of 7" },
      { metricId: "hv", score: 54, figure: "5 hires" },
      { metricId: "ret", score: 67, figure: "67%" },
    ],
  },
  {
    id: "run-01",
    kpiId: "rfh",
    kind: "event",
    trigger: "First assessment after sign-up",
    startedAt: "2026-08-18T11:04",
    seconds: 171,
    status: "partial",
    basis: "FY 2023-24",
    scope: "kpi",
    score: 42,
    results: [...rfhBefore, { metricId: "growth", failure: UNREADABLE }],
  },
];

export const isFailure = (r: MeasureResult): r is Extract<MeasureResult, { failure: RunFailure }> => "failure" in r;

export function metricName(kpiId: string, metricId: string) {
  return measuresOf(kpiId).find((m) => m.id === metricId)?.name ?? metricId;
}

/** Where a measure sits on its KPI page. */
export function measureAnchor(kpiId: string, metricId: string) {
  return measuresOf(kpiId).find((m) => m.id === metricId)?.anchor ?? metricAnchor({ id: metricId });
}

/** The runs of the same KPI before this one, newest first. */
const earlier = (run: AssessmentRun, runs: AssessmentRun[]) =>
  runs.filter((r) => r.kpiId === run.kpiId && r.startedAt < run.startedAt).sort((a, b) => b.startedAt.localeCompare(a.startedAt));

export interface MeasureChange {
  metricId: string;
  name: string;
  before: { score: number; figure: string } | null;
  after: { score: number; figure: string };
  why?: string;
}

/** What a run changed, each part against the last run that scored it. A failed run changes nothing. */
export function changesFor(run: AssessmentRun, runs: AssessmentRun[] = RUNS) {
  const past = earlier(run, runs);
  const measures: MeasureChange[] = run.results.flatMap((r) => {
    if (isFailure(r)) return [];
    const before = past.flatMap((p) => p.results).find((p) => p.metricId === r.metricId && !isFailure(p));
    return [
      {
        metricId: r.metricId,
        name: metricName(run.kpiId, r.metricId),
        before: before && !isFailure(before) ? { score: before.score, figure: before.figure } : null,
        after: { score: r.score, figure: r.figure },
        why: r.why,
      },
    ];
  });
  return { scoreBefore: past.find((p) => p.score !== null)?.score ?? null, measures };
}

/** Failures that still stand: the measure hasn't been scored since. The newest one for each measure. */
export function openFailures(runs: AssessmentRun[] = RUNS) {
  const seen = new Set<string>();
  const open: { run: AssessmentRun; metricId: string; name: string; failure: RunFailure }[] = [];
  for (const run of [...runs].sort((a, b) => b.startedAt.localeCompare(a.startedAt))) {
    for (const r of run.results) {
      const key = `${run.kpiId}/${r.metricId}`;
      if (seen.has(key)) continue;
      seen.add(key);
      if (isFailure(r)) open.push({ run, metricId: r.metricId, name: metricName(run.kpiId, r.metricId), failure: r.failure });
    }
  }
  return open;
}
