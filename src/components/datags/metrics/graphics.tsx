/*
  Small graphics for the Metrics page.

  Data is always drawn in the primary violet, the same as the full charts, so a number looks the same wherever
  it appears. The group hues (violet, sky, peach, rose) are only for icons, to tell groups apart.

    Sparkline    the metric's quarterly series, scaled to its own range, latest point marked. Shown in the
                 summary row, so a minimised card still shows its trend. Dashed when the data is illustrative.
    MiniBars     a breakdown metric (no series): one bar per slice, value ÷ max; the last slice (the one the
                 full chart puts in the centre) in full violet.
    ScoreBar     a 0–100 score as a thin bar.
    ScoreDonut   a 0–100 score as a ring with the number in the middle; dashed and empty when not scored.
    ScoreGauge   the KPI score on a half-ring, with a tick at the target.
    HueTile      an icon on a tile tinted in the group's hue (metric icons: metric-icons.ts).

  Decorative: each sits next to the same numbers in text, so they are aria-hidden.
*/
import { useId } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import type { Hue } from "@/config/group-accents";
import type { BreakdownSlice, SeriesPoint } from "@/data/mock/kpi-api";

const EASE = [0.16, 1, 0.3, 1] as const;
const P = "var(--color-data)";

/** An icon on a tinted tile in the group's hue. */
export function HueTile({ hue, icon: Icon, size = "md" }: { hue: Hue; icon: PhosphorIcon; size?: "sm" | "md" | "lg" }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center ring-1 ring-inset",
        hue.tint,
        hue.tone,
        hue.ring,
        size === "sm" && "size-8 rounded-[10px]",
        size === "md" && "size-10 rounded-[13px]",
        size === "lg" && "size-11 rounded-[14px] shadow-[inset_0_1px_0_var(--color-raise)]",
      )}
    >
      <Icon weight="duotone" className={size === "sm" ? "size-4" : "size-5"} />
    </span>
  );
}

export function Sparkline({ series, dashed = false, className }: { series: SeriesPoint[]; dashed?: boolean; className?: string }) {
  const id = useId();
  const reduce = useReducedMotion();
  const W = 112;
  const H = 36;
  const PAD = 4;
  const vals = series.map((p) => p.value);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const span = max - min || 1;
  const pts = vals.map((v, i) => [PAD + (i / (vals.length - 1)) * (W - 2 * PAD), PAD + (1 - (v - min) / span) * (H - 2 * PAD)] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `${line} L${pts[pts.length - 1][0].toFixed(1)},${H} L${pts[0][0].toFixed(1)},${H} Z`;
  const [lx, ly] = pts[pts.length - 1];

  return (
    <svg aria-hidden viewBox={`0 0 ${W} ${H}`} className={cn("h-9 w-[112px] overflow-visible", className)}>
      <defs>
        <linearGradient id={`${id}-wash`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={P} stopOpacity={0.16} />
          <stop offset="100%" stopColor={P} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${id}-wash)`} />
      <motion.path
        d={line}
        fill="none"
        stroke={dashed ? "var(--color-data-400)" : P}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={dashed ? "3 3" : undefined}
        initial={reduce || dashed ? false : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: EASE }}
      />
      <circle cx={lx} cy={ly} r={5.5} fill={P} opacity={0.14} />
      <circle cx={lx} cy={ly} r={2.75} className="fill-surface" stroke={P} strokeWidth={1.75} />
    </svg>
  );
}

/** One thin bar per slice, each its own share of its max. Not stacked: slices can overlap (Top 3 includes the largest). */
export function MiniBars({ slices, className }: { slices: BreakdownSlice[]; className?: string }) {
  return (
    <span aria-hidden className={cn("flex w-[112px] flex-col gap-1.5", className)}>
      {slices.slice(0, 4).map((s, i, all) => (
        <span key={s.label} className="relative block h-[5px] overflow-hidden rounded-full bg-ink/[0.07]">
          <span
            className="absolute inset-y-0 left-0 rounded-full"
            style={{ width: `${(s.value / s.maxValue) * 100}%`, background: i === all.length - 1 ? P : "var(--color-data-300)" }}
          />
        </span>
      ))}
    </span>
  );
}

export function ScoreBar({ score, className }: { score: number; className?: string }) {
  return (
    <span aria-hidden className={cn("relative block h-1.5 w-full overflow-hidden rounded-full bg-ink/[0.07]", className)}>
      <motion.span
        className="absolute inset-y-0 left-0 rounded-full bg-[linear-gradient(90deg,var(--color-data-300),var(--color-data))]"
        initial={{ width: 0 }}
        whileInView={{ width: `${score}%` }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: EASE }}
      />
    </span>
  );
}

/** A 0–100 score as a ring, number in the middle. null draws a dashed empty ring with a dash. */
export function ScoreDonut({ score, size = 56, className }: { score: number | null; size?: number; className?: string }) {
  const reduce = useReducedMotion();
  const S = 56;
  const R = 23;
  const W = 5;
  return (
    <span className={cn("relative grid shrink-0 place-items-center", className)} style={{ width: size, height: size }}>
      <svg aria-hidden viewBox={`0 0 ${S} ${S}`} className="absolute inset-0 size-full -rotate-90">
        <circle cx={S / 2} cy={S / 2} r={R} fill="none" className="stroke-ink/[0.07]" strokeWidth={W} strokeDasharray={score === null ? "2 4" : undefined} />
        {score !== null ? (
          <motion.circle
            cx={S / 2}
            cy={S / 2}
            r={R}
            fill="none"
            stroke={P}
            strokeWidth={W}
            strokeLinecap="round"
            initial={reduce ? false : { pathLength: 0 }}
            whileInView={{ pathLength: score / 100 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: EASE }}
          />
        ) : null}
      </svg>
      <span className={cn("tabular relative text-[15px] font-medium leading-none", score === null ? "text-ink-3" : "text-ink")}>{score ?? "–"}</span>
    </span>
  );
}

/** The KPI score on a half-ring (0 left, 100 right), with a tick at the target. */
export function ScoreGauge({ score, target, className }: { score: number; target?: number; className?: string }) {
  const id = useId();
  const reduce = useReducedMotion();
  const R = 50;
  const C = 60;
  const arc = `M ${C - R},${C} A ${R},${R} 0 0 1 ${C + R},${C}`;
  const at = (v: number, r = R) => {
    const a = Math.PI * (1 - v / 100);
    return [C + r * Math.cos(a), C - r * Math.sin(a)] as const;
  };
  const [kx, ky] = at(score);
  // The target tick sits just outside the ring, so the knob never hides it.
  const t0 = target !== undefined ? at(target, R + 8) : null;
  const t1 = target !== undefined ? at(target, R + 14) : null;
  return (
    <svg aria-hidden viewBox="0 0 120 64" className={cn("w-[164px] overflow-visible", className)}>
      <defs>
        <linearGradient id={`${id}-g`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="var(--color-data-200)" />
          <stop offset="100%" stopColor="var(--color-data)" />
        </linearGradient>
      </defs>
      <path d={arc} fill="none" stroke="var(--color-data-50)" strokeWidth={11} strokeLinecap="round" />
      <path d={arc} fill="none" stroke="color-mix(in oklab, var(--color-data) 10%, transparent)" strokeWidth={11} strokeLinecap="round" strokeDasharray="0.6 4.6" />
      <motion.path
        d={arc}
        fill="none"
        stroke={`url(#${id}-g)`}
        strokeWidth={11}
        strokeLinecap="round"
        initial={reduce ? false : { pathLength: 0 }}
        animate={{ pathLength: score / 100 }}
        transition={{ duration: 1.1, ease: EASE, delay: 0.2 }}
      />
      {t0 && t1 ? <line x1={t0[0]} y1={t0[1]} x2={t1[0]} y2={t1[1]} stroke="var(--color-ink)" strokeWidth={2} strokeLinecap="round" /> : null}
      <motion.circle
        cx={kx}
        cy={ky}
        r={6.5}
        fill="#fff"
        stroke={P}
        strokeWidth={3}
        initial={reduce ? false : { opacity: 0, scale: 0.4 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, delay: reduce ? 0 : 1.1 }}
        style={{ transformOrigin: `${kx}px ${ky}px` }}
      />
    </svg>
  );
}
