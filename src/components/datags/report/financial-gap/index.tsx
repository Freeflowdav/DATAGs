/*
  "Financial gap and opportunity", read top to bottom as a story:
    verdict → how fragile → why → plan vs record → peers → what to do → how to improve the data → sources

  `variant` reorders the same blocks for an investor:
    plan vs record → break-even (read-only) → peers → diligence questions. No action list.
  The investor view isn't routed yet; only the founder order renders today.
*/
import { reportAnchors, type GapBlock, type KpiReport } from "@/data/report";
import { VerdictBand } from "./verdict-band";
import { BreakEvenBar } from "./break-even-bar";
import { CostWaterfall } from "./cost-waterfall";
import { PlanVsRecord } from "./plan-vs-record";
import { PeerStrips } from "./peer-strips";
import { ActionList } from "./action-list";
import { DataCompleteness } from "./data-completeness";

export type GapVariant = "founder" | "investor";

function SourceFooter({ report }: { report: KpiReport }) {
  const { sources, plan } = report.financialGap;
  return (
    <footer className="flex flex-col gap-1.5 border-t border-line pt-6 text-xs leading-[1.5] text-ink-3">
      <p className="max-w-[68ch]">
        Sources: {sources.filing}, pitch deck {plan.deckDate ?? "(date not on file)"}, DATAgs cohorts {sources.cohorts.join(" / ")},{" "}
        {sources.reference} · Last rescored {report.generatedOn}
      </p>
    </footer>
  );
}

export function FinancialGapSection({
  report,
  variant = "founder",
  verdictId,
  targetId,
}: {
  report: KpiReport;
  variant?: GapVariant;
  /** id for the verdict headline, so the card can be labelled by it. */
  verdictId?: string;
  /** The URL hash, to open and highlight a linked action. */
  targetId?: string;
}) {
  const gap = report.financialGap;
  const at = (block: GapBlock) => reportAnchors.gapBlock(report.kpiId, block);
  // One rhythm for the whole section: blocks sit 96px (phones) / 128px apart, with a hairline halfway.
  const divider = <hr className="border-line" />;

  if (variant === "investor") {
    return (
      <div className="flex flex-col gap-12 sm:gap-16">
        <PlanVsRecord gap={gap} index={1} anchorId={at("plan")} />
        {divider}
        <BreakEvenBar gap={gap} readOnly index={2} anchorId={at("break-even")} />
        {divider}
        <PeerStrips gap={gap} index={3} anchorId={at("peers")} />
        {divider}
        <DataCompleteness gap={gap} variant="investor" index={4} anchorId={at("data")} />
        <SourceFooter report={report} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-12 sm:gap-16">
      <VerdictBand gap={gap} titleId={verdictId} />
      {divider}
      <BreakEvenBar gap={gap} index={1} anchorId={at("break-even")} />
      {divider}
      <CostWaterfall gap={gap} index={2} anchorId={at("waterfall")} />
      {divider}
      <PlanVsRecord gap={gap} index={3} anchorId={at("plan")} />
      {divider}
      <PeerStrips gap={gap} index={4} anchorId={at("peers")} />
      {divider}
      <ActionList kpiId={report.kpiId} actions={gap.actions} targetId={targetId} index={5} anchorId={at("actions")} />
      {divider}
      <DataCompleteness gap={gap} index={6} anchorId={at("data")} />
      <SourceFooter report={report} />
    </div>
  );
}
