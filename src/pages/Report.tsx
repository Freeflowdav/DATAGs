import { useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { COMING_SOON_KPIS, ENABLED_KPIS } from "@/config/kpis";
import { getKpiReport, reportAnchors } from "@/data/report";
import { useHashScroll } from "@/lib/use-hash-scroll";
import { Card, CardTitle, Pill, RankBadge } from "@/components/datags/primitives";
import { ComingSoonKpis, KpiSection, PageTitle } from "@/components/datags/kpi-section";
import { InvestorReadinessPanel, Reveal } from "@/components/datags/overview-sections";

function KpiReportBody({ kpiId }: { kpiId: string }) {
  const report = getKpiReport(kpiId);
  // CSS :target misses elements rendered after load, so the linked suggestion is highlighted from the hash.
  const targetId = decodeURIComponent(useLocation().hash.slice(1));
  if (!report) {
    return (
      <Card className="p-6 text-sm text-ink-2">The report for this KPI isn’t ready yet.</Card>
    );
  }
  return (
    <>
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card className="p-6 sm:p-8" aria-labelledby={`${kpiId}-summary-title`}>
          <CardTitle id={`${kpiId}-summary-title`} title="Summary" sub={`Generated ${report.generatedOn} · ${report.engine.name}`} />
          <p className="mt-4 max-w-[68ch] text-[15px] leading-[1.6] text-ink-2">{report.summary}</p>
        </Card>
        <Card id={reportAnchors.investorReadiness(kpiId)} className="scroll-mt-24 p-6 sm:p-7">
          <InvestorReadinessPanel />
        </Card>
      </div>

      <Card
        id={reportAnchors.financialGap(kpiId)}
        tabIndex={-1}
        className="scroll-mt-24 p-6 outline-none sm:p-8"
        aria-labelledby={`${kpiId}-gap-title`}
      >
        <CardTitle id={`${kpiId}-gap-title`} title="Financial gap and opportunity" sub={report.financialGap.headline} />
        <ol className="mt-6 divide-y divide-line border-t border-line">
          {report.financialGap.suggestions.map((s) => (
            <li
              key={s.id}
              id={reportAnchors.suggestion(kpiId, s.id)}
              tabIndex={-1}
              aria-current={targetId === reportAnchors.suggestion(kpiId, s.id) ? "true" : undefined}
              className={cn(
                "-mx-3 grid scroll-mt-28 gap-3 rounded-2xl px-3 py-5 outline-none transition-colors duration-500 sm:grid-cols-[32px_minmax(0,1fr)_auto] sm:gap-5",
                targetId === reportAnchors.suggestion(kpiId, s.id) && "bg-data-50 ring-1 ring-data/15",
              )}
            >
              <RankBadge n={s.rank} />
              <div className="min-w-0">
                <h3 className="text-base font-medium tracking-[-0.01em] text-ink">{s.title}</h3>
                <p className="mt-1.5 max-w-[70ch] text-[13px] leading-[1.55] text-ink-2">{s.detail}</p>
                <p className="mt-2 text-xs text-ink-3">Moves: {s.area}</p>
              </div>
              <Pill tone={s.tone === "healthy" ? "healthy" : "accent"} className="self-start">{s.impact}</Pill>
            </li>
          ))}
        </ol>
      </Card>
    </>
  );
}

export default function Report() {
  useHashScroll();
  return (
    <main className="mx-auto flex w-full max-w-[1180px] flex-col gap-10 px-4 pb-32 pt-4 sm:px-6 sm:pt-6 lg:px-10 lg:pb-16">
      <Reveal i={0}>
        <PageTitle title="Report" sub="Your assessment reports, one section per KPI." />
      </Reveal>
      {ENABLED_KPIS.map((kpi, i) => (
        <Reveal key={kpi.id} i={i + 1}>
          <KpiSection kpi={kpi}>
            <KpiReportBody kpiId={kpi.id} />
          </KpiSection>
        </Reveal>
      ))}
      <ComingSoonKpis kpis={COMING_SOON_KPIS} what="Reports" />
    </main>
  );
}
