/*
  Metrics: /metrics. Every metric behind every KPI, one KPI at a time.

    Header          the title, a search across every KPI (press / to focus) and Minimise all, on one row.
    KPI tabs        sticky. Only KPIs with metrics are tabs; the ones not live yet fold into "N more soon".
    KPI card        score gauge, health, change and target, then one donut per metric group.
    Group filter    chips; each group then lists its metrics as cards with the chart open.
                    Minimised cards are remembered per browser.

  While searching, tabs, card and chips step aside and results from every KPI are listed, grouped by KPI.
  The selected KPI, search and group live in the URL (?kpi=rfh&q=cash&group=cash).
*/
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useV2 } from "@/lib/v2";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRightIcon, ArrowsInLineVerticalIcon, ArrowsOutLineVerticalIcon, FlaskIcon, MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { skiperUnderline } from "@/components/ui/skiper-ui/skiper40";
import { KPIS, kpiPath, type Kpi } from "@/config/kpis";
import { groupAccent } from "@/config/group-accents";
import { getKpiDetail, type KpiDetailDTO, type MetricDTO, type MetricGroupDTO } from "@/data/mock/kpi-api";
import { Card } from "@/components/datags/primitives";
import { PageTitle } from "@/components/datags/kpi-section";
import { EmptyState } from "@/components/datags/states";
import { Reveal } from "@/components/datags/overview-sections";
import { HealthBadge } from "@/components/datags/kpi/change";
import { KpiTabs } from "@/components/datags/metrics/kpi-tabs";
import { panelId, tabId } from "@/components/datags/metrics/ids";
import { MetricCard } from "@/components/datags/metrics/metric-card";
import { HueTile, ScoreDonut, ScoreGauge } from "@/components/datags/metrics/graphics";
import { useHashScroll } from "@/lib/use-hash-scroll";
import { PageContainer } from "@/components/datags/page-container";

/* Tabs: live first, then the example. KPIs not live yet are only named, as "N more soon". */
const TABS: Kpi[] = [...KPIS.filter((k) => k.enabled), ...KPIS.filter((k) => k.sample)];
const SOON: Kpi[] = KPIS.filter((k) => !k.enabled && !k.sample);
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
  const v2 = useV2();
  useHashScroll();
  const [params, setParams] = useSearchParams();
  const kpiId = TABS.some((k) => k.id === params.get("kpi")) ? params.get("kpi")! : TABS[0].id;
  const query = params.get("q") ?? "";
  const group = params.get("group") ?? "all";
  const q = query.trim().toLowerCase();
  const searching = q.length > 0;

  const kpi = TABS.find((k) => k.id === kpiId)!;
  const detail = DETAILS[kpiId];
  const [minimised, setMinimised] = useMinimised();
  // v2 (Stage 3): rows start closed and open one at a time; the rows opened stay open for this visit only.
  const [opened, setOpened] = useState<Set<string>>(() => new Set());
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

  // "/" focuses search.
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
  const shown = group === "all" ? allGroups : allGroups.filter((g) => g.id === group);
  // Search runs across every KPI with metrics, grouped by KPI.
  const results = useMemo(
    () => (q ? TABS.map((k) => ({ kpi: k, groups: matches(DETAILS[k.id]?.metricGroups ?? NO_GROUPS, q) })).filter((r) => r.groups.length > 0) : []),
    [q],
  );

  const key = (kId: string, metricId: string) => `${kId}:${metricId}`;
  const visible: { kId: string; m: MetricDTO }[] = searching
    ? results.flatMap((r) => r.groups.flatMap((g) => g.metrics.map((m) => ({ kId: r.kpi.id, m }))))
    : shown.flatMap((g) => g.metrics.map((m) => ({ kId: kpiId, m })));
  const allMinimised = visible.length > 0 && visible.every((v) => minimised.has(key(v.kId, v.m.id)));
  const toggleAll = () =>
    setMinimised((s) => {
      visible.forEach((v) => (allMinimised ? s.delete(key(v.kId, v.m.id)) : s.add(key(v.kId, v.m.id))));
      return s;
    });

  const renderGroups = (k: Kpi, groups: MetricGroupDTO[]) => (
    <div className="flex flex-col gap-10">
      {groups.map((g) => {
        const accent = groupAccent(g.id);
        return (
          <section key={g.id} id={searching ? undefined : `group-${g.id}`} aria-labelledby={`mg-${k.id}-${g.id}`} className="flex scroll-mt-[150px] flex-col gap-4">
            <div className="flex items-center gap-3">
              <HueTile hue={accent.hue} icon={accent.icon} size="md" />
              <h2 id={`mg-${k.id}-${g.id}`} className="text-[20px] font-medium tracking-[-0.02em] text-ink">
                {g.name}
                <span className="tabular ml-2 text-[13px] font-normal tracking-normal text-ink-3">
                  {/* v2: said as "Revenue, 2 metrics", not "Revenue2". */}
                  {v2 ? <span className="sr-only">, </span> : null}
                  {g.metrics.length}
                  {v2 ? <span className="sr-only">{g.metrics.length === 1 ? " metric" : " metrics"}</span> : null}
                </span>
              </h2>
            </div>
            <div className="flex flex-col gap-3">
              {g.metrics.map((m) => (
                <MetricCard
                  key={m.id}
                  kpi={k}
                  metric={m}
                  accent={accent}
                  query={query}
                  open={v2 ? opened.has(key(k.id, m.id)) : !minimised.has(key(k.id, m.id))}
                  onToggle={() =>
                    v2
                      ? setOpened((prev) => {
                          const next = new Set(prev);
                          const id = key(k.id, m.id);
                          if (next.has(id)) next.delete(id);
                          else next.add(id);
                          return next;
                        })
                      : setMinimised((s) => {
                          const id = key(k.id, m.id);
                          if (s.has(id)) s.delete(id);
                          else s.add(id);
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
  );

  return (
    <PageContainer className="flex flex-col pb-24 pt-4 sm:pt-6 lg:pb-16">
      {/* Title, search across every KPI, Minimise all: one row */}
      <Reveal i={0} className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <PageTitle title="Metrics" />
        <div className="flex items-center gap-2 pb-2 sm:pb-4">
          <label className="relative block w-full sm:w-[320px]">
            <span className="sr-only">Search all metrics</span>
            <MagnifyingGlassIcon className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-3" aria-hidden />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => setParam({ q: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === "Escape") setParam({ q: null });
              }}
              placeholder="Search metrics"
              className={cn(v2 ? "rounded-[10px]" : "rounded-full", "h-10 w-full border border-line-2 bg-surface pl-10 pr-11 text-sm text-ink placeholder:text-ink-3 focus:border-ink/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-action/30 [&::-webkit-search-cancel-button]:hidden")}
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
          {/* v2 (Stage 3): rows start closed, so "Minimise all" isn't needed. */}
          {v2 ? null : (
          <button
            type="button"
            onClick={toggleAll}
            disabled={visible.length === 0}
            aria-label={allMinimised ? "Open all charts" : "Minimise all charts"}
            title={allMinimised ? "Open all charts" : "Minimise all charts"}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-line-2 bg-surface px-3.5 text-[13px] font-medium text-ink transition-colors hover:border-ink/30 disabled:opacity-40"
          >
            {allMinimised ? <ArrowsOutLineVerticalIcon aria-hidden className="size-4" /> : <ArrowsInLineVerticalIcon aria-hidden className="size-4" />}
            <span className="hidden sm:inline">{allMinimised ? "Open all" : "Minimise all"}</span>
          </button>
          )}
        </div>
      </Reveal>

      {searching ? (
        <div className="mt-6 flex flex-col gap-10" aria-live="polite">
          <p className="tabular text-[13px] text-ink-3">
            {visible.length} {visible.length === 1 ? "result" : "results"} for “{query}”
          </p>
          {results.length === 0 ? (
            <Card>
              <EmptyState
                icon={<MagnifyingGlassIcon />}
                title={`Nothing matches “${query}”`}
                body="Try a shorter word, like “cash” or “margin”."
                action={
                  <button
                    type="button"
                    onClick={() => setParam({ q: null })}
                    className="inline-flex h-8 items-center rounded-full border border-line-2 bg-surface px-3.5 text-xs font-medium text-ink hover:border-ink/30"
                  >
                    Clear search
                  </button>
                }
              />
            </Card>
          ) : (
            results.map((r) => (
              <section key={r.kpi.id} aria-label={r.kpi.name} className="flex flex-col gap-6">
                <h2 className="border-b border-line pb-3 text-[13px] font-medium text-ink-2">{r.kpi.name}</h2>
                {renderGroups(r.kpi, r.groups)}
              </section>
            ))
          )}
        </div>
      ) : (
        <>
          {/* KPI tabs: a frosted strip, sticky under the page header */}
          <Reveal i={1} className="sticky top-[73px] z-20 -mx-4 mt-4 bg-page/85 px-4 pt-3 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
            <KpiTabs kpis={TABS} soon={SOON} selected={kpiId} counts={COUNTS} onSelect={(id) => setParam({ kpi: id, group: null })} />
          </Reveal>

          <div role="tabpanel" id={panelId(kpiId)} aria-labelledby={tabId(kpiId)} className="mt-8 flex flex-col gap-8 outline-none">
            {detail ? (
              <>
                {/* v2 (Stage 3): the score lives on the KPI page; this page links there instead of repeating it. */}
                {v2 ? (
                  <p className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line pb-4">
                    <span className="text-[15px] font-medium text-ink">{kpi.name}</span>
                    <Link to={kpiPath(kpi)} className={cn(skiperUnderline, "inline-flex items-center gap-1 text-[13px] font-medium text-ink")}>
                      Open KPI page <ArrowRightIcon aria-hidden className="size-3.5" />
                    </Link>
                  </p>
                ) : (
                <KpiSummary
                  kpi={kpi}
                  detail={detail}
                  onGroup={(id) => {
                    setParam({ group: null });
                    requestAnimationFrame(() => document.getElementById(`group-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }));
                  }}
                />
                )}

                {/* Group filter */}
                <div role="group" aria-label="Filter by group" className="-mx-1 -mb-2 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {[{ id: "all", name: "All", n: allGroups.reduce((n, g) => n + g.metrics.length, 0) }, ...allGroups.map((g) => ({ id: g.id, name: g.name, n: g.metrics.length }))].map((g) => {
                    const on = group === g.id;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        aria-pressed={on}
                        onClick={() => setParam({ group: g.id })}
                        className={cn(
                          "inline-flex h-8 shrink-0 items-center gap-1.5 border px-3 text-[13px] font-medium transition-colors",
                          v2
                            ? cn("rounded-lg", on ? "border-action bg-action-50 text-action" : "border-transparent bg-ink/[0.05] text-ink-2 hover:bg-ink/[0.09] hover:text-ink")
                            : cn("rounded-full", on ? "btn-ink-selected" : "border-line-2 bg-surface text-ink-2 hover:border-ink/30 hover:text-ink"),
                        )}
                      >
                        {g.name}
                        <span className={cn("tabular text-xs", on ? (v2 ? "text-action" : "text-on-ink/70") : v2 ? "text-ink-2" : "text-ink-3")}>{g.n}</span>
                      </button>
                    );
                  })}
                </div>

                {renderGroups(kpi, shown)}
              </>
            ) : null}
          </div>
        </>
      )}
    </PageContainer>
  );
}

/**
  The selected KPI's headline card: name, score on a half-ring gauge with health, change and target beside it,
  then one donut per metric group (average score). A group jumps to its section. Example KPIs carry a note.
*/
function KpiSummary({ kpi, detail, onGroup }: { kpi: Kpi; detail: KpiDetailDTO; onGroup: (groupId: string) => void }) {
  const h = detail.headline;
  return (
    <div className="flex flex-col gap-4">
      {kpi.sample ? (
        <p className="flex items-center gap-2.5 rounded-[12px] border border-dashed border-line-2 bg-surface px-4 py-3 text-[13px] text-ink-2">
          <FlaskIcon aria-hidden className="size-4 shrink-0 text-ink-3" />
          <span>
            <span className="font-medium text-ink">Example data.</span> Not live yet.
          </span>
        </p>
      ) : null}

      <div className="card p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-6">
          <div className="min-w-0">
            <p className="tabular text-xs text-ink-3">{detail.period.label}</p>
            <h2 className="mt-1 text-[26px] font-medium leading-[1.15] tracking-[-0.03em] text-ink sm:text-[30px]">{kpi.name}</h2>
            {kpi.enabled ? (
              <Link to={kpiPath(kpi)} className={cn(skiperUnderline, "mt-4 gap-1 text-[13px] font-medium text-ink")}>
                Open KPI page
                <ArrowRightIcon aria-hidden className="size-3" />
              </Link>
            ) : null}
          </div>

          {h ? (
            <div className="flex items-center gap-6">
              <div className="relative">
                <ScoreGauge score={h.value.raw ?? 0} target={h.target.value} />
                <p className="tabular absolute inset-x-0 bottom-0 text-center text-[34px] font-medium leading-none tracking-[-0.03em] text-ink">
                  {h.value.display}
                  <span className="text-sm font-normal tracking-normal text-ink-3">{h.value.unit}</span>
                </p>
              </div>
              <div className="flex flex-col items-start gap-2 text-[13px]">
                <HealthBadge tone={h.health.tone} label={h.health.label} />
                <p className="tabular font-medium text-ink">
                  {h.change ? (
                    <>
                      {h.change.display} <span className="font-normal text-ink-3">vs {h.change.comparedTo}</span>
                    </>
                  ) : (
                    // A KPI's first run has nothing earlier to compare with.
                    <span className="font-normal text-ink-3">First run</span>
                  )}
                </p>
                <p className="tabular flex items-center gap-1.5 text-ink-3">
                  <span aria-hidden className="h-2.5 w-[1.5px] rounded-full bg-ink" />
                  Target <span className="font-medium text-ink">{h.target.display}</span>
                </p>
              </div>
            </div>
          ) : null}
        </div>

        {/* One donut per group */}
        <ul className="mt-7 grid grid-cols-1 gap-px overflow-hidden rounded-[12px] bg-line/80 ring-1 ring-line/80 min-[480px]:grid-cols-2 lg:grid-cols-4">
          {detail.metricGroups.map((g) => {
            const scores = g.metrics.map((m) => m.score).filter((n): n is number => n !== null);
            const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
            return (
              <li key={g.id} className="bg-surface">
                <button
                  type="button"
                  onClick={() => onGroup(g.id)}
                  aria-label={`${g.name}: ${avg === null ? "not scored" : `${avg} out of 100`}`}
                  className="group flex h-full w-full items-center gap-4 p-4 text-left transition-colors hover:bg-canvas"
                >
                  <ScoreDonut score={avg} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-medium text-ink">{g.name}</span>
                    {avg === null ? <span className="mt-0.5 block text-xs text-ink-3">Not scored</span> : null}
                  </span>
                  <ArrowRightIcon aria-hidden className="size-3.5 shrink-0 text-ink-3 opacity-0 transition-[opacity,transform] group-hover:translate-x-0.5 group-hover:opacity-100" />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
