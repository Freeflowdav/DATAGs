// Data display: cards, KPI tiles, scores, band meters, peer bars, the band key, report figures and the headline mark.

/* ---------- Helpers that write the repeated markup (the output is plain HTML) ---------- */

const indent = (s, n) => s.split("\n").map((l) => (l ? " ".repeat(n) + l : l)).join("\n");

/** The five score bands, as in src/data/overview.ts. */
const BANDS = [
  { id: "critical", label: "Critical", from: 0 },
  { id: "weak", label: "Weak", from: 20 },
  { id: "developing", label: "Developing", from: 40 },
  { id: "healthy", label: "Healthy", from: 60 },
  { id: "strong", label: "Strong", from: 80 },
];
const bandOf = (score) => [...BANDS].reverse().find((b) => score >= b.from);

function bandMeter(score, label = "Financial health score") {
  const band = bandOf(score);
  const segments = BANDS.map(() => `      <span class="dg-band-meter__segment"><span class="dg-band-meter__fill"></span></span>`).join("\n");
  const labels = BANDS.map(
    (b) => `    <li class="dg-band-meter__label"${b.id === band.id ? ` aria-current="true"` : ""}>${b.label}</li>`,
  ).join("\n");
  return `<div class="dg-band-meter">
  <div class="dg-band-meter__scale" role="meter" aria-label="${label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${score}" aria-valuetext="${score} out of 100, ${band.label}" style="--dg-score: ${score}">
    <span class="dg-band-meter__chip" aria-hidden="true">${score}</span>
    <div class="dg-band-meter__track">
${segments}
    </div>
  </div>
  <ol class="dg-band-meter__labels">
${labels}
  </ol>
</div>`;
}

function bandLegend(current) {
  const items = [...BANDS].reverse().map((b) => {
    const i = BANDS.indexOf(b);
    const to = (BANDS[i + 1]?.from ?? 101) - 1;
    const here = b.id === current;
    return `  <li class="dg-band-legend__item"${here ? ` aria-current="true"` : ""}><span class="dg-band-legend__dot dg-band-legend__dot--${b.id}" aria-hidden="true"></span><span class="dg-band-legend__label">${b.label}</span><span class="dg-band-legend__range">${b.from}–${to}</span>${here ? `<span class="dg-sr-only">(your band)</span>` : ""}</li>`;
  });
  return `<ol class="dg-band-legend" aria-label="Score bands">\n${items.join("\n")}\n</ol>`;
}

function peerBar({ value, share, label = "Compared with similar companies" }) {
  const fill = share === null ? "" : `<div class="dg-peer-bar__fill" style="width: ${share}%"></div>`;
  return `<div class="dg-peer-bar">
  <p class="dg-peer-bar__label">${label}</p>
  <p class="dg-peer-bar__value">${value}</p>
  <div class="dg-peer-bar__track" aria-hidden="true">${fill}</div>
</div>`;
}

/** The Feedback category's change indicator. */
const change = ({ tone, dir, value, vs = "FY 2023-24" }) =>
  `<span class="dg-change dg-change--${tone}"><span class="dg-change__glyph" aria-hidden="true">${dir === "up" ? "▲" : "▼"}</span><span class="dg-sr-only">${dir === "up" ? "Up" : "Down"} </span><span class="dg-change__value">${value}</span><span class="dg-change__vs">vs ${vs}</span></span>`;

const askButton = (label, question) => `<button class="dg-kpi-tile__ask" type="button">
  <span class="dg-kpi-tile__spark" aria-hidden="true">{{icon:Sparkle:fill}}</span>
  <span class="dg-kpi-tile__ask-label">${label}<span class="dg-sr-only">: ${question}</span></span>
  <span class="dg-kpi-tile__arrow" aria-hidden="true">{{icon:ArrowRight}}</span>
</button>`;

function tile(t, tag = "div") {
  const unit = t.unit ? `<span class="dg-kpi-tile__unit">${t.unit}</span>` : "";
  return `<${tag} class="dg-kpi-tile dg-kpi-tile--category-${t.cat}">
  <div class="dg-kpi-tile__main">
    <h3 class="dg-kpi-tile__name">${t.name}</h3>
    <p class="dg-kpi-tile__figure"><span class="dg-kpi-tile__value">${t.value}</span>${unit}</p>
    <p class="dg-kpi-tile__change">${change(t.change)}</p>
  </div>
${indent(askButton(t.ask, t.question), 2)}
</${tag}>`;
}

/* Real values: src/data/mock/kpi-api.ts (Revenue & Financial Health), as the Ask me page picks them. */
const RFH = {
  cat: 1,
  name: "Revenue &amp; Financial Health",
  value: "77",
  unit: "/100",
  change: { tone: "good", dir: "up", value: "+35 pts" },
  ask: "Why did it go up?",
  question: "Why did my score go up?",
};
const BURN = {
  cat: 4,
  name: "Burn",
  value: "Cash-positive",
  change: { tone: "good", dir: "up", value: "+₹0.3 L EBITDA" },
  ask: "What’s behind burn?",
  question: "What’s behind my burn score?",
};
const CCC = {
  cat: 2,
  name: "Cash conversion",
  value: "41 days",
  change: { tone: "good", dir: "down", value: "−8 days" },
  ask: "How do I get to 30 days?",
  question: "How can I bring cash conversion under 30 days?",
};
const MARGINS = {
  cat: 3,
  name: "Margins",
  value: "65.3%",
  change: { tone: "bad", dir: "down", value: "−2.2 pts" },
  ask: "What’s behind margins?",
  question: "What’s behind my margins score?",
};

const kpiRow = `<section class="dg-kpi-row" aria-label="Where you stand">
  <ul class="dg-kpi-row__list">
${[RFH, BURN, CCC].map((t) => indent(tile(t, "li"), 4)).join("\n")}
  </ul>
</section>`;

/* Report figures: src/data/report.ts through verdict-band.tsx (formatINR, formatPct, cushion). */
const badge = (kind) =>
  `<span class="dg-stat-row__badge dg-stat-row__badge--${kind}">{{icon:ArrowUp:bold}}${kind === "profit" ? "Profit" : "Loss"}</span>`;

function figure(f) {
  return `<div class="dg-stat-row__item${f.emphasis ? " dg-stat-row__item--emphasis" : ""}">
  <dt class="dg-stat-row__term"><span class="dg-stat-row__icon" aria-hidden="true">{{icon:${f.icon}${f.emphasis ? ":fill" : ""}}}</span>${f.label}</dt>
  <dd class="dg-stat-row__value">${f.value}${f.badge ? badge(f.badge) : ""}</dd>
  <dd class="dg-stat-row__note">${f.note}</dd>
  <dd class="dg-stat-row__source"><span class="dg-stat-row__kind">${f.source}</span><span aria-hidden="true">·</span>high confidence</dd>
</div>`;
}

const statRow = (figures) => `<div class="dg-stat-row">
  <dl class="dg-stat-row__list">
${figures.map((f) => indent(figure(f), 4)).join("\n")}
  </dl>
</div>`;

const REVENUE = { label: "Revenue, FY25", icon: "TrendUp", value: "₹9.93L", note: "+68.3% vs FY24", source: "Filed" };
const PROFIT = { label: "Operating profit", icon: "Coins", value: "₹36,500", badge: "profit", note: "3.7% of revenue", source: "Filed" };
const CUSHION = { label: "Cushion above break-even", icon: "Lifebuoy", value: "4.1%", note: "≈ ₹41,000 of revenue", source: "Inferred", emphasis: true };
const LOSS = { label: "Operating profit", icon: "Coins", value: "−₹7,900", badge: "loss", note: "−0.8% of revenue", source: "Inferred" };

/* Shared states from the Feedback category. */
const scoreError = `<div class="dg-error dg-error--compact" role="alert">
  <span class="dg-error__icon" aria-hidden="true">{{icon:WarningCircle}}</span>
  <p class="dg-error__title">Couldn’t load your score</p>
  <p class="dg-error__body">Your filings are safe. Try again in a moment.</p>
  <div class="dg-error__action"><button class="dg-retry" type="button">{{icon:ArrowClockwise}}Retry</button></div>
</div>`;

const scoreEmpty = `<div class="dg-empty dg-empty--compact">
  <span class="dg-empty__icon" aria-hidden="true">{{icon:Gauge}}</span>
  <p class="dg-empty__title">Not scored yet</p>
  <p class="dg-empty__body">Upload at least one year of filings to get your score.</p>
  <div class="dg-empty__action"><button class="dg-btn dg-btn--secondary dg-btn--sm" type="button">Upload filing</button></div>
</div>`;

const cardHead = (id, action = "") => `  <div class="dg-card__head">
    <div class="dg-card__heading">
      <h2 class="dg-card__title" id="${id}">Score breakdown</h2>
      <p class="dg-card__sub">From your MCA filings · up to FY 2024-25</p>
    </div>${action ? `\n    ${action}` : ""}
  </div>`;

const score = (value, size) =>
  `<span class="dg-score${size ? ` dg-score--${size}` : ""}"><span class="dg-score__value">${value}</span><span class="dg-score__max">/100</span></span>`;

const status = (tone, label) => `<span class="dg-status dg-status--${tone}"><span class="dg-status__dot" aria-hidden="true"></span>${label}</span>`;

const headline = (size, text) =>
  `<p style="margin:0;max-width:19ch;font:500 ${size}px/1.08 var(--font-sans);letter-spacing:-0.04em;color:var(--color-text);text-wrap:balance">${text}</p>`;

export default {
  id: "data",
  name: "Data display",
  intro:
    "How DATAGs shows numbers: white cards that hold each section, tinted tiles that sum a metric up, scores out of 100, the five-band meter and its key, peer bars, the figures a report leads with, and the violet mark on a headline's key phrase.",
  components: [
    /* ------------------------------------------------------------------------------------------ */
    {
      id: "card",
      name: "Card",
      summary: "The white surface every page section sits in: a title, a line on where the numbers come from, and an optional link.",
      source: "src/index.css (card) · src/components/datags/primitives.tsx (Card, CardTitle)",
      guidelines: [
        "One card per page section. The title names what it shows (Score breakdown, Your next moves); the line under it says where the numbers come from.",
        "At most one action, a text link (dg-link) on the right of the title. On phones the app hides it or repeats it under the content.",
        "Loading, error and empty states replace the content and keep the title, so the page doesn't jump. They compose the Feedback skeleton, error and empty blocks.",
        "The dashed card (dg-card--dashed) is for what is still to come, such as report sections not built yet.",
        "The examples compose the band meter and peer bar from this category.",
      ],
      a11y: [
        "A <section> with aria-labelledby pointing at its h2 title.",
        "While loading, the content gets aria-busy=\"true\" and a visually hidden role=\"status\" line (Loading your score).",
      ],
      stage: "canvas",
      css: String.raw`.dg-card {
  padding: var(--space-6);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  background: var(--color-bg-surface);
  box-shadow: var(--shadow-card);
  color: var(--color-text);
  font-family: var(--font-sans);
}
@media (min-width: 640px) { .dg-card { padding: var(--space-8); } }

/* Still to come: a dashed edge and no shadow */
.dg-card--dashed { border-style: dashed; box-shadow: none; }

.dg-card__head { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--space-4); }
.dg-card__heading { min-width: 0; }
.dg-card__title {
  margin: 0;
  color: var(--color-text);
  font-size: var(--text-2xl);
  font-weight: 500;
  line-height: 1.5;
  letter-spacing: var(--tracking-tight);
}
.dg-card__sub { margin: var(--space-1) 0 0; color: var(--color-text-tertiary); font-size: var(--text-md); line-height: 1.5; }
.dg-card__body { margin-top: var(--space-6); }

/* A closing line under a rule: the peer comparison on the score card */
.dg-card__foot {
  margin: 28px 0 0; /* mt-7: no 28px space token */
  padding-top: var(--space-5);
  border-top: 1px solid var(--color-border);
  color: var(--color-text-secondary);
  font-size: var(--text-base);
  line-height: 20px;
}
.dg-card__foot b { color: var(--color-text); font-weight: 500; }

/* A card that only says something, such as a report that isn't ready */
.dg-card__text { margin: 0; color: var(--color-text-secondary); font-size: var(--text-base); line-height: 20px; }`,
      examples: [
        {
          name: "Default",
          width: 560,
          html: `<section class="dg-card" aria-labelledby="score-title">
${cardHead("score-title")}
  <div class="dg-card__body">
${indent(bandMeter(77), 4)}
  </div>
  <p class="dg-card__foot">Ahead of <b>92%</b> of 83 similar companies</p>
</section>`,
        },
        {
          name: "With action",
          width: 560,
          html: `<section class="dg-card" aria-labelledby="score-title-action">
${cardHead("score-title-action", `<a class="dg-link" href="#how">How it’s worked out</a>`)}
  <div class="dg-card__body">
${indent(peerBar({ value: "Ahead of 92%", share: 92 }), 4)}
  </div>
</section>`,
        },
        {
          name: "Loading",
          width: 560,
          note: "Skeletons in the shape of the content; the title stays.",
          html: `<section class="dg-card" aria-labelledby="score-title-loading">
${cardHead("score-title-loading")}
  <div class="dg-card__body" aria-busy="true">
    <span class="dg-sr-only" role="status">Loading your score</span>
    <span class="dg-skeleton" style="width: 44px; height: 24px"></span>
    <span class="dg-skeleton" style="width: 100%; height: 12px; margin-top: 12px"></span>
    <span class="dg-skeleton" style="width: 72%; height: 12px; margin-top: 10px"></span>
  </div>
</section>`,
        },
        {
          name: "Error",
          width: 560,
          html: `<section class="dg-card" aria-labelledby="score-title-error">
${cardHead("score-title-error")}
  <div class="dg-card__body">
${indent(scoreError, 4)}
  </div>
</section>`,
        },
        {
          name: "Empty",
          width: 560,
          note: "Nothing to show yet: what's missing and the one action that fixes it.",
          html: `<section class="dg-card" aria-labelledby="score-title-empty">
${cardHead("score-title-empty")}
  <div class="dg-card__body">
${indent(scoreEmpty, 4)}
  </div>
</section>`,
        },
        {
          name: "Still to come",
          width: 560,
          html: `<section class="dg-card dg-card--dashed" aria-labelledby="upcoming-title">
  <h2 class="dg-card__title" id="upcoming-title">Still to come in this report</h2>
  <p class="dg-card__sub">These sections appear here as they're added to your report.</p>
</section>`,
        },
        {
          name: "Not ready",
          width: 560,
          note: "A report that doesn't exist yet for this KPI.",
          html: `<section class="dg-card">
  <p class="dg-card__text">The report for this KPI isn’t ready yet.</p>
</section>`,
        },
      ],
    },

    /* ------------------------------------------------------------------------------------------ */
    {
      id: "kpi-tile",
      name: "KPI tile",
      summary: "A tinted tile that sums up one metric: its name, value, change since last year, and a question to ask Datags about it.",
      source: "src/components/datags/ask-datags.tsx (SummaryCard, SummaryCards)",
      guidelines: [
        "Four things only: the metric's name, its value, the change, and one question to ask about it. Don't repeat a question a suggestion chip already asks.",
        "Each tile takes one category colour (dg-kpi-tile--category-1 to 4) so tiles differ by hue, never by shades of one colour. The Ask me page uses violet, sky and rose.",
        "The change composes dg-change; its colour says whether the move is good for this metric, so 8 fewer days of cash conversion is green.",
        "Three in a row once the row is 592px wide (the app's 640px breakpoint less the page gutters); narrower, the row swipes sideways and runs 16px past its box to the screen edge.",
        "Loading keeps the tile's shape. An error says so in the tile with Retry, and the ask row becomes Ask unavailable.",
      ],
      a11y: [
        "The ask row is a real button: a short visible label, with the full question in a visually hidden span.",
        "Loading content gets aria-busy=\"true\" and a hidden role=\"status\" line; the inline error has role=\"alert\".",
        "In a row the tiles are li items of a list inside a section labelled Where you stand; a tile on its own is a div.",
      ],
      stage: "canvas",
      css: String.raw`/* The row: three columns when it has room, a swipe row on phones. The section is the query container. */
.dg-kpi-row { container-type: inline-size; }
.dg-kpi-row__list {
  display: flex;
  gap: var(--space-3);
  margin: 0 calc(var(--space-4) * -1);
  padding: 0 var(--space-4);
  overflow-x: auto;
  list-style: none;
  scroll-snap-type: x mandatory;
  scroll-padding-inline: var(--space-4);
  scrollbar-width: none;
}
.dg-kpi-row__list > .dg-kpi-tile { flex: none; width: 78%; scroll-snap-align: start; }
/* 592px = the app's 640px breakpoint less the 24px page gutter on each side */
@container (min-width: 592px) {
  .dg-kpi-row__list { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin: 0; padding: 0; overflow: visible; }
  .dg-kpi-row__list > .dg-kpi-tile { width: auto; }
}

/* The tile */
.dg-kpi-tile {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: var(--radius-xl);
  background: var(--color-category-1-bg);
  box-shadow: 0 0 0 1px var(--color-hairline), var(--shadow-tile);
  font-family: var(--font-sans);
  transition: box-shadow var(--dur-fast) ease;
}
.dg-kpi-tile:hover, .dg-kpi-tile.is-hover { box-shadow: 0 0 0 1px var(--color-hairline), var(--shadow-tile-hover); }

.dg-kpi-tile--category-1 { background: var(--color-category-1-bg); }
.dg-kpi-tile--category-2 { background: var(--color-category-2-bg); }
.dg-kpi-tile--category-3 { background: var(--color-category-3-bg); }
.dg-kpi-tile--category-4 { background: var(--color-category-4-bg); }

.dg-kpi-tile__main { display: flex; flex: 1; flex-direction: column; padding: var(--space-4) var(--space-5); }
.dg-kpi-tile__name {
  margin: 0;
  overflow: hidden;
  color: var(--color-text-secondary);
  font-size: var(--text-md);
  font-weight: 500;
  line-height: 1.5;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.dg-kpi-tile__figure { display: flex; align-items: baseline; gap: var(--space-1); margin: var(--space-2-5) 0 0; }
.dg-kpi-tile__value {
  color: var(--color-text);
  font-size: var(--text-3xl);
  font-weight: 500;
  line-height: 1;
  letter-spacing: var(--tracking-tighter);
  font-variant-numeric: tabular-nums;
}
.dg-kpi-tile__unit { color: var(--color-text-secondary); font-size: var(--text-md); }
/* Not scored yet: a dash in place of the value */
.dg-kpi-tile__value--none { color: var(--color-text-tertiary); }
.dg-kpi-tile__value--none::before { content: "\2014"; }
.dg-kpi-tile__change, .dg-kpi-tile__note { margin: var(--space-2) 0 0; font-size: var(--text-sm); line-height: 16px; }
.dg-kpi-tile__note { color: var(--color-text-secondary); }
.dg-kpi-tile__state { margin-top: var(--space-2-5); }

/* The ask row */
.dg-kpi-tile__ask, .dg-kpi-tile__foot {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: var(--space-2);
  width: 100%;
  min-height: var(--control-lg);
  margin: 0;
  padding: 0 var(--space-5);
  border: 0;
  border-top: 1px solid rgb(18 17 24 / 0.06); /* ink at 6%: no token */
  font-family: var(--font-sans);
}
.dg-kpi-tile__ask {
  background: rgb(255 255 255 / 0.6); /* white at 60%: no token */
  color: var(--color-text);
  font-size: var(--text-md);
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  transition: background-color var(--dur-fast) ease;
}
/* Pinned .is-hover / .is-focus on the tile show the pointer or keyboard on its ask row */
.dg-kpi-tile__ask:hover, .dg-kpi-tile__ask.is-hover, .dg-kpi-tile.is-hover .dg-kpi-tile__ask { background: var(--color-bg-surface); }
.dg-kpi-tile__ask:focus-visible, .dg-kpi-tile__ask.is-focus, .dg-kpi-tile.is-focus .dg-kpi-tile__ask { outline: 2px solid var(--color-focus); outline-offset: -2px; }
.dg-kpi-tile__ask-label { flex: 1; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.dg-kpi-tile__spark, .dg-kpi-tile__arrow { display: flex; flex: none; }
.dg-kpi-tile__spark .dg-icon, .dg-kpi-tile__arrow .dg-icon { width: 14px; height: 14px; }
.dg-kpi-tile__arrow { color: var(--color-text-secondary); transition: transform var(--dur-fast) ease; }
.dg-kpi-tile:hover .dg-kpi-tile__arrow, .dg-kpi-tile.is-hover .dg-kpi-tile__arrow { transform: translateX(2px); }

/* The sparkle takes the tile's category text colour */
.dg-kpi-tile--category-1 .dg-kpi-tile__spark { color: var(--color-category-1-text); }
.dg-kpi-tile--category-2 .dg-kpi-tile__spark { color: var(--color-category-2-text); }
.dg-kpi-tile--category-3 .dg-kpi-tile__spark { color: var(--color-category-3-text); }
.dg-kpi-tile--category-4 .dg-kpi-tile__spark { color: var(--color-category-4-text); }

/* Loading and error: a quiet footer instead of the button */
.dg-kpi-tile__foot { background: rgb(255 255 255 / 0.5); /* white at 50%: no token */ color: var(--color-text-tertiary); font-size: var(--text-sm); }`,
      examples: [
        { name: "Row of three", width: 760, html: kpiRow },
        { name: "On phones", width: 360, note: "Swipe sideways. Each tile is 78% wide so the next one peeks in.", html: kpiRow },
        { name: "Category 1, violet", width: 248, html: tile(RFH) },
        { name: "Category 4, sky", width: 248, html: tile(BURN) },
        { name: "Category 2, rose", width: 248, note: "Fewer days is better, so the fall is green.", html: tile(CCC) },
        { name: "Category 3, peach", width: 248, note: "A change that is bad for the metric.", html: tile(MARGINS) },
        { name: "Hover", width: 248, pin: "is-hover", note: "Pointer on the ask row: a deeper shadow, a white row, the arrow nudges right.", html: tile(RFH) },
        { name: "Focus", width: 248, pin: "is-focus", note: "Keyboard focus on the ask row (:focus-visible).", html: tile(RFH) },
        {
          name: "Loading",
          width: 248,
          html: `<div class="dg-kpi-tile dg-kpi-tile--category-1">
  <div class="dg-kpi-tile__main" aria-busy="true">
    <h3 class="dg-kpi-tile__name">Revenue &amp; Financial Health</h3>
    <span class="dg-sr-only" role="status">Loading Revenue &amp; Financial Health</span>
    <span class="dg-skeleton" style="width: 80px; height: 20px; margin-top: 8px"></span>
    <span class="dg-skeleton" style="width: 112px; height: 12px; margin-top: 8px"></span>
  </div>
  <div class="dg-kpi-tile__foot"><span class="dg-skeleton" style="width: 128px; height: 12px"></span></div>
</div>`,
        },
        {
          name: "Not scored yet",
          width: 248,
          note: "No score yet; the question asks how to get one.",
          html: `<div class="dg-kpi-tile dg-kpi-tile--category-1">
  <div class="dg-kpi-tile__main">
    <h3 class="dg-kpi-tile__name">Revenue &amp; Financial Health</h3>
    <p class="dg-kpi-tile__figure" aria-hidden="true"><span class="dg-kpi-tile__value dg-kpi-tile__value--none"></span></p>
    <p class="dg-kpi-tile__note">Not scored yet</p>
  </div>
${indent(askButton("How do I get scored?", "How do I get my company scored?"), 2)}
</div>`,
        },
        {
          name: "Error, ask unavailable",
          width: 248,
          html: `<div class="dg-kpi-tile dg-kpi-tile--category-1">
  <div class="dg-kpi-tile__main">
    <h3 class="dg-kpi-tile__name">Revenue &amp; Financial Health</h3>
    <div class="dg-kpi-tile__state">
      <p class="dg-inline-error" role="alert">{{icon:WarningCircle}}<span class="dg-inline-error__text">Couldn’t load this.</span><button class="dg-inline-error__retry" type="button">Retry</button></p>
    </div>
  </div>
  <div class="dg-kpi-tile__foot">Ask unavailable</div>
</div>`,
        },
      ],
    },

    /* ------------------------------------------------------------------------------------------ */
    {
      id: "score",
      name: "Score",
      summary: "A score out of 100 in four sizes, and the frosted glass rank badge that numbers ranked moves.",
      source: "src/components/datags/primitives.tsx (ScoreNumber, RankBadge)",
      guidelines: [
        "Scores are out of 100 and always show /100, so 77 never reads as a percentage.",
        "xl for a page hero, lg on a metric's own page, md in lists, sm beside a status pill in tight rows.",
        "Pair a score with its band as a status pill (dg-status), so the band is in words too.",
        "The rank badge numbers ranked moves and fixes, before the item's type or title. One per item, starting at 1.",
      ],
      a11y: [
        "Plain text with tabular figures; no extra roles.",
        "Rank badges sit in an ordered list, so the order is in the markup as well as in the number.",
      ],
      stage: "surface",
      css: String.raw`.dg-score { display: inline-flex; align-items: baseline; gap: var(--space-1); font-family: var(--font-sans); }
.dg-score__value {
  color: var(--color-text);
  font-size: 26px; /* md: no 26px type token */
  font-weight: 400;
  line-height: 1.5;
  letter-spacing: var(--tracking-tighter);
  font-variant-numeric: tabular-nums;
}
.dg-score__max { color: var(--color-text-tertiary); font-size: var(--text-xs); line-height: 1.5; }

.dg-score--xl .dg-score__value { font-size: 88px; line-height: 0.9; letter-spacing: var(--tracking-display); }
.dg-score--xl .dg-score__max { font-size: 16px; line-height: 1.5; }
@media (min-width: 640px) { .dg-score--xl .dg-score__value { font-size: 112px; } }

.dg-score--lg .dg-score__value { font-size: var(--text-6xl); line-height: 1; letter-spacing: -0.035em; }
.dg-score--lg .dg-score__max { font-size: var(--text-base); line-height: 20px; }

.dg-score--sm .dg-score__value { font-size: 22px; }

/* Rank badge: a frosted glass disc */
.dg-rank {
  display: inline-grid;
  place-items: center;
  flex: none;
  width: var(--control-sm);
  height: var(--control-sm);
  border: 1px solid var(--color-glass-index-rim);
  border-radius: var(--radius-full);
  background: var(--gradient-glass-index);
  box-shadow: var(--shadow-glass-index);
  -webkit-backdrop-filter: var(--blur-glass-index);
  backdrop-filter: var(--blur-glass-index);
  color: var(--color-text);
  font-variant-numeric: tabular-nums;
  font-family: var(--font-sans);
  font-size: var(--text-md);
  font-weight: 500;
  line-height: 1;
}`,
      examples: [
        { name: "Extra large", note: "88px on phones, 112px from 640px.", html: score(77, "xl") },
        {
          name: "Large, with band",
          note: "Investor readiness on the report page.",
          html: `<div style="display:flex;flex-wrap:wrap;align-items:flex-end;gap:12px">
  ${score(56, "lg")}
  <span style="margin-bottom:6px">${status("warn", "Operational gap")}</span>
</div>`,
        },
        { name: "Medium", html: score(92) },
        {
          name: "Small, in a row",
          note: "The strongest measure on the score card.",
          html: `<span style="display:inline-flex;align-items:center;gap:8px">
  ${score(93, "sm")}
  ${status("strong", "Strong")}
</span>`,
        },
        {
          name: "Rank badges",
          html: `<ol style="display:flex;gap:12px;margin:0;padding:0;list-style:none">
  <li><span class="dg-rank">1</span></li>
  <li><span class="dg-rank">2</span></li>
  <li><span class="dg-rank">3</span></li>
</ol>`,
        },
        {
          name: "Rank with the move type",
          note: "The head of a move on Your next moves.",
          html: `<div style="display:flex;align-items:center;gap:12px">
  <span class="dg-rank">1</span>
  <span style="font:500 13px var(--font-sans);color:var(--color-text-secondary)">Protect revenue</span>
</div>`,
        },
      ],
    },

    /* ------------------------------------------------------------------------------------------ */
    {
      id: "band-meter",
      name: "Band meter",
      summary: "Five band segments hatched up to the score, the score in a chip above, and the band named below.",
      source: "src/components/datags/primitives.tsx (BandMeter) · src/data/overview.ts (BANDS)",
      guidelines: [
        "Shows where a score sits on the five bands: Critical, Weak, Developing, Healthy and Strong, 20 points each.",
        "Set the score once in --dg-score on the meter and again in its aria values; the fills and the chip follow.",
        "The current band's label is in 600 ink and carries aria-current; the others stay tertiary.",
        "On load the chip slides in and the segments fill left to right; with reduced motion they show at once.",
      ],
      a11y: [
        "role=\"meter\" with aria-valuemin 0, aria-valuemax 100, aria-valuenow, aria-valuetext (77 out of 100, Healthy) and an aria-label naming the score.",
        "The chip is aria-hidden, because the meter already gives the number.",
      ],
      stage: "surface",
      css: String.raw`.dg-band-meter { font-family: var(--font-sans); }
/* --dg-score (0 to 100, no unit) on the scale drives the chip and the five fills */
.dg-band-meter__scale { position: relative; padding-top: 36px; }
.dg-band-meter__chip {
  position: absolute;
  top: 0;
  left: calc(var(--dg-score) * 1%);
  transform: translateX(-50%);
  padding: var(--space-1) var(--space-2-5);
  border-radius: var(--radius-full);
  background: var(--color-bg-surface);
  box-shadow: var(--shadow-float);
  color: var(--color-text);
  font-size: var(--text-sm);
  font-weight: 600;
  line-height: 16px;
  white-space: nowrap;
  animation: dg-band-meter-chip 1.1s var(--ease-out) 0.2s both;
}
.dg-band-meter__track { display: flex; gap: var(--space-1); height: 12px; }
.dg-band-meter__segment { position: relative; flex: 1; overflow: hidden; border-radius: var(--radius-2xs); background: var(--color-bg-sunken); }
/* Hatched fill: primary lines on the soft violet ground */
.dg-band-meter__fill {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  background-color: var(--color-primary-soft);
  background-image: repeating-linear-gradient(-45deg, var(--color-primary) 0 1.5px, transparent 1.5px 5px);
  animation: dg-band-meter-fill 0.5s var(--ease-out) both;
}
/* Each band is 20 points: a segment fills (score minus its start) x 5% */
.dg-band-meter__segment:nth-child(1) .dg-band-meter__fill { width: clamp(0%, calc(var(--dg-score) * 5%), 100%); animation-delay: 0.2s; }
.dg-band-meter__segment:nth-child(2) .dg-band-meter__fill { width: clamp(0%, calc((var(--dg-score) - 20) * 5%), 100%); animation-delay: 0.32s; }
.dg-band-meter__segment:nth-child(3) .dg-band-meter__fill { width: clamp(0%, calc((var(--dg-score) - 40) * 5%), 100%); animation-delay: 0.44s; }
.dg-band-meter__segment:nth-child(4) .dg-band-meter__fill { width: clamp(0%, calc((var(--dg-score) - 60) * 5%), 100%); animation-delay: 0.56s; }
.dg-band-meter__segment:nth-child(5) .dg-band-meter__fill { width: clamp(0%, calc((var(--dg-score) - 80) * 5%), 100%); animation-delay: 0.68s; }

.dg-band-meter__labels {
  display: flex;
  margin: var(--space-2-5) 0 0;
  padding: 0;
  list-style: none;
  color: var(--color-text-tertiary);
  font-size: var(--text-sm);
  line-height: 16px;
}
.dg-band-meter__label { flex: 1; }
.dg-band-meter__label[aria-current="true"] { color: var(--color-text); font-weight: 600; }

@keyframes dg-band-meter-chip { from { left: 0%; opacity: 0; } }
@keyframes dg-band-meter-fill { from { width: 0; } }
@media (prefers-reduced-motion: reduce) {
  .dg-band-meter__chip, .dg-band-meter__fill { animation: none; }
}`,
      examples: [
        { name: "Healthy, 77", width: 480, html: bandMeter(77) },
        { name: "Critical, 18", width: 480, html: bandMeter(18) },
        { name: "Developing, 52", width: 480, html: bandMeter(52) },
        { name: "Strong, 95", width: 480, html: bandMeter(95) },
        { name: "On phones", width: 300, note: "The labels share the width; Developing still fits at 12px.", html: bandMeter(77) },
      ],
    },

    /* ------------------------------------------------------------------------------------------ */
    {
      id: "peer-bar",
      name: "Peer bar",
      summary: "A thin hatched bar for the share of similar companies this one is ahead of.",
      source: "src/components/datags/primitives.tsx (PeerBar) · src/pages/MetricView.tsx · src/data/overview.ts (peerLabel)",
      guidelines: [
        "Always under words that say the same: Ahead of 64%, Top 5% from 95% up, or Ranking not ready while the group is still forming.",
        "With no ranking yet, keep the empty track so the layout holds.",
        "The fill grows once on load; with reduced motion it shows at once.",
      ],
      a11y: [
        "The track is aria-hidden when the words above give the share. Used alone, give it role=\"img\" and an aria-label instead.",
      ],
      stage: "surface",
      css: String.raw`.dg-peer-bar { font-family: var(--font-sans); }
.dg-peer-bar__label { margin: 0; color: var(--color-text-tertiary); font-size: var(--text-md); line-height: 1.5; }
.dg-peer-bar__value { margin: var(--space-1) 0 0; color: var(--color-text); font-size: var(--text-lg); font-weight: 500; line-height: 1.5; }
.dg-peer-bar__track {
  height: 8px;
  margin-top: var(--space-3);
  overflow: hidden;
  border-radius: var(--radius-full);
  background: var(--color-bg-sunken);
}
.dg-peer-bar__track:first-child { margin-top: 0; }
/* Hatched fill to the share; set its width inline */
.dg-peer-bar__fill {
  height: 100%;
  border-radius: var(--radius-full);
  background-color: var(--color-primary-soft);
  background-image: repeating-linear-gradient(-45deg, var(--color-primary) 0 1.5px, transparent 1.5px 5px);
  animation: dg-peer-bar-grow 0.9s var(--ease-out) both;
}
@keyframes dg-peer-bar-grow { from { width: 0; } }`,
      examples: [
        { name: "Ahead of a share", width: 280, note: "Cash conversion: ahead of 64% of similar companies.", html: peerBar({ value: "Ahead of 64%", share: 64 }) },
        { name: "Top 5%", width: 280, note: "From 95% up the words change to Top 5%.", html: peerBar({ value: "Top 5%", share: 95 }) },
        { name: "No data yet", width: 280, note: "Margins: the comparison group is still forming.", html: peerBar({ value: "Ranking not ready", share: null }) },
        {
          name: "Bar on its own",
          width: 200,
          html: `<div class="dg-peer-bar">
  <div class="dg-peer-bar__track" role="img" aria-label="Ahead of 92% of 83 similar companies"><div class="dg-peer-bar__fill" style="width: 92%"></div></div>
</div>`,
        },
      ],
    },

    /* ------------------------------------------------------------------------------------------ */
    {
      id: "band-legend",
      name: "Band legend",
      summary: "The key to the score bands: each band's dot, name and range, with the company's band picked out.",
      source: "src/components/datags/overview-sections.tsx (BandLegend)",
      guidelines: [
        "Sits beside the score dial, from Strong at the top down to Critical.",
        "The company's band is in ink at 500; the others stay tertiary.",
        "The dots run from pale to deep violet because the bands are ordered, like the dial's zones. They are steps on one scale, not categories.",
      ],
      a11y: [
        "An ol with aria-label Score bands. The current item has aria-current=\"true\" and a hidden (your band).",
        "Dots are aria-hidden; the name and range carry the meaning.",
      ],
      stage: "surface",
      css: String.raw`.dg-band-legend {
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
  list-style: none;
  color: var(--color-text-tertiary);
  font-family: var(--font-sans);
  font-size: var(--text-md);
}
.dg-band-legend__item { display: flex; align-items: center; gap: var(--space-2-5); padding: 7px 0; line-height: 1.5; }
.dg-band-legend__item + .dg-band-legend__item { border-top: 1px solid var(--color-border); }
.dg-band-legend__item[aria-current="true"] { color: var(--color-text); font-weight: 500; }
.dg-band-legend__dot { flex: none; width: 8px; height: 8px; border-radius: var(--radius-full); }
/* The dial's zones, lightest for the lowest band */
.dg-band-legend__dot--critical { background: var(--color-primary-subtle); }
.dg-band-legend__dot--weak { background: color-mix(in oklab, var(--color-primary) 28%, white); /* data-200: no token */ }
.dg-band-legend__dot--developing { background: var(--color-primary-muted); }
.dg-band-legend__dot--healthy { background: var(--color-primary); }
.dg-band-legend__dot--strong { background: var(--color-primary-deep); }
.dg-band-legend__label { flex: 1; }
.dg-band-legend__range { font-variant-numeric: tabular-nums; }`,
      examples: [
        { name: "Healthy", width: 200, html: bandLegend("healthy") },
        { name: "Strong", width: 200, html: bandLegend("strong") },
        { name: "Critical", width: 200, html: bandLegend("critical") },
      ],
    },

    /* ------------------------------------------------------------------------------------------ */
    {
      id: "stat-row",
      name: "Figures row",
      summary: "The three figures a report section leads with, side by side between hairlines, with the one that matters emphasised.",
      source: "src/components/datags/report/financial-gap/verdict-band.tsx · src/data/report.ts",
      guidelines: [
        "Each figure has a label with its icon, the value, one note and where it comes from (Filed or Inferred, with confidence).",
        "At most one emphasised figure: the number the section is about (Cushion above break-even), on the violet wash with a filled icon.",
        "A profit or loss badge can sit beside a value. Loss is coral, the colour kept for losses.",
        "Side by side once the row is 526px wide (the app's 640px breakpoint inside the report card). Narrower, the figures stack and the emphasised one runs 24px into the card's padding to reach its edges.",
      ],
      a11y: [
        "A dl: each label is a dt; the value, note and source are dd.",
        "Icons and the badge arrow are aria-hidden; the badge says Profit or Loss in words.",
      ],
      stage: "surface",
      css: String.raw`.dg-stat-row { container-type: inline-size; font-family: var(--font-sans); }
.dg-stat-row__list {
  display: grid;
  margin: 0;
  border-top: 1px solid var(--color-border);
  border-bottom: 1px solid var(--color-border);
}
.dg-stat-row__item { display: flex; flex-direction: column; gap: var(--space-1); padding: var(--space-6) 0; }
.dg-stat-row__item + .dg-stat-row__item { border-top: 1px solid var(--color-border); }

.dg-stat-row__term {
  display: flex;
  align-items: center;
  gap: var(--space-2-5);
  color: var(--color-text-secondary);
  font-size: var(--text-md);
  line-height: 1.5;
}
.dg-stat-row__icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-sm);
  background: rgb(18 17 24 / 0.05); /* ink at 5%: no token */
  color: var(--color-text-secondary);
}
.dg-stat-row__icon .dg-icon { width: 16px; height: 16px; }
.dg-stat-row__value {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin: var(--space-3) 0 0;
  color: var(--color-text);
  font-size: 28px; /* phones; 32px from 526px */
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.035em;
  font-variant-numeric: tabular-nums;
}
.dg-stat-row__note { margin: var(--space-2) 0 0; color: var(--color-text-secondary); font-size: var(--text-md); line-height: 1.5; font-variant-numeric: tabular-nums; }
.dg-stat-row__source {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  column-gap: var(--space-1-5);
  margin: var(--space-3) 0 0;
  color: var(--color-text-tertiary);
  font-size: var(--text-sm);
  line-height: 16px;
}
.dg-stat-row__kind {
  color: var(--color-text-secondary);
  font-weight: 500;
  text-decoration: underline dotted var(--color-text-tertiary);
  text-underline-offset: 4px;
}

/* Profit or loss, beside the value */
.dg-stat-row__badge {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  height: 24px;
  padding: 0 var(--space-2-5) 0 var(--space-1-5);
  border-radius: var(--radius-full);
  font-size: var(--text-sm);
  letter-spacing: normal;
}
.dg-stat-row__badge .dg-icon { width: 12px; height: 12px; }
.dg-stat-row__badge--profit { background: var(--color-primary-wash); color: var(--color-primary); }
.dg-stat-row__badge--loss { background: var(--color-secondary-subtle); color: var(--color-secondary-text); }
.dg-stat-row__badge--loss .dg-icon { transform: rotate(180deg); }

/* The figure that matters */
.dg-stat-row__item--emphasis { margin: 0 calc(var(--space-6) * -1); padding: var(--space-6); background: var(--color-primary-wash); }
.dg-stat-row__item--emphasis .dg-stat-row__term { color: var(--color-primary); font-weight: 500; }
.dg-stat-row__item--emphasis .dg-stat-row__icon { background: var(--color-primary); color: var(--color-on-primary); }
.dg-stat-row__item--emphasis .dg-stat-row__value { color: var(--color-primary); font-size: 34px; }

/* 526px = the app's 640px breakpoint inside the report card (24px gutters, 32px padding) */
@container (min-width: 526px) {
  .dg-stat-row__list { grid-template-columns: 1fr 1fr 1.25fr; }
  .dg-stat-row__item { padding: var(--space-6) 28px; /* px-7: no 28px space token */ }
  .dg-stat-row__item:first-child { padding-left: 0; }
  .dg-stat-row__item + .dg-stat-row__item { border-top: 0; border-left: 1px solid var(--color-border); }
  .dg-stat-row__item--emphasis { margin: 0; }
  .dg-stat-row__value { font-size: var(--text-4xl); }
  .dg-stat-row__item--emphasis .dg-stat-row__value { font-size: 40px; }
}`,
      examples: [
        { name: "In the report", width: 880, html: statRow([REVENUE, PROFIT, CUSHION]) },
        { name: "Plain figure", width: 300, html: statRow([REVENUE]) },
        { name: "Emphasised figure", width: 300, note: "Alone it runs 24px past its box on each side, as it does inside the report card on phones.", html: statRow([CUSHION]) },
        { name: "Profit badge", width: 300, html: statRow([PROFIT]) },
        { name: "Loss badge", width: 300, note: "When operating income is below zero. Illustrative figures: FY25 with ₹50,000 less revenue, the report’s what-if.", html: statRow([LOSS]) },
        { name: "Stacked on phones", width: 360, html: statRow([REVENUE, PROFIT, CUSHION]) },
      ],
    },

    /* ------------------------------------------------------------------------------------------ */
    {
      id: "highlight",
      name: "Highlight",
      summary: "Violet text over a soft violet bar that picks out the key phrase of a verdict headline, even when it wraps.",
      source: "src/index.css (mark-data) · src/components/datags/report/financial-gap/verdict-band.tsx (Headline)",
      guidelines: [
        "One phrase per headline: the figure the rest of the section explains (₹41,000 dip, 3.6× our estimate).",
        "For report verdict headlines only, not body text.",
        "The bar is a background cloned onto each line, so the phrase can wrap in a narrow column and the bar follows it.",
      ],
      a11y: [
        "A plain span inside the headline: the words carry the meaning and the colour only adds weight.",
        "Violet on the pale bar keeps text contrast above 4.5:1.",
      ],
      stage: "surface",
      css: String.raw`.dg-highlight {
  color: var(--color-primary);
  background-image: linear-gradient(var(--color-primary-subtle), var(--color-primary-subtle));
  background-repeat: no-repeat;
  background-size: 100% 0.28em;
  background-position: 0 calc(100% - 0.06em);
  -webkit-box-decoration-break: clone;
  box-decoration-break: clone;
}`,
      examples: [
        {
          name: "In the verdict headline",
          width: 640,
          note: "44px from 640px wide, 32px on phones.",
          html: headline(44, `FY25 made a profit, but a <span class="dg-highlight">₹41,000 dip</span> in revenue would have wiped it out`),
        },
        {
          name: "On phones",
          width: 320,
          html: headline(32, `FY25 made a profit, but a <span class="dg-highlight">₹41,000 dip</span> in revenue would have wiped it out`),
        },
        {
          name: "Wrapping across lines",
          width: 280,
          note: "The bar follows the phrase onto the next line.",
          html: headline(32, `3 of 4 claims fit our data, but 75,000+ schools is <span class="dg-highlight">3.6× our estimate</span>`),
        },
      ],
    },
  ],
};
