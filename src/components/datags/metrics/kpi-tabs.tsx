/*
  The KPI tab bar on the Metrics page: a plain row of KPI names on a hairline, the selected one underlined in
  violet. Each tab carries one quiet detail after its name: the metric count, "Example" or "Soon".

    live     → selectable, with its metric count
    example  → selectable, "Example" (illustrative data)
    soon     → selectable too, so you can read what it will measure; muted, "Soon"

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
}: {
  kpis: Kpi[];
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
        const live = k.enabled || k.sample;
        const detail = k.enabled ? String(counts[k.id] ?? 0) : k.sample ? "Example" : "Soon";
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
              isSelected ? "text-ink" : live ? "text-ink-2 hover:text-ink" : "text-ink-3 hover:text-ink-2",
            )}
          >
            <span className="whitespace-nowrap">{k.name}</span>
            <span
              className={cn(
                "tabular whitespace-nowrap rounded-full px-1.5 text-[11px] leading-[18px]",
                isSelected ? "bg-data-50 text-data" : k.enabled ? "bg-ink/[0.05] text-ink-3" : "text-ink-3",
                k.sample && !isSelected && "border border-dashed border-line-2 leading-4",
              )}
            >
              {detail}
              {k.enabled ? <span className="sr-only"> metrics</span> : null}
            </span>
            {isSelected ? (
              <motion.span
                layoutId="kpi-tab-underline"
                aria-hidden
                className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-data"
                transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 480, damping: 40 }}
              />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
