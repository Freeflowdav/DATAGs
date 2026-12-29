import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { CaretDownIcon } from "@phosphor-icons/react";
import "./score-meter.css";

/*
  Every scored measure of a KPI, after ContextMeter from React Bits (reactbits.dev). Each measure has an equal arc of
  the dial, filled as far as its own score out of 100, in the colour of its band (the key beside the score dial).
  It never shows what a measure weighs in the KPI's score. Point at a row, or tab to it, to read it on the dial.
*/
export interface MeterMeasure {
  id: string;
  name: string;
  score: number;
  /** The band in words. */
  band: string;
  color: string;
  href: string;
}

const TICKS = 48;

export function ScoreMeter({ measures }: { measures: MeterMeasure[] }) {
  const [open, setOpen] = useState(true);
  const [current, setCurrent] = useState<string | null>(null);
  const id = useId();
  const reduce = useReducedMotion();
  const sorted = [...measures].sort((a, b) => b.score - a.score);
  const chosen = open ? sorted.find((m) => m.id === current) : undefined;
  const per = Math.max(1, Math.floor(TICKS / Math.max(1, sorted.length)));
  const count = per * sorted.length;
  // A small gap between measures, so each arc reads as its own.
  const arc = 360 / Math.max(1, sorted.length);
  const angle = (i: number) => Math.floor(i / per) * arc + ((i % per) + 0.5) * ((arc - (sorted.length > 1 ? 8 : 0)) / per);
  const time = reduce ? 0 : 0.36;
  const spring = time ? ({ type: "spring", duration: time, bounce: 0 } as const) : { duration: 0 };
  const noun = sorted.length === 1 ? "measure" : "measures";
  const best = sorted[0];
  const worst = sorted[sorted.length - 1];

  return (
    <div className="score-meter">
      <button type="button" className="score-meter__toggle" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)}>
        <span className="score-meter__dial" aria-hidden>
          <svg viewBox="0 0 80 80" width="100%" height="100%">
            {Array.from({ length: count }, (_, i) => {
              const m = sorted[Math.floor(i / per)];
              const lit = (i % per) + 0.5 < (m.score / 100) * per;
              const on = chosen?.id === m.id;
              return (
                <g key={i} transform={`rotate(${angle(i)} 40 40)`}>
                  <motion.line
                    x1="40"
                    y1="3"
                    x2="40"
                    stroke={lit ? m.color : "var(--color-line-2)"}
                    strokeWidth={2.75}
                    strokeLinecap="round"
                    initial={false}
                    animate={{ opacity: chosen && !on ? 0.3 : 1, y2: on ? 15 : 12 }}
                    transition={{ duration: time * 0.5 }}
                  />
                </g>
              );
            })}
          </svg>
          <span className="score-meter__figure">{chosen ? chosen.score : sorted.length}</span>
        </span>
        <span className="score-meter__reading">
          <span className="score-meter__name">{chosen?.name ?? `Scored ${noun}`}</span>
          <span className="score-meter__sub">
            {chosen ? `${chosen.score} out of 100, ${chosen.band.toLowerCase()}` : best.id === worst.id ? "Out of 100" : `From ${worst.score} to ${best.score} out of 100`}
          </span>
        </span>
        <motion.span className="score-meter__chevron" initial={false} animate={{ rotate: open ? 180 : 0 }} transition={spring} aria-hidden>
          <CaretDownIcon className="size-4" />
        </motion.span>
      </button>
      <motion.div
        id={id}
        className="score-meter__clip"
        initial={false}
        animate={{ gridTemplateRows: open ? "1fr" : "0fr", opacity: open ? 1 : 0 }}
        transition={spring}
        inert={!open}
      >
        <div className="score-meter__body">
          <ul className="score-meter__list" onPointerLeave={() => setCurrent(null)}>
            {sorted.map((m) => (
              <li key={m.id}>
                <Link
                  to={m.href}
                  className="score-meter__row"
                  data-active={chosen?.id === m.id ? "" : undefined}
                  onPointerEnter={() => setCurrent(m.id)}
                  onFocus={() => setCurrent(m.id)}
                  onBlur={() => setCurrent(null)}
                >
                  <span aria-hidden className="score-meter__swatch" style={{ background: m.color }} />
                  <span className="score-meter__item">{m.name}</span>
                  <span aria-hidden className="score-meter__bar">
                    <span style={{ width: `${m.score}%`, background: m.color }} />
                  </span>
                  <span className="score-meter__count">
                    {m.score}
                    <span className="sr-only"> out of 100, {m.band.toLowerCase()}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </motion.div>
    </div>
  );
}
