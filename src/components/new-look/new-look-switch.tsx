import { useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { setNewLook, useNewLook } from "@/lib/new-look";

/**
 * The floating New look switch, for comparing the two designs. Bottom right on every page. On Ask me below 1280px the
 * chat box takes the bottom of the screen, so it sits under the Analysis switch there.
 */
export function NewLookSwitch() {
  const on = useNewLook();
  const onAskMe = useLocation().pathname === "/ask-me";
  return (
    <div
      className={cn(
        "pointer-events-none fixed right-3 z-[25] lg:right-6 print:hidden",
        onAskMe ? "top-[168px] lg:top-[140px] xl:bottom-4 xl:top-auto" : "bottom-4",
      )}
    >
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label="New look"
        onClick={() => setNewLook(!on)}
        className={cn(
          "pointer-events-auto flex h-9 items-center gap-2 rounded-full border px-3.5 text-[13px] font-medium shadow-[0_6px_20px_-8px_rgb(18_17_24/0.35)] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action lg:h-10 lg:gap-2.5",
          on ? "border-ink bg-ink text-surface" : "border-line-2 bg-surface text-ink",
        )}
      >
        <span aria-hidden className={cn("relative block h-4 w-7 shrink-0 rounded-full transition-colors", on ? "bg-surface/30" : "bg-ink/15")}>
          <span className={cn("absolute left-0 top-0.5 size-3 rounded-full transition-transform", on ? "translate-x-3.5 bg-surface" : "translate-x-0.5 bg-ink")} />
        </span>
        <span>New look</span>
        <span className={cn("text-xs", on ? "text-surface/70" : "text-ink-3")}>{on ? "On" : "Off"}</span>
      </button>
    </div>
  );
}
