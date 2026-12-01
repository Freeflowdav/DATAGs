import { cn } from "@/lib/utils";
import type { Change, HealthTone } from "@/data/mock/kpi-api";
import { Pill } from "../primitives";

/**
 * ▲/▼ change versus the comparison period. Colour follows whether the change is good for
 * this metric (fewer days of cash conversion is good, so a ▼ can be green), never the arrow.
 */
export function ChangeIndicator({ change, size = "md", showComparison = true }: { change: Change | null; size?: "md" | "lg"; showComparison?: boolean }) {
  if (!change) return <span className="text-ink-3">—</span>;
  const glyph = change.direction === "up" ? "▲" : change.direction === "down" ? "▼" : "–";
  const word = change.direction === "up" ? "Up" : change.direction === "down" ? "Down" : "No change";
  const tone = change.direction === "flat" ? "text-ink-3" : change.isPositive ? "text-pos" : "text-neg";
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-1.5">
      <span className={cn("inline-flex items-baseline gap-1 font-medium tabular", tone, size === "lg" ? "text-base" : "text-sm")}>
        <span aria-hidden className={size === "lg" ? "text-[11px]" : "text-[9px]"}>{glyph}</span>
        <span className="sr-only">{word} </span>
        {change.display}
      </span>
      {showComparison ? <span className="text-xs text-ink-3">vs {change.comparedTo}</span> : null}
    </span>
  );
}

export function HealthBadge({ tone, label }: { tone: HealthTone | "not_scored"; label: string }) {
  return <Pill tone={tone === "not_scored" ? "na" : tone}>{label}</Pill>;
}
