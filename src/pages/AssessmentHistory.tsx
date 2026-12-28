/*
  Assessment history: what recalculated each score, when, and what came of it.

    Now         a bar for the failures only the founder can clear, which opens over the page, then the latest score of
                each KPI against its previous run.
    Runs        every run, newest first, by day. Filter by KPI, by what started it and by status.

  Full reassessment on request is planned, so it's named in the header and isn't a button.
*/
import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ClockClockwiseIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { ENABLED_KPIS, kpiPath, type Kpi } from "@/config/kpis";
import { changesFor, openFailures, RUNS, type AssessmentRun, type RunKind, type RunStatus } from "@/data/assessment-runs";
import { FILING_KEY, useUploads } from "@/lib/uploads";
import { useHashScroll } from "@/lib/use-hash-scroll";
import { ChangeIndicator } from "@/components/datags/kpi/change";
import { PageTitle } from "@/components/datags/page-title";
import { SoonPill } from "@/components/datags/nav";
import { Reveal } from "@/components/datags/overview-sections";
import { PageContainer } from "@/components/datags/page-container";
import { Button, Card, ScoreNumber } from "@/components/datags/primitives";
import { EmptyState } from "@/components/datags/states";
import { FilterMenu, type FilterOption } from "@/components/datags/assessments/filter-menu";
import { OpenMeasures } from "@/components/datags/assessments/open-measures";
import { dateOf, pointsChange, RUN_COLUMNS, RunRow, timeOf } from "@/components/datags/assessments/assessment-runs";

type FilterKey = "kpi" | "type" | "status";

const MATCH: Record<FilterKey, (r: AssessmentRun, id: string) => boolean> = {
  kpi: (r, id) => id === "all" || r.kpiId === id,
  type: (r, id) => id === "all" || r.kind === id,
  status: (r, id) => id === "all" || (id === "problems" ? r.status === "failed" || r.status === "partial" : r.status === id),
};

const KPI_OPTIONS = [{ id: "all", name: "All" }, ...ENABLED_KPIS.map((k) => ({ id: k.id, name: k.name }))];
const KIND_OPTIONS = [
  { id: "all", name: "Any" },
  { id: "event" satisfies RunKind, name: "Event-driven", hint: "A new filing, an upload or an edit" },
  { id: "scheduled" satisfies RunKind, name: "Scheduled", hint: "Checks and recalculations that run on their own" },
];
const STATUS_OPTIONS = [
  { id: "all", name: "Any" },
  { id: "problems", name: "Has a problem", hint: "Failed, or a measure wasn’t scored" },
  { id: "completed" satisfies RunStatus, name: "Completed" },
  { id: "partial" satisfies RunStatus, name: "Partly completed" },
  { id: "failed" satisfies RunStatus, name: "Failed" },
];

export default function AssessmentHistory() {
  useHashScroll();
  const [params, setParams] = useSearchParams();
  const kpi = params.get("kpi") ?? "all";
  const kind = params.get("type") ?? "all";
  const status = params.get("status") ?? "all";
  const filtered = kpi !== "all" || kind !== "all" || status !== "all";
  const set = (key: FilterKey, id: string) =>
    setParams(
      (p) => {
        if (id === "all") p.delete(key);
        else p.set(key, id);
        return p;
      },
      { replace: true },
    );
  const clear = () => setParams({}, { replace: true });

  const matching = (f: Record<FilterKey, string>) => RUNS.filter((r) => (Object.keys(f) as FilterKey[]).every((key) => MATCH[key](r, f[key])));
  const now = { kpi, type: kind, status };
  const shown = matching(now);
  const options = (key: FilterKey, list: Omit<FilterOption, "count">[]) => list.map((o) => ({ ...o, count: matching({ ...now, [key]: o.id }).length }));
  const days = useMemo(() => {
    const by = new Map<string, AssessmentRun[]>();
    for (const r of shown) {
      const day = dateOf(r.startedAt);
      by.set(day, [...(by.get(day) ?? []), r]);
    }
    return [...by];
  }, [shown]);

  // A filing uploaded and used since then clears its failure here too.
  const files = useUploads();
  const open = openFailures().filter((f) => !(f.metricId === "growth" && files[FILING_KEY]?.status === "used"));

  return (
    <PageContainer className="flex flex-col gap-8 pb-32 pt-4 sm:pt-6 lg:pb-16">
      <Reveal i={0}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <PageTitle title="Assessment history" sub="Each time a score was recalculated: what started it, what changed and what couldn’t be scored." />
          <div className="shrink-0 pb-2 sm:pb-4 lg:max-w-[280px]">
            <p className="flex items-center gap-2 text-sm font-medium text-ink-2">
              <span>Full reassessment</span>
              <span className="flex"><SoonPill /></span>
            </p>
            <p className="mt-1 text-sm leading-[1.5] text-ink-2">You’ll be able to ask for one here. For now, runs start on their own.</p>
          </div>
        </div>
      </Reveal>

      <Reveal i={1}>
        <div data-tour="runs-now" className="flex flex-col gap-4">
          <OpenMeasures items={open} />
          <Card aria-label="Latest scores" className="grid divide-y divide-line px-6 md:grid-cols-3 md:divide-x md:divide-y-0 md:px-0">
            {ENABLED_KPIS.map((k) => (
              <Latest key={k.id} kpi={k} />
            ))}
          </Card>
        </div>
      </Reveal>

      <Reveal i={2}>
        <section aria-labelledby="runs-title" data-tour="runs-list">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-baseline gap-3">
              <h2 id="runs-title" className="text-[22px] font-medium tracking-[-0.02em] text-ink">Runs</h2>
              <p role="status" className="tabular text-sm text-ink-2">
                {filtered ? `${shown.length} of ${RUNS.length}` : RUNS.length}
                <span className="sr-only"> runs shown</span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {filtered ? (
                <button
                  type="button"
                  onClick={clear}
                  className="order-last h-10 rounded-[10px] px-3 text-sm font-medium text-ink-2 transition-colors duration-150 hover:bg-ink/[0.05] hover:text-ink lg:order-first"
                >
                  Clear filters
                </button>
              ) : null}
              <FilterMenu label="KPI" value={kpi} options={options("kpi", KPI_OPTIONS)} onChange={(id) => set("kpi", id)} />
              <FilterMenu label="Trigger" value={kind} options={options("type", KIND_OPTIONS)} onChange={(id) => set("type", id)} />
              <FilterMenu label="Status" value={status} options={options("status", STATUS_OPTIONS)} onChange={(id) => set("status", id)} />
            </div>
          </div>

          <Card className="mt-4 overflow-hidden">
            {days.length ? (
              <>
                <div aria-hidden className={cn("hidden gap-x-4 border-b border-line px-6 py-3 text-xs text-ink-3 lg:grid", RUN_COLUMNS)}>
                  <span className="col-span-2">Trigger</span>
                  <span>Recalculated</span>
                  <span>Result</span>
                  <span>Status</span>
                </div>
                {days.map(([day, runs]) => (
                  <section key={day} aria-label={day} className="border-b border-line last:border-b-0">
                    <h3 className="tabular bg-ink/[0.025] px-4 py-2 text-xs font-medium text-ink-2 sm:px-6">{day}</h3>
                    <ul className="divide-y divide-line">
                      {runs.map((r) => (
                        <RunRow key={r.id} run={r} />
                      ))}
                    </ul>
                  </section>
                ))}
              </>
            ) : (
              <EmptyState
                icon={<ClockClockwiseIcon />}
                title="No runs match these filters"
                body="Try another KPI, or include runs that started another way."
                action={<Button onClick={clear}>Clear filters</Button>}
              />
            )}
          </Card>
        </section>
      </Reveal>
    </PageContainer>
  );
}

/** A KPI's score now, against the run before the one that set it. */
function Latest({ kpi }: { kpi: Kpi }) {
  const run = RUNS.find((r) => r.kpiId === kpi.id && r.score !== null);
  if (!run || run.score === null) return <p className="py-5 text-sm text-ink-2 md:px-6">{kpi.name}: not scored yet</p>;
  const change = pointsChange(changesFor(run).scoreBefore, run.score);
  return (
    <div className="min-w-0 py-5 md:px-6">
      <h2 className="text-sm text-ink-2">
        <Link to={kpiPath(kpi)} className="underline decoration-transparent underline-offset-4 hover:text-ink hover:decoration-line-2">
          {kpi.name}
        </Link>
      </h2>
      <p className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <ScoreNumber value={run.score} />
        {change ? <ChangeIndicator change={change} /> : <span className="text-sm text-ink-3">First score</span>}
      </p>
      <p className="tabular mt-1 text-sm text-ink-3">
        Scored {dateOf(run.startedAt)}, {timeOf(run.startedAt)}
      </p>
    </div>
  );
}
