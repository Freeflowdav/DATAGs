import { useMemo } from "react";
import { useLocation } from "react-router-dom";
import { ClockIcon } from "@phosphor-icons/react";
import { ENABLED_KPIS, kpiLabel } from "@/config/kpis";
import { CLAIM_BLOCKS, GAP_BLOCKS, getKpiReport, reportAnchors, type KpiReport } from "@/data/report";
import { useHashScroll } from "@/lib/use-hash-scroll";
import { useScrollSpy } from "@/lib/use-scroll-spy";
import { Card } from "@/components/datags/primitives";
import { FinancialGapSection } from "@/components/datags/report/financial-gap";
import { MarketClaimsSection } from "@/components/datags/report/market-claims";
import { DeckClaims } from "@/components/datags/report/deck-claims";
import { ReportIndex, ReportIndexSelect, type ReportIndexGroup } from "@/components/datags/report/report-index";
import { KpiSection, PageTitle } from "@/components/datags/kpi-section";
import { Reveal } from "@/components/datags/overview-sections";
import { PageContainer } from "@/components/datags/page-container";

const SCROLL_MT = "scroll-mt-[156px] xl:scroll-mt-[104px]";

/**
 * The index for every KPI report: each ready section (Financial gap, then Market claims) with its blocks nested.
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
          ...(report.marketClaims
            ? [
                {
                  id: reportAnchors.claims(kpi.id),
                  title: "Market claims and market size",
                  status: "ready" as const,
                  children: CLAIM_BLOCKS.map((b) => ({ id: reportAnchors.claimsBlock(kpi.id, b.id), title: b.title })),
                },
              ]
            : []),
        ],
      },
    ];
  });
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
          <li key={s.id} className="flex flex-col gap-2 rounded-[14px] bg-plot p-4">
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
        <div className="mt-8 border-t border-line pt-12">
          <FinancialGapSection report={report} variant="founder" targetId={targetId} />
        </div>
      </Card>

      {report.marketClaims ? (
        <Card
          id={reportAnchors.claims(kpiId)}
          tabIndex={-1}
          className={`${SCROLL_MT} p-6 outline-none sm:p-8`}
          aria-labelledby={`${kpiId}-claims-title`}
        >
          {/* Rides along the card's top: the deck's own claims, one click away from any chart below. The title's -mt-9
              takes back the height of its sticky row. */}
          <DeckClaims report={report} />
          <h2 id={`${kpiId}-claims-title`} className="-mt-9 pr-[124px] text-[22px] font-medium leading-[1.15] tracking-[-0.025em] text-ink sm:pr-[212px] sm:text-[26px]">
            Market claims and market size
            <span aria-hidden className="ml-1 align-top text-[0.7em] text-data-2">*</span>
          </h2>
          <div className="mt-8 border-t border-line pt-12">
            <MarketClaimsSection report={report} />
          </div>
        </Card>
      ) : null}

      {/* Upcoming sections are numbered on from the ready ones: Financial gap is 01, Market claims 02. */}
      <StillToCome report={report} startAt={report.marketClaims ? 3 : 2} />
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
    <PageContainer as="div" className="pb-32 pt-4 sm:pt-6 lg:pb-16">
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
          {/* Room to scroll the last section up to the reading line, so the index can land on it. */}
          <div aria-hidden className="h-[30dvh]" />
        </main>
      </div>
    </PageContainer>
  );
}
