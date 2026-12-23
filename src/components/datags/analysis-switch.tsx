import { replayFirstAssessment } from "@/lib/first-assessment";
import { company } from "@/data/overview";
import { cn } from "@/lib/utils";

/**
 * The floating analysis switch (v2), for demos: on plays the first assessment again (the globe, the bar graph, then
 * Dot); off goes straight to Ask me. It is on while an assessment is running, so it follows the page.
 *
 * Bottom left of the page on wide screens. It has no `left` there, so it starts at the page's own edge and moves with
 * the sidebar instead of hiding behind it. On narrower screens it sits top right, clear of the chat box.
 */
export function AnalysisSwitch({ on, onOff }: { on: boolean; onOff: () => void }) {
  return (
    <div className={cn("pointer-events-none fixed right-3 top-[124px] z-[25] print:hidden lg:right-6 lg:top-[92px] xl:bottom-4 xl:right-auto xl:top-auto", on ? "xl:ml-2" : "xl:-ml-8")}>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label="Analysis animation"
        onClick={() => (on ? onOff() : replayFirstAssessment({ company: company.name, cin: company.cin, email: "founder@example.com" }))}
        className={cn(
          "pointer-events-auto flex h-9 items-center gap-2 rounded-full border px-3.5 text-[13px] font-medium shadow-[0_6px_20px_-8px_rgb(18_17_24/0.35)] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action lg:h-10 lg:gap-2.5",
          on ? "border-ink bg-ink text-surface" : "border-line-2 bg-surface text-ink",
        )}
      >
        <span aria-hidden className={cn("relative block h-4 w-7 shrink-0 rounded-full transition-colors", on ? "bg-surface/30" : "bg-ink/15")}>
          <span className={cn("absolute left-0 top-0.5 size-3 rounded-full transition-transform", on ? "translate-x-3.5 bg-surface" : "translate-x-0.5 bg-ink")} />
        </span>
        <span>Analysis</span>
        <span className={cn("text-xs", on ? "text-surface/70" : "text-ink-3")}>{on ? "On" : "Off"}</span>
      </button>
    </div>
  );
}
