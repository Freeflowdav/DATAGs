import { replayFirstAssessment } from "@/lib/first-assessment";
import { company } from "@/data/overview";
import { cn } from "@/lib/utils";

/**
 * The floating analysis switch on Ask me (v2), bottom left (under Review changes on phones and tablets, clear of the chat box): on plays the first assessment again (the globe, the dial,
 * then Dot); off goes straight to Ask me. It is on while an assessment is running, so it follows the page.
 */
export function AnalysisSwitch({ on, onOff }: { on: boolean; onOff: () => void }) {
  return (
    <div className="pointer-events-none fixed right-3 top-[124px] z-[25] print:hidden lg:bottom-4 lg:left-[108px] lg:right-auto lg:top-auto lg:z-[45]">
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
