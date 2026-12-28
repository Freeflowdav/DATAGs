import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowClockwiseIcon, ArrowRightIcon, CheckCircleIcon, FilePlusIcon, WarningCircleIcon, XIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { health } from "@/data/overview";
import { checkFilings, closeFilingResult, lastCheckedText, NEW_FILING, useFilingCheck, type FilingState } from "@/lib/filing-check";
import { Button, IconButton } from "@/components/datags/primitives";
import { skiperUnderline } from "@/components/ui/skiper-ui/skiper40";

type Result = Extract<FilingState, "new" | "none" | "failed">;

const LATEST = health.basis.match(/FY \d{4}-\d{2}/)?.[0];

/** The outcome of a check, in words. Also shown on the States page. */
export function FilingResult({ state, checkedAt }: { state: Result; checkedAt: string | null }) {
  const Icon = state === "new" ? FilePlusIcon : state === "none" ? CheckCircleIcon : WarningCircleIcon;
  return (
    <div className="flex gap-3">
      <span aria-hidden className={cn("mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg", state === "failed" ? "bg-tint-peach text-warn" : "bg-action-50 text-action")}>
        <Icon className="size-[18px]" />
      </span>
      <div className="min-w-0 flex-1">
        {state === "new" ? (
          <>
            <p className="text-sm font-medium text-ink">New filing found</p>
            <p className="mt-0.5 text-[13px] leading-normal text-ink-2">
              {NEW_FILING}. We’re reading it now, and your score will update when that’s done.
            </p>
            <Link to="/assessments" className={cn(skiperUnderline, "mt-2 gap-1 text-[13px] font-medium text-ink")}>
              See your assessments
              <ArrowRightIcon className="size-3.5" aria-hidden />
            </Link>
          </>
        ) : state === "none" ? (
          <>
            <p className="text-sm font-medium text-ink">Nothing new</p>
            <p className="mt-0.5 text-[13px] leading-normal text-ink-2">
              Your scores already use your latest filing{LATEST ? `, ${LATEST}` : ""}.
            </p>
          </>
        ) : (
          <>
            <p className="text-sm font-medium text-ink">Couldn’t check for filings</p>
            <p className="mt-0.5 text-[13px] leading-normal text-ink-2">
              We couldn’t reach MCA. Your scores haven’t changed. The last check that worked was {lastCheckedText(checkedAt)}.
            </p>
            <Button onClick={() => void checkFilings()} className="mt-2.5 h-9 px-4">
              Try again
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

const SAY: Record<FilingState, string> = {
  idle: "",
  checking: "Checking MCA for new filings.",
  new: `New filing found: ${NEW_FILING}. We’re reading it now.`,
  none: "Nothing new. Your scores already use your latest filing.",
  failed: "Couldn’t check for filings. We couldn’t reach MCA.",
};

/** The last-checked line, the refresh button and the result, which opens under the button. */
export function FilingCheckControl() {
  const { state, checkedAt } = useFilingCheck();
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const checking = state === "checking";
  const result = state === "new" || state === "none" || state === "failed" ? state : null;

  const close = () => {
    // Read before closing: the focused button inside the panel is about to go.
    const inside = wrap.current?.contains(document.activeElement);
    closeFilingResult();
    if (inside) button.current?.focus();
  };

  useEffect(() => {
    if (!result) return;
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) closeFilingResult();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [result]);

  return (
    <>
      <p className="mr-2 hidden whitespace-nowrap text-[13px] text-ink-3 lg:block">
        {checking ? "Checking MCA for new filings…" : `Last checked ${lastCheckedText(checkedAt)}`}
      </p>
      <div ref={wrap} className="sm:relative">
        <IconButton
          ref={button}
          label={checking ? "Checking for new filings" : "Check for new filings"}
          aria-disabled={checking || undefined}
          onClick={() => void checkFilings()}
          className="glass-control"
        >
          <ArrowClockwiseIcon className={cn("block size-4", checking && "animate-spin")} aria-hidden />
        </IconButton>
        <div role="status" className="sr-only">
          {SAY[state]}
        </div>
        {result ? (
          <div className="absolute right-4 top-[64px] z-40 w-[min(340px,calc(100vw-32px))] rounded-2xl border border-line bg-raise p-4 pr-11 shadow-float sm:right-0 sm:top-[calc(100%+8px)]">
            <FilingResult state={result} checkedAt={checkedAt} />
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              className="absolute right-2 top-2 grid size-8 place-items-center rounded-full text-ink-3 transition-colors hover:bg-sunk hover:text-ink"
            >
              <XIcon className="size-4" aria-hidden />
            </button>
          </div>
        ) : null}
      </div>
    </>
  );
}
