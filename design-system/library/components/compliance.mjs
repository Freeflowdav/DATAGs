// Compliance: the measure card, the window its tiles open, and the records inside: filing status, delays,
// board meetings (as dates or a heat map) and attendance.
// Shared here, and composed by the components below:
//   .dg-rec .dg-rec__status .dg-rec__meta .dg-rec__block (Filing status)
// The records switch to one column on their own width: container queries at 560px stand in for the app's sm: breakpoint.
// Scores are shown; how they are calculated never is.

/* ---------- Data: the app's sample company ---------- */
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmt = (iso) => `${iso.slice(8)} ${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`;
const DAY = 86_400_000;
const Y2024 = { year: 2024, gap: 73, ok: false, next: "2024-09-16", meetings: [{ date: "2024-06-18", came: 2 }, { date: "2024-08-30", came: 2 }] };
const Y2023 = { year: 2023, gap: 160, ok: true, meetings: [{ date: "2023-04-14", came: 2 }, { date: "2023-09-21", came: 1 }] };
const YEAR_MISSED = { year: 2024, gap: null, ok: false, meetings: [{ date: "2024-06-18", came: 2 }] };

/* ---------- Markup helpers. The portal shows, and engineers copy, the expanded HTML. ---------- */
const LOOK = {
  bad: ["WarningCircle", "dg-rec__status dg-rec__status--bad"],
  warn: ["Clock", "dg-rec__status dg-rec__status--warn"],
  good: ["CheckCircle", "dg-rec__status dg-rec__status--good"],
  soon: ["CalendarBlank", "dg-rec__status dg-rec__status--quiet"],
  none: ["MinusCircle", "dg-rec__status dg-rec__status--quiet"],
  unknown: ["Question", "dg-rec__status dg-rec__status--quiet"],
};
const status = (tone, text) => `<p class="${LOOK[tone][1]}">{{icon:${LOOK[tone][0]}}}<span>${text}</span></p>`;
const filing = (name, form, tone, text, dates, next) => `<li class="dg-rec__row">
      <div>
        <h4 class="dg-rec__name">${name}</h4>
        <p class="dg-rec__meta">${form}</p>
      </div>
      <div>
        ${status(tone, text)}
        <p class="dg-rec__meta dg-rec__under">${dates}</p>${next ? `
        <p class="dg-rec__meta dg-rec__under">${next}</p>` : ""}
      </div>
    </li>`;
const section = (label, rows) => `<section>
    <h3 class="dg-rec__section">${label}</h3>
    <ul class="dg-rec__rows">
    ${rows.join("\n    ")}
    </ul>
  </section>`;
const statusList = `<div class="dg-rec">
  ${section("Needs attention", [filing("Annual accounts", "AOC-4 · FY 2025-26", "bad", "Not filed, 7 days overdue", "Due 30 Oct 2026")])}
  ${section("Filed", [
    filing("Share allotment", "PAS-3 · Private placement on 10 Feb 2026", "warn", "Filed 17 days late", "Due 25 Feb 2026, filed 14 Mar 2026"),
    filing("Annual return", "MGT-7A · FY 2024-25", "good", "Filed on time", "Due 29 Nov 2025, filed 20 Nov 2025", "Next: FY 2025-26, due 29 Nov 2026"),
  ])}
  ${section("Not counted", [
    filing("Loans and charges", "When the company borrows or gives security", "unknown", "Not assessed yet", "We’re still confirming which form covers this"),
    filing("Director changes", "DIR-12 · Appointment, departure or role change", "none", "Doesn’t apply", "No director has joined, left or changed role"),
  ])}
</div>`;

const delay = (about, at, tone, text, dates, reach = 20) => {
  const x = 50 + (at / reach) * 50;
  return `<li class="dg-delay__row">
        <p class="dg-delay__year">${about}</p>
        <div class="dg-delay__graph dg-delay__graph--${tone}" aria-hidden="true" style="--from:${Math.min(50, x)}%;--span:${Math.abs(x - 50)}%;--at:${x}%"><span class="dg-delay__stem"></span><span class="dg-delay__dot"></span></div>
        <div>
          ${status(tone === "open" ? "bad" : tone, text)}
          <p class="dg-rec__meta dg-rec__under">${dates}</p>
        </div>
      </li>`;
};
const delayBlock = (title, form, aside, rows, reach = 20) => `<li class="dg-rec__block">
    <div class="dg-rec__block-head">
      <h4 class="dg-rec__name">${title} <span class="dg-rec__meta">${form}</span></h4>${aside ? `
      <p class="dg-rec__meta">${aside}</p>` : ""}
    </div>
    <ul class="dg-delay__rows">
      ${rows.join("\n      ")}
    </ul>
    <div class="dg-delay__axis" aria-hidden="true"><p><span>${reach} days early</span><span>Deadline</span><span>${reach} days late</span></p></div>
  </li>`;

const yearHead = (y) => `<div class="dg-rec__block-head">
      <h4 class="dg-rec__name">${y.year} <span class="dg-rec__meta">${y.meetings.length} ${y.meetings.length === 1 ? "meeting" : "meetings"}</span></h4>
      ${y.gap === null ? status("bad", "Needs a meeting in each half") : status(y.ok ? "good" : "warn", `${y.gap} days apart${y.ok ? "" : ", at least 90 expected"}`)}
    </div>`;
const yearNote = (y) => (y.next ? `
    <p class="dg-meetings__note">A second meeting on or after ${fmt(y.next)} would have been far enough apart</p>` : "");
const quarterOf = (iso) => Math.floor((Number(iso.slice(5, 7)) - 1) / 3);

const datesYear = (y) => `<li class="dg-rec__block">
    ${yearHead(y)}
    <ul class="dg-meetings__quarters">
      ${[0, 1, 2, 3].map((q) => {
        const held = y.meetings.filter((m) => quarterOf(m.date) === q);
        return `<li class="dg-meetings__quarter${held.length ? " dg-meetings__quarter--held" : ""}">
        <p class="dg-rec__meta"><b>Q${q + 1}</b> ${MONTHS[q * 3]} to ${MONTHS[q * 3 + 2]}</p>
        ${held.length ? held.map((m) => `<p class="dg-meetings__date">${fmt(m.date)}</p>
        <p class="dg-rec__meta${m.came < 2 ? " dg-meetings__short" : ""}">${m.came} of 2 directors</p>`).join("\n        ") : `<p class="dg-meetings__none">No meeting</p>`}
      </li>`;
      }).join("\n      ")}
    </ul>${yearNote(y)}
  </li>`;

/** Half a year, a column a week with Monday on top. Written out so the copied HTML needs no script. */
const heatHalf = (y, half) => {
  const from = half === 1 ? 0 : 6;
  const first = Date.UTC(y.year, from, 1);
  const lead = (new Date(first).getUTCDay() + 6) % 7;
  const at = (m) => Math.round((Date.UTC(y.year, from + m, 1) - first) / DAY);
  const week = (i) => Math.floor((i + lead) / 7) + 1;
  const total = at(6);
  const a = y.meetings.find((m) => quarterOf(m.date) < 2)?.date;
  const b = y.meetings.filter((m) => quarterOf(m.date) > 1).at(-1)?.date;
  const held = y.meetings.filter((m) => quarterOf(m.date) < 2 === (half === 1));
  const cells = Array.from({ length: total }, (_, i) => {
    const date = new Date(first + i * DAY).toISOString().slice(0, 10);
    const met = y.meetings.find((m) => m.date === date);
    const heat = met ? (met.came < 2 ? "partial" : "full") : a && b && date > a && date < b ? "between" : "";
    return `<i${heat ? ` data-heat="${heat}"` : ""}${i === 0 && lead ? ` style="grid-row:${lead + 1}"` : ""}${met ? ` title="${fmt(date)}: ${met.came} of 2 directors attended"` : ""}></i>`;
  }).join("");
  return `<div class="dg-meetings__half" style="--weeks:${week(total - 1)}">
        <p class="dg-rec__meta">${half === 1 ? "January to June" : "July to December"}</p>
        ${held.length ? held.map((m) => status("good", fmt(m.date))).join("") : status("bad", "No meeting")}
        <div class="dg-meetings__map" aria-hidden="true">
          <div class="dg-meetings__labels dg-meetings__labels--quarters"><span style="grid-column:1 / ${week(at(3))}">Q${half * 2 - 1}</span><span style="grid-column:${week(at(3))} / -1">Q${half * 2}</span></div>
          <div class="dg-meetings__labels">${[0, 1, 2, 3, 4, 5].map((m) => `<span style="grid-column:${week(at(m))} / span 4">${MONTHS[from + m]}</span>`).join("")}</div>
          <div class="dg-meetings__days">${cells}</div>
        </div>
      </div>`;
};
const heatYear = (y) => `<li class="dg-rec__block">
    ${yearHead(y)}
    <div class="dg-meetings__halves">
      ${heatHalf(y, 1)}
      ${heatHalf(y, 2)}
    </div>${yearNote(y)}
  </li>`;

const viewSwitch = (view, name, attrs = "") => `<div class="dg-segmented" role="radiogroup" aria-label="Show board meetings as"${attrs}>
  <label class="dg-segmented__option"><input type="radio" name="${name}" value="dates"${view === "dates" ? " checked" : ""}><span>Dates</span></label>
  <label class="dg-segmented__option"><input type="radio" name="${name}" value="heat"${view === "heat" ? " checked" : ""}><span>Heat map</span></label>
</div>`;
const meetings = (years, view, name) => `<div class="dg-meetings" data-view="${view}">
  <div class="dg-meetings__bar">
    <p class="dg-rec__meta" data-when="dates">Quarters follow the calendar year</p>
    <ul class="dg-meetings__key" data-when="heat">
      <li><i data-heat="full" aria-hidden="true"></i>Every director came</li>
      <li><i data-heat="partial" aria-hidden="true"></i>Someone was absent</li>
      <li><i data-heat="between" aria-hidden="true"></i>Days between meetings</li>
    </ul>
    ${viewSwitch(view, name)}
  </div>
  <ul class="dg-meetings__years" data-when="dates">
  ${years.map(datesYear).join("\n  ")}
  </ul>
  <ul class="dg-meetings__years" data-when="heat">
  ${years.map(heatYear).join("\n  ")}
  </ul>
</div>`;

const person = ["Aditiya Kashyap", "Raghav Shetty"];
const attended = (y) => `<li class="dg-rec__block">
    <div class="dg-rec__block-head"><h4 class="dg-rec__name">${y.year}</h4></div>
    <ul class="dg-rec__rows">
      ${y.meetings.map((m) => `<li class="dg-rec__row">
        <div>
          <p class="dg-rec__line">${fmt(m.date)}</p>
          <p class="dg-rec__meta">Attended: ${person.slice(0, m.came).join(", ")}</p>${m.came < 2 ? `
          <p class="dg-rec__meta dg-rec__meta--ink">Absent: ${person[1]}</p>` : ""}
        </div>
        <div>
          ${status(m.came < 2 ? "bad" : "good", `${m.came} of 2 attended`)}${m.came < 2 ? `
          <p class="dg-rec__meta dg-rec__under">At least 2 needed</p>` : ""}
        </div>
      </li>`).join("\n      ")}
    </ul>
  </li>`;

const tile = (name, value, note, cls = "") => `<li><button class="dg-measure__tile${cls}" type="button" aria-haspopup="dialog">
        <span class="dg-measure__tile-name">${name}</span>
        <span class="dg-measure__tile-value">${value}</span>
        <span class="dg-measure__tile-note">${note}</span>
        <span class="dg-measure__tile-more">View details{{icon:ArrowRight}}</span>
      </button></li>`;
const finding = (tone, word, text) => `<li class="dg-measure__finding dg-measure__finding--${tone}">{{icon:${{ serious: "WarningCircle", attention: "Clock", good: "CheckCircle", missing: "Question" }[tone]}}}<span><span class="dg-sr-only">${word}: </span>${text}</span></li>`;
const measure = ({ name, score, pill, findings, next, tiles }) => `<section class="dg-measure" aria-label="${name} score">
  <div>
    <p class="dg-measure__label">Score</p>
    <p class="dg-measure__score">${score === null ? "Not scored" : `${score}<span> /100</span>`}</p>
    ${pill}
  </div>
  <div>
    <p class="dg-measure__label">What’s behind it</p>
    <ul class="dg-measure__findings">
      ${findings.join("\n      ")}
    </ul>${next ? `
    <p class="dg-measure__next">${next}</p>` : ""}
  </div>
  <ul class="dg-measure__tiles">
    ${tiles.join("\n    ")}
  </ul>
</section>`;
const pill = (tone, label) => `<span class="dg-status dg-status--${tone}"><span class="dg-status__dot"></span>${label}</span>`;

const recordsWindow = ({ title, tabs, figure, note, def, body, id }) => `<div class="dg-records" role="dialog" aria-modal="true" aria-labelledby="${id}-title">
  <div class="dg-records__head">
    <h2 class="dg-records__title" id="${id}-title">${title}</h2>
    <button class="dg-records__close" type="button" aria-label="Close">{{icon:X}}</button>
  </div>
  <div class="dg-records__tabs" role="tablist" aria-label="${title}">
    ${tabs.map((t, i) => `<button class="dg-records__tab" type="button" role="tab" id="${id}-tab-${i}" aria-controls="${id}-panel" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ""}>${t}</button>`).join("\n    ")}
  </div>
  <div class="dg-records__body" id="${id}-panel" role="tabpanel" aria-labelledby="${id}-tab-0" tabindex="0">
    <p class="dg-records__figure"><span>${figure}</span> ${note}</p>
    <p class="dg-records__def">${def}</p>
    ${body}
  </div>
</div>`;

// The KPI directory (kpis.mjs) shows the same records on its Compliance cards.
export { measure, pill, finding, tile, statusList, delay, delayBlock, meetings, attended, Y2024, Y2023 };

export default {
  id: "compliance",
  name: "Compliance",
  intro: "The Compliance KPI: two scored measures, and the filings and board meetings behind them. The figures are sample data.",
  components: [
    {
      id: "measure-card",
      name: "Measure card",
      summary: "A Compliance measure's score with the findings behind it, then a tile for each metric inside it.",
      source: "src/components/datags/kpi/compliance-records.tsx (MeasureCard)",
      guidelines: [
        "Two on the Compliance page: Statutory filings and Governance. Each explains one score.",
        "Findings go most pressing first, in plain words. Never show a formula, a method or a weight.",
        "Every tile is the same height whatever is behind it, and opens the Records window on its own tab.",
        "Composes .dg-status (Feedback) for the score band.",
      ],
      a11y: ["Each finding starts with its state in words for screen readers, so the icon colour is never the only sign.", "A tile is one button with aria-haspopup=\"dialog\"."],
      stage: "canvas",
      css: String.raw`.dg-measure {
  container-type: inline-size;
  box-sizing: border-box;
  display: grid;
  gap: var(--space-6) var(--space-10);
  padding: var(--space-8);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  background: var(--color-bg-surface);
  box-shadow: var(--shadow-card);
  color: var(--color-text);
  font-family: var(--font-sans);
}
@media (min-width: 768px) {
  .dg-measure { grid-template-columns: 200px minmax(0, 1fr); }
  .dg-measure__tiles { grid-column: span 2; }
}
.dg-measure__label { margin: 0; color: var(--color-text-secondary); font-size: var(--text-base); line-height: 20px; }
.dg-measure__score { margin: var(--space-2) 0 var(--space-4); font-size: var(--text-5xl); font-variant-numeric: tabular-nums; letter-spacing: var(--tracking-tighter); line-height: 1; }
.dg-measure__score--none { font-size: var(--text-3xl); }
.dg-measure__score span { color: var(--color-text-tertiary); font-size: var(--text-base); letter-spacing: 0; }
.dg-measure__findings { display: flex; flex-direction: column; gap: var(--space-3); margin: var(--space-3) 0 0; padding: 0; list-style: none; }
.dg-measure__finding { display: flex; gap: var(--space-3); max-width: 64ch; font-size: var(--text-lg); line-height: 24px; }
.dg-measure__finding .dg-icon { flex: none; width: 18px; height: 18px; margin-top: 3px; color: var(--color-text-tertiary); }
.dg-measure__finding--serious .dg-icon { color: var(--color-negative); }
.dg-measure__finding--attention .dg-icon { color: var(--color-warning); }
.dg-measure__finding--good .dg-icon { color: var(--color-positive); }
.dg-measure__next { max-width: 64ch; margin: var(--space-3) 0 0; color: var(--color-text-secondary); font-size: var(--text-base); line-height: 24px; }
.dg-measure__tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: var(--space-4); margin: 0; padding: 0; list-style: none; }
.dg-measure__tile {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 160px;
  padding: var(--space-5);
  border: 1px solid var(--color-border-strong);
  border-radius: 16px;
  background: var(--color-bg-surface);
  color: var(--color-text);
  font-family: var(--font-sans);
  text-align: left;
  cursor: pointer;
  transition: border-color var(--dur-fast) var(--ease-out);
}
.dg-measure__tile:hover, .dg-measure__tile.is-hover { border-color: var(--color-border-hover); }
.dg-measure__tile:focus-visible, .dg-measure__tile.is-focus { outline: 2px solid var(--color-focus); outline-offset: 2px; }
.dg-measure__tile-name { font-size: var(--text-lg); font-weight: 500; line-height: 20px; }
.dg-measure__tile-value { margin-top: var(--space-3); font-size: 28px; font-variant-numeric: tabular-nums; letter-spacing: var(--tracking-tighter); line-height: 32px; }
.dg-measure__tile-note { color: var(--color-text-secondary); font-size: var(--text-base); line-height: 20px; }
.dg-measure__tile-more { display: inline-flex; align-items: center; gap: var(--space-1); margin-top: auto; font-size: var(--text-base); font-weight: 500; line-height: 20px; text-decoration: underline; text-decoration-color: var(--color-border-strong); text-underline-offset: 5px; }
.dg-measure__tile-more .dg-icon { width: 14px; height: 14px; }`,
      examples: [
        { name: "Scored", width: 860, html: measure({ name: "Governance", score: 75, pill: pill("healthy", "Healthy"), findings: [finding("attention", "Needs attention", "The board met in both halves of 2024, but only 73 days apart. At least 90 are expected."), finding("good", "In order", "Every director attended every meeting in 2024.")], tiles: [tile("Board meetings", "2 meetings", "in 2024"), tile("Governance records", "2 of 2", "with enough directors in 2024")] }) },
        { name: "Not scored", width: 860, note: "No annual return, so there is nothing to score yet. The card says what to do.", html: measure({ name: "Governance", score: null, pill: pill("na", "Not scored"), findings: [finding("missing", "Missing data", "No annual return found for the last financial year")], next: "Board meetings are recorded in form MGT-7A. File it, then check for new filings.", tiles: [tile("Board meetings", "Unknown", "No data yet"), tile("Governance records", "Unknown", "No data yet")] }).replace('dg-measure__score"', 'dg-measure__score dg-measure__score--none"') },
        { name: "Tile, hover", width: 320, pin: "is-hover", html: tile("Board meetings", "2 meetings", "in 2024").replace(/^<li>|<\/li>$/g, "") },
        { name: "Tile, focus", width: 320, pin: "is-focus", html: tile("Board meetings", "2 meetings", "in 2024").replace(/^<li>|<\/li>$/g, "") },
      ],
    },
    {
      id: "records-window",
      name: "Records window",
      summary: "The window a measure's tiles open: one tab for each metric, the answer first, then what it counts, then the records.",
      source: "src/components/datags/kpi/compliance-records.tsx (RecordsDialog)",
      guidelines: [
        "One fixed height, 640px or the screen less 32px. The records scroll; the title and tabs stay.",
        "Each form or meeting is listed once. A second year is a line under it, never a second row.",
        "Over the page with a 30% ink backdrop. Fades in, 200ms.",
      ],
      a11y: ["A modal dialog named by its title: focus moves in, stays in, and returns to the tile. Escape closes it.", "The tabs follow the ARIA tabs pattern: arrow keys move between them."],
      stage: "canvas",
      css: String.raw`.dg-records {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  width: min(760px, 100%);
  height: 640px;
  max-height: calc(100dvh - 32px);
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  background: var(--color-bg-surface);
  box-shadow: var(--shadow-float);
  color: var(--color-text);
  font-family: var(--font-sans);
}
.dg-records__head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-4); padding: var(--space-4) var(--space-6) 0; }
.dg-records__title { margin: 0; font-size: 20px; font-weight: 500; line-height: 28px; }
.dg-records__close { display: grid; place-items: center; width: 40px; height: 40px; margin-right: calc(-1 * var(--space-2)); padding: 0; border: 0; border-radius: var(--radius-sm); background: transparent; color: var(--color-text-secondary); cursor: pointer; transition: background-color var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out); }
.dg-records__close .dg-icon { width: 20px; height: 20px; }
.dg-records__close:hover, .dg-records__close.is-hover { background: rgb(var(--rgb-ink) / 0.05); color: var(--color-text); }
.dg-records__tabs { display: flex; flex: none; gap: var(--space-6); margin-top: var(--space-1); padding: 0 var(--space-6); border-bottom: 1px solid var(--color-border); }
.dg-records__tab { height: 44px; margin-bottom: -1px; padding: 0; border: 0; border-bottom: 2px solid transparent; background: transparent; color: var(--color-text-secondary); font-family: var(--font-sans); font-size: var(--text-base); font-weight: 500; cursor: pointer; transition: color var(--dur-fast) var(--ease-out); }
.dg-records__tab:hover, .dg-records__tab.is-hover { color: var(--color-text); }
.dg-records__tab[aria-selected="true"] { border-bottom-color: var(--color-accent); color: var(--color-text); }
.dg-records__tab:focus-visible, .dg-records__tab.is-focus, .dg-records__close:focus-visible, .dg-records__close.is-focus { outline: 2px solid var(--color-focus); outline-offset: -2px; }
.dg-records__body { flex: 1; min-height: 0; padding: var(--space-5) var(--space-6) var(--space-6); overflow-y: auto; overscroll-behavior: contain; }
.dg-records__body:focus-visible, .dg-records__body.is-focus { outline: 2px solid var(--color-focus); outline-offset: -2px; }
.dg-records__figure { margin: 0; font-size: var(--text-lg); line-height: 20px; }
.dg-records__figure span { margin-right: var(--space-1); font-size: 28px; font-variant-numeric: tabular-nums; letter-spacing: var(--tracking-tight); line-height: 32px; }
.dg-records__def { max-width: 68ch; margin: var(--space-1) 0 var(--space-8); color: var(--color-text-secondary); font-size: var(--text-md); line-height: 20px; }`,
      examples: [
        { name: "Governance", width: 760, note: "Open on Board meetings, in the Dates view.", html: recordsWindow({ id: "dg-ex-rec-gov", title: "Governance", tabs: ["Board meetings", "Governance records"], figure: "2 meetings", note: "in 2024", def: "Whether the board met in each half of the calendar year, with at least 90 days between the two meetings.", body: meetings([Y2024, Y2023], "dates", "dg-ex-rec-view") }) },
        { name: "Statutory filings", width: 760, html: recordsWindow({ id: "dg-ex-rec-fil", title: "Statutory filings", tabs: ["Filings up to date", "Filed on time"], figure: "3 of 4", note: "filings due so far", def: "The latest year of each annual filing, and any filing set off by an event.", body: statusList }) },
      ],
    },
    {
      id: "filing-status",
      name: "Filing status",
      summary: "Every form once, grouped by what it needs: attention, filed, or not counted.",
      source: "src/components/datags/kpi/compliance-records.tsx (FormStatusList, StatusLine)",
      guidelines: [
        "Most pressing first. A year still to come is a line under its form.",
        "Only something late, missing or failed colours its words. When all is well just the icon is green.",
        "A form that does not apply, is not due or could not be checked is grey and says which, so it can't be read as filed.",
      ],
      a11y: ["Status is an icon with words. The colour repeats it.", "Each group has a heading, so the list can be skimmed by heading."],
      stage: "surface",
      css: String.raw`.dg-rec { container-type: inline-size; display: flex; flex-direction: column; gap: var(--space-8); margin: 0; padding: 0; color: var(--color-text); font-family: var(--font-sans); list-style: none; }
.dg-rec__section { margin: 0; padding-bottom: var(--space-2); border-bottom: 1px solid var(--color-border); color: var(--color-text-secondary); font-size: var(--text-md); font-weight: 400; line-height: 20px; }
.dg-rec__rows { margin: 0; padding: 0; list-style: none; }
.dg-rec__row { display: grid; gap: var(--space-2) var(--space-6); padding: var(--space-3) 0; }
.dg-rec__row + .dg-rec__row { border-top: 1px solid var(--color-border); }
@container (min-width: 560px) { .dg-rec__row { grid-template-columns: minmax(0, 1fr) 280px; } }
.dg-rec__name { margin: 0; font-size: var(--text-lg); font-variant-numeric: tabular-nums; font-weight: 500; line-height: 20px; }
.dg-rec__name .dg-rec__meta { margin-left: var(--space-1); font-weight: 400; }
.dg-rec__line { margin: 0; font-size: var(--text-base); font-variant-numeric: tabular-nums; line-height: 20px; }
.dg-rec__meta { margin: 0; color: var(--color-text-secondary); font-size: var(--text-md); font-variant-numeric: tabular-nums; line-height: 20px; }
.dg-rec__meta b { color: var(--color-text); font-weight: 500; }
.dg-rec__meta--ink { color: var(--color-text); }
.dg-rec__under { padding-left: 26px; }   /* past the 18px icon and its 8px gap */
.dg-rec__status { display: flex; align-items: flex-start; gap: var(--space-2); margin: 0; font-size: var(--text-base); font-variant-numeric: tabular-nums; line-height: 20px; }
.dg-rec__status .dg-icon { flex: none; width: 18px; height: 18px; margin-top: 1px; }
.dg-rec__status--good .dg-icon { color: var(--color-positive); }
.dg-rec__status--warn { color: var(--color-warning); }
.dg-rec__status--bad { color: var(--color-negative); font-weight: 500; }
.dg-rec__status--quiet { color: var(--color-text-secondary); }
.dg-rec__status--quiet .dg-icon { color: var(--color-text-tertiary); }
.dg-rec__block-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-1) var(--space-4); padding-bottom: var(--space-2); border-bottom: 1px solid var(--color-border); }`,
      examples: [
        { name: "By what it needs", width: 712, html: statusList },
        { name: "On a phone", width: 340, html: statusList },
        { name: "Every status", width: 340, html: `<div class="dg-rec">
  <div>
    ${[["bad", "Not filed, 7 days overdue"], ["warn", "Filed 12 days late"], ["good", "Filed on time"], ["soon", "Not due yet"], ["none", "Doesn’t apply"], ["unknown", "Couldn’t be checked"]].map(([t, x]) => status(t, x)).join("\n    ")}
  </div>
</div>` },
      ],
    },
    {
      id: "delay-graph",
      name: "Delay graph",
      summary: "How early or late each filing was, as a line from its deadline to the day it was filed.",
      source: "src/components/datags/kpi/compliance-records.tsx (FilingHistory, DelayMark)",
      guidelines: [
        "One row a year under its form. The deadline is the middle line; early goes left, late goes right, on a faint ground.",
        "Every form on the page shares one scale, set by the furthest filing, so lengths compare.",
        "Not filed yet is a dashed line to an open dot. It is still growing.",
        "Set --from, --span and --at on the graph as percentages of its width.",
      ],
      a11y: ["The graph is aria-hidden: the text beside it says the same, with the days and both dates."],
      stage: "surface",
      css: String.raw`.dg-delay__rows { margin: 0; padding: 0; list-style: none; }
.dg-delay__row { display: grid; gap: var(--space-2); padding: var(--space-3) 0; border-bottom: 1px solid var(--color-border); }
.dg-delay__row .dg-delay__graph { order: 1; }
.dg-delay__year { margin: 0; font-size: var(--text-base); font-variant-numeric: tabular-nums; line-height: 20px; }
.dg-delay__graph {
  position: relative;
  height: 32px;
  margin: 0 var(--space-1-5);
  background:
    linear-gradient(var(--color-text-tertiary), var(--color-text-tertiary)) 50% 0 / 1px 100% no-repeat,
    repeating-linear-gradient(90deg, var(--color-border) 0 1px, transparent 1px 25%),
    linear-gradient(90deg, transparent 50%, rgb(var(--rgb-ink) / 0.03) 50%);
  border-right: 1px solid var(--color-border);
}
.dg-delay__stem { position: absolute; top: calc(50% - 1px); left: var(--from); width: var(--span); border-top: 2px solid var(--color-border-strong); }
.dg-delay__dot { position: absolute; top: calc(50% - 5px); left: calc(var(--at) - 5px); box-sizing: border-box; width: 10px; height: 10px; border-radius: 50%; background: var(--color-positive); box-shadow: 0 0 0 2px var(--color-bg-surface); }
.dg-delay__graph--warn .dg-delay__stem { border-color: var(--color-warning); }
.dg-delay__graph--warn .dg-delay__dot { background: var(--color-warning); }
.dg-delay__graph--open .dg-delay__stem { border-top-style: dashed; border-color: var(--color-negative); }
.dg-delay__graph--open .dg-delay__dot { border: 2px solid var(--color-negative); background: var(--color-bg-surface); }
.dg-delay__axis p { display: flex; margin: 0 var(--space-1-5); padding-top: var(--space-1); border-top: 1px solid var(--color-border); color: var(--color-text-secondary); font-size: var(--text-sm); font-variant-numeric: tabular-nums; line-height: 16px; }
.dg-delay__axis span:first-child, .dg-delay__axis span:last-child { flex: 1; }
.dg-delay__axis span:last-child { text-align: right; }
@container (min-width: 560px) {
  .dg-delay__row, .dg-delay__axis { display: grid; grid-template-columns: 120px minmax(0, 1fr) 272px; gap: 0 var(--space-5); padding: 0; border-bottom: 0; }
  .dg-delay__row > * { padding: var(--space-3) 0; }
  .dg-delay__row .dg-delay__graph { order: 0; height: auto; padding: 0; }
  .dg-delay__axis p { grid-column: 2; }
}`,
      examples: [
        { name: "Every state", width: 712, html: `<ul class="dg-rec">
  ${delayBlock("Annual accounts", "AOC-4", "2 of 4 on time", [delay("FY 2025-26", 7, "open", "Not filed, 7 days overdue", "Due 30 Oct 2026"), delay("FY 2024-25", -6, "good", "Filed 6 days early", "Due 30 Oct 2025, filed 24 Oct 2025"), delay("FY 2023-24", 12, "warn", "Filed 12 days late", "Due 30 Oct 2024, filed 11 Nov 2024"), delay("FY 2022-23", 0, "good", "Filed on time", "Due 30 Oct 2023, filed 30 Oct 2023")])}
  ${delayBlock("Share allotment", "PAS-3", "", [delay("10 Feb 2026", 17, "warn", "Filed 17 days late", "Due 25 Feb 2026, filed 14 Mar 2026")])}
</ul>` },
        { name: "On a phone", width: 340, note: "The graph goes under its text, full width.", html: `<ul class="dg-rec">
  ${delayBlock("Share allotment", "PAS-3", "", [delay("10 Feb 2026", 17, "warn", "Filed 17 days late", "Due 25 Feb 2026, filed 14 Mar 2026")])}
</ul>` },
      ],
    },
    {
      id: "segmented-switch",
      name: "Segmented switch",
      summary: "Two or three views of the same records, one shown at a time.",
      source: "src/components/datags/kpi/compliance-records.tsx (ViewSwitch)",
      guidelines: ["Use it to change how the same thing is shown. For different things, use tabs.", "Name each view in one or two words. The choice is kept until the page is reloaded."],
      a11y: ["Native radio buttons in a named radiogroup: Tab reaches the group and arrow keys move the choice.", "Each option is 36px tall in a 40px control."],
      stage: "surface",
      css: String.raw`.dg-segmented { display: inline-flex; flex: none; gap: 2px; padding: 2px; border-radius: var(--radius-sm); background: rgb(var(--rgb-ink) / 0.05); font-family: var(--font-sans); }
.dg-segmented__option { position: relative; cursor: pointer; }
.dg-segmented__option input { position: absolute; width: 1px; height: 1px; margin: 0; opacity: 0; }
.dg-segmented__option span { display: grid; place-items: center; height: 36px; padding: 0 var(--space-3); border-radius: 8px; color: var(--color-text-secondary); font-size: var(--text-md); font-weight: 500; transition: background-color var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out); }
.dg-segmented__option:hover span, .dg-segmented__option.is-hover span { color: var(--color-text); }
.dg-segmented__option input:checked + span { background: var(--color-bg-raise); box-shadow: var(--shadow-chip); color: var(--color-text); }
.dg-segmented__option input:focus-visible + span, .dg-segmented.is-focus input:checked + span { outline: 2px solid var(--color-focus); outline-offset: 1px; }`,
      examples: [
        { name: "First view", html: viewSwitch("dates", "dg-ex-seg-1") },
        { name: "Second view", html: viewSwitch("heat", "dg-ex-seg-2") },
        { name: "Focus", pin: "is-focus", html: viewSwitch("dates", "dg-ex-seg-3") },
      ],
    },
    {
      id: "board-meetings",
      name: "Board meetings",
      summary: "Whether the board met in each half of the year and far enough apart, as dates by quarter or as a heat map.",
      source: "src/components/datags/kpi/compliance-records.tsx (MeetingYears, HalfYearDates, HalfYearHeatMap)",
      guidelines: [
        "A founder comes to check four things, in this order: did we meet twice, was it far enough apart, who came, and what would have met the rule.",
        "Opens on Dates: the year as four quarters, each with its meetings and how many directors came. Heat map shows the spread across the year.",
        "The rule is one meeting in each half, so a quarter without one is grey, never a warning. The year's result is at the right of its heading in both views.",
        "Quarters follow the calendar year, because the rule does. Say so on the screen: the filings use April to March.",
        "Heat map: one hue. Darkest when every director came, lighter when someone was absent, faint for the days between.",
        "Composes .dg-segmented and .dg-rec.",
      ],
      a11y: ["The heat map is aria-hidden: each half lists its meeting dates above it, and the gap is in the heading.", "The view not shown is hidden from everyone, including screen readers."],
      stage: "surface",
      css: String.raw`.dg-meetings { container-type: inline-size; color: var(--color-text); font-family: var(--font-sans); }
.dg-meetings__bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3) var(--space-6); margin-bottom: var(--space-6); }
.dg-meetings[data-view="dates"] [data-when="heat"], .dg-meetings[data-view="heat"] [data-when="dates"] { display: none; }
.dg-meetings__years { display: flex; flex-direction: column; gap: var(--space-8); margin: 0; padding: 0; list-style: none; }
.dg-meetings__note { margin: var(--space-4) 0 0; font-size: var(--text-base); font-variant-numeric: tabular-nums; line-height: 20px; }

/* ---------- Dates ---------- */
.dg-meetings__quarters { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-5) var(--space-3); margin: var(--space-3) 0 0; padding: 0; list-style: none; }
.dg-meetings__quarter { padding-top: var(--space-2); border-top: 2px solid var(--color-border-strong); }
.dg-meetings__quarter--held { border-top-color: var(--color-accent); }
.dg-meetings__date { margin: var(--space-1) 0 0; font-size: var(--text-lg); font-variant-numeric: tabular-nums; font-weight: 500; line-height: 24px; }
.dg-meetings__none { margin: var(--space-1) 0 0; color: var(--color-text-secondary); font-size: var(--text-base); line-height: 24px; }
.dg-rec__meta.dg-meetings__short { color: var(--color-negative); font-weight: 500; }

/* ---------- Heat map ---------- */
.dg-meetings__halves { display: grid; gap: var(--space-5) var(--space-6); padding-top: var(--space-3); }
.dg-meetings__half .dg-rec__status { margin-top: var(--space-1); }
.dg-meetings__map { margin-top: var(--space-3); }
.dg-meetings__labels, .dg-meetings__days { display: grid; grid-template-columns: repeat(var(--weeks), minmax(0, 1fr)); gap: 2px; }
.dg-meetings__labels { margin-bottom: var(--space-1); color: var(--color-text-secondary); font-size: var(--text-sm); line-height: 16px; }
.dg-meetings__labels span { grid-row: 1; }
.dg-meetings__labels--quarters { color: var(--color-text); }
.dg-meetings__labels--quarters span { padding-bottom: var(--space-1); border-bottom: 1px solid var(--color-border-strong); }
.dg-meetings__labels--quarters span:first-child { margin-right: var(--space-1); }
.dg-meetings__days { grid-template-rows: repeat(7, auto); grid-auto-flow: column; }
.dg-meetings__days i { aspect-ratio: 1; border-radius: 2px; background: rgb(var(--rgb-ink) / 0.05); }
.dg-meetings__key { display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-5); margin: 0; padding: 0; color: var(--color-text-secondary); font-size: var(--text-md); line-height: 20px; list-style: none; }
.dg-meetings__key li { display: flex; align-items: center; gap: var(--space-2); }
.dg-meetings__key i { width: 12px; height: 12px; border-radius: 2px; }
.dg-meetings i[data-heat="full"] { background: var(--color-accent); }
.dg-meetings i[data-heat="partial"] { background: var(--color-heat-absent); }
.dg-meetings i[data-heat="between"] { background: var(--color-heat-between); }

@container (min-width: 560px) {
  .dg-meetings__quarters { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .dg-meetings__halves { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}`,
      js: String.raw`root.querySelectorAll(".dg-meetings").forEach((view) => {
  view.querySelectorAll(".dg-segmented input").forEach((input) => {
    input.addEventListener("change", () => { view.dataset.view = input.value; });
  });
});`,
      examples: [
        { name: "Dates", width: 712, note: "Where it opens. 2024's meetings were too close; in 2023 only one director came to the second.", html: meetings([Y2024, Y2023], "dates", "dg-ex-bm-1") },
        { name: "Heat map", width: 712, html: meetings([Y2024, Y2023], "heat", "dg-ex-bm-2") },
        { name: "No meeting in one half", width: 712, note: "The one case in red: a required meeting is missing.", html: meetings([YEAR_MISSED], "dates", "dg-ex-bm-3") },
        { name: "Dates on a phone", width: 340, html: meetings([Y2024], "dates", "dg-ex-bm-4") },
        { name: "Heat map on a phone", width: 340, html: meetings([Y2024], "heat", "dg-ex-bm-5") },
      ],
    },
    {
      id: "attendance",
      name: "Meeting attendance",
      summary: "Who attended each board meeting, by year, and whether enough directors were there.",
      source: "src/components/datags/kpi/compliance-records.tsx (Attendance)",
      guidelines: ["Name who came and who didn't. Say how many were needed only when there were too few.", "Composes .dg-rec."],
      a11y: ["Names are text, not avatars alone, so attendance can be read out and copied."],
      stage: "surface",
      css: String.raw`.dg-attendance { margin: 0; }`,
      examples: [{ name: "Two years", width: 712, html: `<ul class="dg-rec dg-attendance">
  ${[Y2024, Y2023].map(attended).join("\n  ")}
</ul>` }],
    },
  ],
};
