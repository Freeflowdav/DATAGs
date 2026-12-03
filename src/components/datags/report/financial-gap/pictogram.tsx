/*
  "Of every ₹100 earned": a 10 × 10 grid of dots, one per rupee, as in the reference report's pictograms.
  Fixed costs are solid coral, variable costs coral rings, operating income violet, so the shares read by shape
  as well as colour. Dots appear in order (fixed → variable → income) once the grid scrolls into view.
*/
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { EASE, useDrawn } from "./motion";

export interface PictogramPart {
  label: string;
  count: number;
  /** solid = filled dot, ring = outlined dot */
  shape: "solid" | "ring";
  tone: "cost" | "income";
}

const DOT: Record<string, string> = {
  "solid-cost": "bg-data-2",
  "ring-cost": "border-[1.5px] border-data-2-ink bg-white",
  "solid-income": "bar-glow shadow-[0_2px_8px_-1px_color-mix(in_oklab,var(--color-data)_55%,transparent)]",
  "ring-income": "border-[1.5px] border-data bg-white",
};

export function Pictogram({ title, parts }: { title: string; parts: PictogramPart[] }) {
  const { ref, drawn, instant } = useDrawn<HTMLDivElement>();
  const dots = parts.flatMap((p) => Array.from({ length: p.count }, () => `${p.shape}-${p.tone}`));
  const summary = `${title}: ${parts.map((p) => `₹${p.count} ${p.label.toLowerCase()}`).join(", ")}.`;

  return (
    <figure className="flex flex-col gap-4 rounded-[16px] bg-white/85 p-5 shadow-[0_1px_2px_rgb(20_16_60/0.05),0_8px_24px_-10px_rgb(20_16_60/0.12)] ring-1 ring-white">
      <figcaption className="text-[13px] font-medium text-ink">{title}</figcaption>
      <div ref={ref} role="img" aria-label={summary} className="grid w-fit grid-cols-10 gap-[5px]">
        {dots.map((d, i) => (
          <motion.span
            key={i}
            className={cn("size-[13px] rounded-full", DOT[d])}
            initial={{ opacity: 0, scale: 0.4 }}
            animate={drawn ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.4 }}
            transition={instant ? { duration: 0 } : { duration: 0.35, ease: EASE, delay: i * 0.008 }}
          />
        ))}
      </div>
      <ul className="flex flex-col gap-1.5 text-xs text-ink-2">
        {parts.map((p) => (
          <li key={p.label} className="flex items-center gap-2">
            <span aria-hidden className={cn("size-2.5 shrink-0 rounded-full", DOT[`${p.shape}-${p.tone}`])} />
            <span className="flex-1">{p.label}</span>
            <span className="tabular font-medium text-ink">₹{p.count}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
