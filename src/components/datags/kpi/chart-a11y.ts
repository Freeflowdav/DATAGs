/*
  Review switch (v2), items 2.2 and 2.3: text alternatives that say what a chart shows, and the same data as a table.

  describeTrend() writes the sentence a screen reader hears for a chart: the direction over the whole range, the
  change, the high and low, and one takeaway (against the target where there is one). chartTable() gives the
  numbers behind the chart, for "View as table".
*/
import type { BreakdownSlice, MetricDTO, SeriesPoint } from "@/data/mock/kpi-api";

/** What the chart compares against, from the metric chart's spec. */
export interface TrendSpec {
  band?: { y1: number; y2: number; at: number; label: string };
  target?: { value: number; label: string; display?: string };
}

/** One decimal, or two under 1 so small values (₹0.04 L) don't read as zero. */
const round = (n: number) => (Math.abs(n) < 1 ? Math.round(n * 100) / 100 : Math.round(n * 10) / 10);

/**
  How a series' unit reads in a sentence. Short units sit on each value ("₹3 L", "64%", "41 days"). Wordy ones
  ("Hires each quarter", the "EBITDA" in "₹ K EBITDA") are said once, after the metric's name, so values read
  "from 1 to 3" and not "from 1 Hires each quarter to 3 Hires each quarter".
*/
function unitParts(unit: string, decimals?: number): { fmt: (v: number) => string; lead: string } {
  const u = unit.trim();
  // With decimals set (a table column), every value gets the same number of places.
  const abs = (v: number) =>
    decimals === undefined
      ? Math.abs(round(v)).toLocaleString("en-IN")
      : Math.abs(v).toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  const num = (v: number) => `${v < 0 ? "−" : ""}${abs(v)}`;
  if (u === "%") return { fmt: (v) => `${num(v)}%`, lead: "" };
  const money = /^₹\s?(L|K|Cr)\b\s*(.*)$/.exec(u);
  if (money) {
    const rest = money[2].trim();
    const perYear = rest === "/ yr";
    const scale = (v: number) => `${v < 0 ? "−" : ""}₹${abs(v)} ${money[1]}${perYear ? " a year" : ""}`;
    return { fmt: scale, lead: rest && !perYear ? rest : "" };
  }
  if (/^[a-z]+$/.test(u)) return { fmt: (v) => `${num(v)} ${u}`, lead: "" };
  return { fmt: num, lead: u ? u.charAt(0).toLowerCase() + u.slice(1) : "" };
}

/** A value in the series' own unit: "₹3.2 L", "64%", "41 days", "−₹12 K". */
export function formatValue(v: number, unit: string, decimals?: number) {
  return unitParts(unit, decimals).fmt(v);
}

/** Places for a table column: whole numbers stay whole; otherwise 1, or 2 when any value is under 1. */
function columnDecimals(values: number[]) {
  if (values.every((v) => Number.isInteger(v))) return 0;
  return values.some((v) => v !== 0 && Math.abs(v) < 1) ? 2 : 1;
}

/** Up, down or flat, judged on the change against the range of the values, so noise doesn't read as a trend. */
function direction(s: SeriesPoint[]) {
  const first = s[0]!.value;
  const last = s[s.length - 1]!.value;
  const values = s.map((p) => p.value);
  const spread = Math.max(...values) - Math.min(...values) || Math.abs(first) || 1;
  const delta = last - first;
  if (Math.abs(delta) < spread * 0.1) return "held steady";
  return delta > 0 ? "rose" : "fell";
}

function extremes(s: SeriesPoint[]) {
  let hi = s[0]!;
  let lo = s[0]!;
  for (const p of s) {
    if (p.value > hi.value) hi = p;
    if (p.value < lo.value) lo = p;
  }
  return { hi, lo };
}

function seriesTakeaway(metric: MetricDTO, spec: TrendSpec) {
  const s = metric.series;
  const last = s[s.length - 1]!;
  const unit = metric.seriesUnit;
  if (spec.band) {
    const inside = last.value >= spec.band.y1 && last.value <= spec.band.y2;
    const quartersIn = s.filter((p) => p.value >= spec.band!.y1 && p.value <= spec.band!.y2).length;
    if (inside) return `The latest quarter is inside the target (${spec.band.label.replace(/^Target:\s*/i, "")}), as were ${quartersIn} of ${s.length} quarters.`;
    const gap = Math.abs(last.value - spec.band.at);
    return `The latest quarter is ${formatValue(gap, unit)} short of the target (${spec.band.label.replace(/^Target:\s*/i, "")}).`;
  }
  if (spec.target) {
    // Name the target as the chart's key does ("₹15 L a year"), not as a rounded quarterly figure.
    const t = spec.target.label.replace(/^Target( pace)?:\s*/i, "") || formatValue(spec.target.value, unit);
    const above = s.filter((p) => p.value >= spec.target!.value).length;
    if (last.value >= spec.target.value) return `The latest quarter beat the target pace (${t}); ${above} of ${s.length} quarters did.`;
    return above
      ? `The latest quarter is below the target pace (${t}); ${above} of ${s.length} quarters reached it.`
      : `No quarter has reached the target pace (${t}) yet.`;
  }
  const below = s.filter((p) => p.value < 0).length;
  if (below > 0) {
    return last.value >= 0
      ? `${below} of ${s.length} quarters were below zero; the latest is above it.`
      : `${below} of ${s.length} quarters were below zero, including the latest.`;
  }
  if (metric.peer) return `The cohort median is ${metric.peer.display}.`;
  return "";
}

function breakdownSentence(metric: MetricDTO, slices: BreakdownSlice[], spec: TrendSpec) {
  const pct = (b: BreakdownSlice) => (b.maxValue === 100 ? `${b.value}%` : `${b.value} of ${b.maxValue}`);
  const parts = slices.map((b) => `${b.label} ${pct(b)}`).join(", ");
  // The headline slice is the last one (the ring writes it in its centre). Slices can be cumulative (top 3, top 5),
  // so no "largest" claim is made across them.
  const head = slices[slices.length - 1]!;
  if (!spec.target) return `${metric.name}: ${parts}.`;
  const limit = (spec.target.display ?? `${spec.target.value}%`).replace(/^./, (c) => c.toLowerCase());
  const verdict = head.value < spec.target.value ? "inside" : "over";
  return `${metric.name}: ${parts}. ${head.label} is ${verdict} the target (${limit}).`;
}

/** The sentence a screen reader hears for the chart (v2). */
export function describeTrend(metric: MetricDTO, spec: TrendSpec): string | null {
  const s = metric.series;
  if (metric.flow?.length) {
    const active = metric.flow.filter((f) => f.stayed + f.left > 0);
    const left = active.reduce((n, f) => n + f.left, 0);
    const worst = [...active].sort((a, b) => b.left - a.left)[0];
    return left
      ? `${metric.name}: ${left} ${left === 1 ? "person" : "people"} left across ${active.length} quarters; the most in one quarter was ${worst!.left}, in ${worst!.period}.`
      : `${metric.name}: nobody left in ${active.length} quarters.`;
  }
  if (s.length > 1) {
    const first = s[0]!;
    const last = s[s.length - 1]!;
    const { hi, lo } = extremes(s);
    const unit = metric.seriesUnit;
    const dir = direction(s);
    const change = last.value - first.value;
    // A change in a percentage is in points: 8% to 63% is up 55 points, not 55%.
    const delta = unit.trim() === "%" ? `${round(Math.abs(change))} points` : formatValue(Math.abs(change), unit);
    const changeText = dir === "held steady" ? `around ${formatValue(last.value, unit)}` : `from ${formatValue(first.value, unit)} to ${formatValue(last.value, unit)}, ${change > 0 ? "up" : "down"} ${delta}`;
    // The high and low only when they say something the first and last values don't.
    const plainRun = (hi === last && lo === first) || (hi === first && lo === last);
    const range = plainRun ? "" : ` High ${formatValue(hi.value, unit)} in ${hi.period}, low ${formatValue(lo.value, unit)} in ${lo.period}.`;
    const takeaway = seriesTakeaway(metric, spec);
    const lead = unitParts(unit).lead;
    return `${metric.name}${lead ? ` (${lead})` : ""}, ${first.period} to ${last.period}: ${dir} ${changeText}.${range}${takeaway ? ` ${takeaway}` : ""}`;
  }
  if (metric.breakdown?.length) return breakdownSentence(metric, metric.breakdown, spec);
  return null;
}

export interface ChartTable {
  caption: string;
  head: string[];
  rows: string[][];
  /** Columns to align right (numbers). */
  numeric: number[];
}

/** The numbers behind the chart, for "View as table" (v2). */
export function chartTable(metric: MetricDTO): ChartTable | null {
  const unit = metric.seriesUnit;
  if (metric.founderFit) {
    const f = metric.founderFit;
    return {
      caption: `${metric.name}: years in each skill the company needs`,
      head: ["Skill", ...f.founders.map((x) => x.name), "Points"],
      rows: f.skills.map((sk) => [sk.name, ...sk.months.map((m) => (m ? `${round(m / 12)} yrs` : "None")), `${sk.points} of ${sk.maxPoints}`]),
      numeric: [...f.founders.map((_, i) => i + 1), f.founders.length + 1],
    };
  }
  if (metric.criticalSkills?.length) {
    return {
      caption: `${metric.name}: critical skills and who has them`,
      head: ["Skill", "Core", "Covered by"],
      rows: metric.criticalSkills.map((c) => [c.name, c.core ? "Yes" : "No", c.covered && c.by ? `${c.by.name}, ${round(c.by.months / 12)} yrs` : "Not covered"]),
      numeric: [],
    };
  }
  if (metric.departments?.length) {
    return {
      caption: `${metric.name}: departments, latest quarter`,
      head: ["Department", "Critical", "Covered", "Since"],
      rows: metric.departments.map((d) => [d.name, d.critical ? "Yes" : "No", d.covered[d.covered.length - 1] ? "Yes" : "No", d.since ?? "Always"]),
      numeric: [],
    };
  }
  if (metric.flow?.length) {
    return {
      caption: `${metric.name}: people at the start of each quarter`,
      head: ["Quarter", "Stayed", "Left"],
      rows: metric.flow.map((f) => [f.period, String(f.stayed), String(f.left)]),
      numeric: [1, 2],
    };
  }
  if (metric.series.length) {
    const all = [...metric.series, ...(metric.forecast ?? [])].map((p) => p.value);
    const d = columnDecimals(all);
    const f = (v: number) => formatValue(v, unit, d);
    const rows = metric.series.map((p, i) => {
      const prev = metric.series[i - 1];
      const change = prev ? Math.round((p.value - prev.value) * 10 ** d) / 10 ** d : null;
      return [p.period, f(p.value), change === null ? "" : `${change > 0 ? "+" : change < 0 ? "−" : ""}${f(Math.abs(change))}`];
    });
    const forecast = (metric.forecast ?? []).map((p) => [`${p.period} (projected)`, f(p.value), ""]);
    const lead = unitParts(unit).lead;
    return { caption: `${metric.name}, ${unit}, by quarter`, head: ["Quarter", lead ? `${metric.name} (${lead})` : metric.name, "Change on the quarter before"], rows: [...rows, ...forecast], numeric: [1, 2] };
  }
  if (metric.breakdown?.length) {
    return {
      caption: metric.breakdownTitle ? `${metric.name}: ${metric.breakdownTitle}` : `${metric.name}: breakdown`,
      head: ["Part", "Share"],
      rows: metric.breakdown.map((b) => [b.label, b.maxValue === 100 ? `${b.value}%` : `${b.value} of ${b.maxValue}`]),
      numeric: [1],
    };
  }
  return null;
}
