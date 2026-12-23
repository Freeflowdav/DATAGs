// Insights: the report's explanatory graphics (break-even, where revenue went, the plan against the record, peers)
// and the checks of the deck's claims against our data.
// Shared here, and composed by the components below and by other categories:
//   .dg-provenance (Source tags)
//   .dg-report-block .dg-report-block__title .dg-report-block__frame .dg-report-block__stat .dg-report-block__caption .dg-report-block__foot .dg-report-block__key
//   .dg-fill--* .dg-glow .dg-knob (Report blocks)
//   .dg-claim-chip .dg-emph (Claim checks) · .dg-panel-tag (Panel list)
// Chart layouts switch on their own width: container queries at 560px stand in for the app's sm: screen breakpoint,
// so the charts also fit narrow cards and the portal can show their phone layout.

/* ---------- Markup helpers. The portal shows, and engineers copy, the expanded HTML. ---------- */

const indent = (s, n) => s.replace(/\n/g, `\n${" ".repeat(n)}`);
const TIP = "Filed = from statutory filings. Inferred = calculated by DATAgs from filed figures. Deck = from the founder's pitch deck.";
const KIND = { filed: "Filed", inferred: "Inferred", deck: "Deck" };

/** SourceTag, with ProvenanceTags' confidence after it when one is given. */
const prov = (kind, id, { confidence, end, style } = {}) => `<span class="dg-provenance${end ? " dg-provenance--end" : ""}"${style ? ` style="${style}"` : ""}>
  <span class="dg-provenance__tag">
    <button class="dg-provenance__button" type="button" aria-describedby="${id}">${KIND[kind]}</button>
    <span class="dg-provenance__tip" id="${id}" role="tooltip">${TIP}</span>
  </span>${confidence ? `
  <span aria-hidden="true">·</span>
  <span>${confidence} confidence</span>` : ""}
</span>`;

const blockTitle = (index, heading, { sub, id } = {}) => `<div class="dg-report-block__title">
  <span class="dg-report-block__index" aria-hidden="true">${index ? String(index).padStart(2, "0") : ""}</span>
  <div class="dg-report-block__title-body">
    <h3 class="dg-report-block__heading"${id ? ` id="${id}"` : ""}>${heading}<span class="dg-report-block__mark" aria-hidden="true">*</span></h3>${sub ? `
    <p class="dg-report-block__sub">${sub}</p>` : ""}
  </div>
</div>`;

const pill = (label, value, tone = "") =>
  `<span class="dg-report-block__stat${tone ? ` dg-report-block__stat--${tone}` : ""}">${label}<span class="dg-report-block__stat-rule"></span><span class="dg-report-block__stat-value">${value}</span></span>`;

const SW = {
  ghost: "dg-report-block__swatch dg-fill dg-fill--ghost",
  glow: "dg-report-block__swatch dg-fill dg-fill--glow",
  cost: "dg-report-block__swatch dg-report-block__swatch--dashed dg-fill dg-fill--ghost-coral",
  shortfall: "dg-report-block__swatch dg-report-block__swatch--edge dg-fill dg-fill--shortfall",
  hatch: "dg-report-block__swatch dg-report-block__swatch--dashed dg-fill dg-fill--hatch-coral",
  line: "dg-report-block__key-line",
};
const key = (items) => `<ul class="dg-report-block__key">
${items.map(([sw, label]) => `  <li class="dg-report-block__key-item"><span class="${SW[sw] ?? sw}" aria-hidden="true"></span>${label}</li>`).join("\n")}
</ul>`;

const sk = (w, h, style = "") => `<span class="dg-skeleton" aria-hidden="true" style="width:${w};height:${h}${style ? `;${style}` : ""}"></span>`;
const ROUND = "border-radius:var(--radius-full)";

/** The data behind a chart, for screen readers (the app's SrTable). */
const srTable = (caption, head, rows) => `<div class="dg-sr-only">
  <table>
    <caption>${caption}</caption>
    <thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead>
    <tbody>
${rows.map((r) => `      <tr>${r.map((c, j) => (j ? `<td>${c}</td>` : `<th scope="row">${c}</th>`)).join("")}</tr>`).join("\n")}
    </tbody>
  </table>
</div>`;

/* ---------- Break-even ---------- */

const BE_DATA = `data-revenue="9.93" data-break-even="9.52" data-margin="88.8" data-income="0.365" data-scale="10.5"`;
const BE_TICKS = `<div class="dg-break-even__ticks">
  <span class="dg-break-even__tick" style="left:0%">₹0</span>
  <span class="dg-break-even__tick dg-break-even__tick--minor" style="left:23.8095%">₹2.50L</span>
  <span class="dg-break-even__tick" style="left:47.619%">₹5.00L</span>
  <span class="dg-break-even__tick dg-break-even__tick--minor" style="left:71.4286%">₹7.50L</span>
  <span class="dg-break-even__tick" style="left:95.2381%">₹10.00L</span>
</div>`;
const BE_KEY = key([["ghost", "Revenue up to break-even"], ["glow", "Cushion"], ["shortfall", "Shortfall"], ["line", "Break-even"]]);

/** The chart frame: read-outs, the bar, its scale and key. Below break-even the cushion gives way to the hatched shortfall. */
const beFrame = ({ revenue, gap, income, below }) => `<div class="dg-report-block__frame dg-break-even__frame">
  <div class="dg-break-even__pills" aria-hidden="true">
    <span class="dg-report-block__stat dg-report-block__stat--ink">Revenue<span class="dg-report-block__stat-rule"></span><span class="dg-report-block__stat-value" data-be="revenue">${revenue}</span></span>
    <span class="dg-report-block__stat dg-report-block__stat--ink">Break-even<span class="dg-report-block__stat-rule"></span><span class="dg-report-block__stat-value">₹9.52L</span></span>
    <span class="dg-report-block__stat${below ? " dg-report-block__stat--warn" : ""}" data-be="gap-pill"><span data-be="gap-label">${below ? "Shortfall" : "Cushion"}</span><span class="dg-report-block__stat-rule"></span><span class="dg-report-block__stat-value" data-be="gap">${gap}</span></span>
  </div>
  <div class="dg-break-even__chart" role="img" aria-label="Break-even bar. Revenue ${revenue} is ${gap} ${below ? "below" : "above"} break-even ₹9.52L. Operating income ${income}.">
    <div class="dg-break-even__above"><span class="dg-break-even__label">Break-even ₹9.52L</span></div>
    <div class="dg-break-even__track">
      <span class="dg-break-even__ghost dg-fill dg-fill--ghost"></span>
      <span class="dg-break-even__cushion dg-fill dg-fill--glow-x dg-glow"></span>
      <span class="dg-break-even__shortfall dg-fill dg-fill--shortfall"></span>
      <span class="dg-break-even__line"></span>
      <span class="dg-break-even__knob dg-knob"></span>
    </div>
    ${indent(BE_TICKS, 4)}
  </div>
  ${indent(BE_KEY, 2)}
</div>`;

const beWhatIf = ({ id, loss, lossText, revenue, income, below }) => `<div class="dg-break-even__whatif">
  <div class="dg-break-even__ask">
    <label for="${id}">If revenue fell by</label>
    <output for="${id}" data-be="loss">${lossText}</output>
  </div>
  <input class="dg-break-even__range" id="${id}" type="range" min="0" max="150000" step="5000" value="${loss}" aria-valuetext="${lossText}">
  <div class="dg-break-even__ends" aria-hidden="true"><span>₹0</span><span>₹1.50L</span></div>
  <p class="dg-sr-only" aria-live="polite" data-be="live">Revenue ${revenue}, operating income ${income}. ${below ? "Below break-even" : "Still above break-even"}.</p>
  <div class="dg-break-even__result" aria-hidden="true">
    <div>
      <p class="dg-break-even__name">Revenue</p>
      <p class="dg-break-even__figure" data-be="revenue">${revenue}</p>
    </div>
    <div>
      <p class="dg-break-even__name">Operating income</p>
      <p class="dg-break-even__figure" data-be="income" data-sign="${income.startsWith("−") ? "negative" : "positive"}">${income}</p>
    </div>
    <p class="dg-break-even__status"><span class="dg-break-even__ok">{{icon:CheckCircle:fill}}</span><span class="dg-break-even__no">{{icon:WarningCircle:fill}}</span><span data-be="status">${below ? "Below break-even" : "Still above break-even"}</span></p>
  </div>
</div>`;

const beTable = (revenue, gap, income) => `<div class="dg-sr-only">
  <table>
    <caption>Break-even bar data</caption>
    <thead><tr><th scope="col">Measure</th><th scope="col">Value</th></tr></thead>
    <tbody>
      <tr><th scope="row">Revenue</th><td data-be="revenue">${revenue}</td></tr>
      <tr><th scope="row">Break-even revenue</th><td>₹9.52L</td></tr>
      <tr><th scope="row" data-be="gap-label">Cushion</th><td data-be="gap">${gap}</td></tr>
      <tr><th scope="row">Operating income</th><td data-be="income">${income}</td></tr>
    </tbody>
  </table>
</div>`;

const beFoot = (srcId) => `<div class="dg-report-block__foot">
  <p class="dg-report-block__caption">Each ₹1 lakh of revenue gained or lost moves operating income by about ₹0.89 lakh.</p>
  ${indent(prov("inferred", srcId, { end: true }), 2)}
</div>`;

const beMaths = (id, open) => `<div class="dg-break-even__more">
  <button class="dg-break-even__toggle" type="button" aria-expanded="${open}" aria-controls="${id}">{{icon:CaretDown}}Show the maths</button>
  <dl class="dg-break-even__maths" id="${id}"${open ? "" : " hidden"}>
    <dt>Contribution margin</dt><dd>88.8%</dd>
    <dt>Operating leverage</dt><dd>24.1×</dd>
    <dt>Break-even</dt><dd>Revenue × (1 − 4.1%) = ₹9.52L</dd>
  </dl>
</div>`;

const beRoot = (state, rev, inner, data = false) =>
  `<div class="dg-break-even" data-state="${state}"${data ? ` ${BE_DATA}` : ""} style="--dg-at:90.6667%;--dg-rev:${rev}%">
  ${indent(inner, 2)}
</div>`;

/* ---------- Cost waterfall and pictogram ---------- */

const WF_ROWS = [
  { label: "Revenue from operations", kind: "total", left: 0, width: 100, value: "9.93", link: 100 },
  { label: "Variable costs", kind: "cost", left: 88.8218, width: 11.1782, value: "−1.11", link: 88.8218 },
  { label: "Contribution", kind: "total", left: 0, width: 88.8218, value: "8.82", link: 88.8218 },
  { label: "Fixed costs", kind: "cost", left: 3.6757, width: 85.146, value: "−8.48", link: 3.6757 },
  { label: "Operating income", kind: "result", left: 0, width: 3.6757, value: "0.365" },
];
const WF_FILL = { total: "dg-fill dg-fill--ghost", cost: "dg-waterfall__bar--cost dg-fill dg-fill--ghost-coral", result: "dg-fill dg-fill--glow-x" };
const wfRow = (r) => `<li class="dg-waterfall__row">
  <span class="dg-waterfall__label">${r.label}</span>
  <span class="dg-waterfall__lane${r.kind === "result" ? " dg-glow" : ""}">
    <span class="dg-waterfall__bar ${WF_FILL[r.kind]}" style="left:${r.left}%;width:${r.width}%"></span>${r.link !== undefined ? `
    <span class="dg-waterfall__link" style="left:${r.link}%"></span>` : ""}
  </span>
  <span class="dg-waterfall__value${r.kind === "result" ? " dg-waterfall__value--result" : ""}">${r.value}</span>
</li>`;
const wfMain = (srcId) => `<div class="dg-waterfall__main">
  <ol class="dg-waterfall__rows" role="img" aria-label="Waterfall: Revenue from operations 9.93, Variable costs −1.11, Contribution 8.82, Fixed costs −8.48, Operating income 0.365 lakh rupees.">
    ${indent(WF_ROWS.map(wfRow).join("\n"), 4)}
  </ol>
  ${indent(
    srTable("Where FY25 revenue went, ₹ lakh", ["Line", "From", "To", "Value"], [
      ["Revenue from operations", "0", "9.93", "9.93"],
      ["Variable costs", "8.82", "9.93", "−1.11"],
      ["Contribution", "0", "8.82", "8.82"],
      ["Fixed costs", "0.365", "8.82", "−8.48"],
      ["Operating income", "0", "0.365", "0.365"],
    ]),
    2,
  )}
  ${indent(key([["ghost", "Total"], ["cost", "Cost"], ["glow", "Operating income"]]), 2)}
  <div class="dg-report-block__foot">
    <p class="dg-report-block__caption">Fixed costs, mostly teachers and content, take ₹8.48L of every ₹9.93L earned.</p>
    ${indent(prov("inferred", srcId, { confidence: "high", end: true }), 4)}
  </div>
</div>`;

/** "Of every ₹100": one dot per rupee, ten to a row. parts: [label, count, shape-tone] */
const pictogram = (title, parts) => {
  const dots = parts.flatMap(([, count, kind]) => Array.from({ length: count }, () => `<span class="dg-pictogram__dot dg-pictogram__dot--${kind}"></span>`));
  const rows = [];
  for (let i = 0; i < dots.length; i += 10) rows.push(dots.slice(i, i + 10).join(""));
  const summary = `${title}: ${parts.map(([label, count]) => `₹${count} ${label.toLowerCase()}`).join(", ")}.`;
  return `<figure class="dg-pictogram">
  <figcaption class="dg-pictogram__title">${title}</figcaption>
  <div class="dg-pictogram__grid" role="img" aria-label="${summary}">
    ${rows.join("\n    ")}
  </div>
  <ul class="dg-pictogram__key">
${parts.map(([label, count, kind]) => `    <li class="dg-pictogram__part"><span class="dg-pictogram__dot dg-pictogram__dot--key dg-pictogram__dot--${kind}" aria-hidden="true"></span><span class="dg-pictogram__label">${label}</span><span class="dg-pictogram__count">₹${count}</span></li>`).join("\n")}
  </ul>
</figure>`;
};
const FY25_PARTS = [["Fixed costs", 85, "solid-cost"], ["Variable costs", 11, "ring-cost"], ["Operating income", 4, "solid-income"]];

const waterfall = (id, withPictogram = true) => `<section class="dg-report-block dg-waterfall" aria-labelledby="${id}-title">
  ${indent(blockTitle(2, "Where FY25 revenue went (₹ lakh)", { id: `${id}-title` }), 2)}
  <div class="dg-report-block__frame dg-waterfall__frame">
    ${indent(wfMain(`${id}-src`), 4)}${withPictogram ? `
    ${indent(pictogram("Of every ₹100 earned", FY25_PARTS), 4)}` : ""}
  </div>
</section>`;

/* ---------- Cushion ---------- */

const cushion = ({ state = "profit", be, rev, amount, what, revName, revValue, ends, zoom, label, profitLabel = false }) => `<div class="dg-report-block__frame dg-cushion" data-state="${state}" style="--dg-be:${be}%;--dg-rev:${rev}%" role="img" aria-label="${label}">
  <div class="dg-cushion__over">
    <div class="dg-cushion__callout">
      <span class="dg-cushion__amount">${amount}</span>
      <span class="dg-cushion__what">${what}</span>
      <span class="dg-cushion__bracket"></span>
    </div>
  </div>
  <div class="dg-cushion__strip">
    <div class="dg-cushion__zones">
      <span class="dg-cushion__loss dg-fill dg-fill--ghost-coral">Loss zone</span>
      <span class="dg-cushion__profit dg-fill dg-fill--ghost">${profitLabel ? "Profit zone" : ""}</span>
    </div>${state === "short" ? `
    <span class="dg-cushion__short dg-fill dg-fill--shortfall"></span>` : `
    <span class="dg-cushion__glow dg-fill dg-fill--glow-x dg-glow"><span>Profit<span class="dg-cushion__wide"> zone</span></span></span>`}
    <span class="dg-cushion__line"></span>
    <span class="dg-cushion__knob dg-knob"></span>
  </div>
  <div class="dg-cushion__marks">
    <span class="dg-cushion__mark dg-cushion__mark--be"><span class="dg-cushion__mark-name">Break-even</span><span class="dg-cushion__mark-value">₹9.52L</span></span>
    <span class="dg-cushion__mark dg-cushion__mark--rev"><span class="dg-cushion__mark-name">${revName}</span><span class="dg-cushion__mark-value">${revValue}</span></span>
  </div>
  <div class="dg-cushion__scale"><span>${ends[0]}</span><span>${zoom}</span><span>${ends[1]}</span></div>
</div>`;

/* ---------- Peer strips ---------- */

const STRIPS = {
  revenue: {
    name: "Revenue (adjusted)", scale: "Log scale", you: 73.99, youText: "₹9.93L", median: 41.64, medianText: "₹1.33L", gap: [41.64, 32.35],
    rating: "Better than typical", caption: "Median of 86 early-stage companies · DATAgs cohort", kind: "filed",
    label: "Revenue (adjusted): you ₹9.93L, median ₹1.33L, Better than typical",
  },
  ccc: {
    name: "Cash conversion cycle", scale: "Linear scale · lower is better", you: 0, youAlign: "start", youText: "0 days", median: 35, medianText: "21 days", gap: [0, 35],
    rating: "Better than typical", caption: "Median of 80 early-stage companies · DATAgs cohort. Schools, parents and overseas learners pay as you deliver", kind: "inferred",
    label: "Cash conversion cycle: you 0 days, median 21 days, Better than typical",
  },
  gm: {
    name: "Gross margin", scale: "Linear scale", you: 65.3, youText: "65.3%", band: [60, 15], rangeText: "60% to 75%", gap: [65.3, 2.2],
    rating: "Inside the range", caption: "DATAgs EdTech reference ranges, 2025-26", kind: "inferred",
    label: "Gross margin: you 65.3%, reference range 60% to 75%, Inside the range",
  },
};
const strip = (m, id) => `<li class="dg-strip">
  <div>
    <p class="dg-strip__name">${m.name}</p>
    <p class="dg-strip__scale">${m.scale}</p>
  </div>
  <div class="dg-strip__plot" role="img" aria-label="${m.label}">
    <span class="dg-strip__you${m.youAlign ? ` dg-strip__you--${m.youAlign}` : ""}" style="left:${m.you}%">You ${m.youText}</span>
    <span class="dg-strip__track dg-fill dg-fill--ghost"></span>${m.band ? `
    <span class="dg-strip__band" style="left:${m.band[0]}%;width:${m.band[1]}%"></span>` : ""}${m.median !== undefined ? `
    <span class="dg-strip__median" style="left:${m.median}%"></span>
    <span class="dg-strip__typical" style="left:${m.median}%">Median ${m.medianText}</span>` : `
    <span class="dg-strip__typical dg-strip__typical--start" style="left:${m.band[0]}%">Range ${m.rangeText}</span>`}
    <span class="dg-strip__gap dg-glow" style="left:${m.gap[0]}%;width:${m.gap[1]}%"></span>
    <span class="dg-strip__dot dg-knob" style="left:${m.you}%"></span>
  </div>
  <div class="dg-strip__verdict">
    <p class="dg-strip__rating">${m.rating}</p>
    ${indent(prov(m.kind, id, { confidence: "high", end: true }), 4)}
  </div>
  <p class="dg-strip__caption">${m.caption}</p>
</li>`;
const strips = (ids, prefix) => `<div class="dg-report-block__frame">
  <ul class="dg-strips">
    ${indent(ids.map((k) => strip(STRIPS[k], `${prefix}-${k}`)).join("\n"), 4)}
  </ul>
</div>`;

/* ---------- Plan vs record ---------- */

const PLAN = [
  { label: "FY25 filed", value: "9.93", pct: 13.6102, filed: true },
  { label: "Deck 2025", value: "22", pct: 30.1535, online: 20, product: 2, split: [90.9091, 9.0909] },
  { label: "Deck 2026", value: "36", pct: 49.3421, online: 30, product: 6, split: [83.3333, 16.6667] },
  { label: "Deck 2027", value: "57", pct: 78.125, online: 45, product: 12, split: [78.9474, 21.0526] },
];
const planRow = (r, i) => `<li class="dg-plan__row">
  <span class="dg-plan__name">${r.label}</span>
  <div class="dg-plan__line">
    <span class="dg-plan__value${r.filed ? " dg-plan__value--filed" : ""}">${r.value}</span>
    <span class="dg-plan__lane${r.filed ? " dg-glow" : ""}">
      <span class="dg-plan__leader"></span>
      <span class="dg-plan__bar" style="width:${r.pct}%">${r.filed ? `<span class="dg-plan__whole dg-fill dg-fill--glow-x"></span>` : `<span class="dg-plan__whole dg-plan__whole--deck dg-fill dg-fill--ghost-coral"></span><span class="dg-plan__part dg-fill dg-fill--ghost-coral" style="width:${r.split[0]}%"></span><span class="dg-plan__part dg-plan__part--product dg-fill dg-fill--hatch-coral" style="width:${r.split[1]}%"></span>`}</span>
      <span class="dg-plan__tag" style="left:${r.pct}%">${r.label}${r.filed ? "" : `<span class="dg-plan__mix"> · ${r.online} + ${r.product}</span>`}</span>
      ${r.filed ? `<span class="dg-plan__knob dg-knob" style="left:13.6102%"></span>` : `<span class="dg-plan__filed" style="left:13.6102%"></span>`}
    </span>
  </div>${i === 1 ? `
  <p class="dg-plan__gap">+12.1 vs filed in the deck's first year</p>` : ""}
</li>`;
const plan = (id, split = false) => `<section class="dg-report-block dg-plan" data-split="${split}" aria-labelledby="${id}-title">
  <div class="dg-plan__head">
    ${indent(blockTitle(3, "Deck projections vs filed accounts (₹ lakh, total revenue)", { id: `${id}-title` }), 4)}
    <button class="dg-plan__split" type="button" aria-pressed="${split}">Split by stream</button>
  </div>
  <div class="dg-report-block__frame dg-plan__frame">
    <ol class="dg-plan__rows" role="img" aria-label="Filed revenue FY25 9.93 lakh. Deck projections: Deck 2025 22, Deck 2026 36, Deck 2027 57 lakh.">
      ${indent(PLAN.map(planRow).join("\n"), 6)}
    </ol>
    ${indent(
      srTable("Deck projections vs filed accounts, ₹ lakh", ["Year", "Source", "Online classes", "Product", "Total"], [
        ["FY25 filed", "Filed", "Not separated", "Not separated", "9.93"],
        ["Deck 2025", "Projected in deck", "20", "2", "22"],
        ["Deck 2026", "Projected in deck", "30", "6", "36"],
        ["Deck 2027", "Projected in deck", "45", "12", "57"],
      ]),
      4,
    )}
    <ul class="dg-report-block__key">
      <li class="dg-report-block__key-item"><span class="${SW.glow}" aria-hidden="true"></span>Filed</li>
      <li class="dg-report-block__key-item"><span class="${SW.line}" aria-hidden="true"></span>Filed FY25 line</li>
      <li class="dg-report-block__key-item"><span class="${SW.cost}" aria-hidden="true"></span><span>Projected in deck<span class="dg-plan__when-split">: online classes</span></span></li>
      <li class="dg-report-block__key-item dg-plan__when-split"><span class="${SW.hatch}" aria-hidden="true"></span>Projected in deck: product</li>
      <li class="dg-report-block__key-item">${indent(prov("deck", `${id}-src`), 6)}</li>
    </ul>
  </div>
  <p class="dg-report-block__caption">Filed accounts don't separate service from product, so the deck's 70/30 mix and Padakattu kit growth can't be checked yet.</p>
</section>`;

/* ---------- Claim checks ---------- */

const tag = (t) => `<span class="dg-panel-tag">${t}</span>`;
const emph = (t) => `<span class="dg-emph">${t}</span>`;
const chip = (tone, label, dir) =>
  `<span class="dg-claim-chip dg-claim-chip--${tone}">${dir ? `{{icon:Arrow${dir}:bold}}` : `<span class="dg-claim-chip__dot" aria-hidden="true"></span>`}${label}</span>`;

/** CompareBars: your deck over our data, on one scale. Decorative; the reading line says it in words. */
const compare = (c) => `<div class="dg-compare" aria-hidden="true">
  <div class="dg-compare__row">
    <span class="dg-compare__who">Your deck</span>
    <span class="dg-compare__track">
      <span class="dg-compare__bar dg-fill dg-fill--glow-x" style="left:${c.bar[0]}%;width:${c.bar[1]}%"></span>${c.over ? `
      <span class="dg-compare__over dg-fill dg-fill--ghost-coral" style="left:${c.over[0]}%;width:${c.over[1]}%"><span class="dg-compare__over-label">${c.over[2]}</span></span>` : ""}
    </span>
    <span class="dg-compare__value dg-compare__value--deck">${c.deck}</span>
  </div>
  <div class="dg-compare__row">
    <span class="dg-compare__who">Our data</span>
    <span class="dg-compare__track">
      <span class="dg-compare__data${c.comparison ? " dg-compare__data--comparison" : " dg-fill dg-fill--ghost"}" style="left:${c.data[0]}%;width:${c.data[1]}%"></span>${c.range ? `
      <span class="dg-compare__range" style="left:${c.range[0]}%;width:${c.range[1]}%"></span>` : ""}${c.zero !== undefined ? `
      <span class="dg-compare__zero" style="left:${c.zero}%"></span>` : ""}
    </span>
    <span class="dg-compare__value">${c.dataText} <span class="dg-compare__qual">${c.qual}</span></span>
  </div>
</div>`;

const META = (page, extra = "") => `<span>Page ${page}</span><span aria-hidden="true">·</span>${extra || "<span>Quote found on the page</span>"}`;
const IMAGE_NOTE = `<span class="dg-claim__warn">Read from an image, not checked against the page's text</span>`;
const CLAIMS = {
  c6: {
    label: "75,000+ schools", type: "Customers", chip: chip("weak", "Above our estimate", "Up"),
    bars: { bar: [0, 30.1282], over: [30.1282, 66.0256, "+51,500 past our data"], deck: "75,000", data: [0, 26.9231], range: [23.7179, 6.4103], dataText: "21,000", qual: "est." },
    reading: `${emph("3.6×")} our estimate of private unaided schools<span class="dg-claim__fits"> <span class="dg-claim__muted" aria-hidden="true">·</span> Fits if you mean primary schools (98.7%)</span>`,
    quote: "75,000+ schools across Karnataka", meta: META(5), data: "21,000 (range 18,500 to 23,500) · Estimate from UDISE+ 2025-26",
    others: [[`${emph("98.7%")} of all 76,000 primary schools`, chip("healthy", "Fits")]],
  },
  c3: {
    tier: "TAM", label: "₹2,000 Cr market", type: "Market size", chip: chip("healthy", "Fits the data"),
    bars: { bar: [0, 18.4911], deck: "₹2,000 Cr", data: [0, 83.2101], range: [72.1154, 24.0385], dataText: "₹9,000 Cr", qual: "counted" },
    reading: `${emph("22.2%")} of the students' ₹9,000 Cr market`,
    quote: "Kannada learning for Karnataka's primary schools is a ₹2,000 Cr opportunity", meta: META(4), data: "₹9,000 Cr (range ₹7,800 to 10,400 Cr) · School central view",
    others: [[`${emph("1.8×")} school fees known so far, a lower bound`, chip("na", "Lower bound")]],
  },
  c5: {
    tier: "SAM", label: "1.1 Cr students", type: "Customers", chip: chip("healthy", "Fits the data"),
    bars: { bar: [0, 91.9732], deck: "1.1 Cr", data: [0, 96.1538], dataText: "1.15 Cr", qual: "counted" },
    reading: `${emph("95.7%")} of all primary-school students`,
    quote: "1.1 Cr students in Karnataka's primary classes", meta: META(5, `<span>Quote found on the page</span><span aria-hidden="true">·</span><span>Deck cites UDISE+ 2023-24</span>`), data: "1.15 Cr · UDISE+ 2025-26",
  },
  c7: {
    tier: "SOM", label: "₹60 Cr by year 3", type: "Market size", chip: chip("healthy", "Fits the data"),
    bars: { bar: [0, 1.6722], deck: "2 L students", data: [0, 96.1538], dataText: "1.15 Cr", qual: "counted" },
    reading: `Needs 2 L students at ₹3,000 a year: ${emph("1.7%")} of all students`,
    quote: "SOM ₹60 Cr: 2,500 partner schools by year 3", meta: META(6, IMAGE_NOTE), data: "1.15 Cr · UDISE+ 2025-26",
    others: [[`<span class="dg-claim__muted">Against primary schools: </span>Priced per student, but this group counts schools.`, chip("na", "Not comparable")]],
  },
  c4: {
    label: "12% growth a year", type: "Growth", chip: chip("na", "Comparison only"),
    bars: { bar: [8.7719, 87.7193], deck: "12%", data: [0, 8.7719], comparison: true, zero: 8.7719, dataText: "−1.2%", qual: "compare" },
    reading: `Enrolment here changed ${emph("−1.2%")} a year, 2022-23 to 2025-26`,
    quote: "a market growing at 12% CAGR", meta: META(4), data: "−1.2% · UDISE+ 2022-23 to 2025-26",
  },
  c8: {
    label: "₹250 a student a month", type: "Price", chip: chip("na", "Comparison only"),
    bars: { bar: [0, 60.0962], deck: "₹250", data: [0, 96.1538], comparison: true, dataText: "₹400", qual: "compare" },
    reading: `${emph("62.5%")} of household spend per person, any age`,
    quote: "₹250 per student per month", meta: META(9), data: "₹400 · HCES 2023-24",
  },
  gap: {
    tier: "SOM", label: "₹60 Cr by year 3", type: "Market size", chip: chip("na", "Couldn't check"),
    reading: "Priced per student, but this group counts schools.",
    quote: "SOM ₹60 Cr: 2,500 partner schools by year 3", meta: META(6, IMAGE_NOTE),
  },
};

const claim = (c, id, open = false) => `<li class="dg-claim">
  <div class="dg-claim__head">
    <p class="dg-claim__what">${c.tier ? tag(c.tier) : ""}<span class="dg-claim__label">${c.label}</span><span class="dg-claim__type">${c.type}</span></p>
    ${c.chip}
  </div>${c.bars ? `
  <div class="dg-claim__bars">
    ${indent(compare(c.bars), 4)}
  </div>` : ""}
  <div class="dg-claim__read">
    <p class="dg-claim__reading">${c.reading}</p>
    <button class="dg-claim__more" type="button" aria-expanded="${open}" aria-controls="${id}">Quote and sources{{icon:CaretDown}}</button>
  </div>
  <div class="dg-claim__sources" id="${id}"${open ? "" : " hidden"}>
    <q class="dg-claim__quote">${c.quote}</q>
    <p class="dg-claim__meta">${c.meta}</p>${c.data ? `
    <p class="dg-claim__data"><span class="dg-claim__muted">Data: </span>${c.data}</p>` : ""}${c.others ? `
    <p class="dg-claim__also">Also checked</p>
    <ul class="dg-claim__others">
${c.others.map(([text, ch]) => `      <li class="dg-claim__other"><span>${text}</span>${ch}</li>`).join("\n")}
    </ul>` : ""}
  </div>
</li>`;

const GROUP_TONE = { off: "weak", fits: "healthy", untested: "na", gap: "na" };
const group = (outcome, title, items, prefix, { note, open = [] } = {}) => `<section class="dg-claim-group${outcome === "gap" ? " dg-claim-group--gap" : ""}" aria-label="${title}">
  <div class="dg-claim-group__head">
    <h4 class="dg-claim-group__title"><span class="dg-claim-group__dot dg-claim-group__dot--${GROUP_TONE[outcome]}" aria-hidden="true"></span>${title}</h4>
    <span class="dg-claim-group__count">${items.length} ${items.length === 1 ? "claim" : "claims"}</span>${note ? `
    <p class="dg-claim-group__note">${note}</p>` : ""}
  </div>
  <ul class="dg-claim-group__list">
    ${indent(items.map((k) => claim(CLAIMS[k], `${prefix}-${k}`, open.includes(k))).join("\n"), 4)}
  </ul>
</section>`;
const CLAIMS_KEY = key([
  ["dg-report-block__swatch dg-report-block__swatch--wide dg-fill dg-fill--glow-x", "Your deck"],
  ["dg-report-block__swatch dg-report-block__swatch--wide dg-fill dg-fill--ghost", "Our data"],
  ["dg-claims__range", "Data's range"],
  ["dg-report-block__swatch dg-report-block__swatch--wide dg-report-block__swatch--dashed dg-fill dg-fill--ghost-coral", "Past the data"],
]);

/* The deck's pages, drawn small, with the claim's quote marked where it sits */
const DECK_PAGES = {
  3: { title: "Who we serve", lines: ["B2B: government and private schools (LKG to Class 5), after-school programs", "Starting in Karnataka, then the rest of South India"] },
  4: { title: "The opportunity", lines: ["Kannada learning for Karnataka's primary schools is a ₹2,000 Cr opportunity, a market growing at 12% CAGR"] },
  5: { title: "Market size", lines: ["1.1 Cr students in Karnataka's primary classes", "75,000+ schools across Karnataka"], foot: "Source: UDISE+ 2023-24" },
  6: { title: "Our path to year 3", chart: "SOM ₹60 Cr: 2,500 partner schools by year 3" },
  9: { title: "Pricing", lines: ["₹250 per student per month"] },
};
const marked = (quote, figure) => {
  const at = figure ? quote.indexOf(figure) : -1;
  return `<mark class="dg-deck-page__mark">${at < 0 ? quote : `${quote.slice(0, at)}<span class="dg-deck-page__figure">${figure}</span>${quote.slice(at + figure.length)}`}</mark>`;
};
const pageLine = (text, quote, figure) => {
  const at = text.indexOf(quote);
  return at < 0
    ? `<p class="dg-deck-page__line">${text}</p>`
    : `<p class="dg-deck-page__line dg-deck-page__line--marked">${text.slice(0, at)}${marked(quote, figure)}${text.slice(at + quote.length)}</p>`;
};
const deckPage = (n, quote, figure) => {
  const p = DECK_PAGES[n];
  return `<figure class="dg-deck-page" aria-label="Page ${n} of your deck, with this claim marked">
  <div class="dg-deck-page__top"><span>Samparkisu pitch deck</span><span>${n} / 14</span></div>
  <p class="dg-deck-page__title">${p.title}</p>${p.lines ? `
  <div class="dg-deck-page__lines">
    ${p.lines.map((l) => pageLine(l, quote, figure)).join("\n    ")}
  </div>` : ""}${p.chart ? `
  <div class="dg-deck-page__chart">
    ${pageLine(p.chart, quote, figure)}
    <div class="dg-deck-page__bars" aria-hidden="true"><span class="dg-deck-page__bar" style="height:13.3333%"></span><span class="dg-deck-page__bar" style="height:40%"></span><span class="dg-deck-page__bar${p.chart === quote ? " dg-deck-page__bar--marked" : ""}" style="height:100%"></span></div>
    <div class="dg-deck-page__ticks" aria-hidden="true"><span>Year 1</span><span>Year 2</span><span>Year 3</span></div>
  </div>` : ""}${p.foot ? `
  <p class="dg-deck-page__foot">${p.foot}</p>` : ""}
</figure>`;
};

const ENTRIES = [
  { id: "c1", page: 3, label: "Schools and after-school programs", chip: chip("na", "Not scored"), reading: "Sets which customers we compare against", quote: DECK_PAGES[3].lines[0], cta: "See who your deck sells to" },
  { id: "c2", page: 3, label: "Karnataka first", chip: chip("na", "Not scored"), reading: "Sets where we look", quote: DECK_PAGES[3].lines[1], cta: "See who your deck sells to" },
  { id: "c3", page: 4, tier: "TAM", label: "₹2,000 Cr market", chip: chip("healthy", "Fits"), reading: CLAIMS.c3.reading, quote: CLAIMS.c3.quote, figure: "₹2,000 Cr" },
  { id: "c4", page: 4, label: "12% growth a year", chip: chip("na", "Compared"), reading: CLAIMS.c4.reading, quote: CLAIMS.c4.quote, figure: "12% CAGR" },
  { id: "c5", page: 5, tier: "SAM", label: "1.1 Cr students", chip: chip("healthy", "Fits"), reading: CLAIMS.c5.reading, quote: CLAIMS.c5.quote, figure: "1.1 Cr" },
  { id: "c6", page: 5, label: "75,000+ schools", chip: chip("weak", "Above estimate", "Up"), reading: `${emph("3.6×")} our estimate of private unaided schools`, quote: CLAIMS.c6.quote, figure: "75,000+" },
  { id: "c7", page: 6, tier: "SOM", label: "₹60 Cr by year 3", chip: chip("healthy", "Fits"), reading: CLAIMS.c7.reading, quote: CLAIMS.c7.quote, figure: "₹60 Cr", image: true },
  { id: "c8", page: 9, label: "₹250 a student a month", chip: chip("na", "Compared"), reading: CLAIMS.c8.reading, quote: CLAIMS.c8.quote, figure: "₹250" },
];
const deckEntry = (e, id, open) => `<li class="dg-deck-claim">
  <button class="dg-deck-claim__head" type="button" aria-expanded="${open}" aria-controls="${id}">
    <span class="dg-deck-claim__text">
      <span class="dg-deck-claim__title">${e.tier ? tag(e.tier) : ""}<span class="dg-deck-claim__label">${e.label}</span></span>
      <span class="dg-deck-claim__reading">${e.reading}</span>
    </span>
    <span class="dg-deck-claim__end">${e.chip}<span class="dg-deck-claim__caret" aria-hidden="true">{{icon:CaretDown:bold}}</span></span>
  </button>
  <div class="dg-deck-claim__body" id="${id}"${open ? "" : " hidden"}>
    ${indent(deckPage(e.page, e.quote, e.figure), 4)}
    <div class="dg-deck-claim__foot">
      <span class="dg-deck-claim__note${e.image ? " dg-deck-claim__note--warn" : ""}">${e.image ? `Read from a chart on page ${e.page}, so check the figure` : `Word for word from page ${e.page}`}</span>
      <a class="dg-deck-claim__link" href="#">${e.cta ?? "See the full check"}{{icon:ArrowRight:bold}}</a>
    </div>
  </div>
</li>`;
const deckTrigger = (prefix, open, extra = "") => `<button class="dg-deck-claims__trigger${extra}" type="button" aria-expanded="${open}" aria-controls="${prefix}-panel" aria-haspopup="dialog" aria-label="Your deck's claims (8)">
  <span class="dg-deck-claims__glyph" aria-hidden="true"><span class="dg-deck-claims__open">{{icon:Quotes:fill}}</span><span class="dg-deck-claims__close">{{icon:X:bold}}</span></span>
  <span class="dg-deck-claims__short">Claims</span><span class="dg-deck-claims__long">Your deck's claims</span>
  <span class="dg-deck-claims__count">8</span>
</button>`;
const deckClaims = (prefix, open, openId, style = "") => `<div class="dg-deck-claims"${style ? ` style="${style}"` : ""}>
  <div class="dg-deck-claims__anchor">
    ${indent(deckTrigger(prefix, open), 4)}
    <div class="dg-deck-claims__panel" id="${prefix}-panel" role="dialog" aria-labelledby="${prefix}-title" tabindex="-1"${open ? "" : " hidden"}>
      <div class="dg-deck-claims__head">
        <h3 class="dg-deck-claims__title" id="${prefix}-title">What your deck claims</h3>
        <p class="dg-deck-claims__lede">8 claims from your 14-page deck, uploaded 02 Nov 2026. Open one to see it on its page.</p>
      </div>
      <div class="dg-deck-claims__list">
${[3, 4, 5, 6, 9]
  .map(
    (n) => `        <section aria-labelledby="${prefix}-p${n}">
          <h4 class="dg-deck-claims__page" id="${prefix}-p${n}">Page ${n}</h4>
          <ul class="dg-deck-claims__entries">
            ${indent(ENTRIES.filter((e) => e.page === n).map((e) => deckEntry(e, `${prefix}-${e.id}`, e.id === openId)).join("\n"), 12)}
          </ul>
        </section>`,
  )
  .join("\n")}
      </div>
    </div>
  </div>
</div>`;

/* ---------- Market size ---------- */

const rings = ({ title, circles, base, items }) => `<section class="dg-rings">
  <h4 class="dg-rings__title">${title}</h4>
  <div class="dg-rings__plot">
    <svg class="dg-rings__svg" viewBox="0 0 220 210" aria-hidden="true">
      ${circles.join("\n      ")}
    </svg>
  </div>
  <dl class="dg-rings__list">
    <div class="dg-rings__row">
      <dt><span class="dg-rings__name"><span class="dg-rings__swatch dg-rings__swatch--base" aria-hidden="true"></span>${base[0]}</span><span class="dg-rings__detail">${base[1]}</span></dt>
      <dd class="dg-rings__value">${base[2]}</dd>
    </div>
${items
  .map(
    ([name, share, verdict, value]) => `    <div class="dg-rings__row dg-rings__row--ring">
      <dt class="dg-rings__name"><span class="dg-rings__swatch dg-rings__swatch--ring" aria-hidden="true"></span>${name}<span class="dg-rings__share">${share} of the market</span></dt>
      <dd class="dg-rings__value">${verdict}${value}</dd>
    </div>`,
  )
  .join("\n")}
  </dl>
</section>`;
const RINGS_INR = rings({
  title: "In ₹ a year",
  circles: [
    `<circle class="dg-rings__high" cx="110" cy="110" r="96"/>`,
    `<circle class="dg-rings__base" cx="110" cy="116.69" r="89.31"/>`,
    `<circle class="dg-rings__ring" cx="110" cy="163.9" r="42.1"/>`,
    `<text class="dg-rings__tier" x="110" y="135.8">TAM</text>`,
    `<circle class="dg-rings__ring" cx="110" cy="198.71" r="7.29"/>`,
    `<text class="dg-rings__tier" x="110" y="186.42">SOM</text>`,
  ],
  base: ["Market for primary-school students", "Range ₹7,800 to 10,400 Cr · School central view", "₹9,000 Cr"],
  items: [
    ["Your TAM", "22%", chip("healthy", "Fits"), "₹2,000 Cr"],
    ["Your SOM", "0.7%", chip("healthy", "Fits"), "₹60 Cr"],
  ],
});
const RINGS_STUDENTS = rings({
  title: "In students",
  circles: [
    `<circle class="dg-rings__base" cx="110" cy="110" r="96"/>`,
    `<circle class="dg-rings__ring" cx="110" cy="112.11" r="93.89"/>`,
    `<text class="dg-rings__tier" x="110" y="32.22">SAM</text>`,
    `<circle class="dg-rings__ring" cx="110" cy="193.34" r="12.66"/>`,
    `<text class="dg-rings__tier" x="110" y="175.68">SOM</text>`,
  ],
  base: ["All students counted", "UDISE+ 2025-26", "1.15 Cr"],
  items: [
    ["Your SAM", "96%", chip("healthy", "Fits"), "1.1 Cr"],
    ["Your SOM needs", "1.7%", chip("healthy", "Fits"), "2 L students"],
  ],
});
const cell = (head, body, size = false) =>
  `<span class="dg-groups__cell${size ? " dg-groups__cell--size" : ""}"><span class="dg-groups__th">${head}</span>${body}</span>`;
const fig = (text, unit = "", star = false) => `<span class="dg-groups__fig">${text}${unit ? `<span class="dg-groups__unit"> ${unit}</span>` : ""}${star ? `<sup class="dg-groups__unit">*</sup>` : ""}</span>`;
const NA = `<span class="dg-groups__unit">Not available</span>`;
const GROUPS = `<section class="dg-groups">
  <div class="dg-groups__head">
    <h4 class="dg-groups__title">Customer groups we counted</h4>
    <span class="dg-groups__where">Karnataka · never added together</span>
  </div>
  <div class="dg-groups__cols" aria-hidden="true"><span>Group</span><span>Customers</span><span>Spend each</span><span>Market a year</span></div>
  <ul class="dg-groups__list">
    <li class="dg-groups__row"><span class="dg-groups__group">Primary-school students${tag("B2C")}</span>${cell("Customers", fig("1.15 Cr"))}${cell("Spend each", fig("₹400", "a month", true))}${cell("Market a year", fig("₹9,000 Cr"), true)}</li>
    <li class="dg-groups__row"><span class="dg-groups__group">Primary schools${tag("B2B")}</span>${cell("Customers", fig("76,000"))}${cell("Spend each", fig("≥ ₹1.5 L", "a year"))}${cell("Market a year", fig("≥ ₹1,140 Cr"), true)}</li>
    <li class="dg-groups__row"><span class="dg-groups__group">Private unaided schools${tag("B2B")}</span>${cell("Customers", fig("~21,000"))}${cell("Spend each", NA)}${cell("Market a year", NA, true)}</li>
  </ul>
  <p class="dg-groups__foot">≥ lower bound, could be more · ~ our estimate · * spend per person of any age, for comparison only<br>Sources: UDISE+ 2025-26, HCES 2023-24, School central view, Estimate from UDISE+ 2025-26</p>
</section>`;
const MATCH = `<ul class="dg-match">
  <li class="dg-match__base">
    <div>
      <q class="dg-match__wording">government and private schools (LKG to Class 5)</q>
      <p class="dg-match__meta">Page 3 · Not in our data: <span class="dg-match__missing">LKG and UKG</span></p>
      <ul class="dg-match__pools" aria-label="Groups we counted">
        <li class="dg-match__pool">Primary-school students<span class="dg-match__count">1.15 Cr</span></li>
        <li class="dg-match__pool">Primary schools<span class="dg-match__count">76,000</span></li>
        <li class="dg-match__pool">Private unaided schools<span class="dg-match__count">~21,000</span></li>
      </ul>
    </div>
    <span class="dg-status dg-status--accent"><span class="dg-status__dot" aria-hidden="true"></span>Partly in our data</span>
  </li>
  <li class="dg-match__base">
    <div>
      <q class="dg-match__wording">after-school programs</q>
      <p class="dg-match__meta">Page 3</p>
    </div>
    <span class="dg-status dg-status--na"><span class="dg-status__dot" aria-hidden="true"></span>Not in our data yet</span>
  </li>
</ul>`;

/* ---------- Signal readings ---------- */

const READINGS = [
  {
    title: "Coverage fell as people left",
    body: "Role coverage went from 6 of 6 departments to 4 of 6 in FY 2024-25, and retention from 67% to 57%. The same departures explain both: the marketer left in Q1, the tech lead in Q2 and the developer in Q3, and no one has joined Marketing or Product &amp; tech since. Those departments were staffed before; they emptied when those people went.",
    links: [["rc", "Role coverage"], ["ret", "Retention"]],
  },
  {
    title: "The team's gap is the founders' gap",
    body: "Software engineering and product management are the critical skills neither founder has, and Product &amp; tech is the department that's empty now. With no technical founder, that work depended on two hires, so when they left there was no one to pick it up.",
    links: [["ed", "Expert density"], ["rc", "Role coverage"]],
  },
];
const readingLink = ([id, name], extra = "") => `<a class="dg-readings__link${extra}" href="#metric-${id}">${name}{{icon:ArrowDown}}</a>`;
const readings = (id, items, body) => `<section class="dg-card dg-readings" aria-labelledby="${id}">
  <div class="dg-card__head">
    <div class="dg-card__heading">
      <h2 class="dg-card__title" id="${id}">Reading the signals together</h2>
      <p class="dg-card__sub">What your metrics say side by side. The charts below show each one on its own.</p>
    </div>
  </div>
  ${body ?? `<ol class="dg-readings__list">
${items
  .map(
    (r) => `    <li class="dg-readings__item">
      <h3 class="dg-readings__title">${r.title}</h3>
      <p class="dg-readings__body">${r.body}</p>
      <p class="dg-readings__links">${r.links.map((l) => readingLink(l)).join("")}</p>
    </li>`,
  )
  .join("\n")}
  </ol>`}
</section>`;

/* ---------- Panel list ---------- */

const listPanel = (title, count, rows, { note, open } = {}) => `<section class="dg-list-panel${open ? " dg-list-panel--open" : ""}">
  <div class="dg-list-panel__head">
    <div class="dg-list-panel__top">
      <h4 class="dg-list-panel__title">${title}</h4>
      <span class="dg-list-panel__count">${count}</span>
    </div>${note ? `
    <p class="dg-list-panel__note">${note}</p>` : ""}
  </div>
  <ul class="dg-list-panel__rows">
    ${indent(rows.join("\n"), 4)}
  </ul>
</section>`;
const SEAT = `<span class="dg-list-panel__seat" aria-hidden="true">{{icon:User:fill}}</span>`;
const name = (n, t) => `<span class="dg-list-panel__name">${n}${t ? tag(t) : ""}</span>`;
const skillOpen = (n) => `<li class="dg-list-panel__row">${name(n, n === "Software engineering" ? "Core" : "")}<span class="dg-list-panel__end">None</span><span class="dg-list-panel__detail">No founder has worked in it</span></li>`;
const skillCovered = ([n, core, who, yrs]) =>
  `<li class="dg-list-panel__row">${name(n, core ? "Core" : "")}<span class="dg-list-panel__end dg-list-panel__end--strong">${yrs}</span><span class="dg-list-panel__detail">${SEAT}<span class="dg-list-panel__who">${who}</span></span></li>`;
const SKILLS_OPEN = listPanel("Not covered yet", "2 of 7", ["Software engineering", "Product management"].map(skillOpen), { note: "No founder has 2 yrs in these", open: true });
const SKILLS_COVERED = listPanel(
  "Covered",
  "5 of 7",
  [
    ["Teaching &amp; curriculum", true, "Aditiya Kashyap", "7 yrs"],
    ["Sales", true, "Aditiya Kashyap", "3 yrs"],
    ["Finance &amp; fundraising", false, "Raghav Shetty", "5.5 yrs"],
    ["Operations", false, "Raghav Shetty", "5 yrs"],
    ["Partnerships", false, "Aditiya Kashyap", "3 yrs"],
  ].map(skillCovered),
  { note: "A founder has 2 yrs or more in each" },
);
const DEPTS_EMPTY = listPanel(
  "Needs someone",
  "2 of 6",
  [
    `<li class="dg-list-panel__row dg-list-panel__row--text">${name("Product &amp; tech", "Critical")}<div class="dg-list-panel__detail"><p class="dg-list-panel__line">No one since Q3 FY25, when the developer left</p><p class="dg-list-panel__sub">A technical co-founder, a fractional CTO or a contract team could cover it.</p></div></li>`,
    `<li class="dg-list-panel__row dg-list-panel__row--text">${name("Marketing")}<div class="dg-list-panel__detail"><p class="dg-list-panel__line">No one since Q1 FY25, when the marketer left</p></div></li>`,
  ],
  { open: true },
);
const dept = ([n, people, who]) =>
  `<li class="dg-list-panel__row dg-list-panel__row--wide">${name(n)}<span class="dg-list-panel__end dg-list-panel__end--quiet">${people}</span><span class="dg-list-panel__detail">${SEAT}<span>${who}</span></span></li>`;
const DEPTS_COVERED = listPanel(
  "Covered",
  "4 of 6",
  [
    ["Teaching &amp; curriculum", "9 people", "Aditiya Kashyap · 8 teachers"],
    ["Sales &amp; partnerships", "3 people", "Aditiya Kashyap · 2 sales executives"],
    ["Operations", "3 people", "Raghav Shetty · 2 operations coordinators"],
    ["Finance &amp; admin", "1 person", "Raghav Shetty"],
  ].map(dept),
);

/* ================================================================================================================ */

export default {
  id: "insights",
  name: "Report insights",
  intro:
    "The report's explanatory graphics and the checks on the deck's claims. Each graphic makes one point, says it in words for screen readers, and labels every mark in plain words. Violet carries the data; coral marks costs, deck projections, losses and the part past our data.",
  components: [
    /* -------------------------------------------------------------------------------------------- Source tags */
    {
      id: "source-tag",
      name: "Source tags",
      summary: "Where a figure comes from (Filed, Inferred or Deck) as quiet dotted-underlined text, with how sure we are after it.",
      source: "src/components/datags/report/financial-gap/shared.tsx (SourceTag, ProvenanceTags)",
      guidelines: [
        "Put one after any figure a founder might question: under a chart's caption, beside a peer rating, under a headline figure.",
        "Filed is from statutory filings, Inferred is calculated by DATAgs from filed figures, Deck is from the founder's pitch deck. The tooltip says all three, every time.",
        "Add the confidence (high, medium, low) when the figure has one; leave it off on a caption that already names the source.",
        "Near the right edge use dg-provenance--end so the definitions open leftwards.",
        "Report cards keep their own Inferred tag (dg-source-tag, in Report). Use dg-provenance everywhere else.",
      ],
      a11y: [
        "The word is a real button with aria-describedby pointing at the role=\"tooltip\" definitions, so focus reads them too.",
        "The middle dot is aria-hidden; the confidence is plain text.",
      ],
      stage: "surface",
      css: String.raw`.dg-provenance {
  display: inline-flex; flex-wrap: wrap; align-items: baseline; gap: 0 var(--space-1-5);
  color: var(--color-text-tertiary); font-family: var(--font-sans); font-size: var(--text-sm);
  line-height: 16px;
}
.dg-provenance__tag { position: relative; display: inline-flex; }
.dg-provenance__button {
  padding: 0; border: 0; border-radius: 6px; /* rounded-sm in the app: no 6px radius token */
  background: none; color: var(--color-text-secondary); font: 500 var(--text-sm) / 16px var(--font-sans);
  text-decoration: underline dotted var(--color-text-tertiary); text-underline-offset: 4px; cursor: help;
  transition: color var(--dur-fast) ease;
}
.dg-provenance__button:hover, .dg-provenance__button.is-hover, .dg-provenance.is-hover .dg-provenance__button { color: var(--color-text); }
.dg-provenance__button:focus-visible, .dg-provenance__button.is-focus, .dg-provenance.is-focus .dg-provenance__button {
  outline: 2px solid var(--color-focus); outline-offset: 2px;
}

/* The definitions: closed until hover or focus, so they never widen the page */
.dg-provenance__tip {
  position: absolute; top: calc(100% + 8px); left: 0; z-index: 40; display: none; box-sizing: border-box;
  width: min(280px, 80vw); padding: var(--space-2) var(--space-3); border-radius: var(--radius-lg);
  background: var(--color-action); box-shadow: var(--shadow-float); color: var(--color-on-action);
  font-size: var(--text-sm); font-weight: 400; line-height: 1.45; text-align: left; pointer-events: none;
}
.dg-provenance--end .dg-provenance__tip { right: 0; left: auto; }
.dg-provenance__tag:hover .dg-provenance__tip,
.dg-provenance__tag:focus-within .dg-provenance__tip,
.dg-provenance.is-hover .dg-provenance__tip,
.dg-provenance.is-focus .dg-provenance__tip { display: block; }`,
      examples: [
        { name: "Filed", html: prov("filed", "dg-ex-src-filed") },
        { name: "Inferred", html: prov("inferred", "dg-ex-src-inferred") },
        { name: "Deck", html: prov("deck", "dg-ex-src-deck") },
        { name: "Hover: the definitions open", pin: "is-hover", note: "The margin only makes room in the preview.", html: prov("filed", "dg-ex-src-hover", { style: "margin-bottom:96px" }) },
        { name: "Keyboard focus", pin: "is-focus", html: prov("inferred", "dg-ex-src-focus", { style: "margin-bottom:96px" }) },
        {
          name: "Near the right edge",
          pin: "is-hover",
          note: "dg-provenance--end opens the definitions leftwards.",
          html: prov("inferred", "dg-ex-src-end", { end: true, style: "display:flex;width:max-content;margin:0 0 96px auto" }),
        },
        {
          name: "With confidence",
          html: `<div style="display:flex;flex-direction:column;gap:12px">
  ${indent(prov("filed", "dg-ex-src-c1", { confidence: "high" }), 2)}
  ${indent(prov("inferred", "dg-ex-src-c2", { confidence: "medium" }), 2)}
  ${indent(prov("deck", "dg-ex-src-c3", { confidence: "high" }), 2)}
</div>`,
        },
        {
          name: "After a caption",
          width: 640,
          html: `<div class="dg-report-block__foot">
  <p class="dg-report-block__caption">Fixed costs, mostly teachers and content, take ₹8.48L of every ₹9.93L earned.</p>
  ${indent(prov("inferred", "dg-ex-src-foot", { confidence: "high", end: true }), 2)}
</div>`,
        },
      ],
    },

    /* -------------------------------------------------------------------------------------------- Report blocks */
    {
      id: "report-block",
      name: "Report blocks",
      summary: "The furniture every report chart sits in: the numbered block title, the chart ground, the read-out pills, the caption and the marks.",
      source: "src/components/datags/report/financial-gap/shared.tsx (BlockTitle, ChartFrame, StatPill, Caption) · src/index.css",
      guidelines: [
        "A block reads title, chart, caption, 24px apart (32px from 640px). Wrap it in dg-report-block. The app's BlockTitle, ChartFrame, StatPill and Caption are its __title, __frame, __stat and __caption parts, and any chart can use them on their own.",
        "The title carries a two-digit index and the coral asterisk that marks every report section. The sub line says what is compared with what.",
        "Stat pills sit above a chart and repeat its key figures. The value is violet, ink for plain context, coral text only for a shortfall.",
        "Marks: dg-fill--ghost for context, dg-fill--glow for the one figure that matters, dg-fill--ghost-coral with a dashed edge for costs and deck projections, dg-fill--shortfall for a loss. Coral never stands for anything else.",
        "Every chart has a key in words (dg-report-block__key). Loading keeps the title and draws the frame with skeletons; a failed chart keeps the title and puts the error in the frame.",
      ],
      a11y: [
        "The block is a section labelled by its title. The index and asterisk are aria-hidden.",
        "Stat pills repeat the chart, so their row is aria-hidden; the chart's role=\"img\" label and its dg-sr-only table carry the figures.",
      ],
      stage: "surface",
      css: String.raw`/* One block: title, chart, caption */
.dg-report-block { display: flex; flex-direction: column; gap: var(--space-6); font-family: var(--font-sans); }
@media (min-width: 640px) { .dg-report-block { gap: var(--space-8); } }

/* BlockTitle */
.dg-report-block__title { display: grid; gap: var(--space-1) var(--space-3); font-family: var(--font-sans); }
.dg-report-block__index { color: var(--color-text-tertiary); font-size: var(--text-md); font-weight: 500; font-variant-numeric: tabular-nums; }
.dg-report-block__title-body { min-width: 0; }
.dg-report-block__heading {
  margin: 0; color: var(--color-text); font-size: 21px; /* no token between 19px and 24px */
  font-weight: 500; line-height: 1.2; letter-spacing: -0.025em; text-wrap: balance;
}
.dg-report-block__mark { margin-left: var(--space-1); vertical-align: top; color: var(--color-text-tertiary); /* coral in the app; the library keeps coral for targets and losses */ font-size: 0.8em; }
.dg-report-block__sub { max-width: 68ch; margin: var(--space-2) 0 0; color: var(--color-text-secondary); font-size: var(--text-base); line-height: 1.55; }
@media (min-width: 640px) {
  .dg-report-block__title { grid-template-columns: 36px minmax(0, 1fr); }
  .dg-report-block__index { padding-top: 7px; }
  .dg-report-block__heading { font-size: var(--text-3xl); }
}

/* ChartFrame: the chart ground, a pale panel that warms toward violet at its base */
.dg-report-block__frame {
  box-sizing: border-box; padding: var(--space-4); border-radius: var(--radius-xl);
  background:
    radial-gradient(120% 70% at 50% 115%, color-mix(in oklab, var(--color-primary) 5%, transparent), transparent 70%),
    var(--gradient-chart-ground);
  box-shadow: var(--shadow-chart-ground);
  font-family: var(--font-sans);
}
@media (min-width: 640px) { .dg-report-block__frame { padding: var(--space-6); } }

/* StatPill: "Label | value" */
.dg-report-block__stat {
  display: inline-flex; align-items: center; gap: var(--space-2-5); height: 36px; padding: 0 var(--space-4);
  border-radius: var(--radius-full); background: var(--color-bg-surface);
  box-shadow: 0 0 0 1px rgb(var(--rgb-ink) / 0.04), 0 1px 2px rgb(20 16 60 / 0.05), 0 4px 12px -4px rgb(20 16 60 / 0.08); /* the pill's own lift: no token */
  color: var(--color-text); font-family: var(--font-sans); font-size: var(--text-md); white-space: nowrap;
}
.dg-report-block__stat-rule { width: 1px; height: 14px; background: var(--color-border-strong); }
.dg-report-block__stat-value { color: var(--color-primary); font-weight: 500; font-variant-numeric: tabular-nums; }
.dg-report-block__stat--ink .dg-report-block__stat-value { color: var(--color-text); }
.dg-report-block__stat--warn .dg-report-block__stat-value { color: var(--color-secondary-text); }
@media (max-width: 639px) {
  .dg-report-block__stat { gap: var(--space-2); height: var(--control-sm); padding: 0 var(--space-3); font-size: var(--text-sm); }
}

/* Caption, and the row that pairs it with its source */
.dg-report-block__caption { max-width: 68ch; margin: 0; color: var(--color-text-secondary); font-family: var(--font-sans); font-size: var(--text-md); line-height: 1.5; }
.dg-report-block__foot { display: flex; flex-direction: column; align-items: flex-start; gap: var(--space-2); }
.dg-report-block__foot > .dg-report-block__caption { flex: 1; }
@media (min-width: 640px) { .dg-report-block__foot { flex-direction: row; align-items: baseline; gap: var(--space-3); } }

/* Chart key: every mark named in words beside a swatch of it */
.dg-report-block__key {
  display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1-5) var(--space-5); margin: 0;
  padding: 0; list-style: none; color: var(--color-text-secondary); font-family: var(--font-sans);
  font-size: var(--text-sm);
}
.dg-report-block__key-item { display: inline-flex; align-items: center; gap: var(--space-1-5); }
.dg-report-block__swatch { flex: none; box-sizing: border-box; width: 10px; height: 10px; border-radius: var(--radius-2xs); }
.dg-report-block__swatch--wide { width: 14px; }
.dg-report-block__swatch--dashed { border: 1px dashed var(--color-secondary-text); }
.dg-report-block__swatch--edge { border: 1px solid var(--color-secondary-text); }
.dg-report-block__key-line { flex: none; height: 12px; border-left: 2px dashed var(--color-primary-deep); }

/* Marks */
.dg-fill { background-repeat: no-repeat; }
.dg-fill--ghost {
  background-image: linear-gradient(180deg, color-mix(in oklab, var(--color-primary) 32%, var(--color-tint-base)), color-mix(in oklab, var(--color-primary) 20%, var(--color-tint-base)));
  box-shadow: inset 0 0 0 1px var(--color-primary-border);
}
.dg-fill--ghost-coral {
  background-image: linear-gradient(180deg, color-mix(in oklab, var(--color-secondary) 30%, var(--color-tint-base)), color-mix(in oklab, var(--color-secondary) 18%, var(--color-tint-base)));
}
.dg-fill--glow {
  background-image:
    radial-gradient(circle at 30% 14%, rgb(255 255 255 / 0.9) 0 1px, transparent 1.6px),
    radial-gradient(circle at 68% 30%, rgb(255 255 255 / 0.75) 0 1px, transparent 1.6px),
    radial-gradient(circle at 40% 48%, rgb(255 255 255 / 0.6) 0 0.8px, transparent 1.4px),
    radial-gradient(circle at 72% 66%, rgb(255 255 255 / 0.5) 0 0.8px, transparent 1.4px),
    linear-gradient(to top, var(--color-glow-base), var(--color-primary) 55%, var(--color-glow-tip));
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.45), inset 0 0 0 1px rgb(255 255 255 / 0.12);
}
.dg-fill--glow-x {
  background-image:
    radial-gradient(circle at 84% 30%, rgb(255 255 255 / 0.9) 0 1px, transparent 1.6px),
    radial-gradient(circle at 66% 70%, rgb(255 255 255 / 0.7) 0 1px, transparent 1.6px),
    radial-gradient(circle at 48% 36%, rgb(255 255 255 / 0.55) 0 0.8px, transparent 1.4px),
    radial-gradient(circle at 92% 64%, rgb(255 255 255 / 0.6) 0 0.8px, transparent 1.4px),
    linear-gradient(to right, var(--color-glow-base), var(--color-primary) 55%, var(--color-glow-tip));
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.4), inset 0 0 0 1px rgb(255 255 255 / 0.12);
}
.dg-fill--shortfall { color: var(--color-secondary); background-image: repeating-linear-gradient(-45deg, currentColor 0 1.5px, transparent 1.5px 5px); }
.dg-fill--hatch-coral {
  background-color: var(--color-secondary-subtle);
  background-image: repeating-linear-gradient(-45deg, var(--color-secondary) 0 1.5px, transparent 1.5px 6px);
}
/* The glow under the bar that matters; it follows the bar's shape */
.dg-glow { filter: drop-shadow(0 6px 14px color-mix(in oklab, var(--color-primary) 40%, transparent)); }
/* The white knob where a reference line meets the bar that matters */
.dg-knob {
  border-radius: var(--radius-full); background: var(--color-bg-surface);
  box-shadow: 0 0 0 4px color-mix(in oklab, var(--color-primary) 24%, transparent), 0 2px 6px rgb(30 20 90 / 0.28);
}`,
      examples: [
        {
          name: "Block title",
          width: 720,
          html: blockTitle(1, "How close FY25 came to break-even", { sub: "Revenue against the point where FY25 would have made neither a profit nor a loss" }),
        },
        { name: "Block title without a sub line", width: 720, html: blockTitle(2, "Where FY25 revenue went (₹ lakh)") },
        {
          name: "Stat pills",
          note: "Ink for context, violet for the figure that matters, coral text for a shortfall.",
          html: `<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px">
  ${pill("Revenue", "₹9.93L", "ink")}
  ${pill("Cushion", "₹41,000")}
  ${pill("Shortfall", "₹9,000", "warn")}
</div>`,
        },
        {
          name: "Marks and their key",
          width: 720,
          html: `<div class="dg-report-block__frame">
  ${indent(
    key([
      ["ghost", "Context"],
      ["glow", "The figure that matters"],
      ["cost", "Cost or deck projection"],
      ["hatch", "Second deck stream"],
      ["shortfall", "Shortfall"],
      ["line", "Reference line"],
    ]),
    2,
  )}
</div>`,
        },
        {
          name: "Composed block",
          width: 760,
          html: `<section class="dg-report-block" aria-labelledby="dg-ex-rb-title">
  ${indent(blockTitle(2, "Where FY25 revenue went (₹ lakh)", { id: "dg-ex-rb-title" }), 2)}
  <div class="dg-report-block__frame">
    <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px" aria-hidden="true">
      ${pill("Revenue", "₹9.93L", "ink")}
      ${pill("Operating income", "₹36,500")}
    </div>
  </div>
  <div class="dg-report-block__foot">
    <p class="dg-report-block__caption">Fixed costs, mostly teachers and content, take ₹8.48L of every ₹9.93L earned.</p>
    ${indent(prov("inferred", "dg-ex-rb-src", { confidence: "high", end: true }), 4)}
  </div>
</section>`,
        },
        {
          name: "Loading",
          note: "The title is real; the frame holds the chart's shape.",
          width: 760,
          html: `<section class="dg-report-block" aria-labelledby="dg-ex-rb-load">
  ${indent(blockTitle(4, "How you compare", { id: "dg-ex-rb-load", sub: "Your value against early-stage companies and sector ranges" }), 2)}
  <div class="dg-report-block__frame" aria-busy="true" style="display:flex;flex-direction:column;gap:16px">
    <span class="dg-sr-only" role="status">Loading How you compare</span>
    ${sk("40%", "12px")}
    ${sk("100%", "8px", ROUND)}
    ${sk("40%", "12px")}
    ${sk("100%", "8px", ROUND)}
  </div>
</section>`,
        },
        {
          name: "Error",
          width: 760,
          html: `<section class="dg-report-block" aria-labelledby="dg-ex-rb-err">
  ${indent(blockTitle(4, "How you compare", { id: "dg-ex-rb-err" }), 2)}
  <div class="dg-report-block__frame">
    <div class="dg-error dg-error--compact" role="alert">
      <span class="dg-error__icon" aria-hidden="true">{{icon:WarningCircle}}</span>
      <p class="dg-error__title">Couldn't load this chart</p>
      <p class="dg-error__body">Something went wrong on our side. Your data is safe.</p>
      <div class="dg-error__action"><button class="dg-retry" type="button">{{icon:ArrowClockwise}}Retry</button></div>
    </div>
  </div>
</section>`,
        },
      ],
    },

    /* -------------------------------------------------------------------------------------------- Break-even bar */
    {
      id: "break-even",
      name: "Break-even bar",
      summary: "How close the year came to a loss: revenue on one bar, a ghost up to break-even and the glowing cushion past it, with a what-if slider.",
      source: "src/components/datags/report/financial-gap/break-even-bar.tsx",
      guidelines: [
        "One bar from ₹0 to the scale end. Up to break-even is ghost violet, the cushion past it glows, and break-even is a dashed line with a white knob.",
        "Below break-even the cushion gives way to a hatched shortfall with a coral edge, the pill reads Shortfall and the status turns to Below break-even. There is no overshoot here; coral is only the shortfall.",
        "The slider asks If revenue fell by, in ₹5,000 steps to ₹1.50L. Operating income moves by the contribution margin (88.8%) for each rupee lost. The investor view drops the slider.",
        "Keep the caption's rule of thumb and the Show the maths disclosure. Composes Report blocks and Source tags.",
        "Set --dg-at (break-even) and --dg-rev (revenue) as percentages of the scale on the root; the included script redraws from the data- attributes.",
      ],
      a11y: [
        "The bar is role=\"img\" with one sentence: revenue, how far above or below break-even, operating income. A dg-sr-only table repeats the figures.",
        "The slider has a label, aria-valuetext in rupees and a polite live sentence; the big figures under it are aria-hidden.",
        "Status is an icon and words, never colour alone.",
      ],
      stage: "surface",
      css: String.raw`.dg-break-even { --dg-at: 0%; --dg-rev: 0%; container-type: inline-size; font-family: var(--font-sans); }
.dg-break-even__frame { display: flex; flex-direction: column; gap: var(--space-5); }
.dg-break-even__pills { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-2); }

/* The bar */
.dg-break-even__above { position: relative; height: 28px; font-size: var(--text-sm); }
.dg-break-even__label {
  position: absolute; bottom: 10px; left: var(--dg-at); transform: translateX(-85%);
  color: var(--color-primary-deep); font-weight: 500; white-space: nowrap; font-variant-numeric: tabular-nums;
}
.dg-break-even__track { position: relative; height: 48px; border-radius: var(--radius-md); background: var(--color-bg-surface); box-shadow: inset 0 0 0 1px var(--color-border); }
.dg-break-even__ghost, .dg-break-even__cushion, .dg-break-even__shortfall { position: absolute; top: 0; bottom: 0; box-sizing: border-box; }
.dg-break-even__ghost { left: 0; width: min(var(--dg-rev), var(--dg-at)); border-radius: var(--radius-sm); }
.dg-break-even__cushion { left: var(--dg-at); width: calc(var(--dg-rev) - var(--dg-at)); border-radius: var(--radius-sm); }
.dg-break-even__shortfall {
  display: none; left: var(--dg-rev); width: calc(var(--dg-at) - var(--dg-rev));
  border: 2px solid var(--color-secondary-text); border-radius: 4px; /* no 4px radius token */
}
.dg-break-even[data-state="below"] .dg-break-even__cushion { display: none; }
.dg-break-even[data-state="below"] .dg-break-even__shortfall { display: block; }
.dg-break-even__line { position: absolute; top: -10px; bottom: -10px; left: var(--dg-at); transform: translateX(-50%); border-left: 2px dashed var(--color-primary-deep); }
.dg-break-even__knob { position: absolute; top: 50%; left: var(--dg-at); width: 14px; height: 14px; transform: translate(-50%, -50%); }
.dg-break-even__ticks { position: relative; height: 20px; margin-top: var(--space-1-5); color: var(--color-text-tertiary); font-size: var(--text-xs); font-variant-numeric: tabular-nums; }
.dg-break-even__tick { position: absolute; transform: translateX(-50%); white-space: nowrap; }
.dg-break-even__tick:first-child { transform: none; }

/* What if revenue fell */
.dg-break-even__whatif {
  display: flex; flex-direction: column; gap: var(--space-3); padding: var(--space-4);
  border: 1px solid var(--color-border); border-radius: 16px; /* no 16px radius token */
  background: var(--color-bg-surface);
}
.dg-break-even__ask { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--space-2); color: var(--color-text); font-size: var(--text-base); font-weight: 500; font-variant-numeric: tabular-nums; }
.dg-break-even__range { width: 100%; height: 8px; margin: 0; accent-color: var(--color-primary); cursor: pointer; }
.dg-break-even__range:focus-visible, .dg-break-even__range.is-focus { outline: 2px solid var(--color-focus); outline-offset: 4px; }
.dg-break-even__ends { display: flex; justify-content: space-between; color: var(--color-text-tertiary); font-size: var(--text-xs); font-variant-numeric: tabular-nums; }
.dg-break-even__result {
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3) var(--space-6);
  padding-top: var(--space-4); border-top: 1px solid var(--color-border);
}
.dg-break-even__name { margin: 0; color: var(--color-text-tertiary); font-size: var(--text-sm); }
.dg-break-even__figure {
  margin: 0; color: var(--color-text); font-size: 20px; /* no 20px type token */
  font-weight: 500; letter-spacing: var(--tracking-tight); font-variant-numeric: tabular-nums;
}
.dg-break-even__figure[data-sign="negative"] { color: var(--color-secondary-text); }
.dg-break-even__status {
  display: inline-flex; grid-column: span 2; align-items: center; align-self: end; gap: var(--space-1-5);
  margin: 0; color: var(--color-primary); font-size: var(--text-base); font-weight: 500;
}
.dg-break-even__status .dg-icon { width: 16px; height: 16px; }
.dg-break-even__ok { display: inline-flex; }
.dg-break-even__no { display: none; }
.dg-break-even[data-state="below"] .dg-break-even__status { color: var(--color-secondary-text); }
.dg-break-even[data-state="below"] .dg-break-even__ok { display: none; }
.dg-break-even[data-state="below"] .dg-break-even__no { display: inline-flex; }

/* Show the maths */
.dg-break-even__toggle {
  display: inline-flex; align-items: center; gap: var(--space-1-5); padding: 0; border: 0;
  border-radius: var(--radius-full); background: none; color: var(--color-text);
  font: 500 var(--text-md) / 1.5 var(--font-sans); text-decoration: underline;
  text-decoration-color: var(--color-border-strong); text-underline-offset: 5px; cursor: pointer;
  transition: text-decoration-color var(--dur-fast) ease;
}
.dg-break-even__toggle:hover, .dg-break-even__toggle.is-hover { text-decoration-color: var(--color-text); }
.dg-break-even__toggle:focus-visible, .dg-break-even__toggle.is-focus { outline: 2px solid var(--color-focus); outline-offset: 2px; }
.dg-break-even__toggle .dg-icon { width: 14px; height: 14px; transition: transform var(--dur-fast) ease; }
.dg-break-even__toggle[aria-expanded="true"] .dg-icon { transform: rotate(180deg); }
.dg-break-even__maths { display: grid; gap: var(--space-2) var(--space-6); max-width: 68ch; margin: var(--space-3) 0 0; font-size: var(--text-md); font-variant-numeric: tabular-nums; }
.dg-break-even__maths[hidden] { display: none; }
.dg-break-even__maths dt { color: var(--color-text-tertiary); }
.dg-break-even__maths dd { margin: 0; color: var(--color-text); }

@container (max-width: 559px) { .dg-break-even__tick--minor { display: none; } }
@container (min-width: 560px) {
  .dg-break-even__whatif { padding: var(--space-5); }
  .dg-break-even__result { grid-template-columns: auto auto 1fr; }
  .dg-break-even__status { grid-column: auto; justify-self: end; }
  .dg-break-even__maths { grid-template-columns: auto 1fr; }
}`,
      js: String.raw`root.querySelectorAll(".dg-break-even").forEach((el) => {
  const toggle = el.querySelector(".dg-break-even__toggle");
  if (toggle) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      const maths = el.querySelector("#" + toggle.getAttribute("aria-controls"));
      if (maths) maths.hidden = !open;
    });
  }
  const range = el.querySelector(".dg-break-even__range");
  if (!range || !el.dataset.revenue) return;
  const n = (k) => Number(el.dataset[k]);
  // ₹36,500 under a lakh, ₹9.93L from a lakh; a true minus sign
  const inr = (r) => {
    const a = Math.abs(r);
    const body = a < 100000 ? Math.round(a).toLocaleString("en-IN") : (a / 100000).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + "L";
    return (r < 0 && Math.round(a) !== 0 ? "−" : "") + "₹" + body;
  };
  const set = (k, text) => el.querySelectorAll('[data-be="' + k + '"]').forEach((node) => { node.textContent = text; });
  range.addEventListener("input", () => {
    const loss = Number(range.value);
    const x = loss / 100000;
    const rev = n("revenue") - x;
    const be = n("breakEven");
    const below = rev < be;
    // Operating income falls by the contribution margin for each rupee lost; shown to the nearest ₹100
    const income = Math.round(Math.round((n("income") - (n("margin") / 100) * x) * 100000) / 100) * 100;
    const revenue = inr(Math.round(rev * 100000));
    const gap = inr(Math.round(Math.abs(rev - be) * 100000));
    const status = below ? "Below break-even" : "Still above break-even";
    el.dataset.state = below ? "below" : "above";
    el.style.setProperty("--dg-rev", Math.min(100, Math.max(0, (rev / n("scale")) * 100)) + "%");
    set("loss", inr(loss));
    set("revenue", "₹" + rev.toFixed(2) + "L");
    set("gap-label", below ? "Shortfall" : "Cushion");
    set("gap", gap);
    set("income", inr(income));
    set("status", status);
    set("live", "Revenue " + revenue + ", operating income " + inr(income) + ". " + status + ".");
    el.querySelectorAll('[data-be="income"]').forEach((node) => { node.dataset.sign = income < 0 ? "negative" : "positive"; });
    el.querySelectorAll('[data-be="gap-pill"]').forEach((node) => node.classList.toggle("dg-report-block__stat--warn", below));
    range.setAttribute("aria-valuetext", inr(loss));
    const chart = el.querySelector(".dg-break-even__chart");
    if (chart) chart.setAttribute("aria-label", "Break-even bar. Revenue " + revenue + " is " + gap + (below ? " below" : " above") + " break-even " + inr(Math.round(be * 100000)) + ". Operating income " + inr(income) + ".");
  });
});`,
      examples: [
        {
          name: "FY25 with the what-if slider",
          note: "The founder view. Drag the slider: past ₹45,000 the year drops below break-even.",
          width: 760,
          html: `<section class="dg-report-block dg-break-even" data-state="above" ${BE_DATA} style="--dg-at:90.6667%;--dg-rev:94.5714%" aria-labelledby="dg-ex-be-title">
  ${indent(blockTitle(1, "How close FY25 came to break-even", { sub: "Revenue against the point where FY25 would have made neither a profit nor a loss", id: "dg-ex-be-title" }), 2)}
  ${indent(beFrame({ revenue: "₹9.93L", gap: "₹41,000", income: "₹36,500" }), 2)}
  ${indent(beWhatIf({ id: "dg-ex-be-range", loss: 0, lossText: "₹0", revenue: "₹9.93L", income: "₹36,500" }), 2)}
  ${indent(beTable("₹9.93L", "₹41,000", "₹36,500"), 2)}
  ${indent(beFoot("dg-ex-be-src"), 2)}
  ${indent(beMaths("dg-ex-be-maths", false), 2)}
</section>`,
        },
        {
          name: "Reached, thinner cushion",
          note: "Revenue down ₹25,000: ₹16,000 above break-even. Also the investor view, which has no slider.",
          width: 720,
          html: beRoot("above", "92.1905", beFrame({ revenue: "₹9.68L", gap: "₹16,000", income: "₹14,300" })),
        },
        {
          name: "Short of break-even",
          note: "Revenue down ₹50,000: the hatched shortfall and the coral Shortfall pill.",
          width: 720,
          html: beRoot("below", "89.8095", beFrame({ revenue: "₹9.43L", gap: "₹9,000", income: "−₹7,900", below: true })),
        },
        {
          name: "What-if, below break-even",
          width: 560,
          html: beRoot("below", "89.8095", beWhatIf({ id: "dg-ex-be-range-2", loss: 50000, lossText: "₹50,000", revenue: "₹9.43L", income: "−₹7,900", below: true }), true),
        },
        {
          name: "Slider, keyboard focus",
          pin: "is-focus",
          width: 520,
          html: `<input class="dg-break-even__range" id="dg-ex-be-range-3" type="range" min="0" max="150000" step="5000" value="25000" aria-label="If revenue fell by" aria-valuetext="₹25,000">`,
        },
        { name: "Show the maths, open", width: 560, html: beRoot("above", "94.5714", beMaths("dg-ex-be-maths-2", true)) },
        { name: "Show the maths, hover", pin: "is-hover", html: `<button class="dg-break-even__toggle" type="button" aria-expanded="false">{{icon:CaretDown}}Show the maths</button>` },
        {
          name: "Phone",
          note: "Under 560px the ₹2.50L and ₹7.50L ticks drop out.",
          width: 360,
          html: beRoot("above", "94.5714", beFrame({ revenue: "₹9.93L", gap: "₹41,000", income: "₹36,500" })),
        },
        {
          name: "Loading",
          width: 720,
          html: `<div class="dg-report-block__frame dg-break-even__frame" aria-busy="true">
  <span class="dg-sr-only" role="status">Loading the break-even bar</span>
  <div class="dg-break-even__pills">
    ${sk("118px", "36px", ROUND)}
    ${sk("136px", "36px", ROUND)}
    ${sk("128px", "36px", ROUND)}
  </div>
  ${sk("100%", "48px", "margin-top:28px;border-radius:var(--radius-md)")}
  ${sk("60%", "12px")}
</div>`,
        },
      ],
    },

    /* -------------------------------------------------------------------------------------------- Cost waterfall */
    {
      id: "cost-waterfall",
      name: "Cost waterfall",
      summary: "Where the year's revenue went, from revenue through each cost to operating income, one row a step.",
      source: "src/components/datags/report/financial-gap/cost-waterfall.tsx",
      guidelines: [
        "Totals (revenue, contribution) are ghost bars from 0. Each cost floats between its start and end as a coral ghost with a dashed edge. Operating income is the one glowing bar.",
        "Values sit right, signed with a true minus (−1.11). Every step between totals in the app is a cost; don't paint a step that adds in coral.",
        "Dashed violet connectors carry a bar's far edge to the next row: a cost hands on its left edge, a total its right edge. They drop out on phones.",
        "On phones the label sits above its bar. From 860px the pictogram (Of every ₹100 earned) sits beside the rows.",
        "Rows come from the payload as given. FY25's rows don't add up exactly (9.93 − 9.59 is 0.34, the report states 0.365); never correct them in the markup.",
      ],
      a11y: [
        "The list is role=\"img\" with every row in one sentence, and a dg-sr-only table gives From, To and Value.",
        "The key names Total, Cost and Operating income in words.",
      ],
      stage: "surface",
      css: String.raw`.dg-waterfall { container-type: inline-size; font-family: var(--font-sans); }
.dg-waterfall__frame { display: grid; gap: var(--space-6); }
.dg-waterfall__main { display: flex; flex-direction: column; gap: var(--space-4); min-width: 0; }
.dg-waterfall__rows { display: flex; flex-direction: column; gap: var(--space-3); margin: 0; padding: 0; list-style: none; }
.dg-waterfall__row { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: var(--space-1) var(--space-3); }
.dg-waterfall__label { grid-column: span 2; color: var(--color-text-secondary); font-size: var(--text-md); }
.dg-waterfall__lane { position: relative; height: 28px; }
.dg-waterfall__bar { position: absolute; top: 0; bottom: 0; box-sizing: border-box; min-width: 4px; border-radius: 8px; } /* no 8px radius token */
.dg-waterfall__bar--cost { border: 1px dashed var(--color-secondary-text); }
.dg-waterfall__link { position: absolute; top: 100%; display: none; height: 8px; border-left: 1px dashed var(--color-primary-muted); }
.dg-waterfall__value { color: var(--color-text); font-size: var(--text-md); font-weight: 500; text-align: right; font-variant-numeric: tabular-nums; }
.dg-waterfall__value--result { color: var(--color-primary); }
@container (min-width: 560px) {
  .dg-waterfall__rows { gap: var(--space-2); }
  .dg-waterfall__row { grid-template-columns: 176px minmax(0, 1fr) 64px; }
  .dg-waterfall__label { grid-column: auto; }
  .dg-waterfall__link { display: block; }
}
@container (min-width: 860px) {
  .dg-waterfall__frame { grid-template-columns: minmax(0, 1fr) 212px; align-items: start; gap: var(--space-10); }
}`,
      examples: [
        { name: "FY25, with the pictogram", note: "Composes Report blocks, Source tags and Pictogram.", width: 960, html: waterfall("dg-ex-wf") },
        { name: "Rows only", width: 680, html: waterfall("dg-ex-wf-2", false) },
        { name: "Phone", note: "Labels above the bars, no connectors, the pictogram under the rows.", width: 360, html: waterfall("dg-ex-wf-3") },
        {
          name: "Loading",
          width: 680,
          html: `<div class="dg-report-block__frame" aria-busy="true" style="display:flex;flex-direction:column;gap:8px">
  <span class="dg-sr-only" role="status">Loading where FY25 revenue went</span>
  ${sk("100%", "28px", "border-radius:8px")}
  ${sk("12%", "28px", "margin-left:88%;border-radius:8px")}
  ${sk("89%", "28px", "border-radius:8px")}
  ${sk("85%", "28px", "margin-left:4%;border-radius:8px")}
  ${sk("4%", "28px", "border-radius:8px")}
</div>`,
        },
      ],
    },

    /* -------------------------------------------------------------------------------------------- Cushion */
    {
      id: "cushion",
      name: "Cushion",
      summary: "The verdict's illustration: one strip zoomed in on break-even, a loss zone and a profit zone, with revenue as a white knob.",
      source: "src/components/datags/report/financial-gap/cushion-graphic.tsx (beside the verdict in verdict-band.tsx)",
      guidelines: [
        "The strip runs from the lakh below break-even to a little past revenue, so a ₹41,000 cushion is wide enough to see. Always write the scale ends and say the strip is zoomed.",
        "The loss zone is pale coral with its name in it; the profit zone is ghost violet. The cushion glows from break-even to revenue, with its amount and share of revenue above it.",
        "With no cushion the knob sits in the loss zone and the gap to break-even is the hatched shortfall, its amount in coral text.",
        "At most 480px wide. Under 400px the label shortens to Profit.",
        "Set --dg-be and --dg-rev on the root as percentages of the zoomed scale.",
      ],
      a11y: ["The whole graphic is one role=\"img\" with the takeaway in a sentence: revenue, break-even, the cushion in rupees and as a share of revenue."],
      stage: "surface",
      css: String.raw`.dg-cushion {
  --dg-be: 0%; --dg-rev: 0%; width: 100%; max-width: 480px;
  padding: var(--space-6) var(--space-5) var(--space-4); container-type: inline-size;
}
@media (min-width: 640px) { .dg-cushion { padding: 28px 28px var(--space-4); } } /* 28px: no space token */
.dg-cushion__over { position: relative; height: 70px; }
.dg-cushion__callout {
  position: absolute; bottom: 0; left: var(--dg-be); display: flex; flex-direction: column; align-items: center;
  width: calc(var(--dg-rev) - var(--dg-be));
}
.dg-cushion__amount {
  color: var(--color-primary); font-size: 22px; /* no 22px type token */
  font-weight: 500; line-height: 1; letter-spacing: -0.025em; white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.dg-cushion__what { margin-top: var(--space-1); color: var(--color-text-secondary); font-size: var(--text-sm); white-space: nowrap; }
.dg-cushion__bracket {
  box-sizing: border-box; width: 100%; height: 8px; margin-top: var(--space-2);
  border: 1.5px solid var(--color-primary); border-bottom: 0; border-radius: 4px 4px 0 0;
}
.dg-cushion__strip { position: relative; height: 64px; margin-top: var(--space-1-5); }
.dg-cushion__zones { position: absolute; inset: 0; display: flex; overflow: hidden; border-radius: var(--radius-lg); }
.dg-cushion__loss, .dg-cushion__profit, .dg-cushion__glow {
  display: flex; box-sizing: border-box; align-items: center; height: 100%; font-size: var(--text-md);
  font-weight: 500; white-space: nowrap;
}
.dg-cushion__loss { width: var(--dg-be); padding-left: var(--space-4); box-shadow: inset 0 0 0 1px var(--color-secondary); color: var(--color-secondary-text); }
.dg-cushion__profit { flex: 1; padding-left: var(--space-3); color: var(--color-primary-deep); }
.dg-cushion__glow {
  position: absolute; top: 0; left: var(--dg-be); width: calc(var(--dg-rev) - var(--dg-be));
  padding-left: var(--space-3); overflow: hidden; color: var(--color-on-primary);
}
.dg-cushion__short {
  position: absolute; top: 0; bottom: 0; left: var(--dg-rev); box-sizing: border-box;
  width: calc(var(--dg-be) - var(--dg-rev)); border: 2px solid var(--color-secondary-text); border-radius: 4px;
}
.dg-cushion__line { position: absolute; top: -10px; bottom: -10px; left: var(--dg-be); transform: translateX(-50%); border-left: 2px dashed var(--color-primary-deep); }
.dg-cushion__knob { position: absolute; top: 50%; left: var(--dg-rev); width: 20px; height: 20px; transform: translate(-50%, -50%); }
.dg-cushion__marks { position: relative; height: 40px; margin-top: var(--space-4); }
.dg-cushion__mark { position: absolute; top: 0; }
.dg-cushion__mark--be { left: var(--dg-be); padding-right: 10px; transform: translateX(-100%); text-align: right; }
.dg-cushion__mark--rev { left: var(--dg-rev); transform: translateX(-50%); text-align: center; }
.dg-cushion__mark-name { display: block; color: var(--color-text-secondary); font-size: var(--text-sm); white-space: nowrap; }
.dg-cushion__mark-value { display: block; color: var(--color-text); font-size: var(--text-md); font-weight: 500; white-space: nowrap; font-variant-numeric: tabular-nums; }
.dg-cushion__scale {
  display: flex; justify-content: space-between; margin-top: var(--space-4); padding-top: 10px;
  border-top: 1px solid color-mix(in oklab, var(--color-text) 6%, transparent);
  color: var(--color-text-tertiary); font-size: var(--text-xs); font-variant-numeric: tabular-nums;
}

/* No cushion: the callout spans revenue to break-even, the labels sit either side of the gap */
.dg-cushion[data-state="short"] .dg-cushion__callout { left: var(--dg-rev); width: calc(var(--dg-be) - var(--dg-rev)); }
.dg-cushion[data-state="short"] .dg-cushion__amount { color: var(--color-secondary-text); }
.dg-cushion[data-state="short"] .dg-cushion__bracket { border-color: var(--color-secondary-text); }
.dg-cushion[data-state="short"] .dg-cushion__mark--be { padding: 0 0 0 10px; transform: none; text-align: left; }
.dg-cushion[data-state="short"] .dg-cushion__mark--rev { padding-right: 10px; transform: translateX(-100%); text-align: right; }
@container (max-width: 399px) { .dg-cushion__wide { display: none; } }`,
      examples: [
        {
          name: "Thin cushion (FY25)",
          html: cushion({
            be: 43.3333, rev: 77.5, amount: "₹41,000", what: "cushion · 4.1% of revenue", revName: "FY25 revenue", revValue: "₹9.93L", ends: ["₹9L", "₹10.2L"], zoom: "Zoomed in on the last lakh",
            label: "FY25 revenue of ₹9.93L sits ₹41,000 above break-even at ₹9.52L: a cushion of 4.1% of revenue before the year would have made a loss.",
          }),
        },
        {
          name: "Wider cushion",
          note: "Illustrative: revenue of ₹10.40L against the same break-even. The scale ends follow the app's rule.",
          html: cushion({
            be: 26, rev: 70, amount: "₹88,000", what: "cushion · 8.5% of revenue", revName: "Revenue", revValue: "₹10.40L", ends: ["₹9L", "₹11L"], zoom: "Zoomed in on the last two lakh",
            label: "Revenue of ₹10.40L sits ₹88,000 above break-even at ₹9.52L: a cushion of 8.5% of revenue before the year would have made a loss.",
          }),
        },
        {
          name: "No cushion",
          note: "Revenue ₹50,000 lower, as on the break-even slider. The app's verdict graphic only draws a profit year so far.",
          html: cushion({
            state: "short", be: 43.3333, rev: 35.8333, amount: "₹9,000", what: "short of break-even", revName: "Revenue", revValue: "₹9.43L", ends: ["₹9L", "₹10.2L"], zoom: "Zoomed in on the last lakh", profitLabel: true,
            label: "Revenue of ₹9.43L sits ₹9,000 below break-even at ₹9.52L: the year would have made a loss.",
          }),
        },
        {
          name: "Phone",
          width: 340,
          html: cushion({
            be: 43.3333, rev: 77.5, amount: "₹41,000", what: "cushion · 4.1% of revenue", revName: "FY25 revenue", revValue: "₹9.93L", ends: ["₹9L", "₹10.2L"], zoom: "Zoomed in on the last lakh",
            label: "FY25 revenue of ₹9.93L sits ₹41,000 above break-even at ₹9.52L: a cushion of 4.1% of revenue before the year would have made a loss.",
          }),
        },
        {
          name: "Loading",
          html: `<div class="dg-report-block__frame dg-cushion" aria-busy="true">
  <span class="dg-sr-only" role="status">Loading the cushion</span>
  ${sk("96px", "22px", "margin:48px auto 0")}
  ${sk("100%", "64px", "margin-top:14px;border-radius:var(--radius-lg)")}
  ${sk("100%", "12px", "margin-top:56px")}
</div>`,
        },
      ],
    },

    /* -------------------------------------------------------------------------------------------- Peer strips */
    {
      id: "peer-strips",
      name: "Peer strips",
      summary: "One strip per measure: your value as a violet dot against the cohort median or a reference range, with the rating in words.",
      source: "src/components/datags/report/financial-gap/peer-strips.tsx",
      guidelines: [
        "Your value is labelled above the strip, the median (a dashed tick) or the range below it. The violet line between them is the distance from typical.",
        "A band shows the cohort's middle half, or a reference range when the measure has one. Revenue and cash conversion have no band yet: the engine doesn't return p25 and p75.",
        "Say the scale (log or linear) and when lower is better. The rating is always written out: Better than typical, Inside the range.",
        "Each strip ends with its source and confidence, and a caption naming the cohort and its size.",
        "Keep a label inside the strip: dg-strip__you--start near 0%, --end near 100%.",
      ],
      a11y: [
        "Each strip is role=\"img\" with you, the median or range, and the rating in one line.",
        "A dg-sr-only table after the list gives every measure, value, median, range, rating and basis.",
      ],
      stage: "surface",
      css: String.raw`.dg-strips { display: flex; flex-direction: column; gap: var(--space-4); margin: 0; padding: 0; list-style: none; container-type: inline-size; font-family: var(--font-sans); }
.dg-strip { display: grid; gap: var(--space-2) var(--space-6); padding-top: var(--space-4); border-top: 1px solid color-mix(in oklab, var(--color-text) 6%, transparent); }
.dg-strip:first-child { padding-top: 0; border-top: 0; }
.dg-strip__name { margin: 0; color: var(--color-text); font-size: var(--text-md); font-weight: 500; }
.dg-strip__scale { margin: 2px 0 0; color: var(--color-text-tertiary); font-size: var(--text-sm); }
.dg-strip__plot { position: relative; height: 60px; margin: 0 var(--space-2); }
.dg-strip__you, .dg-strip__typical { position: absolute; transform: translateX(-50%); font-size: var(--text-sm); white-space: nowrap; font-variant-numeric: tabular-nums; }
.dg-strip__you { top: 0; color: var(--color-primary); font-weight: 500; }
.dg-strip__typical { top: 44px; color: var(--color-text-secondary); }
.dg-strip__you--start, .dg-strip__typical--start { transform: none; }
.dg-strip__you--end, .dg-strip__typical--end { transform: translateX(-100%); }
.dg-strip__track { position: absolute; top: 26px; right: 0; left: 0; height: 8px; border-radius: var(--radius-full); }
.dg-strip__band { position: absolute; top: 23px; height: 14px; border-radius: var(--radius-full); background: var(--color-primary-subtle); box-shadow: inset 0 0 0 1px var(--color-primary-muted); }
.dg-strip__median { position: absolute; top: 18px; height: 24px; transform: translateX(-50%); border-left: 2px dashed var(--color-primary-deep); }
.dg-strip__gap { position: absolute; top: 28px; height: 4px; border-radius: var(--radius-full); background: var(--color-primary); }
.dg-strip__dot { position: absolute; top: 22px; display: grid; place-items: center; width: 16px; height: 16px; transform: translateX(-50%); }
.dg-strip__dot::after { content: ""; width: 6px; height: 6px; border-radius: var(--radius-full); background: var(--color-primary); }
.dg-strip__verdict { display: flex; flex-direction: column; gap: var(--space-1-5); }
.dg-strip__rating { margin: 0; color: var(--color-text); font-size: var(--text-md); font-weight: 500; }
.dg-strip__caption { margin: 0; color: var(--color-text-tertiary); font-size: var(--text-sm); line-height: 1.5; }
@container (min-width: 560px) {
  .dg-strip { grid-template-columns: 200px minmax(0, 1fr) 160px; align-items: center; }
  .dg-strip__verdict { align-items: flex-end; text-align: right; }
  .dg-strip__verdict .dg-provenance { justify-content: flex-end; }
  .dg-strip__caption { grid-column: 1 / -1; }
}`,
      examples: [
        {
          name: "How you compare",
          note: "Composes Report blocks and Source tags.",
          width: 900,
          html: `<section class="dg-report-block" aria-labelledby="dg-ex-peers-title">
  ${indent(blockTitle(4, "How you compare", { sub: "Your value against early-stage companies and sector ranges", id: "dg-ex-peers-title" }), 2)}
  ${indent(strips(["revenue", "ccc", "gm"], "dg-ex-peers"), 2)}
  ${indent(
    srTable("How you compare", ["Measure", "You", "Median", "Range", "Rating", "Basis"], [
      ["Revenue (adjusted)", "₹9.93L", "₹1.33L", "None", "Better than typical", STRIPS.revenue.caption],
      ["Cash conversion cycle", "0 days", "21 days", "None", "Better than typical", STRIPS.ccc.caption],
      ["Gross margin", "65.3%", "None", "60% to 75%", "Inside the range", STRIPS.gm.caption],
    ]),
    2,
  )}
</section>`,
        },
        { name: "Above the median", note: "Higher is better, on a log scale.", width: 760, html: strips(["revenue"], "dg-ex-peers-a") },
        { name: "Below the median, lower is better", note: "You at 0 days: the label starts at the dot.", width: 760, html: strips(["ccc"], "dg-ex-peers-b") },
        { name: "Inside a reference range", note: "No cohort median: the band is the range and the line runs to its middle.", width: 760, html: strips(["gm"], "dg-ex-peers-c") },
        { name: "Phone", width: 360, html: strips(["revenue", "gm"], "dg-ex-peers-d") },
        {
          name: "Loading",
          width: 760,
          html: `<div class="dg-report-block__frame" aria-busy="true">
  <span class="dg-sr-only" role="status">Loading How you compare</span>
  <div style="display:grid;grid-template-columns:200px minmax(0,1fr) 160px;gap:24px;align-items:center">
    <div style="display:flex;flex-direction:column;gap:6px">${sk("140px", "13px")}${sk("80px", "12px")}</div>
    ${sk("100%", "8px", ROUND)}
    <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px">${sk("120px", "13px")}${sk("140px", "12px")}</div>
  </div>
</div>`,
        },
      ],
    },

    /* -------------------------------------------------------------------------------------------- Pictogram */
    {
      id: "pictogram",
      name: "Pictogram",
      summary: "Of every ₹100: a 10 by 10 grid, one dot per rupee, so a share reads as a count.",
      source: "src/components/datags/report/financial-gap/pictogram.tsx (beside the cost waterfall)",
      guidelines: [
        "Always 100 dots. Split 100 by largest remainder so the parts add up (FY25: 85, 11, 4).",
        "Parts differ by shape as well as colour: solid coral for fixed costs, coral rings for variable costs, glowing violet for income.",
        "The key under the grid names each part and its count in rupees.",
        "On a chart frame it sits on white, 212px wide beside the rows it explains.",
      ],
      a11y: ["The grid is role=\"img\" with every part in one sentence (Of every ₹100 earned: ₹85 fixed costs, …); the key's dots are aria-hidden."],
      stage: "canvas",
      css: String.raw`.dg-pictogram {
  display: flex; flex-direction: column; gap: var(--space-4); width: max-content; margin: 0;
  padding: var(--space-5); border-radius: 16px; /* no 16px radius token */
  background: color-mix(in srgb, var(--color-bg-surface) 85%, transparent);
  box-shadow: 0 0 0 1px var(--color-rim), 0 1px 2px rgb(20 16 60 / 0.05), 0 8px 24px -10px rgb(20 16 60 / 0.12);
  font-family: var(--font-sans);
}
.dg-pictogram__title { color: var(--color-text); font-size: var(--text-md); font-weight: 500; }
.dg-pictogram__grid { display: grid; grid-template-columns: repeat(10, 13px); gap: 5px; }
.dg-pictogram__dot { display: block; flex: none; box-sizing: border-box; width: 13px; height: 13px; border-radius: var(--radius-full); }
.dg-pictogram__dot--key { width: 10px; height: 10px; }
.dg-pictogram__dot--solid-cost { background: var(--color-secondary); }
.dg-pictogram__dot--ring-cost { border: 1.5px solid var(--color-secondary-text); background: var(--color-bg-surface); }
.dg-pictogram__dot--solid-income {
  background-image:
    radial-gradient(circle at 30% 14%, rgb(255 255 255 / 0.9) 0 1px, transparent 1.6px),
    radial-gradient(circle at 68% 30%, rgb(255 255 255 / 0.75) 0 1px, transparent 1.6px),
    linear-gradient(to top, var(--color-glow-base), var(--color-primary) 55%, var(--color-glow-tip));
  box-shadow: 0 2px 8px -1px color-mix(in oklab, var(--color-primary) 55%, transparent);
}
.dg-pictogram__dot--ring-income { border: 1.5px solid var(--color-primary); background: var(--color-bg-surface); }
.dg-pictogram__key { display: flex; flex-direction: column; gap: var(--space-1-5); margin: 0; padding: 0; list-style: none; color: var(--color-text-secondary); font-size: var(--text-sm); }
.dg-pictogram__part { display: flex; align-items: center; gap: var(--space-2); }
.dg-pictogram__label { flex: 1; }
.dg-pictogram__count { color: var(--color-text); font-weight: 500; font-variant-numeric: tabular-nums; }`,
      examples: [
        { name: "Of every ₹100 earned (FY25)", html: pictogram("Of every ₹100 earned", FY25_PARTS) },
        {
          name: "Two parts",
          note: "Illustrative: FY25's 65.3% gross margin in the same grid.",
          html: pictogram("Of every ₹100 earned", [["Cost of delivery", 35, "ring-cost"], ["Gross profit", 65, "solid-income"]]),
        },
        {
          name: "Costs only",
          note: "Illustrative: FY25's ₹9.59L of costs, fixed against variable.",
          html: pictogram("Of every ₹100 spent", [["Fixed costs", 88, "solid-cost"], ["Variable costs", 12, "ring-cost"]]),
        },
        {
          name: "Loading",
          html: `<figure class="dg-pictogram" aria-busy="true">
  <figcaption class="dg-pictogram__title">Of every ₹100 earned</figcaption>
  <span class="dg-sr-only" role="status">Loading</span>
  ${sk("175px", "175px", "border-radius:8px")}
  ${sk("150px", "12px")}
  ${sk("150px", "12px")}
</figure>`,
        },
      ],
    },

    /* -------------------------------------------------------------------------------------------- Plan vs record */
    {
      id: "plan-vs-record",
      name: "Plan vs record",
      summary: "The founder's deck projections against the filed accounts, drawn like a report spread: a large value, a leader and a bar per row.",
      source: "src/components/datags/report/financial-gap/plan-vs-record.tsx",
      guidelines: [
        "Filed revenue is the glowing bar, its value in violet. Deck projections are pale coral bars with a dashed edge, so projected never relies on colour.",
        "A dashed filed line drops from the filed bar's knob through every deck row, so each projection reads against what was actually filed.",
        "Call out the deck's first year against the record in coral text (+12.1 vs filed). Draw filed bars only for filed years; a deck year with no filing yet has only the line.",
        "Split by stream (aria-pressed) splits each deck bar into online classes and a hatched product part and adds their figures to the labels.",
        "On phones the row's name sits above the bar and the end labels drop out.",
      ],
      a11y: [
        "The rows are role=\"img\" with every figure in one sentence; a dg-sr-only table has the split by stream.",
        "The toggle is a button with aria-pressed. Its words never change.",
      ],
      stage: "surface",
      css: String.raw`.dg-plan { container-type: inline-size; font-family: var(--font-sans); }
.dg-plan__head { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: var(--space-3); }
.dg-plan__frame { display: flex; flex-direction: column; gap: var(--space-5); }
.dg-plan__rows { display: flex; flex-direction: column; gap: var(--space-2); margin: 0; padding: 0; list-style: none; }
.dg-plan__row { display: flex; flex-direction: column; gap: var(--space-1); }
.dg-plan__name { padding-left: 80px; color: var(--color-text-secondary); font-size: var(--text-md); }
.dg-plan__line { display: grid; grid-template-columns: 64px minmax(0, 1fr); align-items: center; column-gap: var(--space-4); }
.dg-plan__value {
  color: var(--color-text); font-size: var(--text-3xl); font-weight: 500; line-height: 1;
  letter-spacing: var(--tracking-tighter); text-align: right; font-variant-numeric: tabular-nums;
}
.dg-plan__value--filed { color: var(--color-primary); }
.dg-plan__lane { position: relative; height: 44px; }
.dg-plan__leader { position: absolute; top: 50%; right: 0; left: 0; border-top: 1px dotted var(--color-primary-muted); }
.dg-plan__bar { position: absolute; top: 0; bottom: 0; left: 0; display: flex; overflow: hidden; border-radius: 8px; } /* no 8px radius token */
.dg-plan__whole { width: 100%; height: 100%; }
.dg-plan__whole--deck { box-sizing: border-box; border: 1.5px dashed var(--color-secondary-text); border-radius: 8px; }
.dg-plan__part { display: none; box-sizing: border-box; height: 100%; border: 1.5px dashed var(--color-secondary-text); border-right: 0; }
.dg-plan__part--product { border-right: 1.5px dashed var(--color-secondary-text); }
.dg-plan__tag {
  position: absolute; top: 50%; display: none; margin-left: 10px; padding: var(--space-1) var(--space-3);
  transform: translateY(-50%); border-radius: var(--radius-full); background: var(--color-bg-surface);
  box-shadow: 0 1px 2px rgb(20 16 60 / 0.05), 0 4px 12px -4px rgb(20 16 60 / 0.08);
  color: var(--color-text-secondary); font-size: var(--text-md); white-space: nowrap;
}
.dg-plan__mix { display: none; color: var(--color-text-tertiary); font-variant-numeric: tabular-nums; }
.dg-plan__filed { position: absolute; top: -4px; bottom: -4px; transform: translateX(-50%); border-left: 2px dashed var(--color-primary-deep); }
.dg-plan__knob { position: absolute; top: 50%; width: 14px; height: 14px; transform: translate(-50%, -50%); }
.dg-plan__gap { margin: 0; padding-left: 80px; color: var(--color-secondary-text); font-size: var(--text-sm); font-weight: 500; font-variant-numeric: tabular-nums; }
.dg-plan__when-split { display: none; }

/* Split by stream */
.dg-plan[data-split="true"] .dg-plan__whole--deck { display: none; }
.dg-plan[data-split="true"] .dg-plan__part { display: block; }
.dg-plan[data-split="true"] .dg-plan__mix { display: inline; }
.dg-plan[data-split="true"] .dg-plan__when-split { display: inline-flex; }
.dg-plan__split {
  display: inline-flex; align-items: center; height: 36px; padding: 0 var(--space-4);
  border: 1px solid var(--color-border-strong); border-radius: var(--radius-full);
  background: var(--color-bg-surface); color: var(--color-text); font: 500 var(--text-md) / 1 var(--font-sans);
  cursor: pointer;
  transition: background-color var(--dur-fast) ease, border-color var(--dur-fast) ease, color var(--dur-fast) ease;
}
.dg-plan__split:hover, .dg-plan__split.is-hover { border-color: var(--color-border-hover); }
.dg-plan__split:focus-visible, .dg-plan__split.is-focus { outline: 2px solid var(--color-focus); outline-offset: 2px; }
.dg-plan__split[aria-pressed="true"] { border-color: var(--color-action); background: var(--color-action); color: var(--color-on-action); }

@container (min-width: 560px) {
  .dg-plan__name { display: none; }
  .dg-plan__line { grid-template-columns: 88px minmax(0, 1fr); }
  .dg-plan__value { font-size: 28px; } /* no 28px type token */
  .dg-plan__tag { display: block; }
  .dg-plan__gap { padding-left: 104px; }
}`,
      js: String.raw`root.querySelectorAll(".dg-plan__split").forEach((btn) => {
  btn.addEventListener("click", () => {
    const on = btn.getAttribute("aria-pressed") !== "true";
    btn.setAttribute("aria-pressed", String(on));
    const plan = btn.closest(".dg-plan");
    if (plan) plan.dataset.split = String(on);
  });
});`,
      examples: [
        { name: "Deck ahead of the record", note: "FY25's filed ₹9.93L against three deck years. Try Split by stream.", width: 900, html: plan("dg-ex-plan") },
        { name: "Split by stream", note: "Online classes, then product hatched.", width: 900, html: plan("dg-ex-plan-2", true) },
        { name: "Toggle, hover", pin: "is-hover", html: `<button class="dg-plan__split" type="button" aria-pressed="false">Split by stream</button>` },
        { name: "Toggle, focus", pin: "is-focus", html: `<button class="dg-plan__split" type="button" aria-pressed="true">Split by stream</button>` },
        { name: "Phone", width: 360, html: plan("dg-ex-plan-3") },
        {
          name: "Loading",
          width: 760,
          html: `<div class="dg-report-block__frame" aria-busy="true" style="display:flex;flex-direction:column;gap:8px">
  <span class="dg-sr-only" role="status">Loading deck projections vs filed accounts</span>
  ${sk("14%", "44px", "margin-left:104px;border-radius:8px")}
  ${sk("30%", "44px", "margin-left:104px;border-radius:8px")}
  ${sk("49%", "44px", "margin-left:104px;border-radius:8px")}
  ${sk("78%", "44px", "margin-left:104px;border-radius:8px")}
</div>`,
        },
      ],
    },

    /* -------------------------------------------------------------------------------------------- Claim checks */
    {
      id: "claim-check",
      name: "Claim checks",
      summary: "Each number in the deck checked against our data: a verdict chip, your figure over ours on one scale, one line in words, and the quote one click away.",
      source: "src/components/datags/kpi/claim-charts.tsx (Chip, Verdict, Emph, ClaimCompare, ClaimChecksChart) · src/components/datags/report/deck-claims.tsx",
      guidelines: [
        "Group claims by outcome, problems first: Off the data, Fits the data, Compared, no limit, Couldn't check. The last has a dashed edge.",
        "Your deck's bar glows violet up to our data's limit; past it, the overshoot is a coral ghost labelled with the amount (+51,500 past our data). Our data is ghost violet with its range bracketed; a comparison is grey.",
        "Verdicts are tinted chips with a word: Fits, Above our estimate (arrow up), Below our estimate (arrow down), At the limit, Larger than the market. Lower bound, comparisons and gaps are grey and never read as a pass.",
        "The first figure of each reading is violet (dg-emph). When a claim is off one group but fits another, say so in green after it.",
        "Your deck's claims rides along the top of the card (sticky) and opens every claim by page, one open at a time, with the page drawn small and the quote marked. Escape or a click outside closes it.",
      ],
      a11y: [
        "The bars are aria-hidden: the chip and the reading line say the same in words.",
        "Quote and sources and each deck claim are buttons with aria-expanded and aria-controls. The panel is role=\"dialog\", labelled by its title, and takes focus when it opens.",
        "Groups are sections labelled by their outcome. Composes dg-panel-tag (Panel list) and Report blocks' dg-report-block__key.",
      ],
      stage: "surface",
      css: String.raw`/* Verdict chip: a tinted pill, a dot (hollow for neutral) or an arrow for which way a claim misses */
.dg-claim-chip {
  display: inline-flex; flex: none; align-items: center; gap: var(--space-1);
  padding: var(--space-1) var(--space-2); border-radius: var(--radius-full);
  font: 500 var(--text-xs) / 1 var(--font-sans); white-space: nowrap;
}
.dg-claim-chip .dg-icon { width: 12px; height: 12px; }
.dg-claim-chip__dot { flex: none; width: 6px; height: 6px; border-radius: var(--radius-full); background: currentColor; }
.dg-claim-chip--critical { background: color-mix(in oklab, var(--color-critical) 9%, transparent); color: var(--color-critical); }
.dg-claim-chip--weak { background: color-mix(in oklab, var(--color-warning) 9%, transparent); color: var(--color-warning); }
.dg-claim-chip--developing { background: color-mix(in oklab, var(--color-developing) 9%, transparent); color: var(--color-developing); }
.dg-claim-chip--healthy { background: color-mix(in oklab, var(--color-positive) 9%, transparent); color: var(--color-positive); }
.dg-claim-chip--na { background: var(--color-bg-surface); box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--color-text) 15%, transparent); color: var(--color-neutral); }
.dg-claim-chip--na .dg-claim-chip__dot { background: transparent; box-shadow: 0 0 0 1px currentColor; }
.dg-emph { color: var(--color-primary); font-weight: 500; font-variant-numeric: tabular-nums; }

/* Your deck over our data */
.dg-compare, .dg-claims { --dg-range: color-mix(in oklab, color-mix(in oklab, var(--color-primary) 45%, var(--color-tint-edge)) 70%, transparent); }
.dg-compare { container-type: inline-size; font-family: var(--font-sans); }
.dg-compare__row { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: var(--space-1) var(--space-3); }
.dg-compare__row + .dg-compare__row { margin-top: 10px; }
.dg-compare__who { color: var(--color-text-tertiary); font-size: var(--text-xs); }
.dg-compare__track { position: relative; order: 3; grid-column: span 2; height: 12px; border-radius: var(--radius-full); background: color-mix(in oklab, var(--color-text) 4%, transparent); }
.dg-compare__value { order: 2; color: var(--color-text-secondary); font-size: var(--text-md); text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
.dg-compare__value--deck { color: var(--color-text); font-weight: 500; }
.dg-compare__qual { color: var(--color-text-tertiary); font-size: var(--text-2xs); }
.dg-compare__bar, .dg-compare__data { position: absolute; top: 0; bottom: 0; min-width: 3px; border-radius: var(--radius-full); }
.dg-compare__data--comparison { background: color-mix(in oklab, var(--color-text) 15%, transparent); }
.dg-compare__over {
  position: absolute; top: -2px; bottom: -2px; display: grid; box-sizing: border-box; place-items: center;
  overflow: hidden; border: 1px dashed var(--color-secondary-text);
  border-radius: 0 var(--radius-full) var(--radius-full) 0;
}
.dg-compare__over-label {
  overflow: hidden; max-width: 100%; padding: 0 var(--space-1); color: var(--color-secondary-text);
  font-size: var(--text-2xs); font-weight: 500; line-height: 1; text-overflow: ellipsis; white-space: nowrap;
  font-variant-numeric: tabular-nums; box-sizing: border-box;
}
.dg-compare__range { position: absolute; top: -4px; bottom: -4px; box-sizing: border-box; border-right: 1.5px solid var(--dg-range); border-left: 1.5px solid var(--dg-range); border-radius: 3px; }
.dg-compare__range::after { content: ""; position: absolute; top: 50%; right: 0; left: 0; height: 1.5px; transform: translateY(-50%); background: var(--dg-range); }
.dg-compare__zero { position: absolute; top: -6px; bottom: -6px; width: 1px; background: color-mix(in oklab, var(--color-text) 30%, transparent); }
@container (min-width: 480px) {
  .dg-compare__row { grid-template-columns: 60px minmax(0, 1fr) auto; }
  .dg-compare__row + .dg-compare__row { margin-top: var(--space-2); }
  .dg-compare__track, .dg-compare__value { order: 0; }
  .dg-compare__track { grid-column: auto; }
  .dg-compare__value { min-width: 96px; }
}

/* Claim by claim: groups of claims */
.dg-claims { display: flex; flex-direction: column; gap: var(--space-4); font-family: var(--font-sans); }
.dg-claims__range { flex: none; box-sizing: border-box; width: 14px; height: 12px; border-right: 1.5px solid var(--dg-range); border-left: 1.5px solid var(--dg-range); border-radius: 2px; }
.dg-claim-group { border: 1px solid var(--color-border); border-radius: 16px; background: var(--color-bg-surface); font-family: var(--font-sans); } /* no 16px radius token */
.dg-claim-group--gap { border-style: dashed; border-color: color-mix(in oklab, var(--color-text) 20%, transparent); }
.dg-claim-group__head {
  display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between;
  gap: var(--space-1) var(--space-4); padding: var(--space-4) var(--space-4) var(--space-3);
  border-bottom: 1px solid var(--color-border-strong);
}
.dg-claim-group__title { display: flex; align-items: center; gap: var(--space-2); margin: 0; color: var(--color-text); font-size: var(--text-lg); font-weight: 500; letter-spacing: -0.015em; }
.dg-claim-group__dot { width: 8px; height: 8px; border-radius: var(--radius-full); background: currentColor; }
.dg-claim-group__dot--weak { color: var(--color-warning); }
.dg-claim-group__dot--healthy { color: var(--color-positive); }
.dg-claim-group__dot--na { background: transparent; box-shadow: inset 0 0 0 1.5px currentColor; color: var(--color-neutral); }
.dg-claim-group__count { color: var(--color-text-tertiary); font-size: var(--text-sm); font-variant-numeric: tabular-nums; }
.dg-claim-group__note { width: 100%; margin: 0; color: var(--color-text-tertiary); font-size: var(--text-xs); }
.dg-claim-group__list { margin: 0; padding: 0; list-style: none; }

/* One claim */
.dg-claim { padding: var(--space-5) var(--space-4); }
.dg-claim + .dg-claim { border-top: 1px dashed var(--color-border-strong); }
.dg-claim__head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2) var(--space-4); }
.dg-claim__what { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-2); min-width: 0; margin: 0; }
.dg-claim__label { color: var(--color-text); font-size: var(--text-xl); font-weight: 500; line-height: 1.375; letter-spacing: -0.015em; }
.dg-claim__type { color: var(--color-text-tertiary); font-size: var(--text-sm); }
.dg-claim__bars { margin-top: var(--space-3-5); }
.dg-claim__read { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--space-1-5) var(--space-6); margin-top: var(--space-3); }
.dg-claim__reading { min-width: 0; margin: 0; color: var(--color-text-secondary); font-size: var(--text-md); line-height: 1.375; }
.dg-claim__fits { color: var(--color-positive); }
.dg-claim__muted { color: var(--color-text-tertiary); }
.dg-claim__warn { color: var(--color-warning); }
.dg-claim__more {
  display: inline-flex; flex: none; align-items: center; gap: var(--space-1); padding: 0; border: 0;
  border-radius: var(--radius-full); background: none; color: var(--color-text-tertiary);
  font: var(--text-sm) / 1.5 var(--font-sans); cursor: pointer; transition: color var(--dur-fast) ease;
}
.dg-claim__more:hover, .dg-claim__more.is-hover { color: var(--color-text); }
.dg-claim__more:focus-visible, .dg-claim__more.is-focus { outline: 2px solid var(--color-focus); outline-offset: 2px; }
.dg-claim__more .dg-icon { width: 12px; height: 12px; transition: transform var(--dur-fast) ease; }
.dg-claim__more[aria-expanded="true"] .dg-icon { transform: rotate(180deg); }
.dg-claim__sources { margin-top: var(--space-3); padding: var(--space-3) var(--space-3-5); border-radius: var(--radius-md); background: color-mix(in oklab, var(--color-text) 2.5%, transparent); }
.dg-claim__sources[hidden] { display: none; }
.dg-claim__quote { display: block; color: var(--color-text); font-size: var(--text-md); line-height: 1.375; }
.dg-claim__meta { display: flex; flex-wrap: wrap; align-items: center; gap: 0 var(--space-2); margin: var(--space-1-5) 0 0; color: var(--color-text-tertiary); font-size: var(--text-xs); }
.dg-claim__data { margin: var(--space-2-5) 0 0; color: var(--color-text-secondary); font-size: var(--text-sm); }
.dg-claim__also { margin: var(--space-3) 0 0; color: var(--color-text-tertiary); font-size: var(--text-xs); }
.dg-claim__others { margin: 0; padding: 0; list-style: none; }
.dg-claim__other { display: flex; flex-direction: column; align-items: flex-start; gap: var(--space-1); padding: var(--space-2) 0; color: var(--color-text-secondary); font-size: var(--text-sm); }
.dg-claim__other + .dg-claim__other { border-top: 1px dashed var(--color-border-strong); }
@media (min-width: 640px) {
  .dg-claim-group__head { padding-right: var(--space-5); padding-left: var(--space-5); }
  .dg-claim { padding-right: var(--space-5); padding-left: var(--space-5); }
  .dg-claim__other { flex-direction: row; align-items: baseline; justify-content: space-between; gap: var(--space-4); }
}

/* Your deck's claims: the sticky button and its panel */
.dg-deck-claims {
  position: sticky; top: 138px; /* under the page header and the In this report bar */
  z-index: 10; display: flex; align-items: flex-start; justify-content: flex-end; height: 36px;
  pointer-events: none; font-family: var(--font-sans);
}
@media (min-width: 1280px) { .dg-deck-claims { top: 88px; } }
.dg-deck-claims__anchor { position: relative; pointer-events: auto; }
.dg-deck-claims__trigger {
  display: inline-flex; align-items: center; gap: var(--space-2); height: 36px;
  padding: 0 var(--space-1-5) 0 var(--space-3); border: 0; border-radius: var(--radius-full);
  background: var(--color-bg-surface);
  box-shadow: 0 0 0 1px var(--color-border), 0 1px 2px rgb(18 17 24 / 0.04); color: var(--color-text);
  font: 500 var(--text-md) / 1 var(--font-sans); cursor: pointer;
  transition: transform var(--dur-base) ease-out, box-shadow var(--dur-base) ease-out, background-color var(--dur-base) ease-out, color var(--dur-base) ease-out;
}
.dg-deck-claims__trigger:hover, .dg-deck-claims__trigger.is-hover {
  transform: translateY(-1px);
  box-shadow: 0 0 0 1px color-mix(in oklab, var(--color-text) 20%, transparent), 0 8px 20px -10px rgb(40 30 90 / 0.3);
}
.dg-deck-claims__trigger:active, .dg-deck-claims__trigger.is-active { transform: scale(0.97); }
.dg-deck-claims__trigger:focus-visible, .dg-deck-claims__trigger.is-focus { outline: 2px solid color-mix(in oklab, var(--color-focus) 50%, transparent); outline-offset: 2px; }
/* Stuck under the header: it lifts */
.dg-deck-claims__trigger.is-stuck { box-shadow: 0 0 0 1px var(--color-border), 0 12px 28px -10px rgb(40 30 90 / 0.38), 0 2px 6px rgb(18 17 24 / 0.06); }
.dg-deck-claims__trigger[aria-expanded="true"] {
  background: var(--color-action);
  box-shadow: 0 0 0 1px var(--color-action), 0 12px 28px -10px rgb(40 30 90 / 0.38), 0 2px 6px rgb(18 17 24 / 0.06);
  color: var(--color-on-action);
}
.dg-deck-claims__glyph { display: grid; place-items: center; width: 16px; height: 16px; }
.dg-deck-claims__glyph .dg-icon { width: 16px; height: 16px; }
.dg-deck-claims__open { display: grid; color: var(--color-primary); }
.dg-deck-claims__close { display: none; }
.dg-deck-claims__trigger[aria-expanded="true"] .dg-deck-claims__open { display: none; }
.dg-deck-claims__trigger[aria-expanded="true"] .dg-deck-claims__close { display: grid; }
.dg-deck-claims__short { display: none; }
.dg-deck-claims__count {
  display: grid; box-sizing: border-box; place-items: center; min-width: 24px; height: 24px;
  padding: 0 var(--space-1-5); border-radius: var(--radius-full); background: var(--color-primary);
  color: var(--color-on-primary); font-size: var(--text-sm); font-weight: 400;
  font-variant-numeric: tabular-nums;
  transition: background-color var(--dur-base) ease, color var(--dur-base) ease;
}
.dg-deck-claims__trigger[aria-expanded="true"] .dg-deck-claims__count { background: var(--color-bg-surface); color: var(--color-text); }
.dg-deck-claims__panel {
  position: absolute; top: calc(100% + 10px); right: 0; display: flex; flex-direction: column; width: 440px;
  max-height: min(640px, calc(100dvh - 212px)); border-radius: var(--radius-xl);
  background: var(--color-bg-surface);
  box-shadow: 0 0 0 1px var(--color-border), 0 28px 60px -24px rgb(40 30 90 / 0.4), 0 4px 12px -4px rgb(18 17 24 / 0.08);
  outline: none;
}
.dg-deck-claims__panel[hidden] { display: none; }
@media (min-width: 1280px) { .dg-deck-claims__panel { max-height: min(640px, calc(100dvh - 160px)); } }
@media (max-width: 639px) {
  .dg-deck-claims__anchor { margin-top: -3px; }
  .dg-deck-claims__short { display: inline; }
  .dg-deck-claims__long { display: none; }
  .dg-deck-claims__panel { right: -25px; width: calc(100vw - 32px); }
}
.dg-deck-claims__head { padding: var(--space-5) var(--space-5) var(--space-4); border-bottom: 1px solid var(--color-border-strong); }
.dg-deck-claims__title { margin: 0; color: var(--color-text); font-size: var(--text-xl); font-weight: 500; line-height: 1.375; letter-spacing: -0.015em; }
.dg-deck-claims__lede { margin: var(--space-1) 0 0; color: var(--color-text-secondary); font-size: var(--text-md); line-height: 1.5; }
.dg-deck-claims__list { flex: 1; min-height: 0; padding-bottom: var(--space-2); overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; }
.dg-deck-claims__page {
  position: sticky; top: 0; z-index: 1; display: flex; align-items: center; gap: var(--space-3); margin: 0;
  padding: var(--space-3-5) var(--space-5) var(--space-1-5); background: var(--color-bg-surface);
  color: var(--color-text-tertiary); font-size: var(--text-sm); font-weight: 500;
  font-variant-numeric: tabular-nums;
}
.dg-deck-claims__page::after { content: ""; flex: 1; height: 1px; background: var(--color-border); }
.dg-deck-claims__entries { display: flex; flex-direction: column; gap: 2px; margin: 0; padding: 0 var(--space-2); list-style: none; }

/* One claim in the panel */
.dg-deck-claim { border-radius: var(--radius-lg); transition: background-color 200ms ease; }
.dg-deck-claim:has(> .dg-deck-claim__head[aria-expanded="true"]) { background: color-mix(in oklab, var(--color-text) 3%, transparent); }
.dg-deck-claim__head {
  display: flex; align-items: flex-start; gap: var(--space-3); width: 100%; padding: var(--space-3); border: 0;
  border-radius: var(--radius-lg); background: transparent; font-family: var(--font-sans); text-align: left;
  cursor: pointer; transition: background-color var(--dur-fast) ease;
}
.dg-deck-claim__head:not([aria-expanded="true"]):hover, .dg-deck-claim__head.is-hover { background: color-mix(in oklab, var(--color-text) 3%, transparent); }
.dg-deck-claim__head:focus-visible, .dg-deck-claim__head.is-focus { outline: 2px solid color-mix(in oklab, var(--color-focus) 40%, transparent); outline-offset: -2px; }
.dg-deck-claim__text { display: flex; flex: 1; flex-direction: column; gap: var(--space-1); min-width: 0; }
.dg-deck-claim__title { display: flex; align-items: center; gap: var(--space-2); min-width: 0; }
.dg-deck-claim__label { color: var(--color-text); font-size: var(--text-base); font-weight: 500; line-height: 20px; letter-spacing: -0.01em; }
.dg-deck-claim__reading { color: var(--color-text-secondary); font-size: var(--text-md); line-height: 1.45; }
.dg-deck-claim__end { display: flex; flex: none; align-items: center; gap: var(--space-1-5); }
.dg-deck-claim__caret {
  display: grid; place-items: center; width: 28px; height: 28px; border-radius: var(--radius-full);
  color: var(--color-text-tertiary);
  transition: transform 200ms ease, background-color 200ms ease, color 200ms ease;
}
.dg-deck-claim__caret .dg-icon { width: 14px; height: 14px; }
.dg-deck-claim__head:hover .dg-deck-claim__caret, .dg-deck-claim__head.is-hover .dg-deck-claim__caret, .dg-deck-claim__head[aria-expanded="true"] .dg-deck-claim__caret {
  background: color-mix(in oklab, var(--color-text) 5%, transparent); color: var(--color-text);
}
.dg-deck-claim__head[aria-expanded="true"] .dg-deck-claim__caret { transform: rotate(180deg); }
.dg-deck-claim__body { padding: 0 var(--space-3) var(--space-3); }
.dg-deck-claim__body[hidden] { display: none; }
.dg-deck-claim__foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-1-5) var(--space-4); margin-top: var(--space-3); font-size: var(--text-sm); }
.dg-deck-claim__note { color: var(--color-text-tertiary); }
.dg-deck-claim__note--warn { color: var(--color-warning); }
.dg-deck-claim__link { display: inline-flex; align-items: center; gap: var(--space-1); border-radius: var(--radius-full); color: var(--color-primary); font-weight: 500; text-decoration: none; }
.dg-deck-claim__link .dg-icon { width: 12px; height: 12px; transition: transform 200ms ease; }
.dg-deck-claim__link:hover .dg-icon, .dg-deck-claim__link.is-hover .dg-icon { transform: translateX(2px); }
.dg-deck-claim__link:focus-visible, .dg-deck-claim__link.is-focus { outline: 2px solid color-mix(in oklab, var(--color-focus) 40%, transparent); outline-offset: 2px; }

/* The deck's page, drawn small (16:10), the claim marked where it sits */
.dg-deck-page {
  display: flex; flex-direction: column; aspect-ratio: 16 / 10; margin: 0;
  padding: var(--space-3-5) var(--space-4) var(--space-3); overflow: hidden; border-radius: var(--radius-md);
  background: var(--color-bg-surface);
  box-shadow: 0 0 0 1px var(--color-border), 0 1px 2px rgb(18 17 24 / 0.05), 0 10px 24px -14px rgb(40 30 90 / 0.3);
}
@media (min-width: 640px) { .dg-deck-page { padding-right: var(--space-5); padding-left: var(--space-5); } }
.dg-deck-page__top { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); color: var(--color-text-tertiary); font-size: var(--text-2xs); line-height: 1; font-variant-numeric: tabular-nums; }
.dg-deck-page__title { margin: var(--space-3) 0 0; color: var(--color-text); font-size: var(--text-lg); font-weight: 600; line-height: 1.25; letter-spacing: var(--tracking-tight); }
.dg-deck-page__lines { display: flex; flex-direction: column; gap: var(--space-1); margin-top: var(--space-2); }
.dg-deck-page__line { margin: 0; color: var(--color-text-tertiary); font-size: var(--text-sm); line-height: 1.6; }
.dg-deck-page__line--marked { color: var(--color-text-secondary); }
.dg-deck-page__mark {
  padding: 0 2px; border-radius: 3px; background: var(--color-primary-subtle);
  box-shadow: inset 0 -2px 0 var(--color-primary); color: var(--color-text);
  -webkit-box-decoration-break: clone; box-decoration-break: clone;
}
.dg-deck-page__figure { color: var(--color-primary); font-weight: 500; font-variant-numeric: tabular-nums; }
.dg-deck-page__chart { display: flex; flex: 1; flex-direction: column; min-height: 0; margin-top: var(--space-1-5); }
.dg-deck-page__bars { display: flex; flex: 1; align-items: flex-end; gap: var(--space-3); min-height: 0; margin-top: var(--space-2); padding: 0 var(--space-1); border-bottom: 1px solid var(--color-border-strong); }
.dg-deck-page__bar { flex: 1; border-radius: 3px 3px 0 0; background: color-mix(in oklab, var(--color-text) 10%, transparent); }
.dg-deck-page__bar--marked { background: var(--color-primary); }
.dg-deck-page__ticks { display: flex; gap: var(--space-3); margin-top: var(--space-1); padding: 0 var(--space-1); color: var(--color-text-tertiary); font-size: 9px; text-align: center; } /* 9px: no token */
.dg-deck-page__ticks > span { flex: 1; }
.dg-deck-page__foot { margin: auto 0 0; padding-top: var(--space-2); color: var(--color-text-tertiary); font-size: 9.5px; }`,
      js: String.raw`const flip = (btn, open) => {
  btn.setAttribute("aria-expanded", String(open));
  const target = root.querySelector("#" + btn.getAttribute("aria-controls"));
  if (target) target.hidden = !open;
};
// Quote and sources, and the claims in the panel: one open at a time in the panel
root.querySelectorAll(".dg-claim__more, .dg-deck-claim__head").forEach((btn) => {
  btn.addEventListener("click", () => {
    const open = btn.getAttribute("aria-expanded") !== "true";
    const list = btn.closest(".dg-deck-claims__list");
    if (open && list) list.querySelectorAll('.dg-deck-claim__head[aria-expanded="true"]').forEach((other) => flip(other, false));
    flip(btn, open);
  });
});
// Your deck's claims: the button opens the panel; Escape or a press outside closes it
root.querySelectorAll(".dg-deck-claims__trigger").forEach((btn) => {
  const wrap = btn.closest(".dg-deck-claims__anchor");
  const panel = root.querySelector("#" + btn.getAttribute("aria-controls"));
  if (!wrap || !panel) return;
  const close = () => { if (btn.getAttribute("aria-expanded") === "true") flip(btn, false); };
  btn.addEventListener("click", () => {
    const open = btn.getAttribute("aria-expanded") !== "true";
    flip(btn, open);
    if (open) panel.focus({ preventScroll: true });
  });
  wrap.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || btn.getAttribute("aria-expanded") !== "true") return;
    close();
    btn.focus({ preventScroll: true });
  });
  document.addEventListener("pointerdown", (e) => { if (!wrap.contains(e.target)) close(); });
});`,
      examples: [
        {
          name: "Claim by claim",
          note: "Problems first. Composes Panel list's dg-panel-tag and Report blocks' dg-report-block__key.",
          width: 900,
          html: `<div class="dg-report-block__frame">
  <div class="dg-claims">
    ${indent(group("off", "Off the data", ["c6"], "dg-ex-cc"), 4)}
    ${indent(group("fits", "Fits the data", ["c3", "c5", "c7"], "dg-ex-cc"), 4)}
    ${indent(group("untested", "Compared, no limit", ["c4", "c8"], "dg-ex-cc", { note: "These figures aren't a ceiling, so nothing is judged" }), 4)}
    ${indent(CLAIMS_KEY, 4)}
  </div>
</div>`,
        },
        {
          name: "Verdict chips",
          note: "Every verdict the engine returns, then the two the app adds.",
          width: 720,
          html: `<div style="display:flex;flex-wrap:wrap;gap:8px">
  ${chip("critical", "Larger than the market", "Up")}
  ${chip("weak", "Above our estimate", "Up")}
  ${chip("weak", "Below our estimate", "Down")}
  ${chip("developing", "At the limit")}
  ${chip("healthy", "Fits the data")}
  ${chip("na", "Lower bound")}
  ${chip("na", "Comparison only")}
  ${chip("na", "Not comparable")}
  ${chip("na", "Not available")}
  ${chip("na", "Couldn't check")}
  ${chip("na", "Not scored")}
</div>`,
        },
        { name: "Overstated, sources open", note: "Off one group, fits another: said in green after the reading.", width: 760, html: group("off", "Off the data", ["c6"], "dg-ex-cc-o", { open: ["c6"] }) },
        { name: "Matches, sources open", note: "Read from an image, so the quote isn't verified; the other check couldn't run.", width: 760, html: group("fits", "Fits the data", ["c7"], "dg-ex-cc-m", { open: ["c7"] }) },
        {
          name: "No data: couldn't check",
          note: "No bars, the reason as the reading. Shown with the SOM's reason against primary schools; in this deck every claim had a check that ran.",
          width: 760,
          html: group("gap", "Couldn't check", ["gap"], "dg-ex-cc-g"),
        },
        { name: "Two bars on their own", note: "ClaimCompare: the verdict uses it for a claim under our data.", width: 560, html: compare(CLAIMS.c6.bars) },
        { name: "Quote and sources, hover", pin: "is-hover", html: `<button class="dg-claim__more" type="button" aria-expanded="false">Quote and sources{{icon:CaretDown}}</button>` },
        { name: "Quote and sources, focus", pin: "is-focus", html: `<button class="dg-claim__more" type="button" aria-expanded="false">Quote and sources{{icon:CaretDown}}</button>` },
        {
          name: "Your deck's claims",
          note: "The whole component, closed: the button and its hidden panel. Press it to open the panel.",
          width: 520,
          html: deckClaims("dg-ex-dc-a", false, ""),
        },
        { name: "Your deck's claims, hover", pin: "is-hover", note: "The button alone; it controls the panel in the example above.", html: deckTrigger("dg-ex-dc-a", false) },
        { name: "Your deck's claims, stuck", note: "The button alone. Once the card scrolls under the header it lifts.", html: deckTrigger("dg-ex-dc-a", false, " is-stuck") },
        {
          name: "Your deck's claims, open",
          note: "One claim open, its page drawn with the quote marked. The min-height only makes room in the preview.",
          width: 520,
          html: deckClaims("dg-ex-dc", true, "c3", "min-height:700px"),
        },
        {
          name: "Loading",
          width: 760,
          html: `<div class="dg-claims" aria-busy="true">
  <span class="dg-sr-only" role="status">Loading the claim checks</span>
  <section class="dg-claim-group">
    <div class="dg-claim-group__head">${sk("120px", "16px")}${sk("48px", "12px")}</div>
    <div style="display:flex;flex-direction:column;gap:12px;padding:20px">
      <div style="display:flex;justify-content:space-between;gap:16px">${sk("180px", "20px")}${sk("110px", "19px", ROUND)}</div>
      ${sk("100%", "12px", ROUND)}
      ${sk("100%", "12px", ROUND)}
      ${sk("60%", "13px")}
    </div>
  </section>
</div>`,
        },
        {
          name: "Error",
          width: 760,
          html: `<section class="dg-claim-group">
  <div class="dg-error dg-error--compact" role="alert">
    <span class="dg-error__icon" aria-hidden="true">{{icon:WarningCircle}}</span>
    <p class="dg-error__title">Couldn't load the claim checks</p>
    <p class="dg-error__body">Something went wrong on our side. Your deck and your data are safe.</p>
    <div class="dg-error__action"><button class="dg-retry" type="button">{{icon:ArrowClockwise}}Retry</button></div>
  </div>
</section>`,
        },
      ],
    },

    /* -------------------------------------------------------------------------------------------- Market size */
    {
      id: "market-size",
      name: "Market size",
      summary: "The deck's TAM, SAM and SOM drawn inside the market we measure, in rupees and in students, then the customer groups we counted and who the deck sells to.",
      source: "src/components/datags/kpi/claim-charts.tsx (MarketSizeChart, Rings, GroupsTable, CustomerMatchChart)",
      guidelines: [
        "Circles are true to area and sit on one baseline, the way a deck draws TAM, SAM and SOM. The market is pale violet with its range as a dashed ring; your tiers are white with a violet edge.",
        "A tier too small to hold its name gets it just above the circle. The list under the circles gives every figure, its share of the market and its verdict.",
        "Two panels side by side from 768px, then the groups table. Groups are never added together; ≥ marks a lower bound, ~ our estimate, * a comparison only.",
        "Who the deck sells to quotes the deck's words, says what our data doesn't cover and lists the groups we counted for it. Composes dg-status and dg-claim-chip.",
      ],
      a11y: [
        "The circles are aria-hidden: the list under them is the text version, with the same figures.",
        "The groups table repeats its column names on phones, so each figure keeps its label.",
      ],
      stage: "surface",
      css: String.raw`.dg-market { display: grid; gap: var(--space-4); font-family: var(--font-sans); }
.dg-market__pair { display: grid; gap: var(--space-4); }
@media (min-width: 768px) { .dg-market__pair { grid-template-columns: repeat(2, minmax(0, 1fr)); } }

/* Rings */
.dg-rings, .dg-groups { box-sizing: border-box; border: 1px solid var(--color-border); border-radius: 16px; background: var(--color-bg-surface); font-family: var(--font-sans); } /* no 16px radius token */
.dg-rings { display: flex; flex-direction: column; padding: var(--space-4); }
.dg-rings__title, .dg-groups__title { margin: 0; color: var(--color-text); font-size: var(--text-lg); font-weight: 500; letter-spacing: -0.015em; }
.dg-rings__plot { width: 100%; max-width: 240px; margin: var(--space-2) auto 0; }
.dg-rings__svg { display: block; width: 100%; height: auto; overflow: visible; }
.dg-rings__high { fill: none; stroke: var(--color-primary-muted); stroke-width: 1; stroke-dasharray: 3 3; }
.dg-rings__base { fill: var(--color-primary-subtle); stroke: var(--color-primary-border); stroke-width: 1; }
.dg-rings__ring { fill: var(--color-bg-surface); stroke: var(--color-primary); stroke-width: 1.5; }
.dg-rings__tier { fill: var(--color-primary); font: 600 10px var(--font-sans); letter-spacing: 0.04em; text-anchor: middle; }
.dg-rings__list { margin: var(--space-4) 0 0; border-top: 1px solid var(--color-border-strong); }
.dg-rings__list dt, .dg-rings__list dd { margin: 0; }
.dg-rings__row { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--space-4); padding: var(--space-2-5) 0; }
.dg-rings__row + .dg-rings__row { border-top: 1px solid var(--color-border-strong); }
.dg-rings__row--ring { align-items: center; gap: var(--space-3); }
.dg-rings__name { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-2); min-width: 0; color: var(--color-text); font-size: var(--text-md); }
.dg-rings__detail { display: block; margin-top: 2px; padding-left: 18px; color: var(--color-text-tertiary); font-size: var(--text-xs); }
.dg-rings__swatch { flex: none; box-sizing: border-box; width: 10px; height: 10px; border-radius: var(--radius-full); }
.dg-rings__swatch--base { border: 1px solid var(--color-primary-border); background: var(--color-primary-subtle); }
.dg-rings__swatch--ring { border: 1.5px solid var(--color-primary); background: var(--color-bg-surface); }
.dg-rings__share { color: var(--color-text-tertiary); font-size: var(--text-xs); font-variant-numeric: tabular-nums; }
.dg-rings__value { display: flex; flex: none; align-items: center; gap: var(--space-2-5); color: var(--color-text); font-size: var(--text-lg); font-weight: 500; white-space: nowrap; font-variant-numeric: tabular-nums; }

/* Customer groups we counted */
.dg-groups { padding: var(--space-4) var(--space-4) var(--space-3); container-type: inline-size; }
.dg-groups__head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--space-1) var(--space-4); padding-bottom: var(--space-3); border-bottom: 1px solid var(--color-border-strong); }
.dg-groups__where { color: var(--color-text-tertiary); font-size: var(--text-sm); }
.dg-groups__cols { display: none; gap: 0 var(--space-4); padding: var(--space-2) 0; color: var(--color-text-tertiary); font-size: var(--text-xs); }
.dg-groups__cols > span:last-child { text-align: right; }
.dg-groups__list { margin: 0; padding: 0; list-style: none; font-size: var(--text-md); }
.dg-groups__row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-1-5) var(--space-4); padding: var(--space-3) 0; }
.dg-groups__row + .dg-groups__row { border-top: 1px dashed var(--color-border-strong); }
.dg-groups__group { display: flex; flex-wrap: wrap; grid-column: span 3; align-items: center; gap: var(--space-1-5); color: var(--color-text); }
.dg-groups__cell { display: flex; flex-direction: column; }
.dg-groups__cell--size .dg-groups__fig { font-weight: 500; }
.dg-groups__th { color: var(--color-text-tertiary); font-size: var(--text-xs); }
.dg-groups__fig { color: var(--color-text); font-variant-numeric: tabular-nums; }
.dg-groups__unit { color: var(--color-text-tertiary); }
.dg-groups__foot { margin: var(--space-1) 0 0; padding-top: var(--space-2-5); border-top: 1px solid var(--color-border-strong); color: var(--color-text-tertiary); font-size: var(--text-xs); line-height: 1.625; }
@container (min-width: 560px) {
  .dg-groups__cols, .dg-groups__row { grid-template-columns: minmax(0, 1.5fr) repeat(3, minmax(0, 1fr)); }
  .dg-groups__cols { display: grid; }
  .dg-groups__row { align-items: baseline; }
  .dg-groups__group { grid-column: auto; }
  .dg-groups__cell { display: block; }
  .dg-groups__cell--size { text-align: right; }
  .dg-groups__th { display: none; }
}

/* Who the deck sells to */
.dg-match { margin: 0; padding: 0 var(--space-4); border: 1px solid var(--color-border); border-radius: 16px; background: var(--color-bg-surface); list-style: none; font-family: var(--font-sans); }
.dg-match__base { display: flex; flex-direction: column; align-items: flex-start; gap: var(--space-3); padding: var(--space-4) 0; }
.dg-match__base + .dg-match__base { border-top: 1px dashed var(--color-border-strong); }
.dg-match__wording { display: block; color: var(--color-text); font-size: var(--text-lg); font-weight: 500; line-height: 1.375; letter-spacing: -0.015em; }
.dg-match__meta { margin: var(--space-1) 0 0; color: var(--color-text-tertiary); font-size: var(--text-sm); }
.dg-match__missing { color: var(--color-text-secondary); }
.dg-match__pools { display: flex; flex-wrap: wrap; gap: var(--space-1-5); margin: var(--space-2-5) 0 0; padding: 0; list-style: none; }
.dg-match__pool {
  display: inline-flex; align-items: center; gap: var(--space-1-5); padding: var(--space-1) var(--space-2-5);
  border-radius: var(--radius-full); background: color-mix(in oklab, var(--color-text) 4%, transparent);
  color: var(--color-text-secondary); font-size: var(--text-sm);
}
.dg-match__count { color: var(--color-text); font-weight: 500; font-variant-numeric: tabular-nums; }
@media (min-width: 640px) {
  .dg-rings, .dg-groups { padding-right: var(--space-5); padding-left: var(--space-5); }
  .dg-match { padding: 0 var(--space-5); }
  .dg-match__base { flex-direction: row; justify-content: space-between; gap: var(--space-6); }
}`,
      examples: [
        {
          name: "Market size",
          note: "In rupees and in students, then the groups we counted.",
          width: 960,
          html: `<div class="dg-report-block__frame">
  <div class="dg-market">
    <div class="dg-market__pair">
      ${indent(RINGS_INR, 6)}
      ${indent(RINGS_STUDENTS, 6)}
    </div>
    ${indent(GROUPS, 4)}
  </div>
</div>`,
        },
        { name: "In rupees a year", note: "The SOM is too small to hold its name, so it sits above the circle.", width: 380, html: RINGS_INR },
        { name: "In students", width: 380, html: RINGS_STUDENTS },
        { name: "Customer groups we counted", width: 760, html: GROUPS },
        { name: "Customer groups, phone", note: "Each figure keeps its column name.", width: 360, html: GROUPS },
        { name: "Who the deck sells to", note: "CustomerMatchChart: partly in our data, and not in our data yet.", width: 760, html: MATCH },
        {
          name: "Loading",
          width: 380,
          html: `<section class="dg-rings" aria-busy="true">
  <h4 class="dg-rings__title">In ₹ a year</h4>
  <span class="dg-sr-only" role="status">Loading market size</span>
  ${sk("192px", "192px", "margin:16px auto 0;border-radius:var(--radius-full)")}
  ${sk("100%", "14px", "margin-top:24px")}
  ${sk("70%", "14px", "margin-top:12px")}
</section>`,
        },
      ],
    },

    /* -------------------------------------------------------------------------------------------- Signal readings */
    {
      id: "signal-readings",
      name: "Signal readings",
      summary: "What two or more metrics say read side by side, in words, each reading linking down to the metrics it draws on.",
      source: "src/components/datags/kpi/signal-readings.tsx",
      guidelines: [
        "The charts stay observational; this card is where the KPI page joins them up. One short title and a paragraph that names the figures.",
        "Under each reading, link the metrics it draws on, with a down arrow: they are further down the same page.",
        "Two columns once the card is 760px wide (the app switches at a 1024px screen). With no readings the card isn't drawn at all; there is no empty state.",
        "Composes dg-card (Data).",
      ],
      a11y: ["The card is a section labelled by its title; readings are an ordered list with h3 titles.", "Links name the metric; the arrow is aria-hidden."],
      stage: "canvas",
      css: String.raw`.dg-readings { container-type: inline-size; }
.dg-readings__list {
  display: grid; gap: var(--space-6) var(--space-10); margin: var(--space-6) 0 0; padding: var(--space-6) 0 0;
  border-top: 1px solid var(--color-border); list-style: none;
}
@container (min-width: 760px) { .dg-readings__list { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
.dg-readings__item { display: flex; flex-direction: column; gap: var(--space-2); }
.dg-readings__title {
  margin: 0; color: var(--color-text); font-size: 16px; /* text-base in the app: no 16px type token */
  font-weight: 500; line-height: 1.5; letter-spacing: -0.01em;
}
.dg-readings__body { max-width: 68ch; margin: 0; color: var(--color-text-secondary); font-size: var(--text-md); line-height: 1.6; }
.dg-readings__links { display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-4); margin: var(--space-1) 0 0; }
.dg-readings__link {
  display: inline-flex; align-items: center; gap: var(--space-1); color: var(--color-text);
  font-family: var(--font-sans); font-size: var(--text-md); font-weight: 500; text-decoration: underline;
  text-decoration-color: var(--color-border-strong); text-underline-offset: 5px;
  transition: text-decoration-color var(--dur-fast) ease;
}
.dg-readings__link:hover, .dg-readings__link.is-hover { text-decoration-color: var(--color-text); }
.dg-readings__link:focus-visible, .dg-readings__link.is-focus { outline: 2px solid var(--color-focus); outline-offset: 3px; border-radius: 4px; }
.dg-readings__link .dg-icon { width: 14px; height: 14px; }`,
      examples: [
        { name: "Two readings", note: "Talent Pool: coverage and retention, then the founders and the team.", width: 1000, html: readings("dg-ex-rd-1", READINGS) },
        { name: "One reading", width: 560, html: readings("dg-ex-rd-2", READINGS.slice(0, 1)) },
        { name: "Metric link, hover", pin: "is-hover", html: readingLink(["rc", "Role coverage"]) },
        { name: "Metric link, focus", pin: "is-focus", html: readingLink(["ret", "Retention"]) },
        {
          name: "Loading",
          width: 560,
          html: readings(
            "dg-ex-rd-3",
            [],
            `<div class="dg-readings__list" aria-busy="true">
    <span class="dg-sr-only" role="status">Loading the readings</span>
    <div class="dg-readings__item">
      ${sk("220px", "18px")}
      ${sk("100%", "12px")}
      ${sk("92%", "12px")}
      ${sk("60%", "12px")}
    </div>
  </div>`,
          ),
        },
      ],
    },

    /* -------------------------------------------------------------------------------------------- Panel list */
    {
      id: "list-panel",
      name: "Panel list",
      summary: "A titled list in its own outlined box, with a small outlined tag beside a name: the open and covered skills, departments and claims.",
      source: "src/components/datags/kpi/chart-panels.tsx (Tag, ListPanel) · metric-chart.tsx (SkillsChart, CoverageChart)",
      guidelines: [
        "What still needs filling comes first, in a box with a dashed edge, like an empty seat (dg-list-panel--open). What's covered follows, solid.",
        "The count says how many of the whole (2 of 6). The note under the title says what puts a row here.",
        "Rows are read, never ticked: no checkboxes. Dashed rules between rows.",
        "dg-panel-tag is a small outlined tag after a name: Core, Critical, TAM. Claim checks and Market size use it too.",
        "Don't draw an empty box: leave a panel out when it has no rows.",
      ],
      a11y: ["Each panel is a section with an h4 title. Founder seats are aria-hidden; the name beside them is the text."],
      stage: "surface",
      css: String.raw`.dg-panel-tag {
  display: inline-block; flex: none; padding: 1px var(--space-1-5); border-radius: var(--radius-full);
  box-shadow: 0 0 0 1px var(--color-border-strong); color: var(--color-text-tertiary);
  font-family: var(--font-sans); font-size: var(--text-2xs); font-weight: 400; line-height: 1.25;
  letter-spacing: 0; white-space: nowrap;
}
.dg-list-panel {
  box-sizing: border-box; padding: var(--space-4) var(--space-2) var(--space-1);
  border: 1px solid var(--color-border); border-radius: 16px; /* no 16px radius token */
  background: var(--color-bg-surface); container-type: inline-size; font-family: var(--font-sans);
}
@media (min-width: 640px) { .dg-list-panel { padding-right: var(--space-3); padding-left: var(--space-3); } }
.dg-list-panel--open { border-style: dashed; border-color: color-mix(in oklab, var(--color-text) 20%, transparent); }
.dg-list-panel__head { padding: 0 var(--space-2) var(--space-3); border-bottom: 1px solid var(--color-border-strong); }
.dg-list-panel__top { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--space-1) var(--space-4); }
.dg-list-panel__title { margin: 0; color: var(--color-text); font-size: var(--text-lg); font-weight: 500; letter-spacing: -0.015em; }
.dg-list-panel__count { color: var(--color-text-tertiary); font-size: var(--text-sm); font-variant-numeric: tabular-nums; }
.dg-list-panel__note { margin: 2px 0 0; color: var(--color-text-tertiary); font-size: var(--text-xs); }
.dg-list-panel__rows { margin: 0; padding: 0; list-style: none; }
.dg-list-panel__row { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: var(--space-1-5) var(--space-4); padding: var(--space-3) var(--space-2); }
.dg-list-panel__row + .dg-list-panel__row { border-top: 1px dashed var(--color-border-strong); }
.dg-list-panel__row--text { grid-template-columns: minmax(0, 1fr); align-items: baseline; }
.dg-list-panel__name { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-1-5); min-width: 0; color: var(--color-text); font-size: var(--text-md); line-height: 1.25; }
.dg-list-panel__end { color: var(--color-text-tertiary); font-size: var(--text-sm); text-align: right; font-variant-numeric: tabular-nums; }
.dg-list-panel__end--strong { color: var(--color-text); font-weight: 500; }
.dg-list-panel__end--quiet { color: var(--color-text-secondary); }
.dg-list-panel__detail { display: flex; grid-column: span 2; align-items: center; gap: var(--space-2); min-width: 0; color: var(--color-text-secondary); font-size: var(--text-sm); }
.dg-list-panel__row--text .dg-list-panel__detail { display: block; grid-column: auto; }
.dg-list-panel__who { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dg-list-panel__line { margin: 0; line-height: 1.375; }
.dg-list-panel__sub { margin: var(--space-1) 0 0; color: var(--color-text-tertiary); font-size: var(--text-xs); line-height: 1.375; }
/* A founder in the seat */
.dg-list-panel__seat {
  display: grid; flex: none; place-items: center; width: 20px; height: 20px; border-radius: var(--radius-full);
  background-image: linear-gradient(to top, var(--color-glow-base), var(--color-primary) 55%, var(--color-glow-tip));
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.45), 0 2px 6px -2px color-mix(in oklab, var(--color-primary) 60%, transparent);
  color: var(--color-on-primary);
}
.dg-list-panel__seat .dg-icon { width: 12px; height: 12px; }
@container (min-width: 480px) {
  .dg-list-panel__row { grid-template-columns: minmax(0, 240px) minmax(0, 1fr) 72px; }
  .dg-list-panel__row--wide { grid-template-columns: minmax(0, 240px) minmax(0, 1fr) 88px; }
  .dg-list-panel__row--text { grid-template-columns: minmax(0, 240px) minmax(0, 1fr); }
  .dg-list-panel__end { order: 3; }
  .dg-list-panel__detail { order: 2; grid-column: auto; }
}`,
      examples: [
        { name: "Needs someone", note: "Role coverage: empty departments, critical first, with a way to cover a critical one.", width: 680, html: DEPTS_EMPTY },
        { name: "Covered", note: "Who is in each department and how many people.", width: 680, html: DEPTS_COVERED },
        { name: "Not covered yet", note: "Expert density: the critical skills no founder has two years in.", width: 680, html: SKILLS_OPEN },
        { name: "Covered skills", note: "Core skills first, then by years.", width: 680, html: SKILLS_COVERED },
        { name: "Tags", html: `<div style="display:flex;flex-wrap:wrap;gap:8px">${["Core", "Critical", "TAM", "SAM", "SOM", "B2C", "B2B"].map(tag).join("")}</div>` },
        { name: "Phone", note: "The detail drops under the name.", width: 360, html: SKILLS_COVERED },
      ],
    },
  ],
};
