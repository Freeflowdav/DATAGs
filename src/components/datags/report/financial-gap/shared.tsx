/*
  Building blocks shared by the Financial gap sections: provenance, chart data tables, headings, and the
  bar that draws in (see motion.ts for the timing rules).
*/
import { useContext, useId, type CSSProperties, type ReactNode } from "react";
import { InFold } from "./fold-context";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import type { Confidence, Provenance, SourceKind } from "@/data/report";
import { DRAW, EASE } from "./motion";

const SOURCE_LABEL: Record<SourceKind, string> = { filed: "Filed", inferred: "Inferred", deck: "Deck" };
const CONFIDENCE_LABEL: Record<Confidence, string> = { high: "high confidence", medium: "medium confidence", low: "low confidence" };
/** v2 (5.8): each source on its own, in a few words. */
export const SOURCE_MEANING: Record<SourceKind, string> = {
  filed: "Your MCA filings",
  inferred: "Calculated from your filings",
  deck: "Your pitch deck",
};
export const SOURCE_DEFINITION =
  "Filed = from statutory filings. Inferred = calculated by DATAgs from filed figures. Deck = from the founder's pitch deck.";

/** "Filed" / "Inferred" / "Deck" as quiet text with a dotted underline; the definitions open on hover or focus.
    `align="end"` opens the tooltip leftwards, for tags near the right edge. */
export function SourceTag({ source, align = "start" }: { source: SourceKind; align?: "start" | "end" }) {
  const tipId = useId();
  return (
    <span className="group/tag relative inline-flex">
      <button
        type="button"
        aria-describedby={tipId}
        className="cursor-help rounded-sm text-xs font-medium text-ink-2 underline decoration-ink-3 decoration-dotted underline-offset-4 transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
      >
        {SOURCE_LABEL[source]}
      </button>
      <span
        id={tipId}
        role="tooltip"
        className={cn(
          // display:none until hover/focus, so the closed tooltip never widens the page.
          "pointer-events-none absolute top-[calc(100%+8px)] z-40 hidden w-[min(280px,80vw)] rounded-xl bg-[#161616] px-3 py-2 text-left text-xs font-normal leading-[1.55] text-white shadow-float dark:bg-raise dark:text-ink dark:ring-1 dark:ring-line-2 group-focus-within/tag:block group-hover/tag:block",
          align === "end" ? "right-0" : "left-0",
        )}
      >
        {SOURCE_DEFINITION}
      </span>
    </span>
  );
}

/** v2 (5.8): the same word as a plain tag, for rows where a tooltip would be cut off or repeat down the page. */
export function SourceLabel({ source }: { source: SourceKind }) {
  return (
    <span data-tag title={SOURCE_DEFINITION} className="whitespace-nowrap text-xs">
      <span className="sr-only">Source: </span>
      {SOURCE_LABEL[source]}
    </span>
  );
}

/** "Filed · high confidence", as one quiet line. */
export function ProvenanceTags({ provenance, className, align }: { provenance: Provenance; className?: string; align?: "start" | "end" }) {
  return (
    <span className={cn("inline-flex flex-wrap items-baseline gap-x-1.5 text-xs text-ink-3", className)}>
      <SourceTag source={provenance.source} align={align} />
      <span aria-hidden>·</span>
      <span>{CONFIDENCE_LABEL[provenance.confidence]}</span>
    </span>
  );
}

/** The data behind a chart, for screen readers. The chart itself is role="img" with a one-line summary. */
export function SrTable({ caption, head, rows }: { caption: string; head: string[]; rows: (string | number)[][] }) {
  return (
    // The wrapper carries sr-only: a <table> ignores the 1px width and would widen the page.
    <div className="sr-only">
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h} scope="col">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (j === 0 ? <th key={j} scope="row">{c}</th> : <td key={j}>{c}</td>))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Heading for one block inside the Financial gap card, in the report style of the references:
 * a two-digit index, a tight display title and the coral asterisk that marks every section.
 */
export function BlockTitle({ id, children, sub, index }: { id?: string; children: ReactNode; sub?: ReactNode; index?: number }) {
  if (useContext(InFold)) {
    return (
      <>
        <span id={id} className="sr-only">{children}</span>
        {sub ? <p className="max-w-[68ch] text-sm leading-[1.55] text-ink-2">{sub}</p> : null}
      </>
    );
  }
  return (
    <div className="grid gap-x-3 gap-y-1 sm:grid-cols-[36px_minmax(0,1fr)]">
      <span aria-hidden className="tabular text-[13px] font-medium text-ink-3 sm:pt-[7px]">
        {index !== undefined ? String(index).padStart(2, "0") : ""}
      </span>
      <div className="min-w-0">
        <h3 id={id} className="text-balance text-[21px] font-medium leading-[1.2] tracking-[-0.025em] text-ink sm:text-[24px]">
          {children}
          <span aria-hidden className="dg-asterisk ml-1 align-top text-[0.8em] text-data-2">*</span>
        </h3>
        {sub ? <p className="mt-2 max-w-[68ch] text-sm leading-[1.55] text-ink-2">{sub}</p> : null}
      </div>
    </div>
  );
}

/** The panel every chart sits on: a pale ground that warms toward violet at its base, even padding. */
export function ChartFrame({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("chart-ground rounded-[20px] p-4 sm:p-6", className)}>{children}</div>;
}

/** "Label | value" in a white pill, the read-out row above a chart. */
export function StatPill({ label, value, tone = "data" }: { label: string; value: ReactNode; tone?: "data" | "warn" | "ink" }) {
  return (
    <span data-pill="readout" className="inline-flex h-8 items-center gap-2 rounded-full bg-surface px-3 text-xs text-ink sm:h-9 sm:gap-2.5 sm:px-4 sm:text-[13px] shadow-[0_1px_2px_rgb(18_17_24/0.03),0_4px_12px_-4px_rgb(18_17_24/0.05)] ring-1 ring-ink/[0.04]">
      {label}
      <span aria-hidden className="h-3.5 w-px bg-line-2" />
      <span className={cn("tabular font-medium", tone === "data" ? "text-data" : tone === "warn" ? "text-data-2-ink" : "text-ink")}>{value}</span>
    </span>
  );
}

/** Muted caption under a chart. */
export function Caption({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("max-w-[68ch] text-[13px] leading-[1.5] text-ink-2", className)}>{children}</p>;
}

/**
 * A bar that draws in by opening a clip-path, once `drawn` is true. `from="right"` draws from its right edge,
 * used for costs, which are taken away from the bar above them.
 * Clip-path keeps the animation off layout (no width tweens) and keeps borders and corners intact.
 */
export function DrawBar({
  drawn,
  from = "left",
  delay = 0,
  instant = false,
  className,
  style,
  children,
}: {
  drawn: boolean;
  from?: "left" | "right";
  delay?: number;
  instant?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  const closed = from === "left" ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)";
  return (
    <motion.span
      className={className}
      style={style}
      initial={{ clipPath: closed }}
      animate={{ clipPath: drawn ? "inset(0 0% 0 0%)" : closed }}
      transition={instant ? { duration: 0 } : { duration: DRAW, ease: EASE, delay }}
    >
      {children}
    </motion.span>
  );
}
