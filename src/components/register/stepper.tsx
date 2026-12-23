/*
  Progress inside a phase ("Verify you're a director", "Set up your company"): the phase name, then three numbered
  steps joined by a line. Done steps are violet with a tick, the current one has a violet ring, later ones are grey.
  Phones keep the three markers but name only the current step. The current step carries aria-current="step".
*/
import { Fragment } from "react";
import { CheckIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import type { Phase } from "./flow";

export function PhaseStepper({ phase, current }: { phase: Phase; current: number }) {
  return (
    <nav aria-label={phase.label}>
      <p className="text-[12.5px] text-ink-3">{phase.label}</p>
      <ol className="mt-2.5 flex items-center gap-1.5">
        {phase.steps.map((s, i) => {
          const done = i < current;
          const now = i === current;
          return (
            <Fragment key={s.id}>
              <li aria-current={now ? "step" : undefined} className="flex min-w-0 shrink-0 items-center gap-1.5">
                <span
                  className={cn(
                    "grid size-6 shrink-0 place-items-center rounded-full text-[11.5px] font-medium tabular-nums transition-[background-color,box-shadow,color] duration-300",
                    done && "bg-action text-white",
                    now && "bg-white text-action shadow-[inset_0_0_0_1.5px_var(--color-action),0_0_0_3px_var(--color-action-100)]",
                    !done && !now && "bg-white text-ink-3 shadow-[inset_0_0_0_1px_var(--color-line-2)]",
                  )}
                >
                  {done ? <CheckIcon weight="bold" className="size-3" aria-hidden /> : i + 1}
                </span>
                <span className={cn("whitespace-nowrap text-[12.5px]", now ? "font-medium text-ink" : done ? "text-ink-2 @max-[27rem]:sr-only" : "text-ink-3 @max-[27rem]:sr-only")}>
                  {s.label}
                  <span className="sr-only">{done ? " (done)" : now ? " (current)" : ""}</span>
                </span>
              </li>
              {i < phase.steps.length - 1 ? (
                <li aria-hidden className={cn("h-px min-w-3 flex-1 transition-colors duration-300", done ? "bg-action-300" : "bg-line-2")} />
              ) : null}
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
