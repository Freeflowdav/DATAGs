import type { ReactNode } from "react";
import { CaretDownIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { toggleFold, useOpenFolds } from "@/lib/report-folds";
import { InFold } from "./financial-gap/fold-context";

/** v2 (4.12): one report section, closed to its title and a one-line summary until opened. */
export function FoldedBlock({ id, index, title, summary, children }: { id: string; index?: number; title: string; summary: string; children: ReactNode }) {
  const open = useOpenFolds().has(id);
  const bodyId = `${id}-body`;
  return (
    <div id={id} data-fold tabIndex={-1} className="scroll-mt-[156px] border-t border-line outline-none xl:scroll-mt-[104px]">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={() => toggleFold(id)}
          className="group grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 rounded-[12px] py-5 text-left outline-offset-2 sm:grid-cols-[28px_minmax(0,1fr)_auto]"
        >
          <span aria-hidden className="tabular hidden text-[13px] font-medium text-ink-3 sm:block">
            {index !== undefined ? String(index).padStart(2, "0") : ""}
          </span>
          <span className="min-w-0">
            <span className="block text-[17px] font-medium leading-[1.3] tracking-[-0.015em] text-ink sm:text-[19px]">{title}</span>
            <span className="mt-1 block text-sm leading-normal text-ink-2">{summary}</span>
          </span>
          <span aria-hidden data-print-hide className="grid size-9 place-items-center rounded-full text-ink-2 transition-colors group-hover:bg-ink/[0.05] group-hover:text-ink">
            <CaretDownIcon className={cn("size-4 transition-transform", open && "rotate-180")} />
          </span>
        </button>
      </h3>
      <div id={bodyId} hidden={!open} className="pb-10 pt-3">
        <InFold.Provider value>{children}</InFold.Provider>
      </div>
    </div>
  );
}
