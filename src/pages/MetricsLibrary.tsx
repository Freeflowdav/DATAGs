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
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRightIcon, MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { skiperUnderline } from "@/components/ui/skiper-ui/skiper40";
import { KPIS, kpiPath, type Kpi } from "@/config/kpis";
import { groupAccent, HUES } from "@/config/group-accents";
import { getKpiDetail, type KpiDetailDTO, type MetricDTO, type MetricGroupDTO } from "@/data/mock/kpi-api";
import { Card } from "@/components/datags/primitives";
import { PageTitle } from "@/components/datags/page-title";
import { EmptyState } from "@/components/datags/states";
import { Reveal } from "@/components/datags/overview-sections";
import { HealthBadge } from "@/components/datags/kpi/change";
import { KpiTabs } from "@/components/datags/metrics/kpi-tabs";
import { panelId, tabId } from "@/components/datags/metrics/ids";
import { MetricCard } from "@/components/datags/metrics/metric-card";
import { HueTile } from "@/components/datags/metrics/graphics";
import { useHashScroll } from "@/lib/use-hash-scroll";
import { PageContainer } from "@/components/datags/page-container";

/* Tabs: live first, then the example. KPIs not live yet are only named, as "N more soon". */
const tabsOf = (kpis: Kpi[]) => [...kpis.filter((k) => k.enabled), ...kpis.filter((k) => k.sample)];
const TABS = tabsOf(KPIS);
const SOON: Kpi[] = KPIS.filter((k) => !k.enabled && !k.sample);
const DETAILS: Record<string, KpiDetailDTO | undefined> = Object.fromEntries(
  TABS.map((k) => [k.id, getKpiDetail(k.id)?.data]),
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

export default function MetricsLibrary() {
  useHashScroll();
  const [params, setParams] = useSearchParams();
  const kpiId = TABS.some((k) => k.id === params.get("kpi")) ? params.get("kpi")! : TABS[0].id;
  const query = params.get("q") ?? "";
  const group = params.get("group") ?? "all";
  const q = query.trim().toLowerCase();
  const searching = q.length > 0;

  const kpi = TABS.find((k) => k.id === kpiId)!;
  const detail = DETAILS[kpiId];
  // Rows start closed and open one at a time; the rows opened stay open for this visit only.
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

  const renderGroups = (k: Kpi, groups: MetricGroupDTO[]) => (
    <div className="flex flex-col gap-10">
      {groups.map((g) => {
        const base = groupAccent(g.id);
        // One violet for every group, on its icons and in the corner of its cards.
        const accent = { ...base, hue: HUES.violet };
        return (
          <section key={g.id} id={searching ? undefined : `group-${g.id}`} aria-labelledby={`mg-${k.id}-${g.id}`} className="flex scroll-mt-[150px] flex-col gap-4">
            <div className="flex items-center gap-3">
              <HueTile hue={accent.hue} icon={accent.icon} size="md" />
              <h2 id={`mg-${k.id}-${g.id}`} className="text-[20px] font-medium tracking-[-0.02em] text-ink">
                {g.name}
                <span className="tabular ml-2 text-[13px] font-normal tracking-normal text-ink-3">
                  {/* Said as "Revenue, 2 metrics", not "Revenue2". */}
                  <span className="sr-only">, </span>
                  {g.metrics.length}
                  <span className="sr-only">{g.metrics.length === 1 ? " metric" : " metrics"}</span>
                </span>
              </h2>
              {g.measure ? (
                <p className="ml-auto flex shrink-0 items-center gap-3">
                  <span className="tabular text-[20px] tracking-[-0.02em] text-ink">
                    <span className="sr-only">Score: </span>
                    {g.measure.score ?? "—"}
                    {g.measure.score === null ? null : <span className="text-xs tracking-normal text-ink-3"> /100</span>}
                  </span>
                  <span className="hidden sm:inline-flex"><HealthBadge tone={g.measure.health.tone} label={g.measure.health.label} /></span>
                </p>
              ) : null}
            </div>
            <div className="flex flex-col gap-3">
              {g.metrics.map((m) => (
                <MetricCard
                  key={m.id}
                  kpi={k}
                  metric={m}
                  accent={accent}
                  query={query}
                  open={opened.has(key(k.id, m.id))}
                  onToggle={() =>
                    setOpened((prev) => {
                          const next = new Set(prev);
                          const id = key(k.id, m.id);
                          if (next.has(id)) next.delete(id);
                          else next.add(id);
                          return next;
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
              className={cn("rounded-[10px]", "h-10 w-full border border-line-2 bg-surface pl-10 pr-11 text-sm text-ink placeholder:text-ink-3 focus:border-ink/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-action/30 [&::-webkit-search-cancel-button]:hidden")}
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

          <div data-tour="metrics" role="tabpanel" id={panelId(kpiId)} aria-labelledby={tabId(kpiId)} className="mt-8 flex flex-col gap-8 outline-none">
            {detail ? (
              <>
                {/* The score lives on the KPI page; this page links there instead of repeating it. */}
                <div className="corner-wash flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-[24px] border border-line bg-surface p-6" style={{ "--wash": "var(--color-aura-violet)" } as React.CSSProperties}>
                    <div className="min-w-0">
                      <h2 className="text-[20px] font-medium leading-7 tracking-[-0.02em] text-ink">{kpi.name}</h2>
                      <p className="mt-1 max-w-[64ch] text-sm leading-[1.55] text-ink-2">{detail.description}</p>
                    </div>
                    <Link to={kpiPath(kpi)} className={cn(skiperUnderline, "inline-flex items-center gap-1 text-[13px] font-medium text-ink")}>
                      Open KPI page <ArrowRightIcon aria-hidden className="size-3.5" />
                    </Link>
                  </div>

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
                          cn("rounded-lg", on ? "border-action bg-action-50 text-action" : "border-transparent bg-ink/[0.05] text-ink-2 hover:bg-ink/[0.09] hover:text-ink"),
                        )}
                      >
                        {g.name}
                        <span className={cn("tabular text-xs", on ? "text-action" : "text-ink-2")}>{g.n}</span>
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

