/*
  The KPI tab bar on the Metrics page: a plain row of KPI names on a hairline, the selected one underlined.
  Only KPIs with metrics are tabs (live ones with their metric count, examples marked "Example"). KPIs that
  aren't live yet fold into one muted "N more soon" label at the end; hovering it lists their names.

  Keyboard: a real tablist. ←/→ move between tabs and select them, Home/End jump to the ends.
  The underline slides between tabs (shared layout animation). On narrow screens the row scrolls sideways inside
  itself; the page never does.
*/
import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import type { Kpi } from "@/config/kpis";
import { panelId, tabId } from "./ids";

export function KpiTabs({
  kpis,
  selected,
  counts,
  onSelect,
  soon = [],
}: {
  kpis: Kpi[];
  /** KPIs not live yet: shown as one muted label, not as tabs. */
  soon?: Kpi[];
  selected: string;
  /** Metric count per KPI id (live and example KPIs). */
  counts: Record<string, number>;
  onSelect: (kpiId: string) => void;
}) {
  const reduce = useReducedMotion();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const move = (to: number) => {
    const i = (to + kpis.length) % kpis.length;
    onSelect(kpis[i].id);
    refs.current[i]?.focus();
    refs.current[i]?.scrollIntoView({ block: "nearest", inline: "nearest" });
  };

  return (
    <div
      role="tablist"
      aria-label="KPIs"
      className="flex gap-7 overflow-x-auto border-b border-line [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      onKeyDown={(e) => {
        const i = kpis.findIndex((k) => k.id === selected);
        if (e.key === "ArrowRight") move(i + 1);
        else if (e.key === "ArrowLeft") move(i - 1);
        else if (e.key === "Home") move(0);
        else if (e.key === "End") move(kpis.length - 1);
        else return;
        e.preventDefault();
      }}
    >
      {kpis.map((k, i) => {
        const isSelected = k.id === selected;
        const detail = k.enabled ? String(counts[k.id] ?? 0) : "Example";
        return (
          <button
            key={k.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={tabId(k.id)}
            aria-selected={isSelected}
            aria-controls={panelId(k.id)}
            tabIndex={isSelected ? 0 : -1}
            onClick={() => onSelect(k.id)}
            className={cn(
              "relative flex shrink-0 items-center gap-2 pb-3.5 pt-1 text-sm font-medium outline-offset-4 transition-colors",
              isSelected ? "text-ink" : "text-ink-2 hover:text-ink",
            )}
          >
            <span className="whitespace-nowrap">{k.name}</span>
            <span className="tabular whitespace-nowrap text-xs font-normal text-ink-3">
              {detail}
              {k.enabled ? <span className="sr-only"> metrics</span> : null}
            </span>
            {isSelected ? (
              <motion.span
                layoutId="kpi-tab-underline"
                aria-hidden
                className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-ink"
                transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 480, damping: 40 }}
              />
            ) : null}
          </button>
        );
      })}
      {soon.length ? (
        <span title={soon.map((k) => k.name).join(", ")} className="relative ml-auto shrink-0 self-start whitespace-nowrap pt-1 text-xs text-ink-3">
          {soon.length} more soon
          <span className="sr-only">: {soon.map((k) => k.name).join(", ")}</span>
        </span>
      ) : null}
    </div>
  );
}
