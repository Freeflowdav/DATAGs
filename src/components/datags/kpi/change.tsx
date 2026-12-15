import { cn } from "@/lib/utils";
import type { Change, HealthTone } from "@/data/mock/kpi-api";
import { Pill } from "../primitives";
import { splitFigure } from "@/lib/figure";

/**
 * ▲/▼ change versus the comparison period. Colour follows whether the change is good for
 * this metric (fewer days of cash conversion is good, so a ▼ can be green), never the arrow.
 * A metric read as an observation (isPositive null) keeps a neutral ink.
 */
export function ChangeIndicator({ change, size = "md", showComparison = true, quietUnit = false }: { change: Change | null; size?: "md" | "lg"; showComparison?: boolean; /** Set the unit after the figure smaller and in grey, as a metric's header does. */ quietUnit?: boolean }) {
  if (!change) return <span className="text-ink-3">—</span>;
  const glyph = change.direction === "up" ? "▲" : change.direction === "down" ? "▼" : "–";
  const word = change.direction === "up" ? "Up" : change.direction === "down" ? "Down" : "No change";
  const tone = change.direction === "flat" ? "text-ink-3" : change.isPositive === null ? "text-ink-2" : change.isPositive ? "text-pos" : "text-neg";
  const [figure, unit] = quietUnit ? splitFigure(change.display) : [change.display, null];
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-1.5">
      <span className={cn("inline-flex items-baseline gap-1 font-medium tabular", tone, size === "lg" ? "text-base" : "text-sm")}>
        <span aria-hidden className={size === "lg" ? "text-[11px]" : "text-[9px]"}>{glyph}</span>
        <span className="sr-only">{word} </span>
        {figure}
      </span>
      {unit ? <span className="text-[13px] text-ink-3">{unit}</span> : null}
      {showComparison ? <span className="text-xs text-ink-3">vs {change.comparedTo}</span> : null}
    </span>
  );
}

export function HealthBadge({ tone, label }: { tone: HealthTone | "not_scored"; label: string }) {
  return <Pill tone={tone === "not_scored" ? "na" : tone}>{label}</Pill>;
}
