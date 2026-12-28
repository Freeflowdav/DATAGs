/*
  The report on one screen. Each report's finding, its first step and the figures behind it,
  then the controls for the sections below. Everything is read from the same data as the sections.
*/
import { ArrowDownIcon, PrinterIcon } from "@phosphor-icons/react";
import { reportAnchors, type KpiReport } from "@/data/report";
import { formatINR, formatPct, lakhToRupees } from "@/lib/format-inr";
import { setOpenFolds, useOpenFolds } from "@/lib/report-folds";
import { claimRows } from "@/components/datags/kpi/chart-utils";
import { skiperUnderline } from "@/components/ui/skiper-ui/skiper40";
import { cn } from "@/lib/utils";
import { Button, Card } from "../primitives";
import { cushion } from "./financial-gap/maths";

function Finding({ text, emphasis }: { text: string; emphasis: string }) {
  const at = text.indexOf(emphasis);
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <span className="mark-data">{emphasis}</span>
      {text.slice(at + emphasis.length)}
    </>
  );
}

export function ReportSummary({ report, foldIds, onSelect }: { report: KpiReport; foldIds: string[]; onSelect: (id: string) => void }) {
  const open = useOpenFolds();
  const allOpen = foldIds.every((id) => open.has(id));
  const { financialGap: gap, marketClaims: claims, kpiId } = report;
  const groups = claims ? claimRows(claims.analysis) : [];
  const count = (o: string) => groups.find((g) => g.outcome === o)?.rows.length ?? 0;

  const findings = [
    {
      title: "Financial gap and opportunity",
      headline: gap.verdict.headline,
      emphasis: gap.verdict.emphasis,
      step: gap.actions[0]?.title,
      to: gap.actions[0] ? reportAnchors.action(kpiId, gap.actions[0].id) : reportAnchors.gapBlock(kpiId, "actions"),
    },
    ...(claims
      ? [
          {
            title: "Market claims and market size",
            headline: claims.verdict.headline,
            emphasis: claims.verdict.emphasis,
            step: claims.moves[0]?.title,
            to: reportAnchors.claimsBlock(kpiId, "fixes"),
          },
        ]
      : []),
  ];
  const profit = gap.operatingIncomeLakh >= 0;
  const figures = [
    { label: `Operating ${profit ? "profit" : "loss"}`, value: formatINR(lakhToRupees(Math.abs(gap.operatingIncomeLakh))) },
    { label: "Above break-even", value: formatPct(cushion(gap).pct) },
    ...(claims ? [{ label: "Deck claims that fit", value: `${count("fits")} of ${count("fits") + count("off")}` }] : []),
  ];

  return (
    <Card data-tour="report-summary" aria-labelledby="report-summary-title" className="p-5 sm:p-8">
      <h2 id="report-summary-title" className="text-[13px] font-medium text-ink-2">
        Summary
      </h2>
      <div className="mt-4 grid gap-6 lg:grid-cols-2 lg:gap-10">
        {findings.map((f) => (
          <div key={f.title} className="flex flex-col">
            <h3 className="text-[13px] text-ink-2">{f.title}</h3>
            <p className="isolate mt-2 text-balance text-[22px] font-medium leading-[1.15] tracking-[-0.03em] text-ink sm:text-[30px]">
              <Finding text={f.headline} emphasis={f.emphasis} />
            </p>
            {f.step ? (
              <p className="mt-3 text-sm leading-normal text-ink-2">
                <span className="font-medium text-ink">Start here:</span>{" "}
                <a
                  href={`#${f.to}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelect(f.to);
                  }}
                  className="underline decoration-line-2 underline-offset-4 hover:text-ink hover:decoration-ink"
                >
                  {f.step}
                </a>
              </p>
            ) : null}
          </div>
        ))}
      </div>
      <dl className="mt-6 grid grid-cols-3 divide-x divide-line border-y border-line sm:mt-8">
        {figures.map((f) => (
          <div key={f.label} className="flex flex-col-reverse justify-end gap-1 px-3 py-3 first:pl-0 sm:px-6 sm:py-4">
            <dt className="text-xs leading-snug text-ink-2 sm:text-[13px]">{f.label}</dt>
            <dd className="tabular text-[20px] font-medium leading-none tracking-[-0.03em] text-ink sm:text-[26px]">{f.value}</dd>
          </div>
        ))}
      </dl>
      <div data-print-hide className="mt-4 flex flex-wrap items-center gap-2 sm:mt-6">
        <Button onClick={() => setOpenFolds(allOpen ? [] : foldIds)}>{allOpen ? "Close all sections" : "Open all sections"}</Button>
        <Button onClick={() => window.print()}>
          <PrinterIcon className="size-4" aria-hidden />
          Print or save as PDF
        </Button>
        <a
          href={`#${reportAnchors.financialGap(kpiId)}`}
          onClick={(e) => {
            e.preventDefault();
            onSelect(reportAnchors.financialGap(kpiId));
          }}
          className={cn(skiperUnderline, "ml-auto hidden gap-1 text-[13px] font-medium text-ink sm:inline-flex")}
        >
          Read the sections
          <ArrowDownIcon className="size-3.5" aria-hidden />
        </a>
      </div>
    </Card>
  );
}
