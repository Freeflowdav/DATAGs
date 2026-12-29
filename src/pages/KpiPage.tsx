import { useEffect, useMemo } from "react";
import { useParams } from "react-router-dom";
import { findKpi, kpiLabel, metricAnchor, type Kpi } from "@/config/kpis";
import { getKpiDetail, type HealthTone, type KpiDetailDTO, type MetricDTO } from "@/data/mock/kpi-api";
import { useHashScroll } from "@/lib/use-hash-scroll";
import { useScrollSpy } from "@/lib/use-scroll-spy";
import { HealthCard, NextMoves, Reveal, type MovesSummary, type ScoreSummary } from "@/components/datags/overview-sections";
import { KpiHeader } from "@/components/datags/kpi/kpi-header";
import { MetricGroupSection } from "@/components/datags/kpi/metric-section";
import { OnThisPage, OnThisPageSelect, SUMMARY_ID } from "@/components/datags/kpi/on-this-page";
import { useNewLook } from "@/lib/new-look";
import NotBuilt from "./NotBuilt";
import { PageContainer } from "@/components/datags/page-container";

type ScoredMetric = MetricDTO & { score: number; status: { tone: HealthTone } };
const isScored = (m: MetricDTO): m is ScoredMetric => m.score !== null && m.status.tone !== "not_scored";

/**
 * Summary cards for a KPI other than Revenue & Financial Health, built from its own detail response.
 * RFH returns nothing here: its cards read data/overview and the report, as before.
 * Names and moves link to the metric's section on this page, since only RFH metrics have their own page.
 */
function summaryFor(kpi: Kpi, detail: KpiDetailDTO): { score?: ScoreSummary; moves?: MovesSummary } {
  if (kpi.id === "rfh" || !detail.headline) return {};
  const metrics = detail.metricGroups.flatMap((g) => g.metrics);
  const byId = new Map(metrics.map((m) => [m.id, m]));
  const sample = metrics.every((m) => m.isSample);
  return {
    score: {
      kpi,
      score: detail.headline.value.raw ?? 0,
      band: detail.headline.health.tone,
      basis: sample ? `Sample figures for ${detail.period.label}` : `Up to ${detail.period.label}`,
      peerShare: detail.peers.aheadOfShare,
      peerCount: detail.peers.groupSize,
      // A group scored as one measure counts once; its metrics have no score.
      measures: detail.metricGroups.flatMap((g) =>
        g.measure
          ? g.measure.score !== null && g.measure.health.tone !== "not_scored"
            ? [{ id: g.id, name: g.name, score: g.measure.score, band: g.measure.health.tone, href: `#group-${g.id}` }]
            : []
          : g.metrics.filter(isScored).map((m) => ({ id: m.id, name: m.name, score: m.score, band: m.status.tone, href: `#${metricAnchor(m)}` })),
      ),
    },
    moves: {
      sub: `Ranked by how much each lifts your ${kpi.name} score`,
      moves: (detail.moves ?? []).map((mv) => ({
        id: mv.id,
        rank: mv.rank,
        kind: mv.kind,
        title: mv.title,
        why: mv.why,
        href: `#${metricAnchor({ id: mv.metricId })}`,
        cta: `See ${byId.get(mv.metricId)?.name.toLowerCase() ?? "the metric"}`,
      })),
    },
  };
}

/**
 * KPI page — /kpi/:kpiId.
 * Desktop (xl): app sidebar | sticky "On this page" metric navigation | main content.
 * Narrower: the metric navigation becomes a sticky dropdown above the content.
 */
export default function KpiPage() {
  const { kpiId } = useParams();
  const newLook = useNewLook();
  const kpi = findKpi(kpiId);
  const detail = kpi?.enabled ? getKpiDetail(kpi.id)?.data : undefined;
  const groups = useMemo(() => detail?.metricGroups ?? [], [detail]);
  const spyIds = useMemo(() => [SUMMARY_ID, ...groups.flatMap((g) => (g.measure ? [`group-${g.id}`] : g.metrics.map(metricAnchor)))], [groups]);
  const { activeId, scrollTo } = useScrollSpy(spyIds);
  const summary = useMemo(() => (kpi && detail ? summaryFor(kpi, detail) : {}), [kpi, detail]);
  useHashScroll();

  useEffect(() => {
    if (kpi && detail) document.title = `${kpiLabel(kpi)} · ${kpi.name} · Datags`;
  }, [kpi, detail]);

  if (!kpi || !detail) return <NotBuilt />;

  return (
    <PageContainer as="div" className="pb-24 pt-4 sm:pt-6 lg:pb-16">
      <Reveal i={0}>
        <KpiHeader kpi={kpi} detail={detail} />
      </Reveal>

      {/* Narrow screens: "On this page" as a sticky dropdown */}
      <div className="sticky top-[76px] z-20 mt-4 xl:hidden">
        <OnThisPageSelect groups={groups} activeId={activeId} onSelect={scrollTo} />
      </div>

      <div className="mt-6 grid gap-10 xl:grid-cols-[216px_minmax(0,1fr)]">
        {/* Desktop: sticky metric navigation, to the left of the main content */}
        <aside className="hidden xl:block">
          <div className="sticky top-[96px] max-h-[calc(100dvh-120px)] overflow-y-auto pb-6 [scrollbar-width:thin]">
            <OnThisPage groups={groups} hueFor={newLook ? undefined : kpi.id} activeId={activeId} onSelect={scrollTo} />
          </div>
        </aside>

        <main className="flex min-w-0 flex-col gap-12">
          <section
            id={SUMMARY_ID}
            aria-labelledby="summary-title"
            tabIndex={-1}
            className="flex scroll-mt-[156px] flex-col gap-4 outline-none xl:scroll-mt-[104px]"
          >
            <h2 id="summary-title" className="pt-2 text-[22px] font-medium tracking-[-0.02em] text-ink">Summary</h2>
            <Reveal i={2}><HealthCard summary={summary.score} /></Reveal>
            <Reveal i={3}><NextMoves summary={summary.moves} /></Reveal>
          </section>

          <div id="kpi-metrics" tabIndex={-1} className="flex scroll-mt-[156px] flex-col gap-12 outline-none xl:scroll-mt-[104px]">
            {groups.map((g, gi) => (
              // Metrics are numbered down the page, like the blocks of a report.
              <MetricGroupSection key={g.id} kpi={kpi} group={g} startIndex={1 + groups.slice(0, gi).reduce((n, x) => n + x.metrics.length, 0)} />
            ))}
          </div>
          {/* Room to scroll the last metric up to the reading line, so the scroll-spy and
              "On this page" links can land on every section, not just the ones above the fold. */}
          <div aria-hidden className="h-[45dvh]" />
        </main>

      </div>
    </PageContainer>
  );
}
