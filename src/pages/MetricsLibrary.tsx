import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { MagnifyingGlassIcon } from "@phosphor-icons/react";
import { COMING_SOON_KPIS, ENABLED_KPIS, kpiLabel, kpiPath, metricAnchor, metricPath } from "@/config/kpis";
import { getKpiDetail } from "@/data/mock/kpi-api";
import { useHashScroll } from "@/lib/use-hash-scroll";
import { Card, Pill } from "@/components/datags/primitives";
import { ComingSoonKpis, PageTitle } from "@/components/datags/kpi-section";
import { EmptyState } from "@/components/datags/states";
import { Reveal } from "@/components/datags/overview-sections";
import { ChangeIndicator, HealthBadge } from "@/components/datags/kpi/change";

/** Metrics — /metrics. A searchable library of every metric across live KPIs. */
export default function MetricsLibrary() {
  useHashScroll();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const sections = useMemo(
    () =>
      ENABLED_KPIS.map((kpi) => {
        const groups = (getKpiDetail(kpi.id)?.data.metricGroups ?? [])
          .map((g) => ({
            ...g,
            metrics: g.metrics.filter(
              (m) => !q || m.name.toLowerCase().includes(q) || m.definition.toLowerCase().includes(q) || g.name.toLowerCase().includes(q),
            ),
          }))
          .filter((g) => g.metrics.length > 0);
        return { kpi, groups };
      }).filter((s) => s.groups.length > 0),
    [q],
  );
  const total = sections.reduce((n, s) => n + s.groups.reduce((m, g) => m + g.metrics.length, 0), 0);

  return (
    <main className="mx-auto flex w-full max-w-[1400px] flex-col gap-6 px-4 pb-24 pt-4 sm:px-6 sm:pt-6 lg:px-10 lg:pb-16">
      <Reveal i={0}>
        <PageTitle title="Metrics" sub="Every metric behind your KPIs, with its definition, latest value and where to dig in." />
      </Reveal>

      <Reveal i={1}>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <label className="relative block w-full max-w-[420px]">
            <span className="sr-only">Search metrics</span>
            <MagnifyingGlassIcon className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-3" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search metrics, e.g. cash"
              className="h-11 w-full rounded-full border border-line-2 bg-white pl-10 pr-4 text-sm text-ink placeholder:text-ink-3 focus:border-ink/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-data/30"
            />
          </label>
          <p className="text-[13px] text-ink-3" aria-live="polite">{total} {total === 1 ? "metric" : "metrics"}</p>
        </div>
      </Reveal>

      {sections.length === 0 ? (
        <Card>
          <EmptyState
            icon={<MagnifyingGlassIcon />}
            title={`No metrics match “${query}”`}
            body="Try a shorter word, like “cash” or “margin”."
            action={<button type="button" onClick={() => setQuery("")} className="inline-flex h-8 items-center rounded-full border border-line-2 bg-white px-3.5 text-xs font-medium text-ink hover:border-ink/30">Clear search</button>}
          />
        </Card>
      ) : (
        sections.map(({ kpi, groups }, i) => (
          <Reveal key={kpi.id} i={i + 2}>
            <section aria-labelledby={`${kpi.id}-lib-title`} className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <Pill tone="accent">{kpiLabel(kpi)}</Pill>
                <h2 id={`${kpi.id}-lib-title`} className="text-[22px] font-medium tracking-[-0.02em] text-ink">
                  <Link to={kpiPath(kpi)} className="underline decoration-transparent underline-offset-4 hover:decoration-line-2">{kpi.name}</Link>
                </h2>
              </div>
              {groups.map((g) => (
                <Card key={g.id} className="p-2 sm:p-3">
                  <h3 className="px-3 pb-2 pt-3 text-xs font-medium text-ink-3 sm:px-4">{g.name}</h3>
                  <ul className="divide-y divide-line">
                    {g.metrics.map((m) => (
                      <li key={m.id} className="grid gap-2 px-3 py-4 sm:px-4 md:grid-cols-[minmax(0,1fr)_120px_150px_auto] md:items-center md:gap-6">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <Link to={metricPath(kpi, m)} className="text-[15px] font-medium text-ink underline decoration-transparent underline-offset-4 hover:decoration-line-2">
                              {m.name}
                            </Link>
                            <HealthBadge tone={m.status.tone} label={m.status.label} />
                          </div>
                          <p className="mt-1 text-[13px] text-ink-2">{m.definition}</p>
                        </div>
                        <p className="tabular text-[17px] tracking-[-0.02em] text-ink">{m.value.display}</p>
                        <div><ChangeIndicator change={m.change} showComparison={false} /></div>
                        <Link
                          to={`${kpiPath(kpi)}#${metricAnchor(m)}`}
                          className="text-[13px] font-medium text-ink-2 underline decoration-line-2 underline-offset-[5px] hover:text-ink hover:decoration-ink"
                        >
                          Open in {kpi.code}<span className="sr-only"> page</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </Card>
              ))}
            </section>
          </Reveal>
        ))
      )}
      <ComingSoonKpis kpis={COMING_SOON_KPIS} what="Metrics" />
    </main>
  );
}
