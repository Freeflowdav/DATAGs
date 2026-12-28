// Assessments and the small parts around them: run rows, filters, what needs the founder, the side panel,
// the result of a filing check and the Sample data label.

const failure = (title, body, link, quiet) => `<div class="dg-failure${quiet ? " dg-failure--quiet" : ""}">
  {{icon:WarningCircle}}
  <div>
    <p class="dg-failure__title">${title}</p>
    <p class="dg-failure__body">${body}</p>${link ? `
    <a class="dg-failure__link" href="#">${link}{{icon:ArrowRight}}</a>` : ""}
  </div>
</div>`;
const GROWTH = failure("Growth on track", "We couldn’t read your FY 2021-22 filing, and this measure needs four years of filings. Upload a clearer copy and this measure is scored on its own. The rest of your score isn’t affected.", "Upload the filing");
const CUSTOMERS = failure("Customer concentration", "Your MIS doesn’t say how much revenue comes from your largest customers. Add your top-customer share to the MIS and upload it again. The rest of your score isn’t affected.", "Go to documents");

const status = { completed: ["healthy", "Completed"], partial: ["warn", "Partly completed"], failed: ["critical", "Failed"] };
const pill = (s) => s === "running"
  ? `<span class="dg-run__running">{{icon:CircleNotch}}Running</span>`
  : `<span class="dg-status dg-status--${status[s][0]}"><span class="dg-status__dot"></span>${status[s][1]}</span>`;
const run = ({ id, event, title, time, kpi, what, score, change, state, reason, open, kept, body = "" }) => `<div class="dg-run">
  <button class="dg-run__row" type="button" aria-expanded="${Boolean(open)}" aria-controls="${id}">
    <span class="dg-run__icon${event ? " dg-run__icon--event" : ""}" aria-hidden="true">{{icon:${event ? "Lightning" : "Clock"}}}</span>
    <span class="dg-run__what"><span class="dg-run__title">${title}</span><span class="dg-run__meta">${event ? "Event-driven" : "Scheduled"} · ${time}</span></span>
    <span class="dg-run__scope"><span class="dg-sr-only">Recalculated: </span><span class="dg-run__line">${kpi}</span><span class="dg-run__meta">${what}</span></span>
    <span class="dg-run__result">${score ? `<span class="dg-run__score">${score}<small> /100</small></span>${change}` : `<span class="dg-run__line">${state === "running" ? "Working on it" : "Score kept"}</span>${kept ? `<span class="dg-run__meta">Still ${kept}</span>` : ""}`}</span>
    <span class="dg-run__status">${pill(state)}</span>
    <span class="dg-run__caret" aria-hidden="true">{{icon:CaretDown}}</span>
    ${reason && !open ? `<span class="dg-run__reason">${reason}</span>` : ""}
  </button>
  <div class="dg-run__detail" id="${id}"${open ? "" : " hidden"}>
    ${body}
  </div>
</div>`;
const up = (by) => `<span class="dg-change dg-change--good"><span class="dg-change__value"><span class="dg-change__glyph" aria-hidden="true">▲</span><span class="dg-sr-only">Up</span>${by}</span></span>`;
const facts = (scored, took) => `<dl class="dg-run__facts">
      <div><dt>Based on filings up to</dt><dd>FY 2024-25</dd></div>
      <div><dt>Measures scored</dt><dd>${scored}</dd></div>
      <div><dt>Took</dt><dd>${took}</dd></div>
    </dl>`;

const filter = (label, value, { on, open, id, options } = {}) => `<div class="dg-filter">
  <button class="dg-filter__button${on ? " dg-filter__button--on" : ""}" type="button" aria-haspopup="menu" aria-expanded="${Boolean(open)}">
    <span class="dg-filter__label">${label}</span><span class="dg-filter__value">${value}</span>{{icon:CaretDown}}
  </button>${open ? `
  <ul class="dg-filter__menu" role="menu" aria-label="${label}">
    ${options.map(([name, hint, count, picked]) => `<li role="none"><button class="dg-filter__option" type="button" role="menuitemradio" aria-checked="${Boolean(picked)}"><span><span class="dg-filter__name">${name}</span>${hint ? `<span class="dg-filter__hint">${hint}</span>` : ""}</span><span class="dg-filter__count">${count}</span>{{icon:Check}}</button></li>`).join("\n    ")}
  </ul>` : ""}
</div>`;

const open = (expanded, items) => `<div class="dg-open">
  <button class="dg-open__bar" type="button" aria-expanded="${expanded}" aria-controls="dg-ex-open-${expanded}">
    {{icon:WarningCircle}}
    <span class="dg-open__text"><span class="dg-open__title">2 measures need something from you</span><span class="dg-open__names">Growth on track, Customer concentration</span></span>
    <span class="dg-open__caret" aria-hidden="true">{{icon:CaretDown}}</span>
  </button>
  <div class="dg-open__panel" id="dg-ex-open-${expanded}" role="region" aria-label="2 measures need something from you"${expanded ? "" : " hidden"}>
    ${items.join("\n    ")}
  </div>
</div>`;

const result = (tone, icon, title, body, action = "") => `<div class="dg-filing-result${tone ? ` dg-filing-result--${tone}` : ""}">
  <span class="dg-filing-result__icon" aria-hidden="true">{{icon:${icon}}}</span>
  <div>
    <p class="dg-filing-result__title">${title}</p>
    <p class="dg-filing-result__body">${body}</p>${action ? `
    ${action}` : ""}
  </div>
  <button class="dg-filing-result__close" type="button" aria-label="Close">{{icon:X}}</button>
</div>`;

const tbc = `<span class="dg-side-panel__tag">To be confirmed</span>`;

export default {
  id: "assessments",
  name: "Assessments",
  intro: "Assessment history and the parts around it: what ran, what changed, and what only the founder can clear.",
  components: [
    {
      id: "failure-note",
      name: "Failure note",
      summary: "Why something couldn't be scored, what happens next, and where to fix it.",
      source: "src/components/datags/assessments/assessment-runs.tsx (FailureNote)",
      guidelines: ["The reason first, then what will happen. Offer a link only when the founder can fix it.", "Amber when it waits on the founder, grey when we are dealing with it."],
      a11y: ["The link says what it does (Upload the filing), never Fix or Click here."],
      stage: "surface",
      css: String.raw`.dg-failure { display: flex; gap: var(--space-3); color: var(--color-text); font-family: var(--font-sans); font-size: var(--text-base); }
.dg-failure > .dg-icon { flex: none; width: 18px; height: 18px; margin-top: 2px; color: var(--color-warning); }
.dg-failure--quiet > .dg-icon { color: var(--color-text-tertiary); }
.dg-failure__title { margin: 0; font-weight: 500; line-height: 20px; }
.dg-failure__body { max-width: 68ch; margin: 2px 0 0; color: var(--color-text-secondary); line-height: 1.55; }
.dg-failure__link { display: inline-flex; align-items: center; gap: var(--space-1); min-height: 24px; margin-top: var(--space-2); color: var(--color-text); font-weight: 500; text-decoration: underline; text-decoration-color: var(--color-border-strong); text-underline-offset: 5px; }
.dg-failure__link .dg-icon { width: 14px; height: 14px; }
.dg-failure__link:hover, .dg-failure__link.is-hover { text-decoration-color: currentColor; }
.dg-failure__link:focus-visible, .dg-failure__link.is-focus { outline: 2px solid var(--color-focus); outline-offset: 2px; }`,
      examples: [
        { name: "The founder can fix it", width: 460, html: GROWTH },
        { name: "We are dealing with it", width: 460, html: failure("The run stopped", "The MCA portal didn’t respond, so we couldn’t check for new filings. Nothing for you to do. We tried again automatically.", "", true) },
      ],
    },
    {
      id: "run-row",
      name: "Assessment run",
      summary: "One run in Assessment history: what started it, what it recalculated, the result and its status. It opens for the detail.",
      source: "src/components/datags/assessments/assessment-runs.tsx (RunRow)",
      guidelines: ["A failure's reason shows on the closed row, so nobody has to open it to find out.", "Rows share one set of columns, so scores and statuses line up down the page.", "Composes .dg-status and .dg-change (Feedback) and .dg-failure."],
      a11y: ["The row is one button with aria-expanded. The caret is decoration."],
      stage: "surface",
      css: String.raw`.dg-run { container-type: inline-size; color: var(--color-text); font-family: var(--font-sans); }
.dg-run__row { box-sizing: border-box; display: grid; grid-template-columns: 36px minmax(0, 1fr) auto 20px; align-items: start; gap: var(--space-2) var(--space-4); width: 100%; padding: var(--space-4); border: 0; background: transparent; color: inherit; font-family: inherit; text-align: left; cursor: pointer; transition: background-color var(--dur-fast) var(--ease-out); }
.dg-run__row:hover, .dg-run__row.is-hover { background: rgb(var(--rgb-ink) / 0.025); }
.dg-run__row:focus-visible, .dg-run__row.is-focus { outline: 2px solid var(--color-focus); outline-offset: -2px; }
.dg-run__icon { display: grid; place-items: center; width: 36px; height: 36px; border-radius: var(--radius-sm); background: rgb(var(--rgb-ink) / 0.05); color: var(--color-text-secondary); }
.dg-run__icon--event { background: var(--color-accent-wash); color: var(--color-accent); }
.dg-run__icon .dg-icon { width: 18px; height: 18px; }
.dg-run__title { display: block; font-size: var(--text-lg); font-weight: 500; line-height: 20px; }
.dg-run__line { display: block; font-size: var(--text-base); line-height: 20px; }
.dg-run__meta { display: block; margin-top: var(--space-1); color: var(--color-text-secondary); font-size: var(--text-base); font-variant-numeric: tabular-nums; line-height: 20px; }
.dg-run__what, .dg-run__scope, .dg-run__result { min-width: 0; }
.dg-run__what { grid-column: 2 / 4; }
.dg-run__scope { grid-column: 2 / 4; }
.dg-run__result { grid-column: 2 / 3; }
.dg-run__status { grid-column: 3 / 5; }
.dg-run__score { display: block; font-size: 20px; font-variant-numeric: tabular-nums; letter-spacing: var(--tracking-tight); line-height: 20px; }
.dg-run__score small { color: var(--color-text-tertiary); font-size: var(--text-sm); letter-spacing: 0; }
.dg-run__caret { display: grid; grid-row: 1; grid-column: 4; place-items: center; height: 20px; color: var(--color-text-tertiary); transition: transform var(--dur-fast) var(--ease-out); }
.dg-run__caret .dg-icon { width: 16px; height: 16px; }
.dg-run__row[aria-expanded="true"] .dg-run__caret { transform: rotate(180deg); }
.dg-run__reason { grid-column: 2 / -1; color: var(--color-warning); font-size: var(--text-base); line-height: 20px; }
.dg-run__running { display: inline-flex; align-items: center; gap: var(--space-1-5); color: var(--color-accent); font-size: var(--text-sm); font-weight: 500; }
.dg-run__running .dg-icon { width: 14px; height: 14px; animation: dg-run-spin 1s linear infinite; }
@keyframes dg-run-spin { to { transform: rotate(360deg); } }
.dg-run__detail { padding: 0 var(--space-4) var(--space-6); }
.dg-run__detail[hidden] { display: none; }
.dg-run__facts { display: flex; flex-wrap: wrap; gap: var(--space-4) var(--space-10); margin: var(--space-6) 0 0; font-size: var(--text-base); }
.dg-run__facts dt { color: var(--color-text-tertiary); font-size: var(--text-sm); }
.dg-run__facts dd { margin: var(--space-1) 0 0; font-variant-numeric: tabular-nums; }
@container (min-width: 820px) {
  .dg-run__row { grid-template-columns: 36px minmax(0, 1.35fr) minmax(0, 1fr) 128px 136px 20px; padding: var(--space-4) var(--space-6); }
  .dg-run__what, .dg-run__scope, .dg-run__result, .dg-run__status { grid-column: auto; }
  .dg-run__caret { grid-column: 6; }
  .dg-run__reason { grid-column: 2 / 6; }
  .dg-run__detail { padding-left: 76px; }
}`,
      js: String.raw`root.querySelectorAll(".dg-run__row").forEach((row) => {
  row.addEventListener("click", () => {
    const next = row.getAttribute("aria-expanded") !== "true";
    row.setAttribute("aria-expanded", String(next));
    row.nextElementSibling.hidden = !next;
  });
});`,
      examples: [
        { name: "Completed", width: 960, html: run({ id: "dg-ex-run-1", event: true, title: "Founder experience updated", time: "14:20", kpi: "Talent Pool", what: "Founder fit", score: 67, change: up("+1 pt"), state: "completed", body: facts("1 of 1", "18 sec") }) },
        { name: "Partly completed", width: 960, note: "The reason is on the closed row.", html: run({ id: "dg-ex-run-2", event: true, title: "New MCA filing found for FY 2024-25", time: "09:12", kpi: "Revenue & Financial Health", what: "Whole KPI", score: 77, change: up("+35 pts"), state: "partial", reason: "Growth on track not scored: We couldn’t read your FY 2021-22 filing, and this measure needs four years of filings.", body: GROWTH + facts("5 of 6", "2 min 44 sec") }) },
        { name: "Open", width: 960, html: run({ id: "dg-ex-run-3", event: true, title: "New MCA filing found for FY 2024-25", time: "09:12", kpi: "Revenue & Financial Health", what: "Whole KPI", score: 77, change: up("+35 pts"), state: "partial", open: true, body: GROWTH + facts("5 of 6", "2 min 44 sec") }) },
        { name: "Running", width: 960, html: run({ id: "dg-ex-run-4", title: "Scheduled recalculation", time: "15:00", kpi: "Compliance", what: "Whole KPI", state: "running", body: facts("2 of 2", "34 sec") }) },
        { name: "Failed", width: 960, html: run({ id: "dg-ex-run-5", title: "Scheduled filing check", time: "06:00", kpi: "Revenue & Financial Health", what: "Whole KPI", kept: 42, state: "failed", reason: "The MCA portal didn’t respond, so we couldn’t check for new filings.", body: failure("The run stopped", "The MCA portal didn’t respond, so we couldn’t check for new filings. Nothing for you to do. We tried again automatically.", "", true) }) },
        { name: "On a phone", width: 340, html: run({ id: "dg-ex-run-6", event: true, title: "Founder experience updated", time: "14:20", kpi: "Talent Pool", what: "Founder fit", score: 67, change: up("+1 pt"), state: "completed", body: facts("1 of 1", "18 sec") }) },
      ],
    },
    {
      id: "filter-menu",
      name: "Filter menu",
      summary: "One filter as a dropdown whose button names the filter and what it's set to.",
      source: "src/components/datags/assessments/filter-menu.tsx",
      guidelines: ["The first option filters nothing. A set filter turns violet.", "Each option says how many results it would leave, given the other filters."],
      a11y: ["A menu of radio items: arrow keys move, Enter picks, Escape closes.", "The button reads as its name then its value, e.g. Status, Completed."],
      stage: "surface",
      css: String.raw`.dg-filter { position: relative; display: inline-block; max-width: 100%; color: var(--color-text); font-family: var(--font-sans); font-size: var(--text-base); }
.dg-filter__button { display: inline-flex; align-items: center; gap: var(--space-2); max-width: 100%; height: 40px; padding: 0 var(--space-2-5) 0 var(--space-3); border: 1px solid var(--color-border-strong); border-radius: var(--radius-sm); background: var(--color-bg-surface); color: inherit; font: inherit; cursor: pointer; transition: border-color var(--dur-fast) var(--ease-out); }
.dg-filter__button:hover, .dg-filter__button.is-hover, .dg-filter__button[aria-expanded="true"] { border-color: var(--color-border-hover); }
.dg-filter__button:focus-visible, .dg-filter__button.is-focus, .dg-filter__option:focus-visible, .dg-filter__option.is-focus { outline: 2px solid var(--color-focus); outline-offset: 1px; }
.dg-filter__label { color: var(--color-text-secondary); }
.dg-filter__value { overflow: hidden; font-weight: 500; text-overflow: ellipsis; white-space: nowrap; }
.dg-filter__button .dg-icon { flex: none; width: 16px; height: 16px; color: var(--color-text-tertiary); }
.dg-filter__button[aria-expanded="true"] .dg-icon { transform: rotate(180deg); }
.dg-filter__button--on { border-color: var(--color-accent); background: var(--color-accent-wash); color: var(--color-accent); }
.dg-filter__button--on .dg-filter__label, .dg-filter__button--on .dg-icon { color: inherit; }
.dg-filter__menu { box-sizing: border-box; width: 288px; max-width: calc(100vw - 32px); margin: var(--space-1) 0 0; padding: var(--space-1); border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-bg-raise); box-shadow: var(--shadow-float); list-style: none; }
.dg-filter__option { display: grid; grid-template-columns: minmax(0, 1fr) auto 16px; gap: var(--space-3); width: 100%; min-height: 40px; padding: var(--space-2-5) var(--space-3); border: 0; border-radius: 8px; background: transparent; color: inherit; font: inherit; line-height: 20px; text-align: left; cursor: pointer; }
.dg-filter__option:hover, .dg-filter__option.is-hover { background: rgb(var(--rgb-ink) / 0.05); }
.dg-filter__name, .dg-filter__hint { display: block; }
.dg-filter__hint { margin-top: 2px; color: var(--color-text-secondary); font-size: var(--text-sm); line-height: 16px; }
.dg-filter__count { color: var(--color-text-secondary); font-variant-numeric: tabular-nums; }
.dg-filter__option .dg-icon { width: 16px; height: 16px; margin-top: 2px; visibility: hidden; }
.dg-filter__option[aria-checked="true"] .dg-filter__name { font-weight: 500; }
.dg-filter__option[aria-checked="true"] .dg-icon { visibility: visible; }`,
      examples: [
        { name: "Not set", html: filter("Status", "Any") },
        { name: "Set", html: filter("Status", "Partly completed", { on: true }) },
        { name: "Open", width: 320, html: filter("Trigger", "Any", { open: true, options: [["Any", "", 11, true], ["Event-driven", "A new filing, document or detail", 6], ["Scheduled", "The regular checks", 5]] }) },
      ],
    },
    {
      id: "open-measures",
      name: "Needs you bar",
      summary: "How many measures wait on the founder, in one bar. It opens over the page with the reason and the link for each.",
      source: "src/components/datags/assessments/open-measures.tsx",
      guidelines: ["Above the latest scores on Assessment history. Opening it moves nothing below.", "With nothing waiting it stays as one quiet line that says so.", "Composes .dg-failure."],
      a11y: ["The bar is a button with aria-expanded. Escape or a click outside closes it."],
      stage: "canvas",
      css: String.raw`.dg-open { position: relative; color: var(--color-text); font-family: var(--font-sans); }
.dg-open__bar { box-sizing: border-box; display: flex; align-items: center; gap: var(--space-3); width: 100%; min-height: 56px; margin: 0; padding: var(--space-3) var(--space-6); border: 1px solid var(--color-border-strong); border-radius: 16px; background: var(--color-bg-surface); color: inherit; font-family: inherit; text-align: left; transition: border-color var(--dur-fast) var(--ease-out); }
button.dg-open__bar { cursor: pointer; }
button.dg-open__bar:hover, button.dg-open__bar.is-hover, .dg-open__bar[aria-expanded="true"] { border-color: var(--color-border-hover); }
.dg-open__bar:focus-visible, .dg-open__bar.is-focus { outline: 2px solid var(--color-focus); outline-offset: 2px; }
.dg-open__bar > .dg-icon { flex: none; width: 18px; height: 18px; color: var(--color-warning); }
.dg-open__bar--clear { border-color: var(--color-border); color: var(--color-text-secondary); font-size: var(--text-base); }
.dg-open__bar--clear > .dg-icon { color: var(--color-positive); }
.dg-open__bar--clear b { color: var(--color-text); font-weight: 500; }
.dg-open__text { display: flex; flex: 1; flex-wrap: wrap; align-items: baseline; gap: 0 var(--space-3); min-width: 0; line-height: 24px; }
.dg-open__title { font-size: var(--text-lg); font-weight: 500; }
.dg-open__names { color: var(--color-text-secondary); font-size: var(--text-base); }
.dg-open__caret { color: var(--color-text-secondary); transition: transform var(--dur-fast) var(--ease-out); }
.dg-open__caret .dg-icon { width: 16px; height: 16px; }
[aria-expanded="true"] > .dg-open__caret { transform: rotate(180deg); }
.dg-open__panel { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: var(--space-6) var(--space-10); margin-top: var(--space-2); padding: var(--space-6); border: 1px solid var(--color-border); border-radius: 16px; background: var(--color-bg-raise); box-shadow: var(--shadow-float); }
.dg-open__panel[hidden] { display: none; }`,
      js: String.raw`root.querySelectorAll("button.dg-open__bar").forEach((bar) => {
  bar.addEventListener("click", () => {
    const next = bar.getAttribute("aria-expanded") !== "true";
    bar.setAttribute("aria-expanded", String(next));
    bar.nextElementSibling.hidden = !next;
  });
});`,
      examples: [
        { name: "Closed", width: 820, html: open(false, [GROWTH, CUSTOMERS]) },
        { name: "Open", width: 820, note: "In the app the panel floats over the page.", html: open(true, [GROWTH, CUSTOMERS]) },
        { name: "Nothing waiting", width: 820, html: `<p class="dg-open__bar dg-open__bar--clear">{{icon:CheckCircle}}<span><b>Nothing needs you.</b> Every measure we have the documents for was scored.</span></p>` },
      ],
    },
    {
      id: "side-panel",
      name: "Side panel",
      summary: "A panel from the right edge for reading without leaving the page. How it's worked out opens in one.",
      source: "src/components/datags/side-panel.tsx · src/components/datags/how-worked-out.tsx",
      guidelines: ["440px wide, or the whole width of a phone, over a 30% ink backdrop.", "The method's wording is still to be confirmed, and the panel says so on each part.", "On Compliance the Weights part is left out."],
      a11y: ["A modal dialog: focus moves to Close, stays inside, and returns to the button that opened it. Escape closes it."],
      stage: "canvas",
      css: String.raw`.dg-side-panel { box-sizing: border-box; display: flex; flex-direction: column; width: min(440px, 100%); height: 560px; border-left: 1px solid var(--color-border); background: var(--color-bg-surface); box-shadow: var(--shadow-float); color: var(--color-text); font-family: var(--font-sans); }
.dg-side-panel__head { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--space-4); padding: var(--space-5) var(--space-6); border-bottom: 1px solid var(--color-border); }
.dg-side-panel__title { margin: 0; font-size: 18px; font-weight: 500; line-height: 28px; }
.dg-side-panel__sub { margin: var(--space-1) 0 0; color: var(--color-text-secondary); font-size: var(--text-base); line-height: 20px; }
.dg-side-panel__close { display: grid; flex: none; place-items: center; width: 40px; height: 40px; padding: 0; border: 0; border-radius: var(--radius-full); background: transparent; color: var(--color-text-secondary); cursor: pointer; }
.dg-side-panel__close .dg-icon { width: 20px; height: 20px; }
.dg-side-panel__close:hover, .dg-side-panel__close.is-hover { background: var(--color-bg-sunken); color: var(--color-text); }
.dg-side-panel__close:focus-visible, .dg-side-panel__close.is-focus { outline: 2px solid var(--color-focus); outline-offset: -2px; }
.dg-side-panel__body { display: flex; flex: 1; flex-direction: column; gap: var(--space-6); margin: 0; padding: var(--space-5) var(--space-6); overflow-y: auto; list-style: none; }
.dg-side-panel__part { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); }
.dg-side-panel__part h3 { margin: 0; font-size: var(--text-lg); font-weight: 500; }
.dg-side-panel__part p { flex-basis: 100%; margin: 0; color: var(--color-text-secondary); font-size: var(--text-base); line-height: 1.6; }
.dg-side-panel__tag { display: inline-flex; align-items: center; height: 24px; padding: 0 var(--space-2); border: 1px dashed var(--color-border-strong); border-radius: 6px; color: var(--color-text-secondary); font-size: var(--text-sm); font-weight: 500; }`,
      examples: [{ name: "How it's worked out", width: 440, html: `<div class="dg-side-panel" role="dialog" aria-modal="true" aria-labelledby="dg-ex-side-title">
  <div class="dg-side-panel__head">
    <div>
      <h2 class="dg-side-panel__title" id="dg-ex-side-title">How it’s worked out</h2>
      <p class="dg-side-panel__sub">The method behind the Compliance score. The details below are still being written.</p>
    </div>
    <button class="dg-side-panel__close" type="button" aria-label="Close">{{icon:X}}</button>
  </div>
  <ol class="dg-side-panel__body">
    ${[["Measures used", "Which measures go into this score, and where each one comes from."], ["Unscored measures", "Measures we show but leave out of the score, and why."], ["Data age", "How recent the filings behind the score are, and when they were last checked."]].map(([t, b]) => `<li class="dg-side-panel__part"><h3>${t}</h3>${tbc}<p>${b}</p></li>`).join("\n    ")}
  </ol>
</div>` }],
    },
    {
      id: "filing-result",
      name: "Filing check result",
      summary: "What a check with MCA found, in a small panel under the refresh button.",
      source: "src/components/datags/filing-check.tsx",
      guidelines: ["Always say something, even when nothing is new.", "When MCA can't be reached, say the scores haven't changed and when the last check worked.", "Composes .dg-btn (Actions)."],
      a11y: ["The outcome is also announced in a polite live region.", "Escape or a click outside closes it."],
      stage: "canvas",
      css: String.raw`.dg-filing-result { position: relative; box-sizing: border-box; display: flex; gap: var(--space-3); width: min(340px, 100%); padding: var(--space-4) 44px var(--space-4) var(--space-4); border: 1px solid var(--color-border); border-radius: 16px; background: var(--color-bg-raise); box-shadow: var(--shadow-float); color: var(--color-text); font-family: var(--font-sans); }
.dg-filing-result__icon { display: grid; flex: none; place-items: center; width: 32px; height: 32px; margin-top: 2px; border-radius: 8px; background: var(--color-accent-wash); color: var(--color-accent); }
.dg-filing-result__icon .dg-icon { width: 18px; height: 18px; }
.dg-filing-result--failed .dg-filing-result__icon { background: var(--color-category-3-bg); color: var(--color-warning); }
.dg-filing-result__title { margin: 0; font-size: var(--text-base); font-weight: 500; line-height: 20px; }
.dg-filing-result__body { margin: 2px 0 0; color: var(--color-text-secondary); font-size: var(--text-md); line-height: 1.5; }
.dg-filing-result .dg-btn { height: 36px; margin-top: var(--space-2-5); padding: 0 var(--space-4); font-size: var(--text-md); }
.dg-filing-result__close { position: absolute; top: var(--space-2); right: var(--space-2); display: grid; place-items: center; width: 32px; height: 32px; padding: 0; border: 0; border-radius: var(--radius-full); background: transparent; color: var(--color-text-tertiary); cursor: pointer; }
.dg-filing-result__close .dg-icon { width: 16px; height: 16px; }
.dg-filing-result__close:hover, .dg-filing-result__close.is-hover { background: var(--color-bg-sunken); color: var(--color-text); }
.dg-filing-result__close:focus-visible, .dg-filing-result__close.is-focus { outline: 2px solid var(--color-focus); outline-offset: -2px; }`,
      examples: [
        { name: "New filing", width: 360, html: result("", "FilePlus", "New filing found", "FY 2025-26 accounts (AOC-4). We’re reading it now, and your score will update when that’s done.") },
        { name: "Nothing new", width: 360, html: result("", "CheckCircle", "Nothing new", "Your scores already use your latest filing, FY 2024-25.") },
        { name: "Couldn't check", width: 360, html: result("failed", "WarningCircle", "Couldn’t check for filings", "We couldn’t reach MCA. Your scores haven’t changed. The last check that worked was 06 Nov 2026.", `<button class="dg-btn dg-btn--secondary" type="button">Try again</button>`) },
      ],
    },
    {
      id: "sample-label",
      name: "Sample data label",
      summary: "A dashed label in the top bar while any number on the page is an example.",
      source: "src/components/datags/sample-data-label.tsx",
      guidelines: ["Shown on every page while SAMPLE_DATA is on. It links to what that means in Help.", "On a phone only the icon shows."],
      a11y: ["The link reads Sample data: some numbers are examples. What this means."],
      stage: "surface",
      css: String.raw`.dg-sample { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-1-5); box-sizing: border-box; min-width: 28px; height: 28px; padding: 0 var(--space-2); border: 1px dashed rgb(var(--rgb-ink) / 0.25); border-radius: 6px; background: var(--color-bg-surface); color: var(--color-text); font-family: var(--font-sans); font-size: var(--text-sm); font-weight: 500; text-decoration: none; transition: border-color var(--dur-fast) var(--ease-out); }
.dg-sample .dg-icon { width: 14px; height: 14px; color: var(--color-text-secondary); }
.dg-sample:hover, .dg-sample.is-hover { border-color: rgb(var(--rgb-ink) / 0.5); }
.dg-sample:focus-visible, .dg-sample.is-focus { outline: 2px solid var(--color-focus); outline-offset: 2px; }`,
      examples: [
        { name: "Default", html: `<a class="dg-sample" href="/help#sample">{{icon:Database}}Sample data<span class="dg-sr-only">: some numbers are examples. What this means</span></a>` },
        { name: "Hover", pin: "is-hover", html: `<a class="dg-sample" href="/help#sample">{{icon:Database}}Sample data<span class="dg-sr-only">: some numbers are examples. What this means</span></a>` },
        { name: "On a phone", html: `<a class="dg-sample" href="/help#sample">{{icon:Database}}<span class="dg-sr-only">Sample data: some numbers are examples. What this means</span></a>` },
      ],
    },
  ],
};
