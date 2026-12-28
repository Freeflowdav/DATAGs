import { CaretDownIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { metricAnchor } from "@/config/kpis";
import { groupAccent, groupHue } from "@/config/group-accents";
import type { MetricGroupDTO } from "@/data/mock/kpi-api";

export const SUMMARY_ID = "summary";

interface Props {
  groups: MetricGroupDTO[];
  /** Colours the group dots on a KPI whose groups have their own hue (Talent Pool). */
  hueFor?: string;
  activeId: string | undefined;
  onSelect: (id: string) => void;
}

/** Desktop: sticky vertical list — Summary, then each metric group with its metrics nested. */
export function OnThisPage({ groups, hueFor, activeId, onSelect }: Props) {
  const link = (id: string, label: string, level: 1 | 2, active: boolean, groupActive = false, dot?: string) => (
    <a
      href={`#${id}`}
      onClick={(e) => {
        e.preventDefault();
        onSelect(id);
      }}
      aria-current={active ? "location" : undefined}
      className={cn(
        "relative block rounded-lg py-1.5 pr-2 text-[13px] leading-snug outline-offset-1 transition-colors",
        level === 1 ? "pl-3" : "pl-6",
        active
          ? "bg-action-50 font-medium text-action"
          : groupActive
            ? "font-medium text-ink"
            : level === 1
              ? "font-medium text-ink-2 hover:text-ink"
              : "text-ink-3 hover:text-ink",
      )}
    >
      {active ? <span aria-hidden className="absolute inset-y-1.5 left-0 w-[3px] rounded-r-full bg-action" /> : null}
      {dot ? <span aria-hidden className={cn("mr-2 inline-block size-1.5 -translate-y-px rounded-full", dot)} /> : null}
      {label}
    </a>
  );

  return (
    <nav aria-labelledby="on-this-page-title" className="text-sm">
      <p id="on-this-page-title" className="mb-2 px-3 text-xs font-medium text-ink-3">On this page</p>
      <ul className="flex flex-col gap-0.5 border-l border-line">
        <li>{link(SUMMARY_ID, "Summary", 1, activeId === SUMMARY_ID)}</li>
        {groups.map((g) => {
          const groupActive = g.metrics.some((m) => metricAnchor(m) === activeId);
          return (
            <li key={g.id} className="mt-2">
              {link(`group-${g.id}`, g.name, 1, activeId === `group-${g.id}`, groupActive, (hueFor && groupHue(hueFor, g.id)?.swatch) || groupAccent(g.id).dot)}
              <ul className="mt-0.5 flex flex-col gap-0.5">
                {g.metrics.map((m) => (
                  <li key={m.id}>{link(metricAnchor(m), m.name, 2, activeId === metricAnchor(m))}</li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Narrow screens: the same list as a dropdown that sticks under the header. */
export function OnThisPageSelect({ groups, activeId, onSelect, className }: Props & { className?: string }) {
  // A group heading isn't an option; show its first metric instead.
  const group = groups.find((g) => `group-${g.id}` === activeId);
  const value = group?.metrics[0] ? metricAnchor(group.metrics[0]) : (activeId ?? SUMMARY_ID);
  return (
    <div className={cn("flex items-center gap-3 rounded-full border border-line bg-raise/90 py-1 pl-4 pr-1 shadow-card backdrop-blur", className)}>
      <label htmlFor="on-this-page-select" className="shrink-0 text-xs text-ink-3">
        On this page
      </label>
      <div className="relative min-w-0 flex-1">
        <select
          id="on-this-page-select"
          value={value}
          onChange={(e) => onSelect(e.target.value)}
          className="h-10 w-full cursor-pointer appearance-none truncate rounded-full bg-transparent pl-2 pr-9 text-sm font-medium text-ink outline-offset-1"
        >
          <option value={SUMMARY_ID}>Summary</option>
          {groups.map((g) => (
            <optgroup key={g.id} label={g.name}>
              {g.metrics.map((m) => (
                <option key={m.id} value={metricAnchor(m)}>
                  {m.name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <CaretDownIcon className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ink-3" aria-hidden />
      </div>
    </div>
  );
}
