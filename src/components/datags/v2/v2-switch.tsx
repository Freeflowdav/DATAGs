import { setV2, useV2 } from "@/lib/v2";
import { cn } from "@/lib/utils";

/**
 * The floating review pill: flips the portal between the current design and the December 2026 pass.
 * Phones and tablets: just under the top bar, right side, clear of the chat composer at the bottom.
 * Desktop: bottom-right corner, clear of the side rail's footer buttons.
 * Sits under the top bar and its menus on phones (z 25), and under drawers and side panels everywhere.
 */
export function V2Switch() {
  const on = useV2();
  return (
    <div className="pointer-events-none fixed right-3 top-[80px] z-[25] print:hidden lg:z-[45] lg:bottom-4 lg:right-4 lg:top-auto">
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label="Review changes"
        onClick={() => setV2(!on)}
        className={cn(
          "pointer-events-auto flex h-9 items-center gap-2 lg:h-10 lg:gap-2.5 rounded-full border px-3.5 text-[13px] font-medium shadow-[0_6px_20px_-8px_rgb(18_17_24/0.35)] transition-colors",
          on ? "border-ink bg-ink text-surface" : "border-line-2 bg-surface text-ink",
        )}
      >
        <span
          aria-hidden
          className={cn(
            "relative block h-4 w-7 shrink-0 rounded-full transition-colors",
            on ? "bg-surface/30" : "bg-ink/15",
          )}
        >
          <span
            className={cn(
              "absolute left-0 top-0.5 size-3 rounded-full transition-transform",
              on ? "translate-x-3.5 bg-surface" : "translate-x-0.5 bg-ink",
            )}
          />
        </span>
        <span>Review<span className="hidden sm:inline"> changes</span></span>
        <span className={cn("text-xs", on ? "text-surface/70" : "text-ink-3")}>{on ? "On" : "Off"}</span>
      </button>
    </div>
  );
}
