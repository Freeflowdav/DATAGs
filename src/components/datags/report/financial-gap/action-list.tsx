/*
  6. Where to act: the ranked Performance actions. Fixed card anatomy:
    type (icon + label) · title (starts with a verb) · why (tied to a number on this page) · steps (checklist) · impact (Inferred)
  The first card starts open. Ticked steps are kept per company in localStorage, like the sidebar's pinned state.
*/
import { useId, useState } from "react";
import { CaretDownIcon, ShieldCheckIcon, TrendUpIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { company } from "@/data/overview";
import { reportAnchors, type ActionType, type GapAction } from "@/data/report";
import { RankBadge } from "@/components/datags/primitives";
import { BlockTitle, SourceTag } from "./shared";

/** Protect = the primary (violet), grow = the complementary (coral). The label always names the type. */
const TYPE: Record<ActionType, { label: string; Icon: typeof TrendUpIcon; chip: string }> = {
  protect: { label: "Protect revenue", Icon: ShieldCheckIcon, chip: "bg-data-50 text-data" },
  grow: { label: "Grow revenue", Icon: TrendUpIcon, chip: "bg-data-2-soft text-data-2-ink" },
};

const storageKey = (actionId: string) => `datags.gap-steps.${company.cin}.${actionId}`;

function readSteps(actionId: string, count: number): boolean[] {
  try {
    const saved = JSON.parse(window.localStorage.getItem(storageKey(actionId)) ?? "[]");
    return Array.from({ length: count }, (_, i) => saved[i] === true);
  } catch {
    return Array(count).fill(false);
  }
}

function ActionCard({ kpiId, action, defaultOpen, targeted }: { kpiId: string; action: GapAction; defaultOpen: boolean; targeted: boolean }) {
  const [open, setOpen] = useState(defaultOpen || targeted);
  const [done, setDone] = useState(() => readSteps(action.id, action.steps.length));
  const bodyId = useId();
  const titleId = useId();
  const { label, Icon, chip } = TYPE[action.type];

  const toggleStep = (i: number) => {
    setDone((prev) => {
      const next = prev.map((v, j) => (j === i ? !v : v));
      try {
        window.localStorage.setItem(storageKey(action.id), JSON.stringify(next));
      } catch {
        /* storage unavailable: keep the state for this visit only */
      }
      return next;
    });
  };
  const doneCount = done.filter(Boolean).length;

  return (
    <li
      id={reportAnchors.action(kpiId, action.id)}
      tabIndex={-1}
      aria-labelledby={titleId}
      aria-current={targeted ? "true" : undefined}
      className={cn(
        "scroll-mt-28 rounded-[20px] border bg-white outline-none transition-colors duration-500",
        targeted ? "border-data/20 bg-data-50" : "border-line",
      )}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={() => setOpen((v) => !v)}
        className="grid w-full grid-cols-[32px_minmax(0,1fr)_auto] items-start gap-4 rounded-[20px] p-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-data"
      >
        <RankBadge n={action.rank} />
        <span className="min-w-0">
          <span className="inline-flex items-center gap-2 text-[13px] font-medium text-ink-2">
            <span aria-hidden className={cn("grid size-6 place-items-center rounded-[8px]", chip)}>
              <Icon className="size-3.5" weight="fill" />
            </span>
            {label}
          </span>
          <span id={titleId} className="mt-2 block text-[17px] font-medium leading-[1.3] tracking-[-0.015em] text-ink">{action.title}</span>
          {!open && doneCount > 0 ? (
            <span className="tabular mt-1 block text-xs text-ink-3">{doneCount} of {action.steps.length} steps done</span>
          ) : null}
        </span>
        <CaretDownIcon aria-hidden className={cn("mt-1 size-4 text-ink-2 transition-transform", open && "rotate-180")} />
      </button>

      <div id={bodyId} hidden={!open} className="flex flex-col gap-4 px-5 pb-5 sm:pl-[68px]">
        <div>
          <p className="text-xs font-medium text-ink-3">Why</p>
          <p className="mt-1 max-w-[68ch] text-[13px] leading-[1.55] text-ink">{action.why}</p>
        </div>
        <fieldset>
          <legend className="text-xs font-medium text-ink-3">
            Steps <span className="tabular font-normal">· {doneCount} of {action.steps.length} done</span>
          </legend>
          <ul className="mt-2 flex flex-col gap-2">
            {action.steps.map((step, i) => {
              const id = `${bodyId}-step-${i}`;
              return (
                <li key={step} className="flex items-start gap-2.5">
                  <input
                    id={id}
                    type="checkbox"
                    checked={done[i]}
                    onChange={() => toggleStep(i)}
                    className="mt-0.5 size-4 shrink-0 cursor-pointer accent-data focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-data"
                  />
                  <label htmlFor={id} className={cn("max-w-[68ch] cursor-pointer text-[13px] leading-[1.5]", done[i] ? "text-ink-3 line-through decoration-ink-3" : "text-ink")}>
                    {step}
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>
        <div className="flex flex-col items-start gap-2 rounded-2xl bg-plot px-4 py-3 sm:flex-row sm:gap-x-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-ink-3">Impact</p>
            <p className="tabular mt-1 max-w-[68ch] text-[13px] font-medium leading-[1.5] text-ink">{action.impact}</p>
          </div>
          <SourceTag source={action.impactProvenance.source} align="end" />
        </div>
      </div>
    </li>
  );
}

export function ActionList({ kpiId, actions, targetId, index, anchorId }: { kpiId: string; actions: GapAction[]; targetId?: string; index?: number; anchorId?: string }) {
  const titleId = useId();
  return (
    <section id={anchorId} tabIndex={-1} aria-labelledby={titleId} className="scroll-mt-[156px] outline-none xl:scroll-mt-[104px] flex flex-col gap-6 sm:gap-8">
      <BlockTitle id={titleId} index={index} sub="Ranked by how much each protects or grows operating income">Where to act</BlockTitle>
      <ol className="flex flex-col gap-3">
        {actions.map((a, i) => (
          // Re-keyed on `targeted` so a link to this action (#rfh-gap-<id>) opens it.
          <ActionCard key={`${a.id}-${targetId === reportAnchors.action(kpiId, a.id)}`} kpiId={kpiId} action={a} defaultOpen={i === 0} targeted={targetId === reportAnchors.action(kpiId, a.id)} />
        ))}
      </ol>
    </section>
  );
}
