import { skiperUnderline } from "@/components/ui/skiper-ui/skiper40";
import type { ComponentProps, ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { BANDS, type Band } from "@/data/overview";

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

/* ---------- Surfaces ---------- */

export function Card({ className, ...props }: ComponentProps<"section">) {
  return <section className={cn("card", className)} {...props} />;
}

export function CardTitle({ id, title, sub, action }: { id?: string; title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <h2 id={id} className="text-[19px] font-medium text-ink">{title}</h2>
        {sub ? <p className="mt-1 text-[13px] text-ink-3">{sub}</p> : null}
      </div>
      {action}
    </div>
  );
}

/* ---------- Status: dot + word, never colour alone ---------- */

type Tone = Band | "warn" | "na" | "accent";

const toneText: Record<Tone, string> = {
  critical: "text-critical",
  weak: "text-warn",
  developing: "text-developing",
  healthy: "text-pos",
  strong: "text-pos",
  warn: "text-warn",
  na: "text-na",
  accent: "text-data",
};

export function Pill({ tone, children, className }: { tone: Tone; children: ReactNode; className?: string }) {
  return (
    <span
      data-pill={tone}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-surface px-2.5 py-[3px] text-xs font-medium",
        toneText[tone],
        className,
      )}
    >
      <span aria-hidden className={cn("size-1.5 rounded-full bg-current", tone === "na" && "bg-transparent ring-1 ring-current")} />
      {children}
    </span>
  );
}

/* ---------- Controls ---------- */

export function Button({
  variant = "secondary",
  className,
  ...props
}: ComponentProps<"button"> & { variant?: "primary" | "secondary" }) {
  return (
    <button
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 text-[13px] font-medium",
        variant === "primary"
          ? "btn-ink"
          : "border border-line-2 bg-surface text-ink transition-[transform,border-color] duration-150 ease-out hover:border-ink/30 active:scale-[0.98]",
        className,
      )}
      {...props}
    />
  );
}

export function IconButton({
  label,
  className,
  children,
  ...props
}: ComponentProps<"button"> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-full border border-line-2 bg-surface text-ink transition-[transform,border-color] duration-150 hover:border-ink/30 active:scale-95",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function TextLink({ className, ...props }: ComponentProps<"a">) {
  return (
    <a
      className={cn(
        skiperUnderline,
        "whitespace-nowrap text-[13px] font-medium text-ink",
        className,
      )}
      {...props}
    />
  );
}

/* ---------- Band scale: five steps, hatched to the score, a chip marks the value ---------- */

export function BandMeter({ score, band }: { score: number; band: Band }) {
  const reduce = useReducedMotion();
  const pct = Math.max(0, Math.min(100, score));
  return (
    <div>
      <div
        className="relative pt-9"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={score}
        aria-valuetext={`${score} out of 100, ${BANDS.find((b) => b.id === band)?.label}`}
        aria-label="Financial health score"
      >
        <motion.span
          aria-hidden
          className="absolute top-0 -translate-x-1/2 rounded-full bg-raise px-2.5 py-1 text-xs font-semibold text-ink shadow-float"
          initial={reduce ? false : { left: "0%", opacity: 0 }}
          animate={{ left: `${pct}%`, opacity: 1 }}
          transition={{ duration: 1.1, ease: EASE_OUT, delay: 0.2 }}
        >
          {score}
        </motion.span>
        <div className="flex h-3 gap-1">
          {BANDS.map((b, i) => {
            const from = b.from;
            const to = BANDS[i + 1]?.from ?? 100;
            const fill = Math.max(0, Math.min(1, (pct - from) / (to - from)));
            return (
              <span key={b.id} className="relative flex-1 overflow-hidden rounded-[3px] bg-sunk">
                <motion.span
                  className="hatch absolute inset-y-0 left-0 bg-data-soft text-data"
                  initial={reduce ? false : { width: 0 }}
                  animate={{ width: `${fill * 100}%` }}
                  transition={{ duration: 0.5, ease: EASE_OUT, delay: 0.2 + i * 0.12 }}
                />
              </span>
            );
          })}
        </div>
      </div>
      <ol className="mt-2.5 flex text-xs">
        {BANDS.map((b) => (
          <li
            key={b.id}
            className={cn("flex-1", b.id === band ? "font-semibold text-ink" : "text-ink-3")}
            aria-current={b.id === band ? "true" : undefined}
          >
            {b.label}
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ---------- Peer bar ---------- */

export function PeerBar({ share, className }: { share: number | null; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <div className={cn("h-2 overflow-hidden rounded-full bg-sunk", className)}>
      {share !== null ? (
        <motion.div
          className="hatch h-full rounded-full bg-data-soft text-data"
          initial={reduce ? false : { width: 0 }}
          whileInView={{ width: `${share * 100}%` }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: EASE_OUT }}
        />
      ) : null}
    </div>
  );
}

/* ---------- Numbers ---------- */

/** A move's rank, as a frosted glass disc. The violet-to-rose gradient stays with "Ask me" alone. */
export function RankBadge({ n }: { n: number }) {
  return (
    <span className="glass-index grid size-8 shrink-0 place-items-center rounded-full text-[13px] font-medium tabular-nums text-ink">
      {n}
    </span>
  );
}

export function ScoreNumber({ value, size = "md" }: { value: number; size?: "xl" | "lg" | "md" | "sm" }) {
  const cls = {
    xl: "text-[88px] sm:text-[112px] leading-[0.9] tracking-[-0.03em] font-normal",
    lg: "text-[56px] leading-none tracking-[-0.035em] font-normal",
    md: "text-[26px] tracking-[-0.03em] font-normal",
    sm: "text-[22px] tracking-[-0.03em] font-normal",
  }[size];
  const sub = size === "xl" ? "text-base" : size === "lg" ? "text-sm" : "text-[11px]";
  return (
    <span className="inline-flex items-baseline gap-1">
      <span className={cn("tabular text-ink", cls)}>{value}</span>
      <span className={cn("text-ink-3", sub)}>/100</span>
    </span>
  );
}
