/*
  Metrics — /metrics. Every metric behind every KPI, one KPI at a time.

    KPI tabs        across the top, sticky. Revenue & Financial Health is live; Talent Pool is an example with
                    illustrative data; the rest are "Soon" and show what they'll measure.
    Toolbar         search (press / to focus) · group filter · collapse or open every chart · result count
    Metric groups   each metric is a card with its chart open; minimise any card, or all of them at once.
                    Minimised cards are remembered per browser.

  The selected KPI, search and group live in the URL (?kpi=rfh&q=cash&group=cash), so a filtered view can be
  shared or bookmarked. Searching also says when other KPIs have matches, with a button to jump there.
*/
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRightIcon, ArrowsInLineVerticalIcon, ArrowsOutLineVerticalIcon, ClockIcon, FlaskIcon, MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { KPIS, kpiLabel, kpiPath, type Kpi } from "@/config/kpis";
import { groupAccent } from "@/config/group-accents";
import { getKpiDetail, type KpiDetailDTO, type MetricGroupDTO } from "@/data/mock/kpi-api";
import { Card } from "@/components/datags/primitives";
import { PageTitle } from "@/components/datags/kpi-section";
import { EmptyState } from "@/components/datags/states";
import { Reveal } from "@/components/datags/overview-sections";
import { HealthBadge } from "@/components/datags/kpi/change";
import { KpiTabs } from "@/components/datags/metrics/kpi-tabs";
import { panelId, tabId } from "@/components/datags/metrics/ids";
import { MetricCard } from "@/components/datags/metrics/metric-card";
import { useHashScroll } from "@/lib/use-hash-scroll";

/* Live first, then the example, then the coming-soon KPIs. */
const TABS: Kpi[] = [...KPIS.filter((k) => k.enabled), ...KPIS.filter((k) => k.sample), ...KPIS.filter((k) => !k.enabled && !k.sample)];
const DETAILS: Record<string, KpiDetailDTO | undefined> = Object.fromEntries(
  TABS.filter((k) => k.enabled || k.sample).map((k) => [k.id, getKpiDetail(k.id)?.data]),
);
const NO_GROUPS: MetricGroupDTO[] = [];
const COUNTS = Object.fromEntries(Object.entries(DETAILS).map(([id, d]) => [id, d?.metricGroups.reduce((n, g) => n + g.metrics.length, 0) ?? 0]));

const matches = (groups: MetricGroupDTO[], q: string) =>
  groups
    .map((g) => ({
      ...g,
      metrics: g.metrics.filter(
        (m) => !q || m.name.toLowerCase().includes(q) || m.definition.toLowerCase().includes(q) || g.name.toLowerCase().includes(q),
      ),
    }))
    .filter((g) => g.metrics.length > 0);

/* Minimised cards, remembered per browser. Storage can be unavailable (private mode); then it's per visit. */
const STORE = "datags.metrics.minimised";
function readMinimised(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(STORE) ?? "[]") as string[]);
  } catch {
    return new Set();
  }
}
function useMinimised() {
  const [set, setSet] = useState<Set<string>>(readMinimised);
  const update = useCallback((fn: (prev: Set<string>) => Set<string>) => {
    setSet((prev) => {
      const next = fn(new Set(prev));
      try {
        localStorage.setItem(STORE, JSON.stringify([...next]));
      } catch {
        /* storage unavailable: keep it for this visit only */
      }
      return next;
    });
  }, []);
  return [set, update] as const;
}

export default function MetricsLibrary() {
  useHashScroll();
  const [params, setParams] = useSearchParams();
  const kpiId = TABS.some((k) => k.id === params.get("kpi")) ? params.get("kpi")! : TABS[0].id;
  const query = params.get("q") ?? "";
  const group = params.get("group") ?? "all";
  const q = query.trim().toLowerCase();

  const kpi = TABS.find((k) => k.id === kpiId)!;
  const detail = DETAILS[kpiId];
  const [minimised, setMinimised] = useMinimised();
  const searchRef = useRef<HTMLInputElement>(null);

  const setParam = (patch: Record<string, string | null>) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [k, v] of Object.entries(patch)) {
          if (v === null || v === "" || (k === "group" && v === "all")) next.delete(k);
          else next.set(k, v);
        }
        return next;
      },
      { replace: true },
    );

  // "/" focuses search, Escape clears it.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName));
      if (e.key === "/" && !typing) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const allGroups = detail?.metricGroups ?? NO_GROUPS;
  const found = useMemo(() => matches(allGroups, q), [allGroups, q]);
  const shown = group === "all" ? found : found.filter((g) => g.id === group);
  const shownMetrics = shown.flatMap((g) => g.metrics);
  const total = shownMetrics.length;
  const elsewhere = q
    ? TABS.filter((k) => k.id !== kpiId && DETAILS[k.id]).map((k) => ({ kpi: k, n: matches(DETAILS[k.id]!.metricGroups, q).reduce((n, g) => n + g.metrics.length, 0) })).filter((x) => x.n > 0)
    : [];

  const key = (metricId: string) => `${kpiId}:${metricId}`;
  const allMinimised = shownMetrics.length > 0 && shownMetrics.every((m) => minimised.has(key(m.id)));
  const toggleAll = () =>
    setMinimised((s) => {
      shownMetrics.forEach((m) => (allMinimised ? s.delete(key(m.id)) : s.add(key(m.id))));
      return s;
    });

  return (
    <main className="mx-auto flex w-full max-w-[1400px] flex-col px-4 pb-24 pt-4 sm:px-6 sm:pt-6 lg:px-10 lg:pb-16">
      <Reveal i={0}>
        <PageTitle title="Metrics" sub="Every metric behind your KPIs, with its latest value, trend and target." />
      </Reveal>

      {/* KPI tabs: sticky under the page header */}
      {/* Sticky under the page header; a frosted strip the width of the content area so cards scroll under it. */}
      <Reveal i={1} className="sticky top-[73px] z-20 -mx-4 mt-6 bg-[#f9f9fa]/85 px-4 pt-3 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
        <KpiTabs kpis={TABS} selected={kpiId} counts={COUNTS} onSelect={(id) => setParam({ kpi: id, group: null })} />
      </Reveal>

      <div role="tabpanel" id={panelId(kpiId)} aria-labelledby={tabId(kpiId)} className="mt-8 flex flex-col gap-8 outline-none">
        {!detail ? (
          <ComingSoonPanel kpi={kpi} />
        ) : (
          <>
            <KpiSummary kpi={kpi} detail={detail} />

            {/* Toolbar */}
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <label className="relative block w-full sm:max-w-[440px]">
                  <span className="sr-only">Search metrics in {kpi.name}</span>
                  <MagnifyingGlassIcon className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-3" aria-hidden />
                  <input
                    ref={searchRef}
                    type="search"
                    value={query}
                    onChange={(e) => setParam({ q: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") setParam({ q: null });
                    }}
                    placeholder={`Search ${kpi.name.toLowerCase()} metrics`}
                    className="h-11 w-full rounded-full border border-line-2 bg-white pl-10 pr-12 text-sm text-ink placeholder:text-ink-3 focus:border-ink/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-data/30 [&::-webkit-search-cancel-button]:hidden"
                  />
                  {query ? (
                    <button
                      type="button"
                      onClick={() => {
                        setParam({ q: null });
                        searchRef.current?.focus();
                      }}
                      className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-ink-3 hover:bg-ink/[0.05] hover:text-ink"
                    >
                      <XIcon aria-hidden className="size-3.5" />
                      <span className="sr-only">Clear search</span>
                    </button>
                  ) : (
                    <kbd aria-hidden className="pointer-events-none absolute right-3 top-1/2 grid h-6 min-w-6 -translate-y-1/2 place-items-center rounded-md border border-line-2 bg-plot px-1.5 text-[11px] font-medium text-ink-3">
                      /
                    </kbd>
                  )}
                </label>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <p className="tabular text-[13px] text-ink-3" aria-live="polite">
                    {total} of {COUNTS[kpiId]} {COUNTS[kpiId] === 1 ? "metric" : "metrics"}
                  </p>
                  <button
                    type="button"
                    onClick={toggleAll}
                    disabled={total === 0}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line-2 bg-white px-3.5 text-[13px] font-medium text-ink transition hover:border-ink/30 disabled:opacity-40"
                  >
                    {allMinimised ? <ArrowsOutLineVerticalIcon aria-hidden className="size-4" /> : <ArrowsInLineVerticalIcon aria-hidden className="size-4" />}
                    {allMinimised ? "Open all charts" : "Minimise all"}
                  </button>
                </div>
              </div>

              {/* Group filter */}
              <div role="group" aria-label="Filter by group" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {[{ id: "all", name: "All groups", n: found.reduce((n, g) => n + g.metrics.length, 0) }, ...allGroups.map((g) => ({ id: g.id, name: g.name, n: found.find((f) => f.id === g.id)?.metrics.length ?? 0 }))].map((g) => {
                  const on = group === g.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setParam({ group: g.id })}
                      className={cn(
                        "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium transition-colors",
                        on ? "border-ink bg-ink text-white" : "border-line-2 bg-white text-ink-2 hover:border-ink/30 hover:text-ink",
                        !on && g.n === 0 && "opacity-50",
                      )}
                    >
                      {g.name}
                      <span className={cn("tabular text-xs", on ? "text-white/70" : "text-ink-3")}>{g.n}</span>
                    </button>
                  );
                })}
              </div>

              {elsewhere.length ? (
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-ink-2">
                  Also found in
                  {elsewhere.map(({ kpi: k, n }) => (
                    <button
                      key={k.id}
                      type="button"
                      onClick={() => setParam({ kpi: k.id, group: null })}
                      className="inline-flex items-center gap-1 font-medium text-data underline decoration-data-200 underline-offset-4 hover:decoration-data"
                    >
                      {k.name} ({n})
                      <ArrowRightIcon aria-hidden className="size-3" />
                    </button>
                  ))}
                </p>
              ) : null}
            </div>

            {/* Metric groups */}
            {total === 0 ? (
              <Card>
                <EmptyState
                  icon={<MagnifyingGlassIcon />}
                  title={query ? `No ${kpi.name} metrics match “${query}”` : "No metrics in this group"}
                  body={query ? "Try a shorter word, like “cash” or “margin”, or search another KPI." : undefined}
                  action={
                    <button
                      type="button"
                      onClick={() => setParam({ q: null, group: null })}
                      className="inline-flex h-8 items-center rounded-full border border-line-2 bg-white px-3.5 text-xs font-medium text-ink hover:border-ink/30"
                    >
                      Clear filters
                    </button>
                  }
                />
              </Card>
            ) : (
              <div className="flex flex-col gap-12">
                {shown.map((g) => {
                  const accent = groupAccent(g.id);
                  const Icon = accent.icon;
                  return (
                    <section key={g.id} aria-labelledby={`mg-${g.id}`} className="flex flex-col gap-4">
                      <div className="flex items-center gap-3.5">
                        <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-[14px] bg-data-50 text-data ring-1 ring-inset ring-data-100">
                          <Icon className="size-5" />
                        </span>
                        <div className="min-w-0">
                          <h2 id={`mg-${g.id}`} className="text-[20px] font-medium tracking-[-0.02em] text-ink">
                            {g.name}
                            <span className="tabular ml-2 text-[13px] font-normal tracking-normal text-ink-3">{g.metrics.length}</span>
                          </h2>
                          <p className="mt-0.5 text-[13px] text-ink-3">{g.description}</p>
                        </div>
                      </div>
                      <div className="flex flex-col gap-3">
                        {g.metrics.map((m) => (
                          <MetricCard
                            key={m.id}
                            kpi={kpi}
                            metric={m}
                            query={query}
                            open={!minimised.has(key(m.id))}
                            onToggle={() =>
                              setMinimised((s) => {
                                if (s.has(key(m.id))) s.delete(key(m.id));
                                else s.add(key(m.id));
                                return s;
                              })
                            }
                          />
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}

/** The selected KPI's headline: name, description, score and health, plus a note on example data. */
function KpiSummary({ kpi, detail }: { kpi: Kpi; detail: KpiDetailDTO }) {
  const h = detail.headline;
  return (
    <div className="flex flex-col gap-4">
      {kpi.sample ? (
        <p className="flex items-start gap-2.5 rounded-[16px] border border-dashed border-data-200 bg-data-50/60 px-4 py-3 text-[13px] leading-[1.5] text-ink-2">
          <FlaskIcon aria-hidden weight="fill" className="mt-0.5 size-4 shrink-0 text-data" />
          <span>
            <span className="font-medium text-ink">Example data.</span> {kpi.name} isn’t live yet. This tab uses illustrative numbers to show how its
            metrics will look once your team data is connected.
          </span>
        </p>
      ) : null}
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="min-w-0">
          <p className="text-xs font-medium text-ink-3">
            {kpiLabel(kpi)} · {detail.period.label}
          </p>
          <h2 className="mt-1.5 text-[26px] font-medium leading-[1.15] tracking-[-0.03em] text-ink sm:text-[30px]">{kpi.name}</h2>
          <p className="mt-1.5 max-w-[60ch] text-sm leading-[1.55] text-ink-2">{kpi.description}</p>
        </div>
        {h ? (
          <div className="flex items-center gap-5">
            <div className="text-right">
              <p className="text-xs text-ink-3">KPI score</p>
              <p className="tabular mt-1 text-[32px] font-medium leading-none tracking-[-0.04em] text-ink">
                {h.value.display}
                <span className="text-base font-normal tracking-normal text-ink-3">{h.value.unit}</span>
              </p>
            </div>
            <div className="flex flex-col items-start gap-1.5">
              <HealthBadge tone={h.health.tone} label={h.health.label} />
              {kpi.enabled ? (
                <Link to={kpiPath(kpi)} className="inline-flex items-center gap-1 text-[13px] font-medium text-ink underline decoration-line-2 underline-offset-[5px] hover:decoration-ink">
                  Open KPI page
                  <ArrowRightIcon aria-hidden className="size-3" />
                </Link>
              ) : (
                <span className="text-xs text-ink-3">Target {h.target.display}</span>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** A KPI that isn't live: what it will measure, in place of metrics. */
function ComingSoonPanel({ kpi }: { kpi: Kpi }) {
  return (
    <Card className="flex flex-col items-start gap-4 border-dashed p-8 shadow-none sm:p-10">
      <span aria-hidden className="grid size-12 place-items-center rounded-[16px] bg-ink/[0.05] text-ink-3">
        <ClockIcon className="size-6" />
      </span>
      <div>
        <p className="text-xs font-medium text-ink-3">{kpiLabel(kpi)} · Coming soon</p>
        <h2 className="mt-1.5 text-[26px] font-medium leading-[1.15] tracking-[-0.03em] text-ink">{kpi.name}</h2>
        <p className="mt-2 max-w-[56ch] text-[15px] leading-[1.6] text-ink-2">{kpi.description}</p>
      </div>
      <p className="max-w-[56ch] text-[13px] leading-[1.55] text-ink-3">
        Its metrics and charts appear on this tab when the KPI launches. Until then, Revenue &amp; Financial Health is live.
      </p>
    </Card>
  );
}
