// Charts: the small graphics on metric cards, and the KPI charts (line, area, ring, gauge) with their tooltip,
// legend and reference band. The app draws them with visx; here each one is static inline SVG plus CSS.
//
// Plot geometry (line and area charts): a 592 x 141 viewBox, the plot inside margins of 14 top, 10 right, 28 bottom,
// 10 left, so x runs 10 to 582 and y 14 to 113. Twelve quarters, Q1 FY23 to Q4 FY25, sit 52 apart.
// Classes other components compose: .dg-chart-frame, .dg-chart-axis, .dg-stop--* (line chart), .dg-chart-legend,
// .dg-chart-tooltip, .dg-chart-cursor, .dg-chart-datepill (tooltip and legend), .dg-reference-area__line.

/* Quarterly series from src/data/mock/kpi-api.ts, as points in the plot (straight segments between quarters). */
// Margins: 8, 10, 13, 17, 60, 66, 71, 73, 68, 66, 64, 63 % on a 0 to 80.3 scale
const GM = "M10,103.1 L62,100.7 L114,97 L166,92 L218,39 L270,31.6 L322,25.5 L374,23 L426,29.2 L478,31.6 L530,34.1 L582,35.3";
// Cash conversion: 62 down to 38 days in steps of 2 or 3, on a 0 to 68.2 scale
const CCC = "M10,23 L62,25.9 L114,30.3 L166,34.6 L218,37.5 L270,40.4 L322,43.3 L374,46.2 L426,49.1 L478,52 L530,54.9 L582,57.8";
// Safety margin: -70, -58, -45, -30, -5, 2, 4, 6, 3, 4, 5, 4 % on a -73.8 to 9.8 scale; zero sits at y 25.6
const SAFE = "M10,108.5 L62,94.3 L114,78.9 L166,61.1 L218,31.5 L270,23.2 L322,20.9 L374,18.5 L426,22.1 L478,20.9 L530,19.7 L582,20.9";
// Growth on track: 16 quarter slots (12 actual, 4 ahead) 38.1 apart, 0 to 19.14 scale, no axis so the plot runs to y 131
const GROWTH = "M10,130.4 L48.1,130.4 L86.3,129.8 L124.4,128.6 L162.5,109 L200.7,99.2 L238.8,91.9 L276.9,79.7 L315.1,82.1 L353.2,74.8 L391.3,67.4 L429.5,57.6";
const FORECAST = "M429.5,57.6 L467.6,50.3 L505.7,42.4 L543.9,33.8 L582,24.6";

/* Six of the twelve quarter labels, at their quarters (x / 592). */
const AXIS = String.raw`<div class="dg-chart-axis" aria-hidden="true">
      <span style="left:1.7%">Q1 FY23</span><span style="left:19.3%">Q3 FY23</span><span style="left:36.8%">Q1 FY24</span><span style="left:63.2%">Q4 FY24</span><span style="left:80.7%">Q2 FY25</span><span style="left:98.3%">Q4 FY25</span>
    </div>`;

/* The violet line's paint: faded over the outer 15% at each end, and the blur behind it for the glow. */
const lineDefs = (id) => String.raw`<linearGradient id="${id}-fade" gradientUnits="userSpaceOnUse" x1="10" x2="582" y1="0" y2="0">
          <stop offset="0" class="dg-stop--primary" stop-opacity="0"/>
          <stop offset=".15" class="dg-stop--primary"/>
          <stop offset=".85" class="dg-stop--primary"/>
          <stop offset="1" class="dg-stop--primary" stop-opacity="0"/>
        </linearGradient>
        <filter id="${id}-blur" filterUnits="userSpaceOnUse" x="-20" y="-20" width="632" height="181"><feGaussianBlur stdDeviation="5"/></filter>`;
const crossDefs = (id) => String.raw`<linearGradient id="${id}-cross" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="14" y2="113">
          <stop offset="0" class="dg-stop--strong" stop-opacity="0"/>
          <stop offset=".1" class="dg-stop--strong"/>
          <stop offset=".9" class="dg-stop--strong"/>
          <stop offset="1" class="dg-stop--strong" stop-opacity="0"/>
        </linearGradient>`;
const zoneDefs = (id) => String.raw`<linearGradient id="${id}-zone" gradientUnits="userSpaceOnUse" x1="10" x2="582" y1="0" y2="0">
          <stop offset="0" class="dg-stop--zone" stop-opacity="0"/>
          <stop offset=".1" class="dg-stop--zone" stop-opacity=".85"/>
          <stop offset=".9" class="dg-stop--zone" stop-opacity=".85"/>
          <stop offset="1" class="dg-stop--zone" stop-opacity="0"/>
        </linearGradient>`;
const marginsLine = (id) => String.raw`<path class="dg-line-chart__glow" d="${GM}" stroke="url(#${id}-fade)" filter="url(#${id}-blur)"/>
      <path class="dg-line-chart__line" d="${GM}" stroke="url(#${id}-fade)"/>`;
const cursorAt = (id, x, y) => String.raw`<g class="dg-chart-cursor" transform="translate(${x} 0)">
        <line class="dg-chart-cursor__line" x1="0" x2="0" y1="14" y2="113" stroke="url(#${id}-cross)"/>
        <circle class="dg-chart-cursor__halo" cx="0" cy="${y}" r="13"/>
        <circle class="dg-chart-cursor__dot" cx="0" cy="${y}" r="5"/>
      </g>`;

const MARGINS_LABEL = "Margins by quarter, Q1 FY23 to Q4 FY25: up from 8% to a peak of 73% in Q4 FY24, then easing to 63%.";
const MARGINS_POINTS = String.raw`[[10,103.1,"Q1 FY23","8%"],[62,100.7,"Q2 FY23","10%"],[114,97,"Q3 FY23","13%"],[166,92,"Q4 FY23","17%"],[218,39,"Q1 FY24","60%"],[270,31.6,"Q2 FY24","66%"],[322,25.5,"Q3 FY24","71%"],[374,23,"Q4 FY24","73%"],[426,29.2,"Q1 FY25","68%"],[478,31.6,"Q2 FY25","66%"],[530,34.1,"Q3 FY25","64%"],[582,35.3,"Q4 FY25","63%"]]`;

/* The loading skeleton line from metric-chart.tsx, scaled to the plot. */
const SKELETON = "M0,90 C59.2,86 103.6,72 162.8,74 S266.4,52 325.6,56 S444,34 503.2,38 S562.4,26 592,24";
const SKELETON_TICKS = String.raw`<div class="dg-chart-frame__ticks" aria-hidden="true">
      <span class="dg-skeleton" style="width:32px;height:8px"></span><span class="dg-skeleton" style="width:32px;height:8px"></span><span class="dg-skeleton" style="width:32px;height:8px"></span><span class="dg-skeleton" style="width:32px;height:8px"></span><span class="dg-skeleton" style="width:32px;height:8px"></span><span class="dg-skeleton" style="width:32px;height:8px"></span>
    </div>`;

/* Ring chart: Customer concentration (sample data), 136px, three rings 5.45 wide, 40% target ticked on the outer ring. */
const RING_SVG = (id, hover = "") => String.raw`<svg class="dg-ring-chart__svg" viewBox="0 0 136 136">
        <defs>
          <linearGradient id="${id}-glow" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" class="dg-stop--deep"/><stop offset=".55" class="dg-stop--primary"/><stop offset="1" class="dg-stop--muted"/>
          </linearGradient>
        </defs>
        <g class="dg-ring-chart__ring">
          <circle class="dg-ring-chart__track" cx="68" cy="68" r="39.1"/>
          <circle class="dg-ring-chart__value dg-ring-chart__value--ghost" cx="68" cy="68" r="39.1" pathLength="100" stroke-dasharray="18 100" transform="rotate(180 68 68)"/>
        </g>
        <g class="dg-ring-chart__ring${hover}">
          <circle class="dg-ring-chart__track" cx="68" cy="68" r="48.2"/>
          <circle class="dg-ring-chart__value dg-ring-chart__value--ghost" cx="68" cy="68" r="48.2" pathLength="100" stroke-dasharray="34 100" transform="rotate(180 68 68)"/>
        </g>
        <g class="dg-ring-chart__ring">
          <circle class="dg-ring-chart__track" cx="68" cy="68" r="57.3"/>
          <circle class="dg-ring-chart__value" cx="68" cy="68" r="57.3" pathLength="100" stroke-dasharray="46 100" transform="rotate(180 68 68)" stroke="url(#${id}-glow)"/>
        </g>
        <line class="dg-ring-chart__target-halo" x1="109.7" y1="37.7" x2="119" y2="31"/>
        <line class="dg-ring-chart__target" x1="109.7" y1="37.7" x2="119" y2="31"/>
      </svg>`;
const RING_LIST = String.raw`<ul class="dg-chart-legend dg-chart-legend--list" aria-hidden="true">
      <li class="dg-chart-legend__item"><span class="dg-chart-legend__mark dg-chart-legend__mark--dot-ghost"></span><span class="dg-chart-legend__label">Largest customer</span><span class="dg-chart-legend__value">18%</span></li>
      <li class="dg-chart-legend__item"><span class="dg-chart-legend__mark dg-chart-legend__mark--dot-ghost"></span><span class="dg-chart-legend__label">Top 3</span><span class="dg-chart-legend__value">34%</span></li>
      <li class="dg-chart-legend__item"><span class="dg-chart-legend__mark dg-chart-legend__mark--dot-glow"></span><span class="dg-chart-legend__label">Top 5</span><span class="dg-chart-legend__value">46%</span></li>
      <li class="dg-chart-legend__item"><span class="dg-chart-legend__mark dg-chart-legend__mark--tick"></span><span class="dg-chart-legend__label">Target</span><span class="dg-chart-legend__value dg-chart-legend__value--target">Under 40%</span></li>
    </ul>`;
const RING_LABEL = "Customer concentration, sample data: the largest customer brings 18% of revenue, the top 3 bring 34% and the top 5 bring 46%, over the 40% target.";

/* Gauge: 44 notches over 270 degrees, drawn as a dashed arc (3.24 degree notch, 2.945 degree gap). */
const GAUGE_TRACK = String.raw`<path class="dg-gauge__track" d="M83.5 179.9 A93.4 93.4 0 1 1 216.5 179.9" pathLength="269.19"/>`;

/* Score donut markup: r=15.9155 makes the circumference 100, so the dash offset is 100 minus the score. */
function donutHtml(score, name) {
  const empty = score == null;
  const label = empty ? `${name}, not scored` : `${name}, ${score} out of 100`;
  return `<div class="dg-donut-tile">
  <span class="dg-donut${empty ? " dg-donut--empty" : ""}" role="img" aria-label="${label}">
    <svg viewBox="0 0 36 36" aria-hidden="true"><circle class="dg-donut__track" cx="18" cy="18" r="15.9155"/>${empty ? "" : `<circle class="dg-donut__fill" cx="18" cy="18" r="15.9155" style="stroke-dashoffset:${100 - score}"/>`}</svg>
    <span class="dg-donut__value">${empty ? "–" : score}</span>
  </span>
  <span><span class="dg-donut-tile__name">${name}</span>${empty ? `<br><span class="dg-donut-tile__note">Not scored</span>` : ""}</span>
</div>`;
}

export default {
  id: "charts",
  name: "Charts",
  intro:
    "Data is always violet, so a number looks the same wherever it appears. Coral marks only a target, a goal, a loss or an overshoot, and every chart sits on the same pale ground with its key in words underneath.",
  components: [
    /* -------------------------------------------------------------------------------------------- Sparkline */
    {
      id: "sparkline",
      name: "Sparkline",
      summary: "A metric's quarterly series in a 112 by 36 box, scaled to its own range, with the latest quarter marked.",
      source: "src/components/datags/metrics/graphics.tsx (Sparkline) · metrics/metric-card.tsx",
      guidelines: [
        "Sits in a metric card's summary row, so a minimised card still shows its trend. The range goes under it in 10px text.",
        "Each line is scaled to its own lowest and highest quarter: it shows the shape, never a comparison between metrics.",
        "Sample data draws dashed and paler, with the word sample after the range.",
        "With fewer than two quarters the app leaves the slot empty. Where the column must keep its width, use the dashed rule.",
      ],
      a11y: [
        "Decorative: the value and change sit beside it in text, so the SVG is aria-hidden.",
        "The range text stays visible; the wrapper's title repeats it for pointer users.",
      ],
      stage: "surface",
      css: String.raw`.dg-trend {
  display: inline-flex;
  flex-direction: column;
  align-items: flex-end;
  gap: var(--space-1);
  font-family: var(--font-sans);
}
.dg-trend__span {
  color: var(--color-text-tertiary);
  font-size: var(--text-2xs);
  line-height: 1;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
/* No series yet: the dashed rule of an unscored score, centred where the line would be */
.dg-trend__none {
  display: block;
  width: 112px;
  height: 2px;
  margin: 17px 0;
  border-radius: var(--radius-full);
  background: repeating-linear-gradient(90deg, var(--color-border-strong) 0 4px, transparent 4px 8px);
}

.dg-sparkline { display: block; width: 112px; height: 36px; overflow: visible; }
.dg-sparkline__line {
  fill: none;
  stroke: var(--color-primary);
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 1; /* with pathLength="1": one dash the length of the line, for the draw-in */
  animation: dg-sparkline-draw 0.9s var(--ease-out) both;
}
@keyframes dg-sparkline-draw { from { stroke-dashoffset: 1; } }
.dg-sparkline__halo { fill: var(--color-primary); opacity: 0.14; }
.dg-sparkline__dot { fill: var(--color-bg-surface); stroke: var(--color-primary); stroke-width: 1.75; }

/* Sample data: dashed and paler, drawn at once */
.dg-sparkline--sample .dg-sparkline__line { stroke: var(--color-primary-border); stroke-dasharray: 3 3; animation: none; }`,
      examples: [
        {
          name: "Rising",
          note: "Adjusted revenue, ₹0.02 L to ₹3.0 L a quarter.",
          width: 200,
          html: String.raw`<span class="dg-trend" title="Q1 FY23 to Q4 FY25">
  <svg class="dg-sparkline" viewBox="0 0 112 36" aria-hidden="true">
    <defs>
      <linearGradient id="dg-ex-spark-ar" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" class="dg-stop--primary" stop-opacity=".16"/><stop offset="1" class="dg-stop--primary" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <path d="M4,32 L13.5,31.9 L22.9,31.6 L32.4,31.3 L41.8,23.7 L51.3,20 L60.7,17.2 L70.2,12.5 L79.6,13.4 L89.1,10.6 L98.5,7.8 L108,4 L108,36 L4,36 Z" fill="url(#dg-ex-spark-ar)"/>
    <path class="dg-sparkline__line" d="M4,32 L13.5,31.9 L22.9,31.6 L32.4,31.3 L41.8,23.7 L51.3,20 L60.7,17.2 L70.2,12.5 L79.6,13.4 L89.1,10.6 L98.5,7.8 L108,4" pathLength="1"/>
    <circle class="dg-sparkline__halo" cx="108" cy="4" r="5.5"/>
    <circle class="dg-sparkline__dot" cx="108" cy="4" r="2.75"/>
  </svg>
  <span class="dg-trend__span">Q1 FY23 to Q4 FY25</span>
</span>`,
        },
        {
          name: "Falling",
          note: "Cash conversion, 62 days down to 38. Falling is good here; the line only shows the shape.",
          width: 200,
          html: String.raw`<span class="dg-trend" title="Q1 FY23 to Q4 FY25">
  <svg class="dg-sparkline" viewBox="0 0 112 36" aria-hidden="true">
    <defs>
      <linearGradient id="dg-ex-spark-ccc" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" class="dg-stop--primary" stop-opacity=".16"/><stop offset="1" class="dg-stop--primary" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <path d="M4,4 L13.5,6.3 L22.9,9.8 L32.4,13.3 L41.8,15.7 L51.3,18 L60.7,20.3 L70.2,22.7 L79.6,25 L89.1,27.3 L98.5,29.7 L108,32 L108,36 L4,36 Z" fill="url(#dg-ex-spark-ccc)"/>
    <path class="dg-sparkline__line" d="M4,4 L13.5,6.3 L22.9,9.8 L32.4,13.3 L41.8,15.7 L51.3,18 L60.7,20.3 L70.2,22.7 L79.6,25 L89.1,27.3 L98.5,29.7 L108,32" pathLength="1"/>
    <circle class="dg-sparkline__halo" cx="108" cy="32" r="5.5"/>
    <circle class="dg-sparkline__dot" cx="108" cy="32" r="2.75"/>
  </svg>
  <span class="dg-trend__span">Q1 FY23 to Q4 FY25</span>
</span>`,
        },
        {
          name: "Sample data",
          note: "Growth on track: illustrative numbers until four years of filings are in.",
          width: 200,
          html: String.raw`<span class="dg-trend" title="Q1 FY23 to Q4 FY25 · sample data">
  <svg class="dg-sparkline dg-sparkline--sample" viewBox="0 0 112 36" aria-hidden="true">
    <defs>
      <linearGradient id="dg-ex-spark-growth" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" class="dg-stop--primary" stop-opacity=".16"/><stop offset="1" class="dg-stop--primary" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <path d="M4,32 L13.5,32 L22.9,31.8 L32.4,31.3 L41.8,23.8 L51.3,20 L60.7,17.2 L70.2,12.5 L79.6,13.4 L89.1,10.6 L98.5,7.8 L108,4 L108,36 L4,36 Z" fill="url(#dg-ex-spark-growth)"/>
    <path class="dg-sparkline__line" d="M4,32 L13.5,32 L22.9,31.8 L32.4,31.3 L41.8,23.8 L51.3,20 L60.7,17.2 L70.2,12.5 L79.6,13.4 L89.1,10.6 L98.5,7.8 L108,4"/>
    <circle class="dg-sparkline__halo" cx="108" cy="4" r="5.5"/>
    <circle class="dg-sparkline__dot" cx="108" cy="4" r="2.75"/>
  </svg>
  <span class="dg-trend__span">Q1 FY23 to Q4 FY25 · sample</span>
</span>`,
        },
        {
          name: "No data yet",
          note: "Fewer than two quarters. Only where the column must keep its width; otherwise leave the slot empty.",
          width: 200,
          html: String.raw`<span class="dg-trend">
  <span class="dg-trend__none" aria-hidden="true"></span>
  <span class="dg-trend__span">No quarters yet</span>
</span>`,
        },
      ],
    },

    /* -------------------------------------------------------------------------------------------- Mini bars */
    {
      id: "mini-bars",
      name: "Mini bars",
      summary: "A breakdown metric's slices as thin bars, each its share of its own maximum; the headline slice in full violet.",
      source: "src/components/datags/metrics/graphics.tsx (MiniBars)",
      guidelines: [
        "For a metric with a breakdown and no series, in the same slot as the sparkline. Four bars at most.",
        "Bars are not stacked: slices can overlap (Top 3 includes the largest customer), so each runs from zero.",
        "The last slice, the one the full chart writes in its centre, is violet; the others are pale violet.",
        "With no breakdown yet, show the dashed rule from the sparkline and say so under it.",
      ],
      a11y: ["Decorative next to the same numbers in text: aria-hidden."],
      stage: "surface",
      css: String.raw`.dg-mini-bars { display: flex; flex-direction: column; gap: 5px; width: 112px; }
.dg-mini-bars__track {
  position: relative;
  display: block;
  height: 5px;
  overflow: hidden;
  border-radius: var(--radius-full);
  background: var(--color-hairline);
}
.dg-mini-bars__fill {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  border-radius: var(--radius-full);
  background: var(--color-primary-muted);
}
.dg-mini-bars__fill--key { background: var(--color-primary); }`,
      examples: [
        {
          name: "Default",
          note: "Customer concentration: largest customer 18%, top 3 34%, top 5 46%.",
          width: 200,
          html: String.raw`<span class="dg-trend" title="Breakdown · sample data">
  <span class="dg-mini-bars" aria-hidden="true">
    <span class="dg-mini-bars__track"><span class="dg-mini-bars__fill" style="width:18%"></span></span>
    <span class="dg-mini-bars__track"><span class="dg-mini-bars__fill" style="width:34%"></span></span>
    <span class="dg-mini-bars__track"><span class="dg-mini-bars__fill dg-mini-bars__fill--key" style="width:46%"></span></span>
  </span>
  <span class="dg-trend__span">Breakdown · sample</span>
</span>`,
        },
        {
          name: "Counts out of a total",
          note: "Critical skills a founder has, 2 of 2: a full bar.",
          width: 200,
          html: String.raw`<span class="dg-trend" title="Breakdown · sample data">
  <span class="dg-mini-bars" aria-hidden="true">
    <span class="dg-mini-bars__track"><span class="dg-mini-bars__fill dg-mini-bars__fill--key" style="width:100%"></span></span>
  </span>
  <span class="dg-trend__span">Breakdown · sample</span>
</span>`,
        },
        {
          name: "No breakdown yet",
          width: 200,
          html: String.raw`<span class="dg-trend">
  <span class="dg-trend__none" aria-hidden="true"></span>
  <span class="dg-trend__span">No breakdown yet</span>
</span>`,
        },
      ],
    },

    /* -------------------------------------------------------------------------------------------- Score bar */
    {
      id: "score-bar",
      name: "Score bar",
      summary: "A 0 to 100 score as a 6px bar that fills from pale to full violet, next to the score in numbers.",
      source: "src/components/datags/metrics/graphics.tsx (ScoreBar) · pages/MetricsLibrary.tsx",
      guidelines: [
        "Always beside the score written out (92/100). The bar shows how full; the number says how much.",
        "It fills from empty when it scrolls into view, in 0.8 seconds.",
        "Not scored: the words Not scored, a dashed bar, and why underneath (waiting for data, or shown for context).",
        "The group tile composes the hue tile (dg-hue-tile) for its icon.",
      ],
      a11y: ["The bar is aria-hidden; the score text carries the value."],
      stage: "surface",
      css: String.raw`.dg-score-bar {
  position: relative;
  display: block;
  width: 100%;
  height: 6px;
  overflow: hidden;
  border-radius: var(--radius-full);
  background: var(--color-hairline);
}
.dg-score-bar__fill {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  border-radius: var(--radius-full);
  background: linear-gradient(90deg, var(--color-primary-muted), var(--color-primary));
  animation: dg-score-bar-grow 0.8s var(--ease-out) both;
}
@keyframes dg-score-bar-grow { from { width: 0; } }
.dg-score-bar--none { background: repeating-linear-gradient(90deg, var(--color-border-strong) 0 4px, transparent 4px 8px); }`,
      examples: [
        {
          name: "Default",
          width: 240,
          html: String.raw`<span class="dg-score-bar" aria-hidden="true"><span class="dg-score-bar__fill" style="width:92%"></span></span>`,
        },
        {
          name: "In a metric's facts",
          note: "Adjusted revenue scores 92. The bar is 80px wide here.",
          width: 240,
          html: String.raw`<dl style="margin:0;font-family:var(--font-sans)">
  <dt style="font-size:11px;color:var(--color-text-tertiary)">Score</dt>
  <dd style="display:flex;align-items:center;gap:10px;margin:2px 0 0;font-size:13px;font-weight:500;color:var(--color-text)">
    <span class="dg-tabular">92/100</span>
    <span class="dg-score-bar" style="width:80px" aria-hidden="true"><span class="dg-score-bar__fill" style="width:92%"></span></span>
  </dd>
</dl>`,
        },
        {
          name: "Group tile",
          note: "Cash & liquidity: Burn 93 and Cash conversion 60 average to 77.",
          width: 260,
          html: String.raw`<div style="display:flex;flex-direction:column;gap:12px;padding:16px;border:1px solid var(--color-border);border-radius:18px;font-family:var(--font-sans)">
  <span style="display:flex;align-items:center;gap:10px">
    <span class="dg-hue-tile dg-hue-tile--sm dg-hue-tile--peach" aria-hidden="true">{{icon:Wallet}}</span>
    <span style="font-size:13px;font-weight:500;color:var(--color-text)">Cash &amp; liquidity</span>
  </span>
  <span style="display:flex;flex-direction:column;gap:8px">
    <span class="dg-tabular" style="font-size:22px;font-weight:500;line-height:1;letter-spacing:-0.03em;color:var(--color-text)">77<span style="font-size:12px;font-weight:400;letter-spacing:0;color:var(--color-text-tertiary)">/100</span></span>
    <span class="dg-score-bar" aria-hidden="true"><span class="dg-score-bar__fill" style="width:77%"></span></span>
    <span style="font-size:11px;color:var(--color-text-tertiary)">Average of 2 metrics</span>
  </span>
</div>`,
        },
        {
          name: "Not scored",
          note: "Customers: its one metric is waiting for data.",
          width: 260,
          html: String.raw`<div style="display:flex;flex-direction:column;gap:12px;padding:16px;border:1px solid var(--color-border);border-radius:18px;font-family:var(--font-sans)">
  <span style="display:flex;align-items:center;gap:10px">
    <span class="dg-hue-tile dg-hue-tile--sm dg-hue-tile--rose" aria-hidden="true">{{icon:Users}}</span>
    <span style="font-size:13px;font-weight:500;color:var(--color-text)">Customers</span>
  </span>
  <span style="display:flex;flex-direction:column;gap:8px">
    <span style="font-size:15px;font-weight:500;line-height:22px;color:var(--color-text-tertiary)">Not scored</span>
    <span class="dg-score-bar dg-score-bar--none" aria-hidden="true"></span>
    <span style="font-size:11px;color:var(--color-text-tertiary)">1 metric waiting for data</span>
  </span>
</div>`,
        },
      ],
    },

    /* -------------------------------------------------------------------------------------------- Score gauge */
    {
      id: "score-gauge",
      name: "Score gauge",
      summary: "A KPI's score on a half ring, 0 on the left and 100 on the right, with a short ink tick at the target.",
      source: "src/components/datags/metrics/graphics.tsx (ScoreGauge) · pages/MetricsLibrary.tsx",
      guidelines: [
        "For the KPI score at the top of the Metrics page. The overview's notched dial is a different component (Score dial).",
        "The arc fills from pale to full violet; a white knob marks the score and the target tick sits just outside the ring so the knob never hides it.",
        "The target tick is ink, not coral: on this gauge the target is a reference point, and the arc carries the colour.",
        "Write the score under the arc, with /100 in small grey type, and the target in words beside it.",
      ],
      a11y: [
        "The SVG is aria-hidden; the score in text under it and the facts beside it carry the meaning.",
        "The arc sweeps in for 1.1 seconds and the knob follows; both hold still with reduced motion.",
      ],
      stage: "surface",
      css: String.raw`.dg-score-gauge { position: relative; display: inline-block; width: 164px; font-family: var(--font-sans); }
.dg-score-gauge__svg { display: block; width: 164px; height: auto; overflow: visible; }
.dg-score-gauge__track,
.dg-score-gauge__dots,
.dg-score-gauge__value { fill: none; stroke-width: 11; stroke-linecap: round; }
.dg-score-gauge__track { stroke: var(--color-primary-wash); }
.dg-score-gauge__dots { stroke: color-mix(in oklab, var(--color-primary) 10%, transparent); stroke-dasharray: 0.6 4.6; }
.dg-score-gauge__value { animation: dg-score-gauge-sweep 1.1s var(--ease-out) 0.2s both; }
@keyframes dg-score-gauge-sweep { from { stroke-dasharray: 0 100; } }
.dg-score-gauge__target { stroke: var(--color-text); stroke-width: 2; stroke-linecap: round; }
.dg-score-gauge__knob {
  fill: var(--color-bg-surface);
  stroke: var(--color-primary);
  stroke-width: 3;
  transform-box: fill-box;
  transform-origin: center;
  animation: dg-score-gauge-knob 0.35s var(--ease-out) 1.1s both;
}
@keyframes dg-score-gauge-knob { from { opacity: 0; transform: scale(0.4); } }
.dg-score-gauge__figure {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  margin: 0;
  color: var(--color-text);
  font-size: 34px; /* no 34px text token */
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.045em;
  text-align: center;
  font-variant-numeric: tabular-nums;
}
.dg-score-gauge__unit { color: var(--color-text-tertiary); font-size: var(--text-base); font-weight: 400; letter-spacing: 0; }
.dg-score-gauge--none .dg-score-gauge__figure { color: var(--color-text-tertiary); font-size: var(--text-lg); letter-spacing: 0; line-height: 22px; }`,
      examples: [
        {
          name: "Below target",
          note: "Revenue & Financial Health: 77, target 80.",
          width: 220,
          html: String.raw`<div class="dg-score-gauge">
  <svg class="dg-score-gauge__svg" viewBox="0 0 120 64" aria-hidden="true">
    <defs>
      <linearGradient id="dg-ex-sg-77" x1="0" x2="1" y1="0" y2="0"><stop offset="0" class="dg-stop--light"/><stop offset="1" class="dg-stop--primary"/></linearGradient>
    </defs>
    <path class="dg-score-gauge__track" d="M10,60 A50,50 0 0 1 110,60"/>
    <path class="dg-score-gauge__dots" d="M10,60 A50,50 0 0 1 110,60"/>
    <path class="dg-score-gauge__value" d="M10,60 A50,50 0 0 1 110,60" pathLength="100" stroke-dasharray="77 100" stroke="url(#dg-ex-sg-77)"/>
    <line class="dg-score-gauge__target" x1="106.9" y1="25.9" x2="111.8" y2="22.4"/>
    <circle class="dg-score-gauge__knob" cx="97.5" cy="26.9" r="6.5"/>
  </svg>
  <p class="dg-score-gauge__figure">77<span class="dg-score-gauge__unit">/100</span></p>
</div>`,
        },
        {
          name: "Over target",
          note: "Adjusted revenue's 92 against a target of 80: the knob has passed the tick.",
          width: 220,
          html: String.raw`<div class="dg-score-gauge">
  <svg class="dg-score-gauge__svg" viewBox="0 0 120 64" aria-hidden="true">
    <defs>
      <linearGradient id="dg-ex-sg-92" x1="0" x2="1" y1="0" y2="0"><stop offset="0" class="dg-stop--light"/><stop offset="1" class="dg-stop--primary"/></linearGradient>
    </defs>
    <path class="dg-score-gauge__track" d="M10,60 A50,50 0 0 1 110,60"/>
    <path class="dg-score-gauge__dots" d="M10,60 A50,50 0 0 1 110,60"/>
    <path class="dg-score-gauge__value" d="M10,60 A50,50 0 0 1 110,60" pathLength="100" stroke-dasharray="92 100" stroke="url(#dg-ex-sg-92)"/>
    <line class="dg-score-gauge__target" x1="106.9" y1="25.9" x2="111.8" y2="22.4"/>
    <circle class="dg-score-gauge__knob" cx="108.4" cy="47.6" r="6.5"/>
  </svg>
  <p class="dg-score-gauge__figure">92<span class="dg-score-gauge__unit">/100</span></p>
</div>`,
        },
        {
          name: "Not scored yet",
          note: "Track and target only, and the words in place of a number.",
          width: 220,
          html: String.raw`<div class="dg-score-gauge dg-score-gauge--none">
  <svg class="dg-score-gauge__svg" viewBox="0 0 120 64" aria-hidden="true">
    <path class="dg-score-gauge__track" d="M10,60 A50,50 0 0 1 110,60"/>
    <path class="dg-score-gauge__dots" d="M10,60 A50,50 0 0 1 110,60"/>
    <line class="dg-score-gauge__target" x1="106.9" y1="25.9" x2="111.8" y2="22.4"/>
  </svg>
  <p class="dg-score-gauge__figure">Not scored</p>
</div>`,
        },
      ],
    },

    /* -------------------------------------------------------------------------------------------- Hue tile */
    {
      id: "hue-tile",
      name: "Hue tile",
      summary: "A metric group's icon on a tile tinted in the group's hue: violet, rose, peach or sky.",
      source: "src/components/datags/metrics/graphics.tsx (HueTile) · src/config/group-accents.ts",
      guidelines: [
        "Hues tell groups apart on the Metrics page only. Data stays violet everywhere, so never colour a chart by hue.",
        "Revenue and Founders are violet, Profitability and Strength sky, Cash and Hiring peach, Customers and Retention rose.",
        "Small (32px) in group tiles, medium (40px) on metric cards, large (44px) beside a group heading.",
        "A KPI that isn't live yet gets the neutral 48px tile with a clock.",
      ],
      a11y: ["Decorative: the group's name is always written next to it, so the tile is aria-hidden.", "The app draws the icons in Phosphor duotone; the library inlines the regular weight."],
      stage: "surface",
      css: String.raw`.dg-hue-tile {
  display: inline-grid;
  place-items: center;
  flex: none;
  width: var(--control-md);
  height: var(--control-md);
  border-radius: 13px; /* no 13px radius token */
  box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor 15%, transparent);
}
.dg-hue-tile .dg-icon { width: 20px; height: 20px; }
.dg-hue-tile--sm { width: var(--control-sm); height: var(--control-sm); border-radius: var(--radius-sm); }
.dg-hue-tile--sm .dg-icon { width: 16px; height: 16px; }
.dg-hue-tile--lg {
  width: var(--control-lg);
  height: var(--control-lg);
  border-radius: var(--radius-lg);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor 15%, transparent), inset 0 1px 0 var(--color-bg-surface);
}

.dg-hue-tile--violet { background: var(--color-category-1-bg); color: var(--color-category-1-text); }
.dg-hue-tile--rose { background: var(--color-category-2-bg); color: var(--color-category-2-text); }
.dg-hue-tile--peach { background: var(--color-category-3-bg); color: var(--color-category-3-text); }
.dg-hue-tile--sky { background: var(--color-category-4-bg); color: var(--color-category-4-text); }

/* Neutral: a KPI that isn't live yet */
.dg-hue-tile--neutral {
  width: 48px;
  height: 48px;
  border-radius: 16px; /* no 16px radius token */
  background: color-mix(in srgb, var(--color-text) 5%, transparent);
  color: var(--color-text-tertiary);
  box-shadow: none;
}
.dg-hue-tile--neutral .dg-icon { width: 24px; height: 24px; }`,
      examples: [
        {
          name: "Four hues",
          note: "Revenue, Customers, Cash & liquidity, Profitability.",
          html: String.raw`<span class="dg-hue-tile dg-hue-tile--violet" aria-hidden="true">{{icon:TrendUp}}</span>
<span class="dg-hue-tile dg-hue-tile--rose" aria-hidden="true">{{icon:Users}}</span>
<span class="dg-hue-tile dg-hue-tile--peach" aria-hidden="true">{{icon:Wallet}}</span>
<span class="dg-hue-tile dg-hue-tile--sky" aria-hidden="true">{{icon:Percent}}</span>`,
        },
        {
          name: "Sizes",
          note: "Small, medium and large.",
          html: String.raw`<span class="dg-hue-tile dg-hue-tile--sm dg-hue-tile--violet" aria-hidden="true">{{icon:Handshake}}</span>
<span class="dg-hue-tile dg-hue-tile--sky" aria-hidden="true">{{icon:UsersThree}}</span>
<span class="dg-hue-tile dg-hue-tile--lg dg-hue-tile--peach" aria-hidden="true">{{icon:Briefcase}}</span>`,
        },
        {
          name: "Beside a group heading",
          width: 360,
          html: String.raw`<div style="display:flex;align-items:center;gap:14px;font-family:var(--font-sans)">
  <span class="dg-hue-tile dg-hue-tile--lg dg-hue-tile--rose" aria-hidden="true">{{icon:ArrowsClockwise}}</span>
  <div>
    <h2 style="margin:0;font-size:20px;font-weight:500;letter-spacing:-0.02em;color:var(--color-text)">Retention <span class="dg-tabular" style="margin-left:8px;font-size:13px;font-weight:400;letter-spacing:0;color:var(--color-text-tertiary)">1</span></h2>
    <p style="margin:2px 0 0;font-size:13px;color:var(--color-text-tertiary)">Whether people stay.</p>
  </div>
</div>`,
        },
        {
          name: "Neutral, not live yet",
          html: String.raw`<span class="dg-hue-tile dg-hue-tile--neutral" aria-hidden="true">{{icon:Clock}}</span>`,
        },
      ],
    },

    /* -------------------------------------------------------------------------------------------- Line chart */
    {
      id: "line-chart",
      name: "Line chart",
      summary: "A KPI metric over twelve quarters: the violet line on the chart ground, quarter labels under it, the key below.",
      source: "src/components/datags/kpi/metric-chart.tsx · src/components/charts/line-chart.tsx, line.tsx, projection-line.tsx, profit-loss-line.tsx, grid.tsx, x-axis.tsx",
      guidelines: [
        "The line is 2.5px violet with a soft glow behind it, fading out over the outer 15% at each end. It draws in from the left in 1.1 seconds.",
        "Coral appears once per chart and always means the same thing: the on-track path, a target, or the part of a line below zero.",
        "KPI charts carry no y-axis and no grid; the caption names the unit and the range. Add the dashed grid only where people read values off the chart.",
        "Six quarter labels at 640px and wider, three below. The key goes under the chart in words (dg-chart-legend).",
        "Loading, empty and error keep the chart's height so the card doesn't jump. They compose dg-skeleton, dg-empty and dg-error.",
      ],
      a11y: [
        "The plot is one role=\"img\" whose aria-label states the takeaway with the first and last values. The SVG, the quarter labels and the tooltip inside it are aria-hidden.",
        "Loading sets aria-busy on the figure and a visually hidden role=\"status\" (Loading Margins chart).",
        "Errors use role=\"alert\" with words and an icon, never colour alone.",
      ],
      stage: "canvas",
      css: String.raw`/* The chart frame: the report's chart ground, a caption above, the key below */
.dg-chart-frame {
  position: relative;
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: var(--space-6);
  border-radius: var(--radius-xl);
  background:
    radial-gradient(120% 70% at 50% 115%, color-mix(in oklab, var(--color-primary) 5%, transparent), transparent 70%),
    linear-gradient(180deg, #fcfcfd 0%, #f6f6f8 100%); /* chart ground: no tokens for these two greys */
  box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.9), inset 0 0 0 2px rgb(20 16 60 / 0.03); /* the app's chart-ground rim; no token */
  font-family: var(--font-sans);
}
@media (max-width: 639px) {
  .dg-chart-frame { padding: var(--space-4); }
}
.dg-chart-frame__caption {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  margin-bottom: var(--space-3);
  color: var(--color-text-tertiary);
  font-size: var(--text-sm);
  line-height: 16px;
}
.dg-chart-frame__sample {
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 var(--space-2-5);
  border-radius: var(--radius-full);
  background: var(--color-bg-surface);
  box-shadow: var(--shadow-chip), 0 0 0 1px var(--color-hairline);
  color: var(--color-text-tertiary);
  font-size: var(--text-xs);
  font-weight: 500;
}
.dg-chart-frame__plot { position: relative; }
.dg-chart-frame .dg-chart-legend { margin-top: var(--space-4); }

/* Loading, empty and error: the chart's own height (4.2 : 1, at least 132px; 168px beside a ring) */
.dg-chart-frame__status { position: relative; min-height: 132px; aspect-ratio: 4.2 / 1; overflow: hidden; }
.dg-chart-frame__status--fixed { height: 168px; min-height: 0; aspect-ratio: auto; }
.dg-chart-frame__status > .dg-empty,
.dg-chart-frame__status > .dg-error { box-sizing: border-box; height: 100%; }
.dg-chart-frame__ticks { position: absolute; left: var(--space-1); right: var(--space-1); bottom: var(--space-1); display: flex; justify-content: space-between; }
.dg-chart-frame--error {
  border: 1px solid var(--color-negative-border);
  background: color-mix(in srgb, var(--color-negative-icon-bg) 60%, transparent);
  box-shadow: none;
}

/* Quarter labels: HTML over the plot, so they stay 12px at any width */
.dg-chart-axis { position: absolute; left: 0; right: 0; bottom: 8.5%; /* 12px of the 141px plot */ pointer-events: none; }
.dg-chart-axis span {
  position: absolute;
  bottom: 0;
  transform: translateX(-50%);
  color: var(--color-text-tertiary);
  font-size: var(--text-sm);
  line-height: 16px;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

/* Gradient stop colours, as classes: a stop-color attribute can't read a variable */
.dg-stop--primary { stop-color: var(--color-primary); }
.dg-stop--strong { stop-color: var(--color-primary-strong); }
.dg-stop--deep { stop-color: var(--color-primary-deep); }
.dg-stop--muted { stop-color: var(--color-primary-muted); }
.dg-stop--light { stop-color: color-mix(in oklab, var(--color-primary) 28%, white); } /* the app's data-200 */
.dg-stop--secondary { stop-color: var(--color-secondary); }
.dg-stop--zone { stop-color: var(--color-secondary-subtle); }
.dg-stop--grid { stop-color: var(--color-border); }

/* Marks */
.dg-line-chart__svg {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
  animation: dg-line-chart-reveal 1.1s cubic-bezier(0.85, 0, 0.15, 1) both;
}
@keyframes dg-line-chart-reveal { from { clip-path: inset(0 100% 0 0); } }
.dg-line-chart__line,
.dg-line-chart__glow { fill: none; stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; }
.dg-line-chart__glow { stroke-width: 5; opacity: 0.35; }
.dg-line-chart__grid { fill: none; stroke-width: 1; stroke-dasharray: 4 4; }
.dg-line-chart__end { fill: var(--color-primary); stroke: var(--color-primary); stroke-width: 1.5; }
.dg-line-chart__proj { fill: none; stroke: var(--color-secondary); stroke-width: 2; stroke-dasharray: 4 5; }
.dg-line-chart__proj-end { fill: var(--color-secondary); }

/* Profit and loss: one line drawn twice, clipped above and below zero */
.dg-line-chart__pos path { stroke: var(--color-primary); }
.dg-line-chart__neg path { stroke: var(--color-secondary); }
.dg-line-chart__pos,
.dg-line-chart__neg { transition: opacity 0.2s ease-in-out; }
.dg-chart-frame[data-focus="loss"] .dg-line-chart__pos,
.dg-chart-frame[data-focus="profit"] .dg-line-chart__neg { opacity: 0.25; }

/* Loading: the faint skeleton line breathes while a pulse runs along it */
.dg-line-chart__skeleton { display: block; width: 100%; height: auto; }
.dg-line-chart__ghost {
  fill: none;
  stroke: color-mix(in srgb, var(--color-text) 9%, transparent);
  stroke-width: 3;
  animation: dg-chart-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
.dg-line-chart__ghost-fill { fill: color-mix(in srgb, var(--color-text) 4%, transparent); }
.dg-line-chart__pulse {
  fill: none;
  stroke: color-mix(in srgb, var(--color-text) 50%, transparent);
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-dasharray: 18 100; /* with pathLength="100" */
  animation: dg-line-chart-pulse 2.48s cubic-bezier(0.85, 0, 0.15, 1) infinite; /* 2.2s run, 0.28s pause */
}
@keyframes dg-chart-pulse { 50% { opacity: 0.5; } }
@keyframes dg-line-chart-pulse {
  0% { stroke-dashoffset: 18; }
  89%, 100% { stroke-dashoffset: -100; }
}`,
      js: String.raw`// Optional hover: the crosshair, dot and tooltip follow the nearest quarter.
// data-points on the plot lists [x, y, quarter, value, ...more values] in viewBox units.
root.querySelectorAll(".dg-line-chart[data-points]").forEach((plot) => {
  const frame = plot.closest(".dg-chart-frame") || plot;
  const svg = plot.querySelector("svg");
  const cursor = plot.querySelector(".dg-chart-cursor");
  const tip = plot.querySelector(".dg-chart-tooltip");
  if (!svg || !cursor || !tip) return;
  const points = JSON.parse(plot.dataset.points);
  const width = svg.viewBox.baseVal.width;
  const pinned = frame.classList.contains("is-hover");
  plot.addEventListener("pointermove", (event) => {
    const box = svg.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * width;
    const p = points.reduce((a, b) => (Math.abs(b[0] - x) < Math.abs(a[0] - x) ? b : a));
    cursor.setAttribute("transform", "translate(" + p[0] + " 0)");
    cursor.querySelectorAll("circle").forEach((dot) => dot.setAttribute("cy", p[1]));
    tip.style.left = (p[0] / width) * 100 + "%";
    tip.classList.toggle("dg-chart-tooltip--flip", p[0] / width > 0.68);
    tip.querySelector(".dg-chart-tooltip__head").textContent = p[2];
    tip.querySelectorAll(".dg-chart-tooltip__value").forEach((value, i) => { value.textContent = p[3 + i]; });
    frame.classList.add("is-hover");
  });
  plot.addEventListener("pointerleave", () => { if (!pinned) frame.classList.remove("is-hover"); });
});`,
      examples: [
        {
          name: "Ready",
          note: "Margins. The plain line; Margins adds its target zone in the app (see Reference band).",
          width: 640,
          html: String.raw`<figure class="dg-chart-frame">
  <figcaption class="dg-chart-frame__caption"><span>% · Q1 FY23 to Q4 FY25</span></figcaption>
  <div class="dg-chart-frame__plot dg-line-chart" role="img" aria-label="${MARGINS_LABEL}">
    <svg class="dg-line-chart__svg" viewBox="0 0 592 141" aria-hidden="true">
      <defs>
        ${lineDefs("dg-ex-line-ready")}
      </defs>
      ${marginsLine("dg-ex-line-ready")}
    </svg>
    ${AXIS}
  </div>
</figure>`,
        },
        {
          name: "With grid rows",
          note: "Dashed rows at 0, 20, 40, 60 and 80%, fading at the sides. Not used on KPI pages.",
          width: 640,
          html: String.raw`<figure class="dg-chart-frame">
  <figcaption class="dg-chart-frame__caption"><span>% · Q1 FY23 to Q4 FY25</span></figcaption>
  <div class="dg-chart-frame__plot dg-line-chart" role="img" aria-label="${MARGINS_LABEL}">
    <svg class="dg-line-chart__svg" viewBox="0 0 592 141" aria-hidden="true">
      <defs>
        <linearGradient id="dg-ex-line-grid-rows" gradientUnits="userSpaceOnUse" x1="10" x2="582" y1="0" y2="0">
          <stop offset="0" class="dg-stop--grid" stop-opacity="0"/>
          <stop offset=".1" class="dg-stop--grid"/>
          <stop offset=".9" class="dg-stop--grid"/>
          <stop offset="1" class="dg-stop--grid" stop-opacity="0"/>
        </linearGradient>
        ${lineDefs("dg-ex-line-grid")}
      </defs>
      <path class="dg-line-chart__grid" d="M10,113 H582 M10,88.3 H582 M10,63.7 H582 M10,39 H582 M10,14.4 H582" stroke="url(#dg-ex-line-grid-rows)"/>
      ${marginsLine("dg-ex-line-grid")}
    </svg>
    ${AXIS}
  </div>
</figure>`,
        },
        {
          name: "Hover",
          pin: "is-hover",
          note: "Pointing at Q4 FY24: a 1px crosshair, the dot with its halo, and the tooltip (dg-chart-tooltip). Live in the preview.",
          width: 640,
          html: String.raw`<figure class="dg-chart-frame">
  <figcaption class="dg-chart-frame__caption"><span>% · Q1 FY23 to Q4 FY25</span></figcaption>
  <div class="dg-chart-frame__plot dg-line-chart" role="img" aria-label="${MARGINS_LABEL}" data-points='${MARGINS_POINTS}'>
    <svg class="dg-line-chart__svg" viewBox="0 0 592 141" aria-hidden="true">
      <defs>
        ${lineDefs("dg-ex-line-hover")}
        ${crossDefs("dg-ex-line-hover")}
      </defs>
      ${marginsLine("dg-ex-line-hover")}
      ${cursorAt("dg-ex-line-hover", 374, 23)}
    </svg>
    ${AXIS}
    <div class="dg-chart-tooltip dg-chart-tooltip--float" style="left:63.2%;top:4px" aria-hidden="true">
      <p class="dg-chart-tooltip__head">Q4 FY24</p>
      <dl class="dg-chart-tooltip__body">
        <div class="dg-chart-tooltip__row"><dt class="dg-chart-tooltip__name"><span class="dg-chart-tooltip__dot"></span>Margins</dt><dd class="dg-chart-tooltip__value">73%</dd></div>
      </dl>
    </div>
  </div>
</figure>`,
        },
        {
          name: "Projection",
          note: "Growth on track: the actual run-rate, then the dashed coral path it needs. The dot where they meet is the line's end marker; the coral dot is the horizon.",
          width: 640,
          html: String.raw`<figure class="dg-chart-frame">
  <figcaption class="dg-chart-frame__caption"><span>₹ L / yr · Q1 FY23 to Q4 FY26</span><span class="dg-chart-frame__sample">Sample data</span></figcaption>
  <div class="dg-chart-frame__plot dg-line-chart" role="img" aria-label="Growth on track, sample data: the revenue run-rate climbed from ₹0.1 L to ₹12.0 L a year by Q4 FY25. Staying on track needs ₹17.4 L a year by Q4 FY26.">
    <svg class="dg-line-chart__svg" viewBox="0 0 592 141" aria-hidden="true">
      <defs>
        ${lineDefs("dg-ex-line-proj")}
        <linearGradient id="dg-ex-line-proj-area" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" class="dg-stop--secondary" stop-opacity=".12"/><stop offset="1" class="dg-stop--secondary" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <path d="${FORECAST} L582,131 L429.5,131 Z" fill="url(#dg-ex-line-proj-area)"/>
      <path class="dg-line-chart__glow" d="${GROWTH}" stroke="url(#dg-ex-line-proj-fade)" filter="url(#dg-ex-line-proj-blur)"/>
      <path class="dg-line-chart__line" d="${GROWTH}" stroke="url(#dg-ex-line-proj-fade)"/>
      <path class="dg-line-chart__proj" d="${FORECAST}"/>
      <circle class="dg-line-chart__end" cx="429.5" cy="57.6" r="5.75"/>
      <circle class="dg-line-chart__proj-end" cx="576" cy="24.6" r="4.25"/>
    </svg>
  </div>
  <ul class="dg-chart-legend">
    <li class="dg-chart-legend__item"><span class="dg-chart-legend__mark dg-chart-legend__mark--line" aria-hidden="true"></span>Actual</li>
    <li class="dg-chart-legend__item"><span class="dg-chart-legend__mark dg-chart-legend__mark--dashed" aria-hidden="true"></span>On-track path</li>
  </ul>
</figure>`,
        },
        {
          name: "Profit and loss",
          note: "Safety margin crosses zero: violet above, coral below, switching exactly at zero. Straight segments, no edge fade.",
          width: 640,
          html: String.raw`<figure class="dg-chart-frame">
  <figcaption class="dg-chart-frame__caption"><span>% · Q1 FY23 to Q4 FY25</span></figcaption>
  <div class="dg-chart-frame__plot dg-line-chart" role="img" aria-label="Safety margin by quarter: below zero until Q1 FY24, lowest at −70% in Q1 FY23; above zero since Q2 FY24 and 4% in Q4 FY25.">
    <svg class="dg-line-chart__svg" viewBox="0 0 592 141" aria-hidden="true">
      <defs>
        <clipPath id="dg-ex-line-pl-above"><rect x="0" y="0" width="592" height="25.6"/></clipPath>
        <clipPath id="dg-ex-line-pl-below"><rect x="0" y="25.6" width="592" height="115.4"/></clipPath>
      </defs>
      <g class="dg-line-chart__pos" clip-path="url(#dg-ex-line-pl-above)"><path class="dg-line-chart__line" d="${SAFE}"/></g>
      <g class="dg-line-chart__neg" clip-path="url(#dg-ex-line-pl-below)"><path class="dg-line-chart__line" d="${SAFE}"/></g>
    </svg>
    ${AXIS}
  </div>
  <ul class="dg-chart-legend">
    <li class="dg-chart-legend__item"><span class="dg-chart-legend__mark dg-chart-legend__mark--line" aria-hidden="true"></span>Above zero</li>
    <li class="dg-chart-legend__item"><span class="dg-chart-legend__mark dg-chart-legend__mark--line-coral" aria-hidden="true"></span>Below zero</li>
  </ul>
</figure>`,
        },
        {
          name: "Loading",
          note: "The skeleton line breathes and a pulse travels along it; six blocks hold the quarter labels' place.",
          width: 640,
          html: String.raw`<figure class="dg-chart-frame" aria-busy="true">
  <figcaption class="dg-chart-frame__caption"><span>%</span><span class="dg-skeleton" aria-hidden="true" style="width:80px;height:10px"></span></figcaption>
  <div class="dg-chart-frame__status">
    <span class="dg-sr-only" role="status">Loading Margins chart</span>
    <svg class="dg-line-chart__skeleton" viewBox="0 0 592 141" aria-hidden="true">
      <path class="dg-line-chart__ghost" d="${SKELETON}"/>
      <path class="dg-line-chart__pulse" d="${SKELETON}" pathLength="100"/>
    </svg>
    ${SKELETON_TICKS}
  </div>
</figure>`,
        },
        {
          name: "Empty",
          note: "No quarters for the period yet.",
          width: 640,
          html: String.raw`<figure class="dg-chart-frame">
  <figcaption class="dg-chart-frame__caption"><span>%</span></figcaption>
  <div class="dg-chart-frame__status">
    <div class="dg-empty dg-empty--compact">
      <span class="dg-empty__icon" aria-hidden="true">{{icon:ChartLine}}</span>
      <p class="dg-empty__title">No data for this period yet</p>
      <p class="dg-empty__body">The chart fills in once your next filing is processed.</p>
    </div>
  </div>
</figure>`,
        },
        {
          name: "Error",
          note: "The chart failed, not the numbers. Retry reloads only the chart.",
          width: 640,
          html: String.raw`<figure class="dg-chart-frame dg-chart-frame--error">
  <figcaption class="dg-chart-frame__caption"><span>%</span></figcaption>
  <div class="dg-chart-frame__status">
    <div class="dg-error dg-error--compact" role="alert">
      <span class="dg-error__icon" aria-hidden="true">{{icon:WarningCircle}}</span>
      <p class="dg-error__title">Couldn’t load this chart</p>
      <p class="dg-error__body">Your numbers are fine; the chart didn’t load.</p>
      <div class="dg-error__action">
        <button class="dg-retry" type="button">{{icon:ArrowClockwise}}Retry</button>
      </div>
    </div>
  </div>
</figure>`,
        },
      ],
    },

    /* -------------------------------------------------------------------------------------------- Area chart */
    {
      id: "area-chart",
      name: "Area chart",
      summary: "A line with a violet wash under it that fades to nothing at the base: Cash conversion against its target.",
      source: "src/components/datags/kpi/metric-chart.tsx (area-target) · src/components/charts/area-chart.tsx, area.tsx, area-gradient-defs.tsx",
      guidelines: [
        "For a quantity that fills up or drains, like days of cash tied up. The wash runs from 20% violet at the line to transparent at the base.",
        "The line is 2.5px violet with no edge fade and no glow; the wash carries the weight.",
        "A target here is only the dashed coral line. The coral wash of a target zone would turn muddy under violet, so it's left out.",
        "Uses the chart frame, quarter labels and loading states from Line chart, and the target line from Reference band.",
      ],
      a11y: [
        "One role=\"img\" with the takeaway: where it started, where it is, and how that compares with the target.",
        "Loading keeps aria-busy and a hidden role=\"status\" label, as on the line chart.",
      ],
      stage: "canvas",
      css: String.raw`.dg-area-chart__line { fill: none; stroke: var(--color-primary); stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; }
.dg-area-chart__fill { stroke: none; }`,
      examples: [
        {
          name: "Ready",
          note: "Cash conversion, 62 days down to 38, against a target of 30 days or fewer.",
          width: 640,
          html: String.raw`<figure class="dg-chart-frame">
  <figcaption class="dg-chart-frame__caption"><span>days · Q1 FY23 to Q4 FY25</span></figcaption>
  <div class="dg-chart-frame__plot" role="img" aria-label="Cash conversion by quarter: down from 62 days in Q1 FY23 to 38 days in Q4 FY25, still above the target of 30 days or fewer.">
    <svg class="dg-line-chart__svg" viewBox="0 0 592 141" aria-hidden="true">
      <defs>
        <linearGradient id="dg-ex-area-wash" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" class="dg-stop--primary" stop-opacity=".2"/><stop offset="1" class="dg-stop--primary" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <path class="dg-area-chart__fill" d="${CCC} L582,113 L10,113 Z" fill="url(#dg-ex-area-wash)"/>
      <path class="dg-area-chart__line" d="${CCC}"/>
      <line class="dg-reference-area__line" x1="10" x2="582" y1="69.5" y2="69.5"/>
    </svg>
    ${AXIS}
  </div>
  <ul class="dg-chart-legend">
    <li class="dg-chart-legend__item"><span class="dg-chart-legend__mark dg-chart-legend__mark--dashed" aria-hidden="true"></span>Target: 30 days or fewer</li>
  </ul>
</figure>`,
        },
        {
          name: "Without a target",
          note: "The wash and line alone, for a metric that only describes.",
          width: 640,
          html: String.raw`<figure class="dg-chart-frame">
  <figcaption class="dg-chart-frame__caption"><span>days · Q1 FY23 to Q4 FY25</span></figcaption>
  <div class="dg-chart-frame__plot" role="img" aria-label="Cash conversion by quarter: down from 62 days in Q1 FY23 to 38 days in Q4 FY25.">
    <svg class="dg-line-chart__svg" viewBox="0 0 592 141" aria-hidden="true">
      <defs>
        <linearGradient id="dg-ex-area-plain" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" class="dg-stop--primary" stop-opacity=".2"/><stop offset="1" class="dg-stop--primary" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <path class="dg-area-chart__fill" d="${CCC} L582,113 L10,113 Z" fill="url(#dg-ex-area-plain)"/>
      <path class="dg-area-chart__line" d="${CCC}"/>
    </svg>
    ${AXIS}
  </div>
</figure>`,
        },
        {
          name: "Loading",
          note: "The line skeleton with a faint fill under it.",
          width: 640,
          html: String.raw`<figure class="dg-chart-frame" aria-busy="true">
  <figcaption class="dg-chart-frame__caption"><span>days</span><span class="dg-skeleton" aria-hidden="true" style="width:80px;height:10px"></span></figcaption>
  <div class="dg-chart-frame__status">
    <span class="dg-sr-only" role="status">Loading Cash conversion chart</span>
    <svg class="dg-line-chart__skeleton" viewBox="0 0 592 141" aria-hidden="true">
      <path class="dg-line-chart__ghost-fill" d="${SKELETON} V112 H0 Z"/>
      <path class="dg-line-chart__ghost" d="${SKELETON}"/>
      <path class="dg-line-chart__pulse" d="${SKELETON}" pathLength="100"/>
    </svg>
    ${SKELETON_TICKS}
  </div>
</figure>`,
        },
        {
          name: "Empty",
          note: "The metric's own reason, when it has one.",
          width: 640,
          html: String.raw`<figure class="dg-chart-frame">
  <figcaption class="dg-chart-frame__caption"><span>days</span></figcaption>
  <div class="dg-chart-frame__status">
    <div class="dg-empty dg-empty--compact">
      <span class="dg-empty__icon" aria-hidden="true">{{icon:ChartLine}}</span>
      <p class="dg-empty__title">No data for this period yet</p>
      <p class="dg-empty__body">Needs your FY 2021-22 filing. Upload it to unlock this metric.</p>
    </div>
  </div>
</figure>`,
        },
      ],
    },

    /* -------------------------------------------------------------------------------------------- Reference band */
    {
      id: "reference-area",
      name: "Reference band",
      summary: "A shaded target zone behind the line with a dashed coral line on the edge the target sits on.",
      source: "src/components/datags/kpi/metric-chart.tsx (targetZone, TargetLine) · src/components/charts/reference-area.tsx, band.tsx",
      guidelines: [
        "Coral marks a target and nothing else. The zone is the pale coral wash at 85%, fading over the outer 10% at each side; the far edge is just the end of the axis.",
        "The dashed line (1.5px, 5 on 4 off) sits on the target's edge and is drawn above the line, so the line reads against it.",
        "A cohort median is a reference, not a goal: a thin grey dashed line (dg-chart-legend__mark--median in the key), never coral.",
        "The key under the chart uses the zone swatch with its dashed edge on the same side as the chart: under a minimum, over a maximum.",
      ],
      a11y: ["Say the target in the chart's aria-label and in the key's words, so the zone never depends on colour."],
      stage: "canvas",
      css: String.raw`.dg-reference-area__zone { shape-rendering: crispEdges; } /* fill: the zone gradient in the SVG's defs */
.dg-reference-area__line { stroke: var(--color-secondary); stroke-width: 1.5; stroke-dasharray: 5 4; }`,
      examples: [
        {
          name: "Target zone",
          note: "Margins against 60% or more: the zone runs from 60% to the top of the plot.",
          width: 640,
          html: String.raw`<figure class="dg-chart-frame">
  <figcaption class="dg-chart-frame__caption"><span>% · Q1 FY23 to Q4 FY25</span></figcaption>
  <div class="dg-chart-frame__plot dg-line-chart" role="img" aria-label="Margins by quarter: at or above the 60% target every quarter since Q1 FY24, peaking at 73% in Q4 FY24 and 63% in Q4 FY25.">
    <svg class="dg-line-chart__svg" viewBox="0 0 592 141" aria-hidden="true">
      <defs>
        ${zoneDefs("dg-ex-ref-zone")}
        ${lineDefs("dg-ex-ref-zone")}
      </defs>
      <rect class="dg-reference-area__zone" x="10" y="14" width="572" height="25" fill="url(#dg-ex-ref-zone-zone)"/>
      ${marginsLine("dg-ex-ref-zone")}
      <line class="dg-reference-area__line" x1="10" x2="582" y1="39" y2="39"/>
    </svg>
    ${AXIS}
  </div>
  <ul class="dg-chart-legend">
    <li class="dg-chart-legend__item"><span class="dg-chart-legend__mark dg-chart-legend__mark--zone-min" aria-hidden="true"></span>Target: 60% or more</li>
  </ul>
</figure>`,
        },
        {
          name: "Target zone, hover",
          pin: "is-hover",
          note: "The tooltip names the target as a second row, with a coral dot.",
          width: 640,
          html: String.raw`<figure class="dg-chart-frame">
  <figcaption class="dg-chart-frame__caption"><span>% · Q1 FY23 to Q4 FY25</span></figcaption>
  <div class="dg-chart-frame__plot dg-line-chart" role="img" aria-label="Margins by quarter: at or above the 60% target every quarter since Q1 FY24, peaking at 73% in Q4 FY24 and 63% in Q4 FY25.">
    <svg class="dg-line-chart__svg" viewBox="0 0 592 141" aria-hidden="true">
      <defs>
        ${zoneDefs("dg-ex-ref-hover")}
        ${lineDefs("dg-ex-ref-hover")}
        ${crossDefs("dg-ex-ref-hover")}
      </defs>
      <rect class="dg-reference-area__zone" x="10" y="14" width="572" height="25" fill="url(#dg-ex-ref-hover-zone)"/>
      ${marginsLine("dg-ex-ref-hover")}
      <line class="dg-reference-area__line" x1="10" x2="582" y1="39" y2="39"/>
      ${cursorAt("dg-ex-ref-hover", 530, 34.1)}
    </svg>
    ${AXIS}
    <div class="dg-chart-tooltip dg-chart-tooltip--float dg-chart-tooltip--flip" style="left:89.5%;top:4px" aria-hidden="true">
      <p class="dg-chart-tooltip__head">Q3 FY25</p>
      <dl class="dg-chart-tooltip__body">
        <div class="dg-chart-tooltip__row"><dt class="dg-chart-tooltip__name"><span class="dg-chart-tooltip__dot"></span>Margins</dt><dd class="dg-chart-tooltip__value">64%</dd></div>
        <div class="dg-chart-tooltip__row"><dt class="dg-chart-tooltip__name"><span class="dg-chart-tooltip__dot dg-chart-tooltip__dot--coral"></span>Target</dt><dd class="dg-chart-tooltip__value">60% or more</dd></div>
      </dl>
    </div>
  </div>
  <ul class="dg-chart-legend">
    <li class="dg-chart-legend__item"><span class="dg-chart-legend__mark dg-chart-legend__mark--zone-min" aria-hidden="true"></span>Target: 60% or more</li>
  </ul>
</figure>`,
        },
        {
          name: "Line only, on an area chart",
          note: "Cash conversion's target of 30 days or fewer: the dashed edge, no wash.",
          width: 640,
          html: String.raw`<figure class="dg-chart-frame">
  <figcaption class="dg-chart-frame__caption"><span>days · Q1 FY23 to Q4 FY25</span></figcaption>
  <div class="dg-chart-frame__plot" role="img" aria-label="Cash conversion by quarter: down from 62 days to 38, still above the target of 30 days or fewer.">
    <svg class="dg-line-chart__svg" viewBox="0 0 592 141" aria-hidden="true">
      <defs>
        <linearGradient id="dg-ex-ref-area-wash" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" class="dg-stop--primary" stop-opacity=".2"/><stop offset="1" class="dg-stop--primary" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <path class="dg-area-chart__fill" d="${CCC} L582,113 L10,113 Z" fill="url(#dg-ex-ref-area-wash)"/>
      <path class="dg-area-chart__line" d="${CCC}"/>
      <line class="dg-reference-area__line" x1="10" x2="582" y1="69.5" y2="69.5"/>
    </svg>
    ${AXIS}
  </div>
  <ul class="dg-chart-legend">
    <li class="dg-chart-legend__item"><span class="dg-chart-legend__mark dg-chart-legend__mark--dashed" aria-hidden="true"></span>Target: 30 days or fewer</li>
  </ul>
</figure>`,
        },
      ],
    },

    /* -------------------------------------------------------------------------------------------- Ring chart */
    {
      id: "ring-chart",
      name: "Ring chart",
      summary: "Nested rings, one per share, with the headline share glowing on the outside and written in the centre.",
      source: "src/components/datags/kpi/metric-chart.tsx (ring, RingTarget) · src/components/charts/ring-chart.tsx, ring.tsx, ring-center.tsx",
      guidelines: [
        "For cumulative shares like customer concentration: Top 3 includes the largest customer, so the centre shows the widest share, not a sum.",
        "Rings start at nine o'clock and run clockwise on a grey track. Context rings are pale violet; the headline ring glows.",
        "A target is a coral tick across the headline ring, haloed in white, and a row in the list with the target in coral text.",
        "The list beside the ring names every ring with its value (dg-chart-legend--list); on a phone it goes under the ring.",
        "Pointing at a ring grows it 3%, nudges the rings outside it 2% and fades the rest to 35%.",
      ],
      a11y: [
        "The ring and its list are one role=\"img\" whose label gives every share and the target.",
        "Colour is never the only cue: each ring is named with its value in the list.",
      ],
      stage: "canvas",
      css: String.raw`.dg-ring-chart {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-4) var(--space-6);
  padding: var(--space-1) 0;
}
.dg-ring-chart__dial { position: relative; flex: none; width: 136px; height: 136px; }
.dg-ring-chart__svg { display: block; width: 136px; height: 136px; overflow: visible; }
.dg-ring-chart__ring { transform-origin: 68px 68px; transition: transform var(--dur-fast) var(--ease-out), opacity var(--dur-fast) ease; }
.dg-ring-chart__track,
.dg-ring-chart__value { fill: none; stroke-width: 5.45; }
.dg-ring-chart__track { stroke: var(--color-border); }
.dg-ring-chart__value { stroke-linecap: round; animation: dg-ring-chart-sweep 1.1s var(--ease-out) 0.6s both; }
.dg-ring-chart__value--ghost { stroke: var(--color-primary-muted); }
@keyframes dg-ring-chart-sweep { from { stroke-dasharray: 0 100; } }
.dg-ring-chart__target-halo { stroke: var(--color-bg-surface); stroke-width: 5.5; stroke-linecap: round; }
.dg-ring-chart__target { stroke: var(--color-secondary); stroke-width: 2.5; stroke-linecap: round; }

/* Pointing at a ring */
.dg-ring-chart__svg:has(.dg-ring-chart__ring:hover) .dg-ring-chart__ring:not(:hover),
.dg-ring-chart__svg:has(.dg-ring-chart__ring.is-hover) .dg-ring-chart__ring:not(.is-hover) { opacity: 0.35; }
.dg-ring-chart__ring:hover, .dg-ring-chart__ring.is-hover { transform: scale(1.03); }
.dg-ring-chart__ring:hover ~ .dg-ring-chart__ring, .dg-ring-chart__ring.is-hover ~ .dg-ring-chart__ring { transform: scale(1.02); }

/* The headline share in the centre */
.dg-ring-chart__center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin: 0;
  text-align: center;
  pointer-events: none;
}
.dg-ring-chart__figure {
  color: var(--color-text);
  font-size: 20px; /* no 20px text token */
  line-height: 1;
  letter-spacing: var(--tracking-tighter);
  font-variant-numeric: tabular-nums;
}
.dg-ring-chart__label { margin-top: var(--space-1); color: var(--color-text-tertiary); font-size: var(--text-2xs); }

/* Loading: a ring of skeleton and three lines */
.dg-ring-chart__skeleton {
  flex: none;
  width: 136px;
  height: 136px;
  border-radius: var(--radius-full);
  box-shadow: inset 0 0 0 10px var(--color-bg-disabled);
  animation: dg-chart-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
.dg-ring-chart__lines { display: flex; flex-direction: column; gap: var(--space-3); }`,
      examples: [
        {
          name: "Ready",
          note: "Customer concentration, sample data: 18%, 34% and 46%, with the 40% target ticked.",
          width: 560,
          html: String.raw`<figure class="dg-chart-frame">
  <figcaption class="dg-chart-frame__caption"><span>% of revenue</span><span class="dg-chart-frame__sample">Sample data</span></figcaption>
  <div class="dg-ring-chart" role="img" aria-label="${RING_LABEL}">
    <div class="dg-ring-chart__dial" aria-hidden="true">
      ${RING_SVG("dg-ex-ring-ready")}
      <p class="dg-ring-chart__center"><span class="dg-ring-chart__figure">46%</span><span class="dg-ring-chart__label">Top 5</span></p>
    </div>
    ${RING_LIST}
  </div>
</figure>`,
        },
        {
          name: "One ring highlighted",
          note: "Pointing at Top 3: it grows, Top 5 outside it is nudged out, and the others fade. Pinned here with is-hover on the ring.",
          width: 560,
          html: String.raw`<figure class="dg-chart-frame">
  <figcaption class="dg-chart-frame__caption"><span>% of revenue</span><span class="dg-chart-frame__sample">Sample data</span></figcaption>
  <div class="dg-ring-chart" role="img" aria-label="${RING_LABEL}">
    <div class="dg-ring-chart__dial" aria-hidden="true">
      ${RING_SVG("dg-ex-ring-hover", " is-hover")}
      <p class="dg-ring-chart__center"><span class="dg-ring-chart__figure">46%</span><span class="dg-ring-chart__label">Top 5</span></p>
    </div>
    ${RING_LIST}
  </div>
</figure>`,
        },
        {
          name: "Loading",
          width: 560,
          html: String.raw`<figure class="dg-chart-frame" aria-busy="true">
  <figcaption class="dg-chart-frame__caption"><span>% of revenue</span><span class="dg-skeleton" aria-hidden="true" style="width:80px;height:10px"></span></figcaption>
  <div class="dg-chart-frame__status dg-chart-frame__status--fixed">
    <span class="dg-sr-only" role="status">Loading Customer concentration chart</span>
    <div class="dg-ring-chart" aria-hidden="true">
      <span class="dg-ring-chart__skeleton"></span>
      <span class="dg-ring-chart__lines">
        <span class="dg-skeleton" style="width:112px;height:12px"></span>
        <span class="dg-skeleton" style="width:96px;height:12px"></span>
        <span class="dg-skeleton" style="width:104px;height:12px"></span>
      </span>
    </div>
  </div>
</figure>`,
        },
        {
          name: "Empty",
          note: "Not in the filings: the reason says where the number comes from.",
          width: 560,
          html: String.raw`<figure class="dg-chart-frame">
  <figcaption class="dg-chart-frame__caption"><span>% of revenue</span></figcaption>
  <div class="dg-chart-frame__status dg-chart-frame__status--fixed">
    <div class="dg-empty dg-empty--compact">
      <span class="dg-empty__icon" aria-hidden="true">{{icon:ChartDonut}}</span>
      <p class="dg-empty__title">No data for this period yet</p>
      <p class="dg-empty__body">Not in MCA filings. Add your top-customer share to your MIS.</p>
    </div>
  </div>
</figure>`,
        },
        {
          name: "Error",
          width: 560,
          html: String.raw`<figure class="dg-chart-frame dg-chart-frame--error">
  <figcaption class="dg-chart-frame__caption"><span>% of revenue</span></figcaption>
  <div class="dg-chart-frame__status dg-chart-frame__status--fixed">
    <div class="dg-error dg-error--compact" role="alert">
      <span class="dg-error__icon" aria-hidden="true">{{icon:WarningCircle}}</span>
      <p class="dg-error__title">Couldn’t load this chart</p>
      <p class="dg-error__body">Your numbers are fine; the chart didn’t load.</p>
      <div class="dg-error__action">
        <button class="dg-retry" type="button">{{icon:ArrowClockwise}}Retry</button>
      </div>
    </div>
  </div>
</figure>`,
        },
      ],
    },

    /* -------------------------------------------------------------------------------------------- Score donut */
    {
      id: "score-donut",
      name: "Score donut",
      summary: "A ring that fills to a score out of 100, with the number in the middle, for each group on a KPI summary.",
      source: "src/components/datags/metrics/graphics.tsx (ScoreDonut)",
      guidelines: [
        "One donut per group (Revenue, Profitability, Cash, Liquidity, Customers), with the group name beside it.",
        "The number is the label: no Score or KPI score title next to it.",
        "A group with no score yet draws a dashed ring and a dash, and says Not scored beside it.",
      ],
      a11y: [
        "The svg is aria-hidden; the wrapper carries role=\"img\" and an aria-label such as Revenue, 92 out of 100.",
      ],
      stage: "surface",
      css: String.raw`.dg-donut {
  position: relative;
  display: inline-grid;
  place-items: center;
  flex: none;
  width: 56px;
  height: 56px;
}
.dg-donut svg { position: absolute; inset: 0; width: 100%; height: 100%; transform: rotate(-90deg); }
.dg-donut__track { fill: none; stroke: var(--color-border); stroke-width: 3.2; }  /* 5px at 56px */
.dg-donut__fill {
  fill: none;
  stroke: var(--color-primary);
  stroke-width: 3.2;
  stroke-linecap: round;
  stroke-dasharray: 100 100;
  transition: stroke-dashoffset var(--dur-slow) var(--ease-out);
}
.dg-donut__value {
  position: relative;
  color: var(--color-text);
  font-family: var(--font-sans);
  font-size: var(--text-md);
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  line-height: 1;
}
.dg-donut--empty .dg-donut__track { stroke-dasharray: 3 3; }
.dg-donut--empty .dg-donut__value { color: var(--color-text-tertiary); }

.dg-donut-tile { display: flex; align-items: center; gap: var(--space-3); }
.dg-donut-tile__name { color: var(--color-text); font-family: var(--font-sans); font-size: var(--text-md); font-weight: 500; }
.dg-donut-tile__note { color: var(--color-text-tertiary); font-family: var(--font-sans); font-size: var(--text-sm); }`,
      examples: [
        { name: "Scored", html: donutHtml(92, "Revenue") },
        { name: "Low score", html: donutHtml(38, "Liquidity") },
        { name: "Not scored", html: donutHtml(null, "Customers") },
        {
          name: "Group row on the KPI summary",
          width: 640,
          html: `<div style="display:flex;flex-wrap:wrap;gap:24px">
  ${donutHtml(92, "Revenue")}
  ${donutHtml(91, "Profitability")}
  ${donutHtml(74, "Cash")}
  ${donutHtml(null, "Customers")}
</div>`,
        },
      ],
    },

    /* -------------------------------------------------------------------------------------------- Gauge */
    {
      id: "gauge",
      name: "Gauge",
      summary: "A score out of 100 on a 270 degree arc of 44 notches, the lit notches violet, the number in the middle.",
      source: "src/components/charts/gauge.tsx, gauge-arc-layers.tsx, gauge-label-layout.tsx · src/components/datags/overview-sections.tsx",
      guidelines: [
        "One notch per 100 / 44 points, rounded to whole notches: 92 lights 40, 60 lights 26. The number in the middle is exact.",
        "Lit notches are violet, the rest pale violet. No needle and no knob: the notches are the reading.",
        "The overview's version adds score bands and a band pill under the number; that is Score dial, in Report.",
        "In the app the notches light up in turn from the left; this static version fades the lit arc in.",
      ],
      a11y: [
        "role=\"img\" with the score in words (Adjusted revenue score: 92 out of 100). The SVG and the centre number are aria-hidden.",
        "Loading sets aria-busy and a hidden role=\"status\"; no data says what unlocks a score.",
      ],
      stage: "surface",
      css: String.raw`.dg-gauge { position: relative; width: 100%; max-width: 300px; margin: 0 auto; font-family: var(--font-sans); }
.dg-gauge__svg { display: block; width: 100%; height: auto; }
.dg-gauge__track,
.dg-gauge__fill { fill: none; stroke-width: 5.12; stroke-dasharray: 3.24 2.945; } /* in degrees, with pathLength */
.dg-gauge__track { stroke: var(--color-primary-subtle); }
.dg-gauge__fill { stroke: var(--color-primary); animation: dg-gauge-in 0.6s var(--ease-out) 0.12s both; }
@keyframes dg-gauge-in { from { opacity: 0; } }
.dg-gauge__center {
  position: absolute;
  top: 50%;
  left: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  margin: 0;
  transform: translate(-50%, -50%);
  text-align: center;
}
.dg-gauge__value {
  color: var(--color-text);
  font-size: var(--text-6xl);
  font-weight: 400;
  line-height: 1;
  letter-spacing: var(--tracking-display);
  font-variant-numeric: tabular-nums;
}
.dg-gauge__label { margin-top: var(--space-1); color: var(--color-text-tertiary); font-size: var(--text-md); line-height: 1.25; }

/* No data: the empty arc at 60%, the reason over its foot */
.dg-gauge--empty .dg-gauge__svg { opacity: 0.6; }
.dg-gauge--empty .dg-empty { position: absolute; left: 0; right: 0; bottom: 0; }

/* Loading: the notched track in grey, breathing, with blocks for the number and its label */
.dg-gauge--loading .dg-gauge__track {
  stroke: color-mix(in srgb, var(--color-text) 9%, transparent);
  animation: dg-chart-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
.dg-gauge__blocks { gap: var(--space-2); }
.dg-gauge > .dg-error { box-sizing: border-box; min-height: 190px; }`,
      examples: [
        {
          name: "92",
          note: "Adjusted revenue: 40 of 44 notches lit.",
          width: 320,
          html: String.raw`<div class="dg-gauge" role="img" aria-label="Adjusted revenue score: 92 out of 100.">
  <svg class="dg-gauge__svg" viewBox="0 0 300 228.6" aria-hidden="true">
    ${GAUGE_TRACK}
    <path class="dg-gauge__fill" d="M83.5 179.9 A93.4 93.4 0 1 1 237.9 146" pathLength="244.45"/>
  </svg>
  <p class="dg-gauge__center" aria-hidden="true"><span class="dg-gauge__value">92</span><span class="dg-gauge__label">out of 100</span></p>
</div>`,
        },
        {
          name: "60",
          note: "Cash conversion: 26 notches lit.",
          width: 320,
          html: String.raw`<div class="dg-gauge" role="img" aria-label="Cash conversion score: 60 out of 100.">
  <svg class="dg-gauge__svg" viewBox="0 0 300 228.6" aria-hidden="true">
    ${GAUGE_TRACK}
    <path class="dg-gauge__fill" d="M83.5 179.9 A93.4 93.4 0 0 1 186.9 28.4" pathLength="157.86"/>
  </svg>
  <p class="dg-gauge__center" aria-hidden="true"><span class="dg-gauge__value">60</span><span class="dg-gauge__label">out of 100</span></p>
</div>`,
        },
        {
          name: "Loading",
          width: 320,
          html: String.raw`<div class="dg-gauge dg-gauge--loading" aria-busy="true">
  <span class="dg-sr-only" role="status">Loading your score</span>
  <svg class="dg-gauge__svg" viewBox="0 0 300 228.6" aria-hidden="true">
    ${GAUGE_TRACK}
  </svg>
  <span class="dg-gauge__center dg-gauge__blocks" aria-hidden="true">
    <span class="dg-skeleton" style="width:72px;height:44px"></span>
    <span class="dg-skeleton" style="width:72px;height:12px"></span>
  </span>
</div>`,
        },
        {
          name: "No data",
          note: "No filings yet: the empty arc and what unlocks a score.",
          width: 320,
          html: String.raw`<div class="dg-gauge dg-gauge--empty">
  <svg class="dg-gauge__svg" viewBox="0 0 300 228.6" aria-hidden="true">
    ${GAUGE_TRACK}
  </svg>
  <div class="dg-empty dg-empty--compact">
    <span class="dg-empty__icon" aria-hidden="true">{{icon:Gauge}}</span>
    <p class="dg-empty__title">Not scored yet</p>
    <p class="dg-empty__body">Upload at least one year of filings to get your score.</p>
  </div>
</div>`,
        },
        {
          name: "Error",
          width: 320,
          html: String.raw`<div class="dg-gauge">
  <div class="dg-error dg-error--compact" role="alert">
    <span class="dg-error__icon" aria-hidden="true">{{icon:WarningCircle}}</span>
    <p class="dg-error__title">Couldn’t load your score</p>
    <p class="dg-error__body">Your filings are safe. Try again in a moment.</p>
    <div class="dg-error__action">
      <button class="dg-retry" type="button">{{icon:ArrowClockwise}}Retry</button>
    </div>
  </div>
</div>`,
        },
      ],
    },

    /* -------------------------------------------------------------------------------------------- Chart tooltip */
    {
      id: "chart-tooltip",
      name: "Chart tooltip",
      summary: "What a chart shows at the pointer: a crosshair, a dot on the line, a box with the quarter and each value, and a date pill on the axis.",
      source: "src/components/charts/tooltip/tooltip-box.tsx, tooltip-content.tsx, tooltip-dot.tsx, tooltip-indicator.tsx, date-ticker.tsx, liquid-glass.tsx",
      guidelines: [
        "The quarter is the title; each row is a dot in its series' colour, the series name in grey and the value on the right.",
        "It sits 16px right of the crosshair, and flips to the left near the right edge so it never leaves the chart.",
        "Use the frosted variant over busy marks, and the liquid-glass date pill on the axis under the crosshair; both fall back to near-white where backdrop-filter isn't supported.",
        "Not the plain UI tooltip pill (Tooltip, in Feedback): this one belongs to a chart. Line chart's JS moves it.",
      ],
      a11y: [
        "Inside a chart the box, cursor and pill are aria-hidden: the chart's label or a hidden table already carries every number.",
        "Pointer only. Keyboard and screen-reader users get the numbers from the chart's label.",
      ],
      stage: "surface",
      css: String.raw`.dg-chart-tooltip {
  box-sizing: border-box;
  min-width: 160px;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-bg-surface);
  box-shadow: var(--shadow-float);
  -webkit-backdrop-filter: blur(12px);
  backdrop-filter: blur(12px);
  color: var(--color-text);
  font-family: var(--font-sans);
  font-size: var(--text-base);
  line-height: 20px;
  text-align: left;
}
.dg-chart-tooltip__head { margin: 0; padding: var(--space-2-5) var(--space-3-5); border-bottom: 1px solid var(--color-border); font-weight: 500; }
.dg-chart-tooltip__body { display: flex; flex-direction: column; gap: var(--space-2); margin: 0; padding: var(--space-3) var(--space-3-5); }
.dg-chart-tooltip__row { display: flex; align-items: center; justify-content: space-between; gap: var(--space-6); }
.dg-chart-tooltip__name { display: flex; align-items: center; gap: var(--space-2); min-width: 0; color: var(--color-text-tertiary); white-space: nowrap; }
.dg-chart-tooltip__dot { flex: none; width: 8px; height: 8px; border-radius: var(--radius-full); background: var(--color-primary); }
.dg-chart-tooltip__dot--coral { background: var(--color-secondary); }
.dg-chart-tooltip__value { margin: 0; font-weight: 500; text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }

/* Frosted: the DATAGs glass, for a tooltip over busy marks */
.dg-chart-tooltip--glass {
  border-color: var(--glass-stroke);
  background: var(--glass-bg);
  box-shadow: var(--glass-shadow);
  -webkit-backdrop-filter: var(--glass-blur);
  backdrop-filter: var(--glass-blur);
}
.dg-chart-tooltip--glass .dg-chart-tooltip__head { border-bottom-color: var(--color-hairline); }

/* In a plot: 16px right of the crosshair, or left of it near the right edge; shown while the frame is hovered */
.dg-chart-tooltip--float {
  position: absolute;
  z-index: 2;
  transform: translateX(16px);
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--dur-fast) ease, left var(--dur-base) var(--ease-out);
}
.dg-chart-tooltip--flip { transform: translateX(calc(-100% - 16px)); }
.dg-chart-frame.is-hover .dg-chart-tooltip--float { opacity: 1; }

/* Cursor: a 1px crosshair fading over 10% at each end, and the dot with a halo 2.6 times its size at 30% */
.dg-chart-cursor { opacity: 0; pointer-events: none; transition: opacity var(--dur-fast) ease; }
.dg-chart-frame.is-hover .dg-chart-cursor { opacity: 1; }
.dg-chart-cursor__line { stroke-width: 1; }
.dg-chart-cursor__halo { fill: var(--color-primary); opacity: 0.3; }
.dg-chart-cursor__dot { fill: var(--color-primary); }

/* Date pill on the axis under the crosshair */
.dg-chart-datepill {
  display: inline-flex;
  align-items: center;
  box-sizing: border-box;
  height: 32px;
  padding: var(--space-1) var(--space-4);
  overflow: hidden;
  border-radius: var(--radius-full);
  background: var(--color-action);
  box-shadow: var(--shadow-float);
  color: var(--color-on-action);
  font-family: var(--font-sans);
  font-size: var(--text-base);
  font-weight: 500;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
/* Liquid glass: a clear capsule with a bright rim. The app adds an SVG refraction in Chromium; this is its blur fallback.
   Raw white and black alphas: the app's glass rim values, no tokens for them. */
.dg-chart-datepill--glass {
  background: rgb(255 255 255 / 0.15);
  box-shadow:
    inset 0 0 0 1px rgb(255 255 255 / 0.35),
    inset 1.5px 2px 0 -1px rgb(255 255 255 / 0.9),
    inset -1.5px -2px 0 -1px rgb(255 255 255 / 0.5),
    inset 0 -8px 12px -8px rgb(255 255 255 / 0.4),
    0 6px 20px rgb(0 0 0 / 0.12),
    0 1px 3px rgb(0 0 0 / 0.1);
  color: var(--color-text);
  -webkit-backdrop-filter: blur(6px) saturate(1.6);
  backdrop-filter: blur(6px) saturate(1.6);
}
.dg-chart-datepill--float {
  position: absolute;
  bottom: 2.8%; /* centred on the quarter labels */
  z-index: 1;
  transform: translateX(-50%);
  opacity: 0;
  transition: opacity var(--dur-fast) ease;
}
.dg-chart-frame.is-hover .dg-chart-datepill--float { opacity: 1; }

/* No backdrop-filter: make the glass near-opaque so text stays readable */
@supports not ((-webkit-backdrop-filter: blur(1px)) or (backdrop-filter: blur(1px))) {
  .dg-chart-tooltip--glass { background: var(--color-bg-surface); }
  .dg-chart-datepill--glass { background: rgb(255 255 255 / 0.85); } /* near-opaque glass; no token */
}`,
      examples: [
        {
          name: "One series",
          html: String.raw`<div class="dg-chart-tooltip">
  <p class="dg-chart-tooltip__head">Q4 FY24</p>
  <dl class="dg-chart-tooltip__body">
    <div class="dg-chart-tooltip__row"><dt class="dg-chart-tooltip__name"><span class="dg-chart-tooltip__dot" aria-hidden="true"></span>Margins</dt><dd class="dg-chart-tooltip__value">73%</dd></div>
  </dl>
</div>`,
        },
        {
          name: "Two series",
          note: "The quarter's value and the target it is held to, in coral.",
          html: String.raw`<div class="dg-chart-tooltip">
  <p class="dg-chart-tooltip__head">Q4 FY25</p>
  <dl class="dg-chart-tooltip__body">
    <div class="dg-chart-tooltip__row"><dt class="dg-chart-tooltip__name"><span class="dg-chart-tooltip__dot" aria-hidden="true"></span>Margins</dt><dd class="dg-chart-tooltip__value">63%</dd></div>
    <div class="dg-chart-tooltip__row"><dt class="dg-chart-tooltip__name"><span class="dg-chart-tooltip__dot dg-chart-tooltip__dot--coral" aria-hidden="true"></span>Target</dt><dd class="dg-chart-tooltip__value">60% or more</dd></div>
  </dl>
</div>`,
        },
        {
          name: "Frosted",
          stage: "glass",
          note: "Growth on track, a quarter ahead: the on-track path only.",
          html: String.raw`<div class="dg-chart-tooltip dg-chart-tooltip--glass">
  <p class="dg-chart-tooltip__head">Q1 FY26</p>
  <dl class="dg-chart-tooltip__body">
    <div class="dg-chart-tooltip__row"><dt class="dg-chart-tooltip__name"><span class="dg-chart-tooltip__dot dg-chart-tooltip__dot--coral" aria-hidden="true"></span>On-track path</dt><dd class="dg-chart-tooltip__value">₹13.2 L / yr</dd></div>
  </dl>
</div>`,
        },
        {
          name: "Date pill",
          html: String.raw`<span class="dg-chart-datepill">Q4 FY24</span>`,
        },
        {
          name: "Date pill, liquid glass",
          stage: "glass",
          html: String.raw`<span class="dg-chart-datepill dg-chart-datepill--glass">Q4 FY24</span>`,
        },
        {
          name: "On the chart",
          pin: "is-hover",
          note: "Crosshair, dot, box and glass pill together. The quarter label under the pill is left out.",
          width: 640,
          html: String.raw`<figure class="dg-chart-frame">
  <figcaption class="dg-chart-frame__caption"><span>% · Q1 FY23 to Q4 FY25</span></figcaption>
  <div class="dg-chart-frame__plot dg-line-chart" role="img" aria-label="${MARGINS_LABEL}">
    <svg class="dg-line-chart__svg" viewBox="0 0 592 141" aria-hidden="true">
      <defs>
        ${lineDefs("dg-ex-tip-chart")}
        ${crossDefs("dg-ex-tip-chart")}
      </defs>
      ${marginsLine("dg-ex-tip-chart")}
      ${cursorAt("dg-ex-tip-chart", 374, 23)}
    </svg>
    <div class="dg-chart-axis" aria-hidden="true">
      <span style="left:1.7%">Q1 FY23</span><span style="left:19.3%">Q3 FY23</span><span style="left:36.8%">Q1 FY24</span><span style="left:80.7%">Q2 FY25</span><span style="left:98.3%">Q4 FY25</span>
    </div>
    <span class="dg-chart-datepill dg-chart-datepill--glass dg-chart-datepill--float" style="left:63.2%" aria-hidden="true">Q4 FY24</span>
    <div class="dg-chart-tooltip dg-chart-tooltip--float" style="left:63.2%;top:4px" aria-hidden="true">
      <p class="dg-chart-tooltip__head">Q4 FY24</p>
      <dl class="dg-chart-tooltip__body">
        <div class="dg-chart-tooltip__row"><dt class="dg-chart-tooltip__name"><span class="dg-chart-tooltip__dot"></span>Margins</dt><dd class="dg-chart-tooltip__value">73%</dd></div>
      </dl>
    </div>
  </div>
</figure>`,
        },
      ],
    },

    /* -------------------------------------------------------------------------------------------- Chart legend */
    {
      id: "chart-legend",
      name: "Chart legend",
      summary: "The key under a chart: each mark drawn small, as the chart draws it, followed by its name in words.",
      source: "src/components/datags/kpi/metric-chart.tsx (Key) · src/components/charts/legend/*, profit-loss-legend.tsx",
      guidelines: [
        "Draw each mark the way the chart does: a short line for a line, a dashed line for a path or target, a dot for a ring or series, the zone swatch for a zone. Never a box that looks like a checkbox.",
        "Every item is words first: Actual, On-track path, Target: 60% or more. Colour only repeats what the words say.",
        "Beside a ring, the list form gives each ring its value with dashed rules between rows.",
        "In the interactive form, pointing at an item focuses its series and the chart dims the other to 25%. Profit and Loss use dots.",
      ],
      a11y: [
        "Marks are aria-hidden spans; the item text is the label.",
        "Hover is an extra for pointer users: the legend still reads as a plain list.",
      ],
      stage: "surface",
      css: String.raw`.dg-chart-legend {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px var(--space-5);
  margin: 0;
  padding: 0;
  list-style: none;
  color: var(--color-text-secondary);
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  line-height: 16px;
}
.dg-chart-legend__item { display: inline-flex; align-items: center; gap: var(--space-1-5); }
.dg-chart-legend__mark { display: inline-block; flex: none; box-sizing: border-box; }

/* Lines: 14px wide */
.dg-chart-legend__mark--line { width: 14px; border-top: 2px solid var(--color-primary); }
.dg-chart-legend__mark--line-coral { width: 14px; border-top: 2px solid var(--color-secondary); }
.dg-chart-legend__mark--dashed { width: 14px; border-top: 2px dashed var(--color-secondary); }
.dg-chart-legend__mark--median { width: 14px; border-top: 1.5px dashed var(--color-text-tertiary); }
/* Zones: the dashed edge on the target's side, under a minimum or over a maximum */
.dg-chart-legend__mark--zone-min { width: 14px; height: 10px; border-bottom: 2px dashed var(--color-secondary); background: var(--color-secondary-subtle); }
.dg-chart-legend__mark--zone-max { width: 14px; height: 10px; border-top: 2px dashed var(--color-secondary); background: var(--color-secondary-subtle); }
/* Dots: 10px */
.dg-chart-legend__mark--dot { width: 10px; height: 10px; border-radius: var(--radius-full); background: var(--color-primary); }
.dg-chart-legend__mark--dot-coral { width: 10px; height: 10px; border-radius: var(--radius-full); background: var(--color-secondary); }
.dg-chart-legend__mark--dot-ghost { width: 10px; height: 10px; border-radius: var(--radius-full); background: var(--color-primary-muted); }
.dg-chart-legend__mark--dot-glow {
  width: 10px;
  height: 10px;
  border-radius: var(--radius-full);
  background: linear-gradient(to top, var(--color-primary-deep), var(--color-primary) 55%, var(--color-primary-muted));
}
/* The target tick on a ring, at a dot's width */
.dg-chart-legend__mark--tick { width: 3px; height: 10px; margin: 0 3.5px; border-radius: var(--radius-full); background: var(--color-secondary); }

.dg-chart-legend__value { color: var(--color-text); font-weight: 500; font-variant-numeric: tabular-nums; }
.dg-chart-legend__value--target { color: var(--color-secondary-text); }

/* List: one row per item with its value (beside a ring) */
.dg-chart-legend--list { flex-direction: column; flex-wrap: nowrap; align-items: stretch; gap: 0; }
.dg-chart-legend--list .dg-chart-legend__item { gap: var(--space-2); padding: var(--space-1-5) 0; }
.dg-chart-legend--list .dg-chart-legend__item + .dg-chart-legend__item { border-top: 1px dashed var(--color-border-strong); }
.dg-chart-legend--list .dg-chart-legend__label { width: 112px; }

/* Interactive: pointing at an item focuses its series */
.dg-chart-legend--interactive { gap: var(--space-4); padding: var(--space-2) var(--space-1); color: var(--color-text); }
.dg-chart-legend--interactive .dg-chart-legend__item {
  gap: var(--space-2);
  padding: var(--space-1-5) var(--space-2);
  border-radius: var(--radius-sm);
  cursor: default;
  transition: background-color var(--dur-fast) var(--ease-out);
}
.dg-chart-legend--interactive .dg-chart-legend__item:hover,
.dg-chart-legend--interactive .dg-chart-legend__item.is-hover { background: var(--color-bg-sunken); }`,
      js: String.raw`// Pointing at a legend item sets data-focus on the chart frame; the chart's CSS dims the other series.
root.querySelectorAll(".dg-chart-legend--interactive").forEach((legend) => {
  const frame = legend.closest(".dg-chart-frame");
  if (!frame) return;
  legend.querySelectorAll("[data-series]").forEach((item) => {
    item.addEventListener("pointerenter", () => { frame.dataset.focus = item.dataset.series; });
    item.addEventListener("pointerleave", () => { delete frame.dataset.focus; });
  });
});`,
      examples: [
        {
          name: "Line keys",
          note: "Growth on track.",
          html: String.raw`<ul class="dg-chart-legend">
  <li class="dg-chart-legend__item"><span class="dg-chart-legend__mark dg-chart-legend__mark--line" aria-hidden="true"></span>Actual</li>
  <li class="dg-chart-legend__item"><span class="dg-chart-legend__mark dg-chart-legend__mark--dashed" aria-hidden="true"></span>On-track path</li>
</ul>`,
        },
        {
          name: "Every mark",
          note: "What each key looks like, with the app's words.",
          width: 520,
          html: String.raw`<ul class="dg-chart-legend">
  <li class="dg-chart-legend__item"><span class="dg-chart-legend__mark dg-chart-legend__mark--line" aria-hidden="true"></span>Above zero</li>
  <li class="dg-chart-legend__item"><span class="dg-chart-legend__mark dg-chart-legend__mark--line-coral" aria-hidden="true"></span>Below zero</li>
  <li class="dg-chart-legend__item"><span class="dg-chart-legend__mark dg-chart-legend__mark--dashed" aria-hidden="true"></span>Target pace: ₹15 L a year</li>
  <li class="dg-chart-legend__item"><span class="dg-chart-legend__mark dg-chart-legend__mark--median" aria-hidden="true"></span>Cohort median: 6 a year</li>
  <li class="dg-chart-legend__item"><span class="dg-chart-legend__mark dg-chart-legend__mark--zone-min" aria-hidden="true"></span>Target: 60% or more</li>
  <li class="dg-chart-legend__item"><span class="dg-chart-legend__mark dg-chart-legend__mark--zone-max" aria-hidden="true"></span>Target: 30 days or fewer</li>
</ul>`,
        },
        {
          name: "With values",
          note: "Beside the customer concentration ring.",
          width: 260,
          html: String.raw`<ul class="dg-chart-legend dg-chart-legend--list">
  <li class="dg-chart-legend__item"><span class="dg-chart-legend__mark dg-chart-legend__mark--dot-ghost" aria-hidden="true"></span><span class="dg-chart-legend__label">Largest customer</span><span class="dg-chart-legend__value">18%</span></li>
  <li class="dg-chart-legend__item"><span class="dg-chart-legend__mark dg-chart-legend__mark--dot-ghost" aria-hidden="true"></span><span class="dg-chart-legend__label">Top 3</span><span class="dg-chart-legend__value">34%</span></li>
  <li class="dg-chart-legend__item"><span class="dg-chart-legend__mark dg-chart-legend__mark--dot-glow" aria-hidden="true"></span><span class="dg-chart-legend__label">Top 5</span><span class="dg-chart-legend__value">46%</span></li>
  <li class="dg-chart-legend__item"><span class="dg-chart-legend__mark dg-chart-legend__mark--tick" aria-hidden="true"></span><span class="dg-chart-legend__label">Target</span><span class="dg-chart-legend__value dg-chart-legend__value--target">Under 40%</span></li>
</ul>`,
        },
        {
          name: "Profit and loss",
          note: "Point at Profit or Loss: the chart dims the other side.",
          width: 640,
          stage: "canvas",
          html: String.raw`<figure class="dg-chart-frame">
  <figcaption class="dg-chart-frame__caption"><span>% · Q1 FY23 to Q4 FY25</span></figcaption>
  <div class="dg-chart-frame__plot" role="img" aria-label="Safety margin by quarter: a loss until Q1 FY24, lowest at −70% in Q1 FY23; a profit since Q2 FY24 and 4% in Q4 FY25.">
    <svg class="dg-line-chart__svg" viewBox="0 0 592 141" aria-hidden="true">
      <defs>
        <clipPath id="dg-ex-legend-pl-above"><rect x="0" y="0" width="592" height="25.6"/></clipPath>
        <clipPath id="dg-ex-legend-pl-below"><rect x="0" y="25.6" width="592" height="115.4"/></clipPath>
      </defs>
      <g class="dg-line-chart__pos" clip-path="url(#dg-ex-legend-pl-above)"><path class="dg-line-chart__line" d="${SAFE}"/></g>
      <g class="dg-line-chart__neg" clip-path="url(#dg-ex-legend-pl-below)"><path class="dg-line-chart__line" d="${SAFE}"/></g>
    </svg>
    ${AXIS}
  </div>
  <ul class="dg-chart-legend dg-chart-legend--interactive">
    <li class="dg-chart-legend__item" data-series="profit"><span class="dg-chart-legend__mark dg-chart-legend__mark--dot" aria-hidden="true"></span>Profit</li>
    <li class="dg-chart-legend__item" data-series="loss"><span class="dg-chart-legend__mark dg-chart-legend__mark--dot-coral" aria-hidden="true"></span>Loss</li>
  </ul>
</figure>`,
        },
        {
          name: "Profit and loss, Loss focused",
          note: "Pinned in the markup: data-focus=\"loss\" on the frame and is-hover on the item. The JS sets both on pointer.",
          width: 640,
          stage: "canvas",
          html: String.raw`<figure class="dg-chart-frame" data-focus="loss">
  <figcaption class="dg-chart-frame__caption"><span>% · Q1 FY23 to Q4 FY25</span></figcaption>
  <div class="dg-chart-frame__plot" role="img" aria-label="Safety margin by quarter: a loss until Q1 FY24, lowest at −70% in Q1 FY23; a profit since Q2 FY24 and 4% in Q4 FY25.">
    <svg class="dg-line-chart__svg" viewBox="0 0 592 141" aria-hidden="true">
      <defs>
        <clipPath id="dg-ex-legend-loss-above"><rect x="0" y="0" width="592" height="25.6"/></clipPath>
        <clipPath id="dg-ex-legend-loss-below"><rect x="0" y="25.6" width="592" height="115.4"/></clipPath>
      </defs>
      <g class="dg-line-chart__pos" clip-path="url(#dg-ex-legend-loss-above)"><path class="dg-line-chart__line" d="${SAFE}"/></g>
      <g class="dg-line-chart__neg" clip-path="url(#dg-ex-legend-loss-below)"><path class="dg-line-chart__line" d="${SAFE}"/></g>
    </svg>
    ${AXIS}
  </div>
  <ul class="dg-chart-legend dg-chart-legend--interactive">
    <li class="dg-chart-legend__item" data-series="profit"><span class="dg-chart-legend__mark dg-chart-legend__mark--dot" aria-hidden="true"></span>Profit</li>
    <li class="dg-chart-legend__item is-hover" data-series="loss"><span class="dg-chart-legend__mark dg-chart-legend__mark--dot-coral" aria-hidden="true"></span>Loss</li>
  </ul>
</figure>`,
        },
      ],
    },
  ],
};
