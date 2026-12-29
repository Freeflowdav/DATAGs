import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { scaleLinear } from "d3-scale";
import "./trend-ribbon.css";

/*
  A single-line trend, after ActivityRibbon from React Bits (reactbits.dev). Move along the line, by pointer or arrow
  keys, to read any quarter. Added for DATAGs: values below zero (coral), a target line, and the expected path for the
  coming quarters (dashed coral), so nothing the old charts said is lost.
*/

interface Reading {
  text: string;
  index: number;
}

/** The figure rolls like a counter as the point moves along the line. */
function Readout({ text, index, measure }: Reading & { measure: string }) {
  const [roll, setRoll] = useState({
    from: { text, index },
    to: { text, index },
    direction: 1,
    position: 0,
    velocity: 0
  });
  const target = useRef<Reading>({ text, index });
  const start = useRef(() => {});
  useLayoutEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wheel = { from: target.current, to: target.current, direction: 1, position: 0, velocity: 0 };
    let frame = 0;
    let last = 0;
    function settle() {
      cancelAnimationFrame(frame);
      frame = 0;
      wheel.from = wheel.to = target.current;
      wheel.position = wheel.velocity = 0;
      setRoll({ ...wheel });
    }
    function tick(now: number) {
      const goal = target.current;
      const reverse = (goal.index - wheel.from.index) * wheel.direction < 0;
      const dest = goal.text === wheel.from.text ? 0 : goal.text === wheel.to.text ? 1 : reverse ? -1 : 2;
      const dt = Math.max(0, Math.min((now - last) / 1000, 0.05));
      last = now;
      const rate = dest === 2 || dest === -1 ? 18 : 27;
      const distance = wheel.position - dest;
      const slope = wheel.velocity + rate * distance;
      const decay = Math.exp(-rate * dt);
      wheel.position = dest + (distance + slope * dt) * decay;
      wheel.velocity = (wheel.velocity - rate * slope * dt) * decay;
      if (dest === 2 && wheel.position >= 1) {
        wheel.from = wheel.to;
        wheel.to = goal;
        wheel.position -= 1;
      } else if (dest === -1 && wheel.position <= 0) {
        wheel.to = wheel.from;
        wheel.from = goal;
        wheel.position += 1;
      }
      if ((dest === 0 && wheel.position < 0.002) || (dest === 1 && wheel.position > 0.998)) {
        settle();
        return;
      }
      setRoll({ ...wheel });
      frame = requestAnimationFrame(tick);
    }
    start.current = () => {
      const next = target.current;
      if (reduced.matches) {
        settle();
        return;
      }
      if (frame) {
        if (wheel.position < 0.03 && (next.index - wheel.from.index) * wheel.direction > 0) wheel.to = next;
        return;
      }
      if (next.text === wheel.from.text) {
        wheel.from = next;
        return;
      }
      wheel.direction = next.index >= wheel.from.index ? 1 : -1;
      wheel.to = next;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    reduced.addEventListener("change", settle);
    return () => {
      cancelAnimationFrame(frame);
      reduced.removeEventListener("change", settle);
    };
  }, []);
  useLayoutEffect(() => {
    target.current = { text, index };
    start.current();
  }, [text, index]);
  const before = Array.from(roll.from.text);
  const after = Array.from(roll.to.text);
  const aligned = before.length === after.length;
  const blur = Math.min(1.05, Math.abs(roll.velocity) * 0.072);
  const style = (offset: number) => {
    const y = (offset - roll.position) * roll.direction;
    return {
      transform: `translateY(${y * 84}%) scaleY(${1 - y * y * 0.15})`,
      opacity: Math.min(1, (1 - Math.abs(y)) * 2.5),
      filter: blur > 0.1 ? `blur(${blur.toFixed(2)}px)` : undefined
    };
  };
  return (
    <span className="trend-ribbon__number" data-measure={measure}>
      <span className="trend-ribbon__digits">
        {(aligned ? before : [roll.from.text]).map((char, i) => {
          const next = aligned ? after[i] : roll.to.text;
          return (
            <span className="trend-ribbon__glyph" key={i}>
              {char === next ? (
                char
              ) : (
                <>
                  <span className="trend-ribbon__digit" style={style(0)}>
                    {char}
                  </span>
                  <span className="trend-ribbon__ghost" style={style(1)} data-in={next} />
                </>
              )}
            </span>
          );
        })}
      </span>
    </span>
  );
}

export interface TrendPoint {
  period: string;
  value: number;
}

const minus = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: 2 }).replace("-", "−");

/** A figure with its unit where it is normally written: ₹12 L / yr, 63%, 38 days. */
function figure(value: number, unit: string) {
  const money = /^₹ (.+)$/.exec(unit);
  if (money) return `${value < 0 ? "−" : ""}₹${minus(Math.abs(value))} ${money[1]}`;
  if (unit.startsWith("%")) return `${minus(value)}${unit}`;
  return `${minus(value)} ${unit}`;
}
/** The gap between two quarters. A gap between percentages is in points. */
const gap = (value: number, unit: string) => (unit === "%" ? `${minus(value)} ${value === 1 ? "point" : "points"}` : figure(value, unit));

/** A curve through every value that never bends past them (the source's own monotone tangents). `y` runs 0 to 100. */
function trace(y: number[]) {
  const last = y.length - 1;
  const step = 1000 / Math.max(1, last);
  const tangent = y.map((v, i) => {
    if (last < 1) return 0;
    if (i === 0) return y[1] - v;
    if (i === last) return v - y[i - 1];
    const left = v - y[i - 1];
    const right = y[i + 1] - v;
    return left * right > 0 ? (2 * left * right) / (left + right) : 0;
  });
  /** The curve from one point to another. */
  const path = (from: number, to: number) => {
    let d = `M${from * step} ${y[from]}`;
    for (let i = from + 1; i <= to; i++) d += `C${(i - 2 / 3) * step} ${y[i - 1] + tangent[i - 1] / 3} ${(i - 1 / 3) * step} ${y[i] - tangent[i] / 3} ${i * step} ${y[i]}`;
    return d;
  };
  const at = (f: number) => {
    if (last < 1) return y[0] ?? 100;
    const i = Math.min(Math.floor(f * last), last - 1);
    const u = f * last - i;
    return y[i] + (y[i + 1] - y[i]) * u * u * (3 - 2 * u) + u * (1 - u) * ((1 - u) * tangent[i] - u * tangent[i + 1]);
  };
  return { path, at, step };
}

export function TrendRibbon({
  name,
  series,
  forecast = [],
  unit,
  target,
  description,
}: {
  name: string;
  series: TrendPoint[];
  /** The expected path after the last quarter. */
  forecast?: TrendPoint[];
  unit: string;
  /** Where the target sits, in the series' unit. */
  target?: number;
  /** The whole trend in a sentence, for screen readers. */
  description: string;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const data = useMemo(() => [...series, ...forecast], [series, forecast]);
  const n = data.length;
  const actual = series.length - 1;
  const [cursor, setCursor] = useState(actual);
  const selected = Math.max(0, Math.min(n - 1, cursor));
  const [engaged, setEngaged] = useState(false);

  const graphic = useMemo(() => {
    const values = data.map((p) => p.value);
    const scale = scaleLinear().domain([Math.min(0, ...values), Math.max(0, target ?? 0, ...values)]).nice(3).range([100, 0]);
    return { ...trace(values.map((v) => scale(v))), y: scale, ticks: scale.ticks(3) };
  }, [data, target]);
  const measure = useMemo(() => data.map((p) => figure(p.value, unit)).reduce((a, b) => (b.length > a.length ? b : a), ""), [data, unit]);

  const plot = useRef<HTMLDivElement>(null);
  const fraction = n > 1 ? selected / (n - 1) : 0.5;
  const progress = useRef(fraction);
  const layoutLabels = useRef<(f: number) => void>(() => {});

  // The period under the point covers the fixed periods on the axis, so those fade as it comes near.
  useEffect(() => {
    const el = plot.current;
    const stamp = el?.querySelector<HTMLElement>("[data-stamp]");
    if (!el || !stamp) return;
    const ticks = Array.from(el.querySelectorAll<HTMLElement>("[data-tick]"));
    const resize = () => {
      const width = el.clientWidth;
      const half = stamp.offsetWidth / 2;
      const boxes = ticks.map((tick) => {
        const left = Number(tick.dataset.tick) * (width - tick.offsetWidth);
        return { tick, left, right: left + tick.offsetWidth };
      });
      layoutLabels.current = (f) => {
        const x = Math.min(width - half, Math.max(half, width * f));
        for (const { tick, left, right } of boxes) {
          const room = Math.max(left - x, x - right) - half;
          tick.style.opacity = String(Math.max(0, Math.min(1, (room - 4) / 12)));
        }
      };
      el.style.setProperty("--tr-half", `${half}px`);
      layoutLabels.current(progress.current);
    };
    const observer = new ResizeObserver(resize);
    [el, stamp, ...ticks].forEach((t) => observer.observe(t));
    resize();
    return () => {
      observer.disconnect();
      layoutLabels.current = () => {};
    };
  }, [n]);

  useEffect(() => {
    const el = plot.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const from = progress.current;
    const duration = still ? 0 : Math.min(260, 80 + Math.abs(from - fraction) * 350);
    let frame = 0;
    const start = performance.now();
    const draw = (now: number) => {
      const t = duration ? Math.max(0, Math.min(1, (now - start) / duration)) : 1;
      const f = fraction + (from - fraction) * (1 - t) ** 3;
      progress.current = f;
      layoutLabels.current(f);
      el.style.setProperty("--tr-x", `${f * 100}%`);
      el.style.setProperty("--tr-y", `${graphic.at(f)}%`);
      if (t < 1 && from !== fraction) frame = requestAnimationFrame(draw);
    };
    draw(start);
    return () => cancelAnimationFrame(frame);
  }, [fraction, graphic]);

  const current = data[selected];
  if (!current) return null;

  const choose = (i: number) => setCursor(Math.max(0, Math.min(n - 1, Math.round(i))));
  const point = (e: React.PointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    if (box.width) choose(((n - 1) * (e.clientX - box.left)) / box.width);
  };
  const expected = selected > actual;
  const prev = data[selected - 1];
  const change = prev ? Math.round((current.value - prev.value) * 100) / 100 : null;
  const changeText = change === null ? "First quarter shown" : change === 0 ? `Same as ${prev.period}` : `${gap(Math.abs(change), unit)} ${change > 0 ? "more" : "less"} than ${prev.period}`;
  const zero = graphic.y(0);
  const line = graphic.path(0, actual);
  const stroke = `url(#${id}-line)`;

  return (
    <div className="trend-ribbon">
      <p className="sr-only">{description}</p>
      <div className="trend-ribbon__header" aria-hidden="true">
        <Readout index={selected} text={figure(current.value, unit)} measure={measure} />
        <span className="trend-ribbon__delta">
          {expected ? "Expected. " : ""}
          {changeText}
        </span>
      </div>
      <div className="trend-ribbon__chart">
        <div className="trend-ribbon__scale" aria-hidden="true">
          {graphic.ticks.map((t) => (
            <span key={t} style={{ top: `${graphic.y(t)}%` }}>
              {minus(t)}
            </span>
          ))}
        </div>
        <div
          ref={plot}
          role="slider"
          tabIndex={0}
          aria-label={`${name} by quarter`}
          aria-valuemin={0}
          aria-valuemax={n - 1}
          aria-valuenow={selected}
          aria-valuetext={`${current.period}: ${figure(current.value, unit)}${expected ? ", expected" : ""}. ${changeText}`}
          className="trend-ribbon__plot"
          data-engaged={engaged}
          data-coral={expected || current.value < 0 ? "" : undefined}
          onKeyDown={(e) => {
            const to: Record<string, number> = { ArrowLeft: selected - 1, ArrowDown: selected - 1, ArrowRight: selected + 1, ArrowUp: selected + 1, Home: 0, End: n - 1, PageUp: selected + 4, PageDown: selected - 4 };
            if (!(e.key in to)) return;
            e.preventDefault();
            choose(to[e.key]);
          }}
          onPointerEnter={(e) => e.pointerType === "mouse" && setEngaged(true)}
          onPointerMove={(e) => {
            if (e.pointerType === "mouse" || e.currentTarget.hasPointerCapture(e.pointerId)) point(e);
          }}
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            setEngaged(true);
            point(e);
          }}
          onPointerLeave={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) return;
            setEngaged(false);
            // Back to the latest quarter, the figure the card is about.
            if (e.pointerType === "mouse") setCursor(actual);
          }}
        >
          {graphic.ticks.map((t) => (
            <span key={t} aria-hidden="true" className="trend-ribbon__guide" data-zero={t === 0 ? "" : undefined} style={{ top: `${graphic.y(t)}%` }} />
          ))}
          <svg aria-hidden="true" className="trend-ribbon__curve" viewBox="0 0 1000 100" preserveAspectRatio="none" fill="none">
            <defs>
              <linearGradient id={`${id}-line`} x1="0" x2="0" y1="0" y2="100" gradientUnits="userSpaceOnUse">
                <stop offset={`${zero}%`} style={{ stopColor: "var(--color-data)" }} />
                <stop offset={`${zero}%`} style={{ stopColor: "var(--color-data-2)" }} />
              </linearGradient>
              <linearGradient id={`${id}-fill`} x1="0" x2="0" y1="0" y2="100" gradientUnits="userSpaceOnUse">
                <stop offset="0%" style={{ stopColor: "var(--color-data)", stopOpacity: 0.32 }} />
                <stop offset={`${zero}%`} style={{ stopColor: "var(--color-data)", stopOpacity: 0.02 }} />
                <stop offset={`${zero}%`} style={{ stopColor: "var(--color-data-2)", stopOpacity: 0.02 }} />
                <stop offset="100%" style={{ stopColor: "var(--color-data-2)", stopOpacity: 0.3 }} />
              </linearGradient>
            </defs>
            <path d={line} className="trend-ribbon__stroke" stroke="var(--color-line-2)" />
            {forecast.length ? <path d={graphic.path(actual, n - 1)} className="trend-ribbon__stroke" stroke="var(--color-data-2)" strokeDasharray="4 6" /> : null}
          </svg>
          {/* Coloured up to the point. Its own svg, so the clip is measured across the whole plot. */}
          <svg
            aria-hidden="true"
            className="trend-ribbon__curve"
            viewBox="0 0 1000 100"
            preserveAspectRatio="none"
            fill="none"
            style={{ clipPath: "inset(-10% calc(100% - var(--tr-x)) -10% -1%)" }}
          >
            <path d={`${line}L${actual * graphic.step} ${zero}L0 ${zero}Z`} fill={`url(#${id}-fill)`} />
            <path d={line} className="trend-ribbon__stroke" stroke={stroke} />
          </svg>
          {target === undefined ? null : <span aria-hidden="true" className="trend-ribbon__target" style={{ top: `${graphic.y(target)}%` }} />}
          <span className="trend-ribbon__hairline" aria-hidden="true" />
          <span className="trend-ribbon__point" aria-hidden="true" />
          {[...new Set([0, Math.floor((n - 1) / 2), n - 1])].map((i) => {
            const at = n === 1 ? 0.5 : i / (n - 1);
            return (
              <span key={i} data-tick={at} aria-hidden="true" className="trend-ribbon__tick" style={{ left: `${at * 100}%`, transform: `translateX(-${at * 100}%)` }}>
                {data[i].period}
              </span>
            );
          })}
          <span data-stamp="" aria-hidden="true" className="trend-ribbon__stamp">
            {current.period}
          </span>
        </div>
      </div>
    </div>
  );
}
