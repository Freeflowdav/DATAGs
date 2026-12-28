/*
  States — /states.

  Every data component and chart shown in its four data states, side by side, using the real
  components: Ready · Loading · Empty · Error. Retry on an error plays the real sequence
  (loading, then ready). "Reset examples" brings every example back to its starting state.
*/
import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowCounterClockwiseIcon, CompassIcon, MagnifyingGlassIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { findKpi } from "@/config/kpis";
import { groupAccent } from "@/config/group-accents";
import { getKpiDetail, type MetricDTO } from "@/data/mock/kpi-api";
import { alerts } from "@/data/overview";
import { Card } from "@/components/datags/primitives";
import { PageTitle } from "@/components/datags/page-title";
import { MetricChart } from "@/components/datags/kpi/metric-chart";
import { MetricSection } from "@/components/datags/kpi/metric-section";
import { KpiHeader } from "@/components/datags/kpi/kpi-header";
import { ScoreDialState } from "@/components/datags/overview-sections";
import { Conversation, SummaryCard, type Turn } from "@/components/datags/ask-datags";
import { NotificationsPanel } from "@/components/datags/notifications";
import { EmptyState, ErrorState, type DataState } from "@/components/datags/states";
import { FilingResult } from "@/components/datags/filing-check";
import { RunRow } from "@/components/datags/assessments/assessment-runs";
import { RUNS, type AssessmentRun } from "@/data/assessment-runs";
import { UploadState } from "@/components/datags/company/documents";
import type { Upload } from "@/lib/uploads";
import { PageContainer } from "@/components/datags/page-container";

/** A run still going, then one of each outcome. */
const RUN_EXAMPLES: AssessmentRun[] = [
  { ...RUNS[0]!, id: "run-11", trigger: "MIS-FY26-27.xlsx uploaded", kpiId: "rfh", startedAt: "2026-11-07T10:15", seconds: null, status: "running", scope: "kpi", score: null, results: [] },
  ...RUNS.slice(0, 3),
];

const STATES: DataState[] = ["ready", "loading", "empty", "error"];
const STATE_LABEL: Record<DataState, string> = { ready: "Ready", loading: "Loading", empty: "Empty", error: "Error" };
const STATE_DOT: Record<DataState, string> = { ready: "bg-pos", loading: "bg-ink-3", empty: "bg-line-2", error: "bg-neg" };

const KIND_LABEL: Record<string, string> = {
  ar: "Bar chart",
  growth: "Line + projection",
  gm: "Line + target band",
  safe: "Profit / loss line",
  burn: "Bar chart (negative values)",
  ccc: "Area + target band",
  conc: "Ring chart",
};

/** Local state for one example: Retry shows loading, then the ready view. */
function useDemo(initial: DataState) {
  const [state, setState] = useState<DataState>(initial);
  const retry = () => {
    setState("loading");
    window.setTimeout(() => setState("ready"), 1200);
  };
  return [state, retry] as const;
}

function StateTag({ state }: { state: DataState }) {
  return (
    <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-line bg-surface px-2.5 py-[3px] text-xs font-medium text-ink-2">
      <span aria-hidden className={cn("size-1.5 rounded-full", STATE_DOT[state])} />
      {STATE_LABEL[state]}
    </span>
  );
}

function Section({ id, title, when, children }: { id: string; title: string; when: ReactNode; children: ReactNode }) {
  return (
    <section aria-labelledby={`${id}-title`} className="flex flex-col gap-4">
      <div>
        <h2 id={`${id}-title`} className="text-[22px] font-medium tracking-[-0.02em] text-ink">{title}</h2>
        <p className="mt-1 max-w-[80ch] text-[13px] leading-relaxed text-ink-3">{when}</p>
      </div>
      {children}
    </section>
  );
}

function Cell({ state, children, className }: { state: DataState; children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-2.5", className)}>
      <StateTag state={state} />
      {children}
    </div>
  );
}

/* ---------- Examples ---------- */

function ChartExample({ metric, initial }: { metric: MetricDTO; initial: DataState }) {
  const [state, retry] = useDemo(initial);
  const accent = groupAccent(metric.id === "ar" || metric.id === "growth" ? "revenue" : metric.id === "gm" || metric.id === "safe" ? "profitability" : metric.id === "conc" ? "customers" : "cash");
  const shown = initial === "empty" ? { ...metric, series: [], breakdown: undefined, unavailableReason: undefined } : metric;
  return (
    <Cell state={initial}>
      <MetricChart metric={shown} accent={accent} state={state === "empty" ? "ready" : state} onRetry={retry} />
    </Cell>
  );
}

function MetricCardExample({ metric, initial }: { metric: MetricDTO; initial: DataState }) {
  const kpi = findKpi("rfh")!;
  const [state, retry] = useDemo(initial);
  return (
    <Cell state={initial}>
      <MetricSection kpi={kpi} metric={metric} accent={groupAccent("cash")} state={state} onRetry={retry} />
    </Cell>
  );
}

function KpiHeaderExample({ initial }: { initial: DataState }) {
  const kpi = findKpi("rfh")!;
  const detail = getKpiDetail("rfh")!.data;
  const [state, retry] = useDemo(initial);
  return (
    <Cell state={initial}>
      <KpiHeader kpi={kpi} detail={detail} state={state} onRetry={retry} />
    </Cell>
  );
}

function DialExample({ initial }: { initial: DataState }) {
  const [state, retry] = useDemo(initial);
  return (
    <Cell state={initial}>
      <Card className="grid min-h-[230px] place-items-center p-5">
        <div className="w-full"><ScoreDialState state={state} onRetry={retry} /></div>
      </Card>
    </Cell>
  );
}

function SummaryCardExample({ initial }: { initial: DataState }) {
  const d = getKpiDetail("rfh")!.data;
  const h = d.headline!;
  const [state, retry] = useDemo(initial);
  return (
    <Cell state={initial}>
      <ul>
        <SummaryCard
          tint="bg-tint-violet"
          tone="text-tone-violet"
          name={d.name}
          value={h.value.display}
          unit={h.value.unit}
          change={h.change}
          askLabel={state === "empty" ? "How do I get scored?" : "Why did it go up?"}
          question={state === "empty" ? "How do I get my company scored?" : "Why did my score go up?"}
          onAsk={() => undefined}
          state={state}
          onRetry={retry}
        />
      </ul>
    </Cell>
  );
}

function NotificationsExample({ initial }: { initial: DataState }) {
  const [state, retry] = useDemo(initial);
  return (
    <Cell state={initial}>
      <div className="rounded-2xl border border-line bg-raise p-1.5 shadow-float">
        <NotificationsPanel items={state === "empty" ? [] : alerts.map((a) => ({ ...a, resolved: false, seen: true, upload: undefined }))} fresh={[]} state={state} onRetry={retry} />
      </div>
    </Cell>
  );
}

function ChatExample() {
  const now: Turn[] = [
    { id: 1, question: "Why did my score go up?", answer: { text: "Your score is 77/100, +35 pts on FY 2023-24, rated Healthy. The jump came from revenue (+68%) and turning cash-positive.", link: { label: "See the score breakdown", to: "/kpi/rfh" } } },
    { id: 2, question: "How do I compare with similar companies?", answer: null },
    { id: 3, question: "What should I fix first?", answer: null, stopped: true },
    { id: 4, question: "How are my margins holding up?", answer: null, failed: true },
  ];
  const [turns, setTurns] = useState(now);
  const retry = (t: Turn) => {
    setTurns((list) => list.map((x) => (x.id === t.id ? { ...x, failed: false } : x)));
    window.setTimeout(() => setTurns((list) => list.map((x) => (x.id === t.id ? { ...x, answer: { text: "Margins are 65.3%, above the 60% target, though −2.2 pts on last year." } } : x))), 1400);
  };
  const labels: [DataState | "stopped", string][] = [["ready", "Answered"], ["loading", "Answering"], ["stopped", "Stopped by you"], ["error", "Failed to answer"]];
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_260px]">
      <Card className="p-5"><Conversation turns={turns} onRetry={retry} /></Card>
      <ul className="flex flex-col gap-3 text-[13px] text-ink-2">
        {labels.map(([s, l], i) => (
          <li key={l} className="flex items-start gap-2">
            <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-data text-[11px] font-semibold text-on-data">{i + 1}</span>
            <span><span className="font-medium text-ink">{l}.</span> {s === "ready" ? "Answer with a link to the source page." : s === "loading" ? "Status words cycle while the answer loads." : s === "stopped" ? "No Retry: the user chose to stop." : "Inline error with Retry; the question stays visible."}</span>
          </li>
        ))}
        <li className="flex items-start gap-2">
          <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-line-2 text-[11px] font-semibold text-ink">5</span>
          <span><span className="font-medium text-ink">Empty.</span> No conversation yet: the suggestion chips above the chat box are the empty state.</span>
        </li>
      </ul>
    </div>
  );
}

const UPLOAD_EXAMPLES: Pick<Upload, "status" | "progress" | "reason" | "next">[] = [
  { status: "uploading", progress: 60 },
  { status: "reading" },
  { status: "used" },
  { status: "failed", reason: "The PDF is locked with a password.", next: "Save a copy without the password, then upload that." },
];

/* ---------- Page ---------- */

export default function StatesPage() {
  const [run, setRun] = useState(0);
  const detail = getKpiDetail("rfh")!.data;
  const metrics = detail.metricGroups.flatMap((g) => g.metrics);
  const ccc = metrics.find((m) => m.id === "ccc")!;

  return (
    <PageContainer className="flex flex-col gap-14 pb-24 pt-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <PageTitle
          title="States"
          sub="Every component and chart in its Ready, Loading, Empty and Error states. Retry on an error shows the real loading-then-recover sequence."
          docTitle="States"
        />
        <button
          type="button"
          onClick={() => setRun((n) => n + 1)}
          className="inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-full border border-line-2 bg-surface px-4 text-[13px] font-medium text-ink transition hover:border-ink/30 sm:self-auto"
        >
          <ArrowCounterClockwiseIcon aria-hidden className="size-4" />
          Reset examples
        </button>
      </div>

      <Card className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["ready", "Data loaded and shown."],
          ["loading", "Skeleton in the component’s own shape, so nothing jumps when data lands. Announced to screen readers."],
          ["empty", "Nothing to show yet: says what’s missing, why, and the one action that fixes it."],
          ["error", "Says what failed in plain words, reassures that data is safe, and offers Retry. Announced as an alert."],
        ].map(([s, d]) => (
          <div key={s} className="flex flex-col gap-1.5">
            <StateTag state={s as DataState} />
            <p className="text-[13px] leading-relaxed text-ink-2">{d}</p>
          </div>
        ))}
      </Card>

      <div key={run} className="flex flex-col gap-14">
        <Section id="charts" title="Charts" when="Each metric chart on the KPI page. Loading skeletons follow the chart type (bars, line, ring). Empty appears when a metric has no series for the period; Error when the chart data fails to load.">
          <div className="flex flex-col gap-8">
            {metrics.map((m) => (
              <div key={m.id} className="flex flex-col gap-3">
                <p className="text-sm font-medium text-ink">
                  {m.name} <span className="font-normal text-ink-3">· {KIND_LABEL[m.id] ?? "Line chart"}</span>
                </p>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {STATES.map((s) => <ChartExample key={s} metric={m} initial={s} />)}
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section id="metric-card" title="Metric card" when="KPI page, one per metric. Error replaces the facts and chart with one message; Empty shows dashes, a Not scored badge and the reason the metric can’t be scored yet.">
          <div className="grid gap-6 xl:grid-cols-2">
            {STATES.map((s) => <MetricCardExample key={s} metric={s === "empty" ? { ...ccc, value: { raw: null, display: "—" }, change: null, unavailableReason: "Needs your FY 2021-22 filing. Upload it to unlock this metric." } : ccc} initial={s} />)}
          </div>
        </Section>

        <Section id="kpi-header" title="KPI header" when="Top of the KPI page. Only the stats row changes: the title, KPI switcher and date range stay usable while the score loads or fails.">
          <div className="flex flex-col gap-6">
            {STATES.map((s) => <KpiHeaderExample key={s} initial={s} />)}
          </div>
        </Section>

        <Section id="score-dial" title="Score dial" when="Score breakdown card on the KPI page. Empty shows the dial unfilled with how to get scored.">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {STATES.map((s) => <DialExample key={s} initial={s} />)}
          </div>
        </Section>

        <Section id="overview-cards" title="Summary card" when="The three summary cards on Ask me. Loading keeps the card’s size; Error is inline with Retry and disables the Ask row; Empty asks how to get scored.">
          <div className="grid max-w-[1000px] gap-4 sm:grid-cols-2 2xl:grid-cols-4">
            {STATES.map((s) => <SummaryCardExample key={s} initial={s} />)}
          </div>
        </Section>

        <Section id="chat" title="Chat answers" when="Ask me chat. A failed answer offers Retry; a reply the user stopped does not.">
          <ChatExample />
        </Section>

        <Section id="notifications" title="Notifications panel" when="Bell dropdown in the header.">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {STATES.map((s) => <NotificationsExample key={s} initial={s} />)}
          </div>
        </Section>

        <>
            <Section id="filings" title="Check for new filings" when="Opens under the refresh button in the top bar. Only a check that worked moves the last-checked time. To try one on any page, add ?filings=new or ?filings=failed to its address, then press refresh.">
              <div className="grid gap-4 lg:grid-cols-3">
                {(["new", "none", "failed"] as const).map((s) => (
                  <Card key={s} className="p-4">
                    <FilingResult state={s} checkedAt={null} />
                  </Card>
                ))}
              </div>
            </Section>
            <Section id="runs" title="Assessment runs" when="Assessment history. Running, completed, partly completed and failed. A failure says why on the closed row.">
              <Card className="overflow-hidden">
                <ul className="divide-y divide-line">
                  {RUN_EXAMPLES.map((r) => (
                    <RunRow key={r.id} run={r} />
                  ))}
                </ul>
              </Card>
            </Section>
            <Section id="uploads" title="Uploaded files" when="Company page and the notifications panel. A file that can’t be read says why and what to do next.">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {UPLOAD_EXAMPLES.map((u) => (
                  <Card key={u.status} className="p-5">
                    <UploadState upload={u} />
                  </Card>
                ))}
              </div>
            </Section>
          </>

        <Section id="search" title="Search and pages" when="Metrics search with no matches, a page that doesn’t exist, and a page that failed to load.">
          <div className="grid gap-4 lg:grid-cols-3">
            <Cell state="empty">
              <Card>
                <EmptyState
                  icon={<MagnifyingGlassIcon />}
                  title="No metrics match “inventory”"
                  body="Try a shorter word, like “cash” or “margin”."
                  action={<span className="inline-flex h-8 items-center rounded-full border border-line-2 bg-surface px-3.5 text-xs font-medium text-ink">Clear search</span>}
                />
              </Card>
            </Cell>
            <Cell state="empty">
              <Card>
                <EmptyState
                  icon={<CompassIcon />}
                  title="This page doesn’t exist"
                  body="The link may be old. Your dashboard is one click away."
                  action={<Link to="/ask-me" className="btn-ink inline-flex h-8 items-center rounded-full px-3.5 text-xs font-medium">Go to Ask me</Link>}
                />
              </Card>
            </Cell>
            <Cell state="error">
              <Card className="border-neg/20">
                <ErrorState title="This page didn’t load" body="We couldn’t reach DATAGS. Check your connection; your data is safe." onRetry={() => setRun((n) => n + 1)} />
              </Card>
            </Cell>
          </div>
        </Section>
      </div>
    </PageContainer>
  );
}
