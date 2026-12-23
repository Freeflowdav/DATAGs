/*
  Pieces the list charts share: Talent Pool's founder, skill and department lists (metric-chart.tsx) and the RFH
  report's market claims, customers and market size (claim-charts.tsx). Kept apart so both files can use them
  without importing each other.
*/
import { cn } from "@/lib/utils";

/** An outlined box inside a metric card, for the list charts that carry their own headings. */
export const PANEL = "nest nest-rule rounded-[16px] border border-line bg-surface";

/** A small outlined tag beside a name: "Core", "Critical", "TAM". */
export function Tag({ children }: { children: React.ReactNode }) {
  return <span data-tag className="rounded-full px-1.5 py-px text-[11px] leading-tight text-ink-3 ring-1 ring-line-2">{children}</span>;
}

/**
 * A titled list in its own outlined box. The box for what still needs filling has a dashed edge, like an empty seat;
 * the one for what's covered is solid. Rows are read, not ticked: no checkboxes.
 */
export function ListPanel({ title, count, note, open, children }: { title: string; count: string; note?: string; open?: boolean; children: React.ReactNode }) {
  return (
    <section className={cn(PANEL, "px-2 pb-1 pt-4 sm:px-3", open && "border-dashed border-ink/20")}>
      <div className="border-b border-line-2 px-2 pb-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h4 className="text-[15px] font-medium text-ink">{title}</h4>
          <span className="tabular text-xs text-ink-3">{count}</span>
        </div>
        {note ? <p className="mt-0.5 text-[11px] text-ink-3">{note}</p> : null}
      </div>
      <ul className="divide-y divide-dashed divide-line-2">{children}</ul>
    </section>
  );
}
