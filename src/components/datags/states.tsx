/*
  Shared loading, empty and error states.

  Every data component takes `state?: DataState` and renders one of these when it isn't "ready":
    loading → Skeleton shapes in the component's own layout, so nothing jumps when data lands
    empty   → EmptyState: what's missing, why, and the one action that fixes it
    error   → ErrorState: what failed, in plain words, with Retry (role="alert")
*/
import type { ReactNode } from "react";
import { ArrowClockwiseIcon, WarningCircleIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

export type DataState = "ready" | "loading" | "empty" | "error";

/** Pulsing placeholder block. Decorative: the region around it carries aria-busy. */
export function Skeleton({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return <span aria-hidden className={cn("block animate-pulse rounded-md bg-ink/[0.07] motion-reduce:animate-none", className)} style={style} />;
}

/** Screen-reader announcement for a loading region. */
export function LoadingLabel({ children = "Loading" }: { children?: ReactNode }) {
  return <span className="sr-only" role="status">{children}</span>;
}

export function EmptyState({
  icon,
  title,
  body,
  action,
  compact = false,
  className,
}: {
  icon?: ReactNode;
  title: string;
  body?: ReactNode;
  action?: ReactNode;
  compact?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center text-center", compact ? "gap-1.5 px-4 py-4" : "gap-2 px-6 py-8", className)}>
      {icon ? (
        <span aria-hidden className={cn("grid place-items-center rounded-xl bg-surface/80 text-ink-3 shadow-[inset_0_1px_0_var(--color-raise)] ring-1 ring-line", compact ? "size-8 [&_svg]:size-4" : "size-10 [&_svg]:size-5")}>
          {icon}
        </span>
      ) : null}
      <p className={cn("font-medium text-ink", compact ? "text-[13px]" : "text-sm")}>{title}</p>
      {body ? <p className={cn("max-w-[44ch] text-ink-3", compact ? "text-xs" : "text-[13px]")}>{body}</p> : null}
      {action ? <div className="mt-1.5">{action}</div> : null}
    </div>
  );
}

export function ErrorState({
  title = "Couldn’t load this",
  body = "Something went wrong on our side. Your data is safe.",
  onRetry,
  retrying = false,
  compact = false,
  className,
}: {
  title?: string;
  body?: ReactNode;
  onRetry?: () => void;
  retrying?: boolean;
  compact?: boolean;
  className?: string;
}) {
  return (
    <div role="alert" className={cn("flex flex-col items-center justify-center text-center", compact ? "gap-1.5 px-4 py-4" : "gap-2 px-6 py-8", className)}>
      <span aria-hidden className={cn("grid place-items-center rounded-xl bg-neg-soft text-neg ring-1 ring-neg/15", compact ? "size-8 [&_svg]:size-4" : "size-10 [&_svg]:size-5")}>
        <WarningCircleIcon />
      </span>
      <p className={cn("font-medium text-ink", compact ? "text-[13px]" : "text-sm")}>{title}</p>
      {body ? <p className={cn("max-w-[44ch] text-ink-3", compact ? "text-xs" : "text-[13px]")}>{body}</p> : null}
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          className="mt-1.5 inline-flex h-8 items-center gap-1.5 rounded-full border border-line-2 bg-surface px-3.5 text-xs font-medium text-ink transition hover:border-ink/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action disabled:cursor-progress disabled:text-ink-3"
        >
          <ArrowClockwiseIcon aria-hidden className={cn("size-3.5", retrying && "animate-spin")} />
          {retrying ? "Retrying…" : "Retry"}
        </button>
      ) : null}
    </div>
  );
}

/** Small inline error for tight spaces (a card footer, a list row). */
export function InlineError({ children, onRetry }: { children: ReactNode; onRetry?: () => void }) {
  return (
    <p role="alert" className="flex items-center gap-1.5 text-xs text-neg">
      <WarningCircleIcon aria-hidden className="size-3.5 shrink-0" />
      <span className="min-w-0 flex-1">{children}</span>
      {onRetry ? (
        <button type="button" onClick={onRetry} className="shrink-0 font-medium text-ink underline decoration-line-2 underline-offset-4 hover:decoration-ink">
          Retry
        </button>
      ) : null}
    </p>
  );
}
