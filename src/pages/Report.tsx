import { useMemo } from "react";
import { useLocation } from "react-router-dom";
import { ClockIcon } from "@phosphor-icons/react";
import { COMING_SOON_KPIS, ENABLED_KPIS, kpiLabel } from "@/config/kpis";
import { GAP_BLOCKS, getKpiReport, reportAnchors, type KpiReport } from "@/data/report";
import { useHashScroll } from "@/lib/use-hash-scroll";
import { useScrollSpy } from "@/lib/use-scroll-spy";
import { Card } from "@/components/datags/primitives";
import { FinancialGapSection } from "@/components/datags/report/financial-gap";
import { ReportIndex, ReportIndexSelect, type ReportIndexGroup } from "@/components/datags/report/report-index";
import { ComingSoonKpis, KpiSection, PageTitle } from "@/components/datags/kpi-section";
import { Reveal } from "@/components/datags/overview-sections";

const SCROLL_MT = "scroll-mt-[156px] xl:scroll-mt-[104px]";

/**
 * The index for every KPI report: the sections that are ready (with the Financial gap's blocks nested), then the
 * report's upcoming sections, then one group for the KPIs whose reports haven't launched.
 */
function buildIndex(): ReportIndexGroup[] {
  const groups: ReportIndexGroup[] = ENABLED_KPIS.flatMap((kpi) => {
    const report = getKpiReport(kpi.id);
    if (!report) return [];
    return [
      {
        id: kpi.id,
        label: kpiLabel(kpi),
        title: kpi.name,
        items: [
          {
            id: reportAnchors.financialGap(kpi.id),
            title: "Financial gap and opportunity",
            status: "ready" as const,
            children: GAP_BLOCKS.map((b) => ({ id: reportAnchors.gapBlock(kpi.id, b.id), title: b.title })),
          },
          ...report.upcomingSections.map((s) => ({ id: `${kpi.id}-upcoming-${s.id}`, title: s.title, status: "coming" as const })),
        ],
      },
    ];
  });
  if (COMING_SOON_KPIS.length) {
    groups.push({
      id: "coming-kpis",
      label: "Other KPIs",
      title: "Reports to come",
      items: COMING_SOON_KPIS.map((k) => ({ id: `${k.id}-report-coming`, title: `${kpiLabel(k)} · ${k.name}`, status: "coming" as const })),
    });
  }
  return groups;
}

/** Report sections that aren't built yet, numbered on from the ready ones, so the page shows what's still to come. */
function StillToCome({ report, startAt }: { report: KpiReport; startAt: number }) {
  if (!report.upcomingSections.length) return null;
  return (
    <Card className="border-dashed p-6 shadow-none sm:p-8" aria-labelledby={`${report.kpiId}-upcoming-title`}>
      <h2 id={`${report.kpiId}-upcoming-title`} className="text-[19px] font-medium tracking-[-0.02em] text-ink">Still to come in this report</h2>
      <p className="mt-1 text-[13px] text-ink-3">These sections appear here as they're added to your report.</p>
      <ol className="mt-5 grid gap-2 sm:grid-cols-3">
        {report.upcomingSections.map((s, i) => (
          <li key={s.id} className="flex flex-col gap-2 rounded-[14px] bg-sunk/70 p-4">
            <span className="tabular text-[13px] font-medium text-ink-3">{String(startAt + i).padStart(2, "0")}</span>
            <span className="text-[15px] font-medium leading-snug text-ink-2">{s.title}</span>
            <span className="mt-auto inline-flex items-center gap-1 text-xs text-ink-3">
              <ClockIcon aria-hidden className="size-3" />
              Coming soon
            </span>
          </li>
        ))}
      </ol>
    </Card>
  );
}

function KpiReportBody({ kpiId }: { kpiId: string }) {
  const report = getKpiReport(kpiId);
  // CSS :target misses elements rendered after load, so the linked action is highlighted from the hash.
  const targetId = decodeURIComponent(useLocation().hash.slice(1));
  if (!report) {
    return <Card className="p-6 text-sm text-ink-2">The report for this KPI isn’t ready yet.</Card>;
  }
  return (
    <>
      <Card
        id={reportAnchors.financialGap(kpiId)}
        tabIndex={-1}
        className={`${SCROLL_MT} p-6 outline-none sm:p-8`}
        aria-labelledby={`${kpiId}-gap-title`}
      >
        {/* Report-style section title: display size with the coral asterisk used on every block below. */}
        <h2 id={`${kpiId}-gap-title`} className="text-[22px] font-medium leading-[1.15] tracking-[-0.025em] text-ink sm:text-[26px]">
          Financial gap and opportunity
          <span aria-hidden className="ml-1 align-top text-[0.7em] text-data-2">*</span>
        </h2>
        <div className="mt-6 border-t border-line pt-8">
          <FinancialGapSection report={report} variant="founder" targetId={targetId} />
        </div>
      </Card>

      {/* Financial gap is 01, so upcoming sections start at 02. */}
      <StillToCome report={report} startAt={2} />
    </>
  );
}

/**
 * Report — /report.
 * Desktop (xl): sticky "In this report" index | the report. Narrower: the index is a sticky dropdown.
 */
export default function Report() {
  useHashScroll();
  const groups = useMemo(buildIndex, []);
  const spyIds = useMemo(
    () => groups.flatMap((g) => g.items.flatMap((i) => (i.status === "ready" ? [i.id, ...(i.children?.map((c) => c.id) ?? [])] : []))),
    [groups],
  );
  const { activeId, scrollTo } = useScrollSpy(spyIds);

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 pb-32 pt-4 sm:px-6 sm:pt-6 lg:px-10 lg:pb-16">
      <Reveal i={0}>
        <PageTitle title="Report" sub="Your assessment reports, one section per KPI." />
      </Reveal>

      <div className="sticky top-[76px] z-20 mt-4 xl:hidden">
        <ReportIndexSelect groups={groups} activeId={activeId} onSelect={scrollTo} />
      </div>

      <div className="mt-6 grid gap-10 xl:grid-cols-[232px_minmax(0,1fr)]">
        <aside className="hidden xl:block">
          <div className="sticky top-[96px] max-h-[calc(100dvh-120px)] overflow-y-auto pb-6 [scrollbar-width:thin]">
            <ReportIndex groups={groups} activeId={activeId} onSelect={scrollTo} />
          </div>
        </aside>

        <main className="flex min-w-0 flex-col gap-10">
          {ENABLED_KPIS.map((kpi, i) => (
            <Reveal key={kpi.id} i={i + 1}>
              <KpiSection kpi={kpi}>
                <KpiReportBody kpiId={kpi.id} />
              </KpiSection>
            </Reveal>
          ))}
          <ComingSoonKpis kpis={COMING_SOON_KPIS} what="Reports" />
          {/* Room to scroll the last section up to the reading line, so the index can land on it. */}
          <div aria-hidden className="h-[30dvh]" />
        </main>
      </div>
    </div>
  );
}
