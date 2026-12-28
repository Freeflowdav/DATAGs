/*
  What only the founder can clear, folded into one bar above the latest scores. Closed, it says how many measures
  are waiting and which. Open, the reasons and links drop over the page, so nothing below moves. Esc, a click outside
  or the bar itself closes it.
*/
import { Popover } from "@base-ui/react/popover";
import { CaretDownIcon, CheckCircleIcon, WarningCircleIcon } from "@phosphor-icons/react";
import type { RunFailure } from "@/data/assessment-runs";
import { FailureNote } from "@/components/datags/assessments/assessment-runs";

export function OpenMeasures({ items }: { items: { metricId: string; name: string; failure: RunFailure }[] }) {
  if (!items.length) {
    return (
      <p className="flex min-h-14 items-center gap-3 rounded-[16px] border border-line bg-surface px-6 py-3 text-sm text-ink-2">
        <CheckCircleIcon aria-hidden className="size-[18px] shrink-0 text-pos" />
        <span>
          <span className="font-medium text-ink">Nothing needs you.</span> Every measure we have the documents for was scored.
        </span>
      </p>
    );
  }
  const title = `${items.length} ${items.length === 1 ? "measure needs" : "measures need"} something from you`;
  return (
    <Popover.Root>
      <Popover.Trigger
        data-tour="runs-open"
        className="group flex min-h-14 w-full items-center gap-3 rounded-[16px] border border-line-2 bg-surface px-6 py-3 text-left transition-colors duration-150 hover:border-ink/30 data-popup-open:border-ink/30"
      >
        <WarningCircleIcon aria-hidden className="size-[18px] shrink-0 text-warn" />
        <span className="flex min-w-0 flex-1 flex-col gap-x-3 sm:flex-row sm:items-baseline">
          <span className="text-[15px] font-medium leading-6 text-ink">{title}</span>
          <span className="min-w-0 text-sm leading-6 text-ink-2 sm:truncate">{items.map((f) => f.name).join(", ")}</span>
        </span>
        <CaretDownIcon aria-hidden className="size-4 shrink-0 text-ink-2 transition-transform duration-150 group-data-popup-open:rotate-180" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="bottom" align="start" sideOffset={8} collisionPadding={16} className="isolate z-50 outline-none">
          <Popover.Popup
            aria-label={title}
            className="max-h-(--available-height) w-(--anchor-width) origin-top overflow-y-auto overscroll-contain rounded-[16px] border border-line bg-raise p-6 shadow-float outline-none transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] data-ending-style:-translate-y-1 data-ending-style:opacity-0 data-starting-style:-translate-y-1 data-starting-style:opacity-0 motion-reduce:transition-none"
          >
            <ul className="grid gap-x-10 gap-y-6 lg:grid-cols-2">
              {items.map((f) => (
                <li key={f.metricId}>
                  <FailureNote title={f.name} failure={f.failure} />
                </li>
              ))}
            </ul>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
