import { useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";
import { ENABLED_KPIS } from "@/config/kpis";
import { CLAIM_BLOCKS, GAP_BLOCKS, getKpiReport, reportAnchors } from "@/data/report";
import { useHashScroll } from "@/lib/use-hash-scroll";
import { useScrollSpy } from "@/lib/use-scroll-spy";
import { Card } from "@/components/datags/primitives";
import { FinancialGapSection } from "@/components/datags/report/financial-gap";
import { MarketClaimsSection } from "@/components/datags/report/market-claims";
import { DeckClaims } from "@/components/datags/report/deck-claims";
import { ReportSummary } from "@/components/datags/report/report-summary";
import { useV2 } from "@/lib/v2";
import { ReportIndex, ReportIndexSelect, type ReportIndexItem } from "@/components/datags/report/report-index";
import { PageTitle } from "@/components/datags/kpi-section";
import { Reveal } from "@/components/datags/overview-sections";
import { PageContainer } from "@/components/datags/page-container";

const SCROLL_MT = "scroll-mt-[156px] xl:scroll-mt-[104px]";

/**
 * The reports read the whole company, not one KPI, so the page shows them on their own: no KPI heading or pill.
 * Their data is still stored under the KPI that produced it (rfh), and their anchors start with its id, so every
 * existing link into the report (#rfh-financial-gap, #rfh-claims-block-…) keeps working.
 */
const SOURCE_KPI_ID = ENABLED_KPIS.find((kpi) => getKpiReport(kpi.id))?.id;

/** The index: each report (Financial gap, then Market claims) with its blocks nested. */
function buildIndex(): ReportIndexItem[] {
  const report = SOURCE_KPI_ID ? getKpiReport(SOURCE_KPI_ID) : undefined;
  if (!SOURCE_KPI_ID || !report) return [];
  const kpiId = SOURCE_KPI_ID;
  return [
    {
      id: reportAnchors.financialGap(kpiId),
      title: "Financial gap and opportunity",
      status: "ready",
      children: GAP_BLOCKS.map((b) => ({ id: reportAnchors.gapBlock(kpiId, b.id), title: b.title })),
    },
    ...(report.marketClaims
      ? [
          {
            id: reportAnchors.claims(kpiId),
            title: "Market claims and market size",
            status: "ready" as const,
            children: CLAIM_BLOCKS.map((b) => ({ id: reportAnchors.claimsBlock(kpiId, b.id), title: b.title })),
          },
        ]
      : []),
  ];
}

function ReportBody({ kpiId }: { kpiId: string }) {
  const report = getKpiReport(kpiId);
  const v2 = useV2();
  // CSS :target misses elements rendered after load, so the linked action is highlighted from the hash.
  const targetId = decodeURIComponent(useLocation().hash.slice(1));
  if (!report) return null;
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
          <span aria-hidden className="dg-asterisk ml-1 align-top text-[0.7em] text-data-2">*</span>
        </h2>
        <div className={v2 ? "mt-6" : "mt-8 border-t border-line pt-12"}>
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
            <span aria-hidden className="dg-asterisk ml-1 align-top text-[0.7em] text-data-2">*</span>
          </h2>
          <div className={v2 ? "mt-6" : "mt-8 border-t border-line pt-12"}>
            <MarketClaimsSection report={report} />
          </div>
        </Card>
      ) : null}
    </>
  );
}

/** v2 (4.12): paper is white, so the report prints in the light theme and the screen goes back to dark after. */
function usePrintLight(on: boolean) {
  useEffect(() => {
    if (!on) return;
    const root = document.documentElement;
    let wasDark = false;
    const before = () => {
      wasDark = root.classList.contains("dark");
      root.classList.remove("dark");
    };
    const after = () => {
      if (wasDark) root.classList.add("dark");
    };
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, [on]);
}

/**
 * Report — /report.
 * Desktop (xl): sticky "In this report" index | the report. Narrower: the index is a sticky dropdown.
 */
export default function Report() {
  useHashScroll();
  const items = useMemo(buildIndex, []);
  const spyIds = useMemo(
    () => items.flatMap((i) => (i.status === "ready" ? [i.id, ...(i.children?.map((c) => c.id) ?? [])] : [])),
    [items],
  );
  const { activeId, scrollTo } = useScrollSpy(spyIds);
  const v2 = useV2();
  usePrintLight(v2);
  const report = SOURCE_KPI_ID ? getKpiReport(SOURCE_KPI_ID) : undefined;
  const foldIds = useMemo(
    () =>
      SOURCE_KPI_ID
        ? [
            reportAnchors.finding(SOURCE_KPI_ID, "gap"),
            reportAnchors.finding(SOURCE_KPI_ID, "claims"),
            ...items.flatMap((i) => i.children?.map((c) => c.id) ?? []),
          ]
        : [],
    [items],
  );

  return (
    <PageContainer as="div" className="pb-32 pt-4 sm:pt-6 lg:pb-16">
      <Reveal i={0}>
        <PageTitle title="Report" />
      </Reveal>

      {v2 && report ? (
        <Reveal i={0}>
          <div className="mt-2">
            <ReportSummary report={report} foldIds={foldIds} onSelect={scrollTo} />
          </div>
        </Reveal>
      ) : null}

      <div data-print-hide className="sticky top-[76px] z-20 mt-4 xl:hidden">
        <ReportIndexSelect items={items} activeId={activeId} onSelect={scrollTo} />
      </div>

      <div className="mt-6 grid gap-10 xl:grid-cols-[232px_minmax(0,1fr)]">
        <aside data-print-hide className="hidden xl:block">
          <div className="sticky top-[96px] max-h-[calc(100dvh-120px)] overflow-y-auto pb-6 [scrollbar-width:thin]">
            <ReportIndex items={items} activeId={activeId} onSelect={scrollTo} />
          </div>
        </aside>

        <main data-report className="flex min-w-0 flex-col gap-10">
          {SOURCE_KPI_ID ? (
            <Reveal i={1}>
              <div className="flex flex-col gap-4 sm:gap-5">
                <ReportBody kpiId={SOURCE_KPI_ID} />
              </div>
            </Reveal>
          ) : null}
          {/* Room to scroll the last section up to the reading line, so the index can land on it. */}
          <div aria-hidden data-print-hide className="h-[30dvh]" />
        </main>
      </div>
    </PageContainer>
  );
}
