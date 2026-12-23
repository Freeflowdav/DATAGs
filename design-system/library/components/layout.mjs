// Layout and page blocks: the frame every page sits in, and the large blocks pages are built from.
// Composes shared classes from other categories: dg-btn, dg-icon-btn, dg-link, dg-copy-chip (Actions) and
// dg-status, dg-change, dg-tag, dg-skeleton, dg-empty, dg-error, dg-retry (Feedback).
// Blocks that change with width use a container query on themselves, so a phone layout shows in any narrow box.
// Their breakpoints are the app's, measured inside the page frame: 592px is sm, 720px md, 834px lg.
import loginStory from "./login-story.mjs";

export default {
  id: "layout",
  name: "Layout and page blocks",
  intro: "The frame every page sits in, and the big blocks pages are made of: titles, the KPI header, sections, metric cards, the company profile, the report index and the login story.",
  components: [
    /* ------------------------------------------------------------------------------------------------ Page shell */
    {
      id: "page-shell",
      name: "Page shell",
      summary: "The grey window, the glass side rail and the white page panel, with the page frame that keeps every page the same width.",
      source: "src/App.tsx (Shell) · src/components/datags/page-container.tsx · src/lib/page-frame.ts",
      guidelines: [
        "From 1024px the rail and the page panel sit side by side, 12px apart and 12px from the window edge. Below that the rail becomes a drawer and the panel fills the screen.",
        "The rail reserves 72px, or 256px when someone pins it open. A rail opened by hover floats over the page instead of pushing it.",
        "Every page puts its content in the page frame (dg-shell__frame): at most 1400px including gutters of 16px, 24px from 640px and 40px from 1024px, centred.",
        "Pages add only their own vertical spacing: 16px on top (24px from 640px) and room at the bottom for the phone's Ask me bar.",
        "The rail's rows are Navigation › Side nav and the bar is Navigation › Page header; the shell only places them. dg-shell--phone forces the phone layout in static mocks.",
      ],
      a11y: [
        "One <nav aria-label=\"Main\"> for the rail and one <main> per page.",
        "The page header stays sticky at the top of the panel so the CIN and the menu button are always in reach.",
      ],
      stage: "canvas",
      css: String.raw`.dg-shell {
  min-height: var(--dg-shell-height, 100dvh); /* set --dg-shell-height only to size a mock */
  background: var(--color-bg-canvas);
  color: var(--color-text);
  font-family: var(--font-sans);
}
.dg-shell__rail { display: none; }
.dg-shell__main { position: relative; min-width: 0; min-height: var(--dg-shell-height, 100dvh); background: color-mix(in srgb, var(--color-bg-surface) 45%, transparent); }

/* The glass bar on top of the panel; Navigation › Page header fills it */
.dg-shell__header {
  position: sticky;
  top: 0;
  z-index: 30;
  height: 72px;
  border-bottom: 1px solid color-mix(in srgb, var(--color-rim) 60%, transparent);
  background: var(--gradient-header);
  box-shadow: var(--shadow-header);
  -webkit-backdrop-filter: blur(40px) saturate(150%);
  backdrop-filter: blur(40px) saturate(150%);
}
.dg-shell__bar { display: flex; align-items: center; justify-content: space-between; gap: var(--space-4); height: 100%; }

/* The page frame: content width = min(1320px, panel width minus two gutters) */
.dg-shell__frame { width: 100%; max-width: 1400px; margin: 0 auto; padding: 0 var(--space-4); }
.dg-shell__page { display: flex; flex-direction: column; gap: var(--space-6); padding-top: var(--space-4); padding-bottom: 128px; }

@media (min-width: 640px) {
  .dg-shell__frame { padding: 0 var(--space-6); }
  .dg-shell__page { padding-top: var(--space-6); }
}
@media (min-width: 1024px) {
  .dg-shell { display: flex; gap: var(--space-3); padding: var(--space-3); }
  .dg-shell__rail {
    position: sticky;
    top: var(--space-3);
    z-index: 40;
    display: flex;
    flex: none;
    flex-direction: column;
    gap: var(--space-2);
    width: 72px;
    height: calc(var(--dg-shell-height, 100dvh) - 24px);
    padding-bottom: var(--space-3);
    border: 1px solid var(--glass-stroke);
    border-radius: var(--radius-shell);
    background: var(--glass-bg);
    box-shadow: var(--glass-shadow);
    -webkit-backdrop-filter: var(--glass-blur);
    backdrop-filter: var(--glass-blur);
    transition: width var(--dur-slow) var(--ease-spring);
  }
  .dg-shell__rail--pinned { width: 256px; }
  .dg-shell__main {
    flex: 1;
    min-height: calc(var(--dg-shell-height, 100dvh) - 24px);
    border: 1px solid color-mix(in srgb, var(--color-rim) 80%, transparent);
    border-radius: var(--radius-shell);
    box-shadow: inset 0 1px 0 var(--color-rim);
  }
  .dg-shell__header { border-radius: 11px 11px 0 0; }
  .dg-shell__frame { padding: 0 var(--space-10); }
  .dg-shell__page { padding-bottom: 64px; }
}

/* Static mocks only: the phone layout at any width */
.dg-shell.dg-shell--phone { display: block; padding: 0; }
.dg-shell--phone .dg-shell__rail { display: none; }
.dg-shell--phone .dg-shell__main { min-height: var(--dg-shell-height, 100dvh); border: 0; border-radius: 0; box-shadow: none; }
.dg-shell--phone .dg-shell__header { border-radius: 0; }
.dg-shell--phone .dg-shell__frame { padding: 0 var(--space-4); }
.dg-shell--phone .dg-shell__page { padding-top: var(--space-4); padding-bottom: 128px; }`,
      examples: [
        {
          name: "Desktop, rail collapsed",
          note: "A 900px mock of the 1024px-and-up layout. Grey blocks stand in for the rail rows, the bar and the page.",
          width: 900,
          html: String.raw`<div class="dg-shell" style="--dg-shell-height:520px">
  <nav class="dg-shell__rail" aria-label="Main">
    <span class="dg-skeleton" aria-hidden="true" style="width:44px;height:44px;margin:13px 13px 6px;border-radius:12px"></span>
    <span class="dg-skeleton" aria-hidden="true" style="width:44px;height:44px;margin:0 13px;border-radius:12px"></span>
    <span class="dg-skeleton" aria-hidden="true" style="width:44px;height:44px;margin:0 13px;border-radius:12px"></span>
    <span class="dg-skeleton" aria-hidden="true" style="width:44px;height:44px;margin:0 13px;border-radius:12px"></span>
    <span class="dg-skeleton" aria-hidden="true" style="width:44px;height:44px;margin:auto 13px 0;border-radius:12px"></span>
  </nav>
  <div class="dg-shell__main">
    <header class="dg-shell__header">
      <div class="dg-shell__frame dg-shell__bar">
        <span class="dg-skeleton" aria-hidden="true" style="width:220px;height:14px"></span>
        <span class="dg-skeleton" aria-hidden="true" style="width:88px;height:40px;border-radius:999px"></span>
      </div>
    </header>
    <main class="dg-shell__frame dg-shell__page">
      <span class="dg-skeleton" aria-hidden="true" style="width:240px;height:44px"></span>
      <div style="height:150px;border:1px solid var(--color-border);border-radius:var(--radius-2xl);background:var(--color-bg-surface);box-shadow:var(--shadow-card)"></div>
      <div style="height:120px;border:1px solid var(--color-border);border-radius:var(--radius-2xl);background:var(--color-bg-surface);box-shadow:var(--shadow-card)"></div>
    </main>
  </div>
</div>`,
        },
        {
          name: "Desktop, rail pinned open",
          note: "Keep expanded: the rail takes 256px and the page panel narrows; the frame inside keeps its gutters.",
          width: 900,
          html: String.raw`<div class="dg-shell" style="--dg-shell-height:520px">
  <nav class="dg-shell__rail dg-shell__rail--pinned" aria-label="Main">
    <span style="display:block;margin:18px 16px 8px"><img class="dg-on-light" src="{{logo}}" alt="DATAGs" width="118" height="32"><img class="dg-on-dark" src="{{logo-dark}}" alt="DATAGs" width="118" height="32"></span>
    <span class="dg-skeleton" aria-hidden="true" style="height:44px;margin:0 13px;border-radius:12px"></span>
    <span class="dg-skeleton" aria-hidden="true" style="height:44px;margin:0 13px;border-radius:12px"></span>
    <span class="dg-skeleton" aria-hidden="true" style="height:44px;margin:0 13px;border-radius:12px"></span>
    <span class="dg-skeleton" aria-hidden="true" style="height:44px;margin:auto 13px 0;border-radius:12px"></span>
  </nav>
  <div class="dg-shell__main">
    <header class="dg-shell__header">
      <div class="dg-shell__frame dg-shell__bar">
        <span class="dg-skeleton" aria-hidden="true" style="width:180px;height:14px"></span>
        <span class="dg-skeleton" aria-hidden="true" style="width:88px;height:40px;border-radius:999px"></span>
      </div>
    </header>
    <main class="dg-shell__frame dg-shell__page">
      <span class="dg-skeleton" aria-hidden="true" style="width:200px;height:44px"></span>
      <div style="height:150px;border:1px solid var(--color-border);border-radius:var(--radius-2xl);background:var(--color-bg-surface);box-shadow:var(--shadow-card)"></div>
    </main>
  </div>
</div>`,
        },
        {
          name: "Phone",
          note: "No rail and no panel edge: the page fills the screen, with 16px gutters and the menu button in the bar.",
          width: 375,
          html: String.raw`<div class="dg-shell dg-shell--phone" style="--dg-shell-height:560px">
  <div class="dg-shell__main">
    <header class="dg-shell__header">
      <div class="dg-shell__frame dg-shell__bar">
        <button class="dg-icon-btn dg-icon-btn--glass" type="button" aria-label="Open navigation" aria-haspopup="dialog">{{icon:List}}</button>
        <span class="dg-skeleton" aria-hidden="true" style="width:88px;height:40px;border-radius:999px"></span>
      </div>
    </header>
    <main class="dg-shell__frame dg-shell__page">
      <span class="dg-skeleton" aria-hidden="true" style="width:160px;height:36px"></span>
      <div style="height:180px;border:1px solid var(--color-border);border-radius:var(--radius-2xl);background:var(--color-bg-surface);box-shadow:var(--shadow-card)"></div>
      <div style="height:120px;border:1px solid var(--color-border);border-radius:var(--radius-2xl);background:var(--color-bg-surface);box-shadow:var(--shadow-card)"></div>
    </main>
  </div>
</div>`,
        },
      ],
    },

    /* ------------------------------------------------------------------------------------------------ Page title */
    {
      id: "page-title",
      name: "Page title",
      summary: "The large headline that opens a top-level page, with an optional line above it and one sentence under it.",
      source: "src/components/datags/kpi-section.tsx (PageTitle) · src/pages/MetricView.tsx · src/pages/AskMePage.tsx",
      guidelines: [
        "One per page, as the page's only <h1>. The name is short and plain: Metrics, Report, Assessments.",
        "The sub line says what the page holds in one sentence, under 62 characters a line.",
        "The eyebrow above it is for where you are: the KPI pill (dg-status), a link back to the KPI, then Metric.",
        "An action, when a page needs one, sits on the right at the title's foot and drops under it on phones.",
        "Ask me uses the centred hero version: a greeting, then the headline with its last word in grey.",
      ],
      a11y: ["The browser tab title follows the page: Metrics · Datags.", "The eyebrow's / separator is aria-hidden."],
      stage: "canvas",
      css: String.raw`.dg-page-title { container-type: inline-size; padding-bottom: var(--space-2); color: var(--color-text); font-family: var(--font-sans); }
.dg-page-title__eyebrow { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); margin-bottom: var(--space-3); color: var(--color-text-tertiary); font-size: var(--text-md); }
.dg-page-title__crumb {
  color: var(--color-text-secondary);
  text-decoration: underline;
  text-decoration-color: var(--color-border-strong);
  text-underline-offset: 4px;
  transition: text-decoration-color var(--dur-fast) ease;
}
.dg-page-title__crumb:hover, .dg-page-title__crumb.is-hover { text-decoration-color: var(--color-text); }
.dg-page-title__crumb:focus-visible, .dg-page-title__crumb.is-focus { outline: 2px solid var(--color-focus); outline-offset: 3px; border-radius: 4px; }
.dg-page-title__row { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: var(--space-4) var(--space-6); }
.dg-page-title__text { min-width: 0; }
.dg-page-title__h1 { margin: 0; font-size: 36px; font-weight: 500; line-height: 1.05; letter-spacing: -0.035em; } /* 36px and 52px: no tokens */
.dg-page-title__sub { max-width: 62ch; margin: var(--space-3) 0 0; color: var(--color-text-secondary); font-size: var(--text-lg); line-height: 1.5; }
.dg-page-title__action { display: flex; flex: none; gap: var(--space-2); }

/* Hero: Ask me's greeting */
.dg-page-title--hero { text-align: center; }
.dg-page-title__kicker { margin: 0; color: var(--color-text-secondary); font-size: 18px; line-height: 28px; }
.dg-page-title--hero .dg-page-title__h1 { max-width: 18ch; margin: var(--space-1-5) auto 0; font-size: 30px; line-height: 1.08; }
.dg-page-title__quiet { color: var(--color-text-tertiary); }

@container (min-width: 592px) {
  .dg-page-title__h1 { font-size: 52px; }
  .dg-page-title > :last-child { margin-bottom: var(--space-2); }
  .dg-page-title__kicker { font-size: 20px; }
  .dg-page-title--hero .dg-page-title__h1 { font-size: 36px; }
}
@media (min-height: 800px) { @container (min-width: 592px) { .dg-page-title--hero .dg-page-title__h1 { font-size: var(--text-5xl); } } }
@media (min-height: 900px) { @container (min-width: 592px) { .dg-page-title--hero .dg-page-title__h1 { font-size: 52px; } } }`,
      examples: [
        {
          name: "Default",
          width: 900,
          html: String.raw`<header class="dg-page-title">
  <h1 class="dg-page-title__h1">Metrics</h1>
  <p class="dg-page-title__sub">Every metric behind your KPIs, with its latest value, trend and target.</p>
</header>`,
        },
        {
          name: "With eyebrow",
          note: "A metric's own page: the KPI pill, a link back to the KPI, then where you are.",
          width: 900,
          html: String.raw`<header class="dg-page-title">
  <div class="dg-page-title__eyebrow">
    <span class="dg-status dg-status--accent"><span class="dg-status__dot" aria-hidden="true"></span>KPI RFH</span>
    <a class="dg-page-title__crumb" href="#">Revenue &amp; Financial Health</a>
    <span aria-hidden="true">/</span>
    <span>Metric</span>
  </div>
  <h1 class="dg-page-title__h1">Cash conversion</h1>
  <p class="dg-page-title__sub">How fast stock and credit turn into cash</p>
</header>`,
        },
        {
          name: "With an action",
          note: "PageTitle has no action slot in the prototype yet; this is where one goes.",
          width: 900,
          html: String.raw`<header class="dg-page-title">
  <div class="dg-page-title__row">
    <div class="dg-page-title__text">
      <h1 class="dg-page-title__h1">Assessments</h1>
      <p class="dg-page-title__sub">Every assessment we have run, grouped by KPI.</p>
    </div>
    <div class="dg-page-title__action">
      <button class="dg-btn dg-btn--secondary dg-btn--sm" type="button">{{icon:ArrowClockwise}}Check for new filings</button>
    </div>
  </div>
</header>`,
        },
        {
          name: "Phone",
          note: "36px under 592px of width; the action wraps under the text.",
          width: 358,
          html: String.raw`<header class="dg-page-title">
  <div class="dg-page-title__row">
    <div class="dg-page-title__text">
      <h1 class="dg-page-title__h1">Report</h1>
      <p class="dg-page-title__sub">Your company’s assessment reports.</p>
    </div>
    <div class="dg-page-title__action">
      <button class="dg-btn dg-btn--secondary dg-btn--sm" type="button">{{icon:ArrowClockwise}}Check for new filings</button>
    </div>
  </div>
</header>`,
        },
        {
          name: "Hero, Ask me",
          note: "Grows to 44px and 52px on taller screens.",
          width: 640,
          html: String.raw`<header class="dg-page-title dg-page-title--hero">
  <p class="dg-page-title__kicker">Hey Aditiya</p>
  <h1 class="dg-page-title__h1">Here’s how your company is doing <span class="dg-page-title__quiet">today.</span></h1>
</header>`,
        },
      ],
    },

    /* ------------------------------------------------------------------------------------------------ Phase stepper */
    {
      id: "stepper",
      name: "Phase stepper",
      summary: "Where you are inside a registration phase: the phase name, then three numbered steps joined by a line.",
      source: "src/components/register/stepper.tsx (PhaseStepper) · src/components/register/flow.ts",
      guidelines: [
        "Two phases of three steps each: Verify you’re a director, then Set up your company.",
        "Done steps are violet with a tick, the current one has a violet ring, later ones are grey.",
        "Under 432px of width only the current step keeps its name; the other names stay for screen readers.",
        "It sits above the step's headline, inside the 440px form column.",
      ],
      a11y: [
        "A <nav> named after the phase, an <ol> of steps, and aria-current=\"step\" on the current one.",
        "Each name ends with a hidden (done) or (current), so the state is not colour alone.",
      ],
      stage: "surface",
      css: String.raw`.dg-stepper { container-type: inline-size; font-family: var(--font-sans); }
.dg-stepper__phase { margin: 0; color: var(--color-text-tertiary); font-size: 12.5px; }
.dg-stepper__list { display: flex; align-items: center; gap: var(--space-1-5); margin: var(--space-2-5) 0 0; padding: 0; list-style: none; }
.dg-stepper__step { display: flex; flex: none; align-items: center; gap: var(--space-1-5); min-width: 0; }
.dg-stepper__marker {
  display: grid;
  place-items: center;
  flex: none;
  width: 24px;
  height: 24px;
  border-radius: var(--radius-full);
  background: var(--color-bg-surface);
  box-shadow: inset 0 0 0 1px var(--color-border-strong);
  color: var(--color-text-tertiary);
  font-size: 11.5px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  transition: background-color var(--dur-slow) ease, box-shadow var(--dur-slow) ease, color var(--dur-slow) ease;
}
.dg-stepper__marker .dg-icon { width: 12px; height: 12px; }
.dg-stepper__label { color: var(--color-text-tertiary); font-size: 12.5px; white-space: nowrap; }
.dg-stepper__step.is-done .dg-stepper__marker { background: var(--color-primary); box-shadow: none; color: var(--color-on-primary); }
.dg-stepper__step.is-done .dg-stepper__label { color: var(--color-text-secondary); }
.dg-stepper__step[aria-current="step"] .dg-stepper__marker { box-shadow: inset 0 0 0 1.5px var(--color-primary), 0 0 0 3px var(--color-primary-subtle); color: var(--color-primary); }
.dg-stepper__step[aria-current="step"] .dg-stepper__label { color: var(--color-text); font-weight: 500; }
.dg-stepper__line { flex: 1; min-width: var(--space-3); height: 1px; background: var(--color-border-strong); transition: background-color var(--dur-slow) ease; }
.dg-stepper__line.is-done { background: var(--color-primary-muted); }

@container (max-width: 432px) {
  .dg-stepper__step:not([aria-current="step"]) .dg-stepper__label {
    position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap;
  }
}`,
      examples: [
        {
          name: "First step",
          width: 440,
          html: String.raw`<nav class="dg-stepper" aria-label="Verify you’re a director">
  <p class="dg-stepper__phase">Verify you’re a director</p>
  <ol class="dg-stepper__list">
    <li class="dg-stepper__step" aria-current="step"><span class="dg-stepper__marker">1</span><span class="dg-stepper__label">Find your company<span class="dg-sr-only"> (current)</span></span></li>
    <li class="dg-stepper__line" aria-hidden="true"></li>
    <li class="dg-stepper__step"><span class="dg-stepper__marker">2</span><span class="dg-stepper__label">Pick your name</span></li>
    <li class="dg-stepper__line" aria-hidden="true"></li>
    <li class="dg-stepper__step"><span class="dg-stepper__marker">3</span><span class="dg-stepper__label">Enter the code</span></li>
  </ol>
</nav>`,
        },
        {
          name: "Middle step",
          note: "The line after a done step turns violet.",
          width: 440,
          html: String.raw`<nav class="dg-stepper" aria-label="Verify you’re a director">
  <p class="dg-stepper__phase">Verify you’re a director</p>
  <ol class="dg-stepper__list">
    <li class="dg-stepper__step is-done"><span class="dg-stepper__marker">{{icon:Check:bold}}</span><span class="dg-stepper__label">Find your company<span class="dg-sr-only"> (done)</span></span></li>
    <li class="dg-stepper__line is-done" aria-hidden="true"></li>
    <li class="dg-stepper__step" aria-current="step"><span class="dg-stepper__marker">2</span><span class="dg-stepper__label">Pick your name<span class="dg-sr-only"> (current)</span></span></li>
    <li class="dg-stepper__line" aria-hidden="true"></li>
    <li class="dg-stepper__step"><span class="dg-stepper__marker">3</span><span class="dg-stepper__label">Enter the code</span></li>
  </ol>
</nav>`,
        },
        {
          name: "Last step, second phase",
          width: 440,
          html: String.raw`<nav class="dg-stepper" aria-label="Set up your company">
  <p class="dg-stepper__phase">Set up your company</p>
  <ol class="dg-stepper__list">
    <li class="dg-stepper__step is-done"><span class="dg-stepper__marker">{{icon:Check:bold}}</span><span class="dg-stepper__label">Confirm your company<span class="dg-sr-only"> (done)</span></span></li>
    <li class="dg-stepper__line is-done" aria-hidden="true"></li>
    <li class="dg-stepper__step is-done"><span class="dg-stepper__marker">{{icon:Check:bold}}</span><span class="dg-stepper__label">Business type<span class="dg-sr-only"> (done)</span></span></li>
    <li class="dg-stepper__line is-done" aria-hidden="true"></li>
    <li class="dg-stepper__step" aria-current="step"><span class="dg-stepper__marker">3</span><span class="dg-stepper__label">Documents<span class="dg-sr-only"> (current)</span></span></li>
  </ol>
</nav>`,
        },
        {
          name: "All done",
          note: "Shown for a moment before the next phase or the portal takes over.",
          width: 440,
          html: String.raw`<nav class="dg-stepper" aria-label="Verify you’re a director">
  <p class="dg-stepper__phase">Verify you’re a director</p>
  <ol class="dg-stepper__list">
    <li class="dg-stepper__step is-done"><span class="dg-stepper__marker">{{icon:Check:bold}}</span><span class="dg-stepper__label">Find your company<span class="dg-sr-only"> (done)</span></span></li>
    <li class="dg-stepper__line is-done" aria-hidden="true"></li>
    <li class="dg-stepper__step is-done"><span class="dg-stepper__marker">{{icon:Check:bold}}</span><span class="dg-stepper__label">Pick your name<span class="dg-sr-only"> (done)</span></span></li>
    <li class="dg-stepper__line is-done" aria-hidden="true"></li>
    <li class="dg-stepper__step is-done"><span class="dg-stepper__marker">{{icon:Check:bold}}</span><span class="dg-stepper__label">Enter the code<span class="dg-sr-only"> (done)</span></span></li>
  </ol>
</nav>`,
        },
        {
          name: "Phone",
          note: "Under 432px: three markers, one name.",
          width: 320,
          html: String.raw`<nav class="dg-stepper" aria-label="Verify you’re a director">
  <p class="dg-stepper__phase">Verify you’re a director</p>
  <ol class="dg-stepper__list">
    <li class="dg-stepper__step is-done"><span class="dg-stepper__marker">{{icon:Check:bold}}</span><span class="dg-stepper__label">Find your company<span class="dg-sr-only"> (done)</span></span></li>
    <li class="dg-stepper__line is-done" aria-hidden="true"></li>
    <li class="dg-stepper__step" aria-current="step"><span class="dg-stepper__marker">2</span><span class="dg-stepper__label">Pick your name<span class="dg-sr-only"> (current)</span></span></li>
    <li class="dg-stepper__line" aria-hidden="true"></li>
    <li class="dg-stepper__step"><span class="dg-stepper__marker">3</span><span class="dg-stepper__label">Enter the code</span></li>
  </ol>
</nav>`,
        },
      ],
    },

    /* ------------------------------------------------------------------------------------------------ KPI header */
    {
      id: "kpi-header",
      name: "KPI header",
      summary: "The top of a KPI page: the KPI's name on a soft wash, the KPI switcher and period, and its score, change, peers and status.",
      source: "src/components/datags/kpi/kpi-header.tsx (KpiHeader, KpiSwitcher, DateRangeSelector) · src/config/kpis.ts",
      guidelines: [
        "Only the stats row has loading, empty and error states. The title, switcher and period stay real and usable.",
        "The switcher lists every KPI. Live ones are links, the current one ticked; coming ones are greyed with Soon and can't be chosen.",
        "Custom date ranges aren't built: the period button is disabled and says Soon. There is no open state yet.",
        "The change is coloured by whether it is good for this KPI, not by the arrow. A first run says First run instead.",
        "Composes dg-status (KPI pill, health), dg-change, dg-tag--soon, dg-skeleton and dg-error with dg-retry.",
      ],
      a11y: [
        "The switcher button carries aria-expanded and aria-controls; Escape closes the list and returns focus to the button.",
        "The KPI name is the page's <h1>. Greyed KPIs use aria-disabled=\"true\", and Soon has hidden words: coming soon.",
        "While loading, the stats row is aria-busy with one role=\"status\" label.",
      ],
      stage: "canvas",
      css: String.raw`.dg-kpi-header {
  position: relative;
  overflow: hidden;
  container-type: inline-size;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  background: var(--color-bg-surface);
  box-shadow: var(--shadow-card);
  color: var(--color-text);
  font-family: var(--font-sans);
}
/* Aurora wash and light beams behind the title. Decorative. */
.dg-kpi-header__wash {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    radial-gradient(60% 90% at 0% 0%, color-mix(in oklab, var(--color-wash-1) 75%, transparent), transparent 70%),
    radial-gradient(45% 80% at 100% 0%, color-mix(in oklab, var(--color-wash-2) 60%, transparent), transparent 70%),
    radial-gradient(40% 70% at 75% 100%, color-mix(in oklab, var(--color-wash-3) 45%, transparent), transparent 70%);
}
.dg-kpi-header__wash::after {
  content: "";
  position: absolute;
  inset: 0 0 auto;
  height: 70%;
  opacity: 0.7;
  background-image: repeating-linear-gradient(90deg, var(--color-beam) 0 1px, transparent 1px 6.25%);
  -webkit-mask-image: linear-gradient(to bottom, #000 0%, rgb(0 0 0 / 0.5) 45%, transparent 85%);
  mask-image: linear-gradient(to bottom, #000 0%, rgb(0 0 0 / 0.5) 45%, transparent 85%);
}
.dg-kpi-header__body { position: relative; padding: var(--space-6); }
.dg-kpi-header__top { display: flex; flex-direction: column; gap: var(--space-4); }
.dg-kpi-header__intro { min-width: 0; }
.dg-kpi-header__title { margin: var(--space-3) 0 0; font-size: var(--text-4xl); font-weight: 500; line-height: 1.05; letter-spacing: -0.035em; }
.dg-kpi-header__desc { max-width: 60ch; margin: var(--space-2) 0 0; color: var(--color-text-secondary); font-size: var(--text-lg); line-height: 1.5; }
.dg-kpi-header__controls { display: flex; flex: none; flex-wrap: wrap; align-items: center; gap: var(--space-2); }

/* Stats row: score, change, peers, status */
.dg-kpi-header__stats {
  display: grid;
  gap: var(--space-6);
  margin: 28px 0 0;
  padding: var(--space-5);
  border: 1px solid color-mix(in srgb, var(--color-rim) 90%, transparent);
  border-radius: 16px; /* no 16px radius token */
  background: color-mix(in srgb, var(--color-bg-surface) 75%, transparent);
  box-shadow: inset 0 1px 0 var(--color-rim);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
}
.dg-kpi-header__stats[aria-busy="true"] { box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; }
.dg-kpi-header__stat { display: flex; flex-direction: column; min-width: 0; }
.dg-kpi-header__stats[aria-busy="true"] .dg-kpi-header__stat { gap: var(--space-2); }
.dg-kpi-header__label { color: var(--color-text-tertiary); font-size: var(--text-md); }
.dg-kpi-header__data { margin: var(--space-1-5) 0 0; }
.dg-kpi-header__score { display: inline-flex; align-items: baseline; gap: var(--space-1); }
.dg-kpi-header__figure { font-size: var(--text-5xl); line-height: 1; letter-spacing: var(--tracking-display); font-variant-numeric: tabular-nums; }
.dg-kpi-header__unit { color: var(--color-text-tertiary); font-size: var(--text-base); }
.dg-kpi-header__plain { font-size: 16px; font-weight: 500; font-variant-numeric: tabular-nums; } /* no 16px text token */
.dg-kpi-header__plain--quiet { color: var(--color-text-tertiary); }
.dg-kpi-header__caption { display: block; margin-top: var(--space-1-5); color: var(--color-text-tertiary); font-size: var(--text-sm); }
.dg-kpi-header__plain + .dg-kpi-header__caption { margin-top: 0; }

/* The row's other states */
.dg-kpi-header__state { position: relative; margin-top: 28px; border-radius: 16px; }
.dg-kpi-header__state--error { border: 1px solid var(--color-negative-border); background: color-mix(in srgb, var(--color-bg-surface) 80%, transparent); }
.dg-kpi-header__state--empty { padding: var(--space-5); border: 1px dashed var(--color-border-strong); background: color-mix(in srgb, var(--color-bg-surface) 70%, transparent); }
.dg-kpi-header__state-title { margin: 0; font-size: var(--text-base); font-weight: 500; }
.dg-kpi-header__state-body { margin: 0; color: var(--color-text-tertiary); font-size: var(--text-md); }

@container (min-width: 592px) {
  .dg-kpi-header__body { padding: var(--space-8); }
  .dg-kpi-header__title { font-size: var(--text-5xl); }
  .dg-kpi-header__stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@container (min-width: 720px) {
  .dg-kpi-header__top { flex-direction: row; align-items: flex-start; justify-content: space-between; }
}
@container (min-width: 834px) {
  .dg-kpi-header__stats { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .dg-kpi-header__stats:not([aria-busy="true"]) .dg-kpi-header__stat:not(:last-child) { border-right: 1px solid var(--color-border); }
  .dg-kpi-header__stats:not([aria-busy="true"]) .dg-kpi-header__stat + .dg-kpi-header__stat { padding-left: var(--space-6); }
}

/* KPI switcher */
.dg-kpi-switch { position: relative; font-family: var(--font-sans); }
.dg-kpi-switch__button {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  height: var(--control-md);
  padding: 0 var(--space-3) 0 var(--space-4);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-full);
  background: var(--color-bg-surface);
  color: var(--color-text);
  font-family: var(--font-sans);
  font-size: var(--text-md);
  font-weight: 500;
  cursor: pointer;
  transition: border-color var(--dur-fast) ease;
}
.dg-kpi-switch__button .dg-icon { width: 16px; height: 16px; color: var(--color-text-tertiary); transition: transform var(--dur-fast) ease; }
.dg-kpi-switch__button[aria-expanded="true"] .dg-icon { transform: rotate(180deg); }
.dg-kpi-switch__button:hover, .dg-kpi-switch__button.is-hover { border-color: var(--color-border-hover); }
.dg-kpi-switch__button:focus-visible, .dg-kpi-switch__button.is-focus { outline: 2px solid var(--color-focus); outline-offset: 2px; }
.dg-kpi-switch__list {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  z-index: 40;
  width: 288px;
  padding: var(--space-1-5);
  border: 1px solid var(--color-border);
  border-radius: 16px;
  background: var(--color-bg-surface);
  box-shadow: var(--shadow-float);
}
.dg-kpi-switch__list[hidden] { display: none; }
.dg-kpi-switch__heading { margin: 0; padding: var(--space-2) var(--space-3) var(--space-1); color: var(--color-text-tertiary); font-size: var(--text-sm); }
.dg-kpi-switch__items { display: flex; flex-direction: column; gap: 2px; margin: 0; padding: 0; list-style: none; }
.dg-kpi-switch__item {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  min-height: var(--control-md);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  color: var(--color-text);
  font-size: var(--text-base);
  text-decoration: none;
}
.dg-kpi-switch__item .dg-icon { width: 16px; height: 16px; }
.dg-kpi-switch__item:hover, .dg-kpi-switch__item.is-hover { background: var(--color-bg-sunken); }
.dg-kpi-switch__item:focus-visible, .dg-kpi-switch__item.is-focus { outline: 2px solid var(--color-focus); outline-offset: -2px; }
.dg-kpi-switch__item[aria-current="page"] { background: var(--color-primary-wash); color: var(--color-primary); font-weight: 500; }
.dg-kpi-switch__item[aria-disabled="true"] { background: none; color: var(--color-text-tertiary); cursor: not-allowed; }
.dg-kpi-switch__name { flex: 1; }

/* Period: disabled until custom ranges exist */
.dg-date-range {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  height: var(--control-md);
  padding: 0 var(--space-2) 0 var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  background: var(--color-bg-surface);
  color: var(--color-text-secondary);
  font-family: var(--font-sans);
  font-size: var(--text-md);
  cursor: not-allowed;
}
.dg-date-range > .dg-icon { width: 16px; height: 16px; color: var(--color-text-tertiary); }
.dg-date-range__period { color: var(--color-text); font-weight: 500; }
.dg-date-range__vs { color: var(--color-text-tertiary); }`,
      js: String.raw`root.querySelectorAll(".dg-kpi-switch").forEach((sw) => {
  const btn = sw.querySelector(".dg-kpi-switch__button");
  const list = sw.querySelector(".dg-kpi-switch__list");
  if (!btn || !list) return;
  const set = (open) => { btn.setAttribute("aria-expanded", String(open)); list.hidden = !open; };
  btn.addEventListener("click", () => set(btn.getAttribute("aria-expanded") !== "true"));
  sw.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !list.hidden) { set(false); btn.focus(); }
  });
  document.addEventListener("mousedown", (e) => { if (!sw.contains(e.target)) set(false); });
});`,
      examples: [
        {
          name: "Default",
          note: "Revenue & Financial Health on a wide screen: four stats with rules between them.",
          width: 1000,
          html: String.raw`<section class="dg-kpi-header" aria-labelledby="dg-ex-kh1-title">
  <div class="dg-kpi-header__wash" aria-hidden="true"></div>
  <div class="dg-kpi-header__body">
    <div class="dg-kpi-header__top">
      <div class="dg-kpi-header__intro">
        <span class="dg-status dg-status--accent"><span class="dg-status__dot" aria-hidden="true"></span>KPI RFH</span>
        <h1 class="dg-kpi-header__title" id="dg-ex-kh1-title">Revenue &amp; Financial Health</h1>
        <p class="dg-kpi-header__desc">How well your revenue, margins and cash hold up, scored from your MCA filings.</p>
      </div>
      <div class="dg-kpi-header__controls">
        <div class="dg-kpi-switch">
          <button class="dg-kpi-switch__button" type="button" aria-expanded="false" aria-controls="dg-ex-kh1-list">Switch KPI{{icon:CaretDown}}</button>
          <div class="dg-kpi-switch__list" id="dg-ex-kh1-list" hidden>
            <p class="dg-kpi-switch__heading">KPIs</p>
            <ul class="dg-kpi-switch__items">
              <li><a class="dg-kpi-switch__item" href="#" aria-current="page"><span class="dg-kpi-switch__name">Revenue &amp; Financial Health</span>{{icon:Check}}</a></li>
              <li><a class="dg-kpi-switch__item" href="#"><span class="dg-kpi-switch__name">Talent Pool</span></a></li>
              <li><span class="dg-kpi-switch__item" aria-disabled="true"><span class="dg-kpi-switch__name">Customer Growth</span><span class="dg-tag dg-tag--soon">Soon<span class="dg-sr-only">, coming soon</span></span></span></li>
              <li><span class="dg-kpi-switch__item" aria-disabled="true"><span class="dg-kpi-switch__name">Retention</span><span class="dg-tag dg-tag--soon">Soon<span class="dg-sr-only">, coming soon</span></span></span></li>
              <li><span class="dg-kpi-switch__item" aria-disabled="true"><span class="dg-kpi-switch__name">Unit Economics</span><span class="dg-tag dg-tag--soon">Soon<span class="dg-sr-only">, coming soon</span></span></span></li>
              <li><span class="dg-kpi-switch__item" aria-disabled="true"><span class="dg-kpi-switch__name">Operational Efficiency</span><span class="dg-tag dg-tag--soon">Soon<span class="dg-sr-only">, coming soon</span></span></span></li>
              <li><span class="dg-kpi-switch__item" aria-disabled="true"><span class="dg-kpi-switch__name">Product Engagement</span><span class="dg-tag dg-tag--soon">Soon<span class="dg-sr-only">, coming soon</span></span></span></li>
            </ul>
          </div>
        </div>
        <button class="dg-date-range" type="button" disabled title="Custom date ranges are coming soon">{{icon:CalendarBlank}}<span class="dg-date-range__period">FY 2024-25</span><span class="dg-date-range__vs">vs FY 2023-24</span><span class="dg-tag dg-tag--soon">Soon<span class="dg-sr-only">, coming soon</span></span></button>
      </div>
    </div>
    <dl class="dg-kpi-header__stats">
      <div class="dg-kpi-header__stat">
        <dt class="dg-kpi-header__label">Score</dt>
        <dd class="dg-kpi-header__data">
          <span class="dg-kpi-header__score"><span class="dg-kpi-header__figure">77</span><span class="dg-kpi-header__unit">/100</span></span>
          <span class="dg-kpi-header__caption">Target 80 · Strong · 3 points to go</span>
        </dd>
      </div>
      <div class="dg-kpi-header__stat">
        <dt class="dg-kpi-header__label">Change</dt>
        <dd class="dg-kpi-header__data"><span class="dg-change dg-change--good dg-change--lg"><span class="dg-change__value"><span class="dg-change__glyph" aria-hidden="true">▲</span><span class="dg-sr-only">Up </span>+35 pts</span> <span class="dg-change__vs">vs FY 2023-24</span></span></dd>
      </div>
      <div class="dg-kpi-header__stat">
        <dt class="dg-kpi-header__label">Ahead of</dt>
        <dd class="dg-kpi-header__data"><span class="dg-kpi-header__plain">92%</span><span class="dg-kpi-header__caption">of 83 similar companies</span></dd>
      </div>
      <div class="dg-kpi-header__stat">
        <dt class="dg-kpi-header__label">Status</dt>
        <dd class="dg-kpi-header__data"><span class="dg-status dg-status--healthy"><span class="dg-status__dot" aria-hidden="true"></span>Healthy</span><span class="dg-kpi-header__caption">As of 06 Nov 2026</span></dd>
      </div>
    </dl>
  </div>
</section>`,
        },
        {
          name: "Switcher open",
          note: "The list in place under its button. Click outside or press Escape to close.",
          width: 340,
          html: String.raw`<div class="dg-kpi-switch" style="height:420px">
  <button class="dg-kpi-switch__button" type="button" aria-expanded="true" aria-controls="dg-ex-kh2-list">Switch KPI{{icon:CaretDown}}</button>
  <div class="dg-kpi-switch__list" id="dg-ex-kh2-list">
    <p class="dg-kpi-switch__heading">KPIs</p>
    <ul class="dg-kpi-switch__items">
      <li><a class="dg-kpi-switch__item" href="#" aria-current="page"><span class="dg-kpi-switch__name">Revenue &amp; Financial Health</span>{{icon:Check}}</a></li>
      <li><a class="dg-kpi-switch__item is-hover" href="#"><span class="dg-kpi-switch__name">Talent Pool</span></a></li>
      <li><span class="dg-kpi-switch__item" aria-disabled="true"><span class="dg-kpi-switch__name">Customer Growth</span><span class="dg-tag dg-tag--soon">Soon<span class="dg-sr-only">, coming soon</span></span></span></li>
      <li><span class="dg-kpi-switch__item" aria-disabled="true"><span class="dg-kpi-switch__name">Retention</span><span class="dg-tag dg-tag--soon">Soon<span class="dg-sr-only">, coming soon</span></span></span></li>
      <li><span class="dg-kpi-switch__item" aria-disabled="true"><span class="dg-kpi-switch__name">Unit Economics</span><span class="dg-tag dg-tag--soon">Soon<span class="dg-sr-only">, coming soon</span></span></span></li>
      <li><span class="dg-kpi-switch__item" aria-disabled="true"><span class="dg-kpi-switch__name">Operational Efficiency</span><span class="dg-tag dg-tag--soon">Soon<span class="dg-sr-only">, coming soon</span></span></span></li>
      <li><span class="dg-kpi-switch__item" aria-disabled="true"><span class="dg-kpi-switch__name">Product Engagement</span><span class="dg-tag dg-tag--soon">Soon<span class="dg-sr-only">, coming soon</span></span></span></li>
    </ul>
  </div>
</div>`,
        },
        { name: "Switcher, hover", pin: "is-hover", html: String.raw`<button class="dg-kpi-switch__button" type="button" aria-expanded="false">Switch KPI{{icon:CaretDown}}</button>` },
        { name: "Switcher, focus", pin: "is-focus", note: "Keyboard focus only (:focus-visible).", html: String.raw`<button class="dg-kpi-switch__button" type="button" aria-expanded="false">Switch KPI{{icon:CaretDown}}</button>` },
        {
          name: "Period, disabled",
          note: "The only state today: custom date ranges are coming soon.",
          html: String.raw`<button class="dg-date-range" type="button" disabled title="Custom date ranges are coming soon">{{icon:CalendarBlank}}<span class="dg-date-range__period">FY 2024-25</span><span class="dg-date-range__vs">vs FY 2023-24</span><span class="dg-tag dg-tag--soon">Soon<span class="dg-sr-only">, coming soon</span></span></button>`,
        },
        {
          name: "Change, first run",
          note: "A KPI's first assessment has nothing earlier to compare with.",
          width: 260,
          html: String.raw`<dl class="dg-kpi-header__stats">
  <div class="dg-kpi-header__stat">
    <dt class="dg-kpi-header__label">Change</dt>
    <dd class="dg-kpi-header__data"><span class="dg-kpi-header__plain dg-kpi-header__plain--quiet">First run</span><span class="dg-kpi-header__caption">Nothing earlier to compare with</span></dd>
  </div>
</dl>`,
        },
        {
          name: "Stats loading",
          note: "Only the row loads; the title and controls above it stay real (shown in Default).",
          width: 1000,
          html: String.raw`<section class="dg-kpi-header" aria-labelledby="dg-ex-kh3-title">
  <div class="dg-kpi-header__wash" aria-hidden="true"></div>
  <div class="dg-kpi-header__body">
    <span class="dg-status dg-status--accent"><span class="dg-status__dot" aria-hidden="true"></span>KPI RFH</span>
    <h1 class="dg-kpi-header__title" id="dg-ex-kh3-title">Revenue &amp; Financial Health</h1>
    <div class="dg-kpi-header__stats" aria-busy="true">
      <span class="dg-sr-only" role="status">Loading Revenue &amp; Financial Health score</span>
      <div class="dg-kpi-header__stat"><span class="dg-skeleton" aria-hidden="true" style="width:56px;height:12px"></span><span class="dg-skeleton" aria-hidden="true" style="width:80px;height:40px"></span><span class="dg-skeleton" aria-hidden="true" style="width:112px;height:10px"></span></div>
      <div class="dg-kpi-header__stat"><span class="dg-skeleton" aria-hidden="true" style="width:56px;height:12px"></span><span class="dg-skeleton" aria-hidden="true" style="width:96px;height:20px"></span><span class="dg-skeleton" aria-hidden="true" style="width:112px;height:10px"></span></div>
      <div class="dg-kpi-header__stat"><span class="dg-skeleton" aria-hidden="true" style="width:56px;height:12px"></span><span class="dg-skeleton" aria-hidden="true" style="width:96px;height:20px"></span><span class="dg-skeleton" aria-hidden="true" style="width:112px;height:10px"></span></div>
      <div class="dg-kpi-header__stat"><span class="dg-skeleton" aria-hidden="true" style="width:56px;height:12px"></span><span class="dg-skeleton" aria-hidden="true" style="width:96px;height:20px"></span><span class="dg-skeleton" aria-hidden="true" style="width:112px;height:10px"></span></div>
    </div>
  </div>
</section>`,
        },
        {
          name: "Stats error",
          width: 1000,
          html: String.raw`<section class="dg-kpi-header" aria-labelledby="dg-ex-kh4-title">
  <div class="dg-kpi-header__wash" aria-hidden="true"></div>
  <div class="dg-kpi-header__body">
    <span class="dg-status dg-status--accent"><span class="dg-status__dot" aria-hidden="true"></span>KPI RFH</span>
    <h1 class="dg-kpi-header__title" id="dg-ex-kh4-title">Revenue &amp; Financial Health</h1>
    <div class="dg-kpi-header__state dg-kpi-header__state--error">
      <div class="dg-error dg-error--compact" role="alert">
        <span class="dg-error__icon" aria-hidden="true">{{icon:WarningCircle}}</span>
        <p class="dg-error__title">Couldn’t load this KPI’s score</p>
        <p class="dg-error__body">The scoring service didn’t respond. Your filings are safe.</p>
        <div class="dg-error__action"><button class="dg-retry" type="button">{{icon:ArrowClockwise}}Retry</button></div>
      </div>
    </div>
  </div>
</section>`,
        },
        {
          name: "Not scored yet",
          width: 1000,
          html: String.raw`<section class="dg-kpi-header" aria-labelledby="dg-ex-kh5-title">
  <div class="dg-kpi-header__wash" aria-hidden="true"></div>
  <div class="dg-kpi-header__body">
    <span class="dg-status dg-status--accent"><span class="dg-status__dot" aria-hidden="true"></span>KPI RFH</span>
    <h1 class="dg-kpi-header__title" id="dg-ex-kh5-title">Revenue &amp; Financial Health</h1>
    <div class="dg-kpi-header__state dg-kpi-header__state--empty">
      <p class="dg-kpi-header__state-title">Not scored yet</p>
      <p class="dg-kpi-header__state-body">Upload at least one year of MCA filings and we’ll score this KPI.</p>
    </div>
  </div>
</section>`,
        },
        {
          name: "Phone",
          note: "Talent Pool under 592px: one column, the controls under the title.",
          width: 358,
          html: String.raw`<section class="dg-kpi-header" aria-labelledby="dg-ex-kh6-title">
  <div class="dg-kpi-header__wash" aria-hidden="true"></div>
  <div class="dg-kpi-header__body">
    <div class="dg-kpi-header__top">
      <div class="dg-kpi-header__intro">
        <span class="dg-status dg-status--accent"><span class="dg-status__dot" aria-hidden="true"></span>KPI TP</span>
        <h1 class="dg-kpi-header__title" id="dg-ex-kh6-title">Talent Pool</h1>
        <p class="dg-kpi-header__desc">Whether the founders and team have the skills the company needs, and whether people stay.</p>
      </div>
      <div class="dg-kpi-header__controls">
        <div class="dg-kpi-switch"><button class="dg-kpi-switch__button" type="button" aria-expanded="false">Switch KPI{{icon:CaretDown}}</button></div>
        <button class="dg-date-range" type="button" disabled title="Custom date ranges are coming soon">{{icon:CalendarBlank}}<span class="dg-date-range__period">FY 2024-25</span><span class="dg-tag dg-tag--soon">Soon<span class="dg-sr-only">, coming soon</span></span></button>
      </div>
    </div>
    <dl class="dg-kpi-header__stats">
      <div class="dg-kpi-header__stat">
        <dt class="dg-kpi-header__label">Score</dt>
        <dd class="dg-kpi-header__data"><span class="dg-kpi-header__score"><span class="dg-kpi-header__figure">67</span><span class="dg-kpi-header__unit">/100</span></span><span class="dg-kpi-header__caption">Target 80 · Strong · 13 points to go</span></dd>
      </div>
      <div class="dg-kpi-header__stat">
        <dt class="dg-kpi-header__label">Change</dt>
        <dd class="dg-kpi-header__data"><span class="dg-change dg-change--bad dg-change--lg"><span class="dg-change__value"><span class="dg-change__glyph" aria-hidden="true">▼</span><span class="dg-sr-only">Down </span>−5 pts</span> <span class="dg-change__vs">vs FY 2023-24</span></span></dd>
      </div>
      <div class="dg-kpi-header__stat">
        <dt class="dg-kpi-header__label">Ahead of</dt>
        <dd class="dg-kpi-header__data"><span class="dg-kpi-header__plain">58%</span><span class="dg-kpi-header__caption">of 64 similar companies</span></dd>
      </div>
      <div class="dg-kpi-header__stat">
        <dt class="dg-kpi-header__label">Status</dt>
        <dd class="dg-kpi-header__data"><span class="dg-status dg-status--healthy"><span class="dg-status__dot" aria-hidden="true"></span>Healthy</span><span class="dg-kpi-header__caption">As of 06 Nov 2026</span></dd>
      </div>
    </dl>
  </div>
</section>`,
        },
      ],
    },

    /* ------------------------------------------------------------------------------------------------ Company profile */
    {
      id: "company-profile",
      name: "Company profile",
      summary: "The top of the Company page: a cover, the company's monogram and name, its CIN, and the record MCA holds.",
      source: "src/components/datags/company/profile.tsx (CompanyProfileCard) · src/data/kpi-pages.ts",
      guidelines: [
        "Every value comes from the MCA record and can't be edited here; the note under Company record says so.",
        "The CIN chip is Actions › Copy chip on white (add dg-company__cin). It confirms with a green tick for 1.6 seconds.",
        "One primary action, Download record. Add documents jumps to the Documents card below; the ⋯ button opens Navigation › Menu.",
        "A field MCA hasn't filed reads Not on file in grey, never a blank or a dash.",
        "Loading and error states aren't in the prototype yet; they follow the shared ones (dg-skeleton, dg-error).",
      ],
      a11y: [
        "An <article> named by the company's <h1>. The cover and the monogram are decorative (aria-hidden).",
        "The verified seal has hidden words, Verified with MCA. Links to MCA say (opens in a new tab).",
        "Read more is a button with aria-expanded and aria-controls.",
      ],
      stage: "canvas",
      css: String.raw`.dg-company {
  overflow: hidden;
  container-type: inline-size;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  background: var(--color-bg-surface);
  box-shadow: var(--shadow-card);
  color: var(--color-text);
  font-family: var(--font-sans);
}

/* Cover: aurora wash, light beams, a dot grid and two glossy orbs. Decorative. */
.dg-company__cover {
  position: relative;
  height: 144px;
  overflow: hidden;
  background:
    linear-gradient(to top, color-mix(in srgb, var(--color-bg-surface) 60%, transparent), transparent 56px),
    radial-gradient(55% 95% at 10% 15%, var(--color-wash-1), transparent 70%),
    radial-gradient(45% 80% at 46% 115%, var(--color-wash-4), transparent 70%),
    radial-gradient(40% 85% at 84% -5%, var(--color-wash-2), transparent 70%),
    radial-gradient(35% 70% at 100% 100%, var(--color-wash-3), transparent 72%),
    linear-gradient(180deg, var(--color-primary-wash), var(--color-bg-panel)); /* app: #f3f1ff to #fbfaff */
}
.dg-company__cover::before {
  content: "";
  position: absolute;
  inset: 0;
  opacity: 0.8;
  background-image: repeating-linear-gradient(90deg, var(--color-beam) 0 1px, transparent 1px 6.25%);
  -webkit-mask-image: linear-gradient(to bottom, #000 0%, rgb(0 0 0 / 0.5) 45%, transparent 85%);
  mask-image: linear-gradient(to bottom, #000 0%, rgb(0 0 0 / 0.5) 45%, transparent 85%);
}
.dg-company__cover::after {
  content: "";
  position: absolute;
  inset: 0;
  opacity: 0.7;
  background-image: radial-gradient(var(--color-border-strong) 1px, transparent 1.3px); /* app: plot dot #d6d4de */
  background-size: 14px 14px;
  -webkit-mask-image: linear-gradient(90deg, transparent 30%, #000 78%);
  mask-image: linear-gradient(90deg, transparent 30%, #000 78%);
}
.dg-company__orb {
  position: absolute;
  z-index: 1;
  border-radius: var(--radius-full);
  background:
    radial-gradient(circle at 34% 28%, rgb(255 255 255 / 0.95) 0 9%, rgb(255 255 255 / 0) 34%),
    radial-gradient(circle at 70% 78%, rgb(255 190 160 / 0.9) 0 14%, rgb(255 190 160 / 0) 46%),
    conic-gradient(from 210deg at 50% 50%, #7d6bff, #b38cff, #ff9fcf, #ffc2a0, #9dc4ff, #7d6bff); /* the orb's own hues: no tokens */
  box-shadow: inset 0 -10px 22px rgb(70 45 190 / 0.35), inset 0 8px 14px rgb(255 255 255 / 0.65), 0 22px 44px -16px rgb(110 80 230 / 0.55);
}
.dg-company__orb--lg { top: -112px; right: -80px; width: 280px; height: 280px; }
.dg-company__orb--sm { top: 46%; right: 34%; width: 48px; height: 48px; opacity: 0.9; }

/* Identity: monogram, name, CIN, actions */
.dg-company__identity { display: flex; flex-direction: column; gap: var(--space-5); padding: 0 var(--space-5) 28px; }
.dg-company__logo { position: relative; z-index: 2; flex: none; width: fit-content; margin-top: -48px; }
.dg-company__logo-frame {
  display: grid;
  place-items: center;
  width: 96px;
  height: 96px;
  padding: var(--space-1-5);
  border-radius: var(--radius-3xl);
  background: var(--color-bg-surface);
  box-shadow: 0 0 0 1px var(--color-border), var(--shadow-card);
}
.dg-company__mark {
  position: relative;
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  overflow: hidden;
  border-radius: 22px;
  background: var(--color-action);
  color: var(--color-on-action);
  font-size: 42px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.05em;
}
.dg-company__mark::before {
  content: "";
  position: absolute;
  inset: 0;
  background:
    radial-gradient(90% 70% at 30% 110%, color-mix(in oklab, var(--color-primary) 65%, transparent), transparent 70%),
    radial-gradient(60% 50% at 90% 0%, color-mix(in oklab, var(--color-wash-2) 35%, transparent), transparent 70%);
}
.dg-company__letter { position: relative; }
.dg-company__seal {
  position: absolute;
  right: -4px;
  bottom: -4px;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: var(--radius-full);
  background: var(--color-bg-surface);
  box-shadow: var(--shadow-float);
  color: var(--color-primary);
}
.dg-company__seal .dg-icon { width: 28px; height: 28px; }
.dg-company__main { flex: 1; min-width: 0; }
.dg-company__name { margin: 0; font-size: 28px; font-weight: 500; line-height: 1.1; letter-spacing: var(--tracking-tighter); } /* 28px and 34px: no tokens */
.dg-company__summary { max-width: 60ch; margin: var(--space-2) 0 0; color: var(--color-text-secondary); font-size: var(--text-lg); line-height: 1.5; }
.dg-company__meta { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); margin-top: var(--space-4); }
.dg-company__synced { display: inline-flex; align-items: center; gap: var(--space-1-5); color: var(--color-text-tertiary); font-size: var(--text-sm); }
.dg-company__synced .dg-icon { width: 14px; height: 14px; color: var(--color-primary); }
.dg-company__actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }
.dg-company__actions .dg-btn { flex: 1; padding: 0 var(--space-4); }
.dg-company__actions .dg-icon-btn .dg-icon { width: 20px; height: 20px; }

/* The CIN chip on white */
.dg-company__cin.dg-copy-chip { border-color: var(--color-border); background: var(--color-bg-surface); box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; }
.dg-company__cin.dg-copy-chip:hover, .dg-company__cin.dg-copy-chip.is-hover { border-color: var(--color-border-input-hover); }
.dg-company__cin.dg-copy-chip:active, .dg-company__cin.dg-copy-chip.is-active { transform: scale(0.98); }
.dg-company__cin .dg-copy-chip__copy { color: var(--color-text-tertiary); }

/* Company record */
.dg-company__record { padding: 28px var(--space-5); border-top: 1px solid var(--color-border); }
.dg-company__record-head { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: var(--space-3); }
.dg-company__h2 { margin: 0; font-size: var(--text-2xl); font-weight: 500; letter-spacing: var(--tracking-tight); }
.dg-company__note { margin: var(--space-1) 0 0; color: var(--color-text-tertiary); font-size: var(--text-md); }
.dg-company__body { display: grid; gap: var(--space-10); margin-top: var(--space-6); padding-top: var(--space-6); border-top: 1px solid var(--color-border); }
.dg-company__h3 { margin: 0; font-size: var(--text-lg); font-weight: 500; }
.dg-company__about { display: flex; flex-direction: column; gap: var(--space-3-5); max-width: 64ch; margin-top: var(--space-3); color: var(--color-text-secondary); font-size: var(--text-lg); line-height: 1.65; }
.dg-company__about p { margin: 0; }
.dg-company__h4 { margin: 0; color: var(--color-text-tertiary); font-size: var(--text-md); font-weight: 400; }
.dg-company__offers { display: flex; flex-wrap: wrap; gap: var(--space-2); margin: var(--space-2) 0 0; padding: 0; list-style: none; }
.dg-company__offer { padding: var(--space-1) var(--space-3); border-radius: var(--radius-full); background: var(--color-bg-surface); box-shadow: 0 0 0 1px var(--color-border); color: var(--color-text); font-size: var(--text-md); font-weight: 500; line-height: 1.5; }
.dg-company__more {
  margin-top: var(--space-4);
  padding: 0;
  border: 0;
  background: none;
  color: var(--color-text);
  font: 500 var(--text-md) / 1.5 var(--font-sans);
  text-decoration: underline;
  text-decoration-color: var(--color-border-strong);
  text-underline-offset: 5px;
  cursor: pointer;
  transition: text-decoration-color var(--dur-fast) ease;
}
.dg-company__more:hover, .dg-company__more.is-hover { text-decoration-color: var(--color-text); }
.dg-company__more:focus-visible, .dg-company__more.is-focus { outline: 2px solid var(--color-focus); outline-offset: 3px; border-radius: 4px; }

.dg-company__facts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-6) var(--space-8); margin: 0; }
.dg-company__fact { min-width: 0; }
.dg-company__fact--wide { grid-column: span 2; }
.dg-company__label { color: var(--color-text-tertiary); font-size: var(--text-md); }
.dg-company__value { margin: var(--space-1-5) 0 0; font-size: var(--text-lg); font-weight: 500; line-height: 1.375; }
.dg-company__value--missing { color: var(--color-text-tertiary); font-weight: 400; }
.dg-company__aside { display: block; margin-top: 2px; color: var(--color-text-tertiary); font-size: var(--text-sm); font-weight: 400; }
.dg-company__with-icon { display: inline-flex; align-items: center; gap: var(--space-2); }
.dg-company__with-icon--top { display: flex; align-items: flex-start; }
.dg-company__with-icon--top > .dg-icon { width: 16px; height: 16px; margin-top: 2px; color: var(--color-text-tertiary); }
.dg-company__flag { flex: none; width: 18px; height: 12px; overflow: hidden; border-radius: var(--radius-2xs); box-shadow: 0 0 0 1px rgb(var(--rgb-ink) / 0.1); }
.dg-company__ext {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1-5);
  color: inherit;
  text-decoration: underline;
  text-decoration-color: var(--color-border-strong);
  text-underline-offset: 5px;
  transition: text-decoration-color var(--dur-fast) ease;
}
.dg-company__ext .dg-icon { width: 14px; height: 14px; }
.dg-company__ext:hover, .dg-company__ext.is-hover { text-decoration-color: var(--color-text); }
.dg-company__ext:focus-visible, .dg-company__ext.is-focus { outline: 2px solid var(--color-focus); outline-offset: 3px; border-radius: 4px; }

/* The CIN, decoded */
.dg-company__cin-box { margin-top: var(--space-8); padding: var(--space-4); border-radius: var(--radius-xl); background: var(--color-bg-panel); box-shadow: 0 0 0 1px var(--color-border); }
.dg-company__cin-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--space-2); }
.dg-company__cin-title { margin: 0; font-size: var(--text-md); font-weight: 500; }
.dg-company__cin-code { color: var(--color-text-tertiary); font-size: var(--text-sm); font-variant-numeric: tabular-nums; }
.dg-company__parts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-2); margin: var(--space-3) 0 0; padding: 0; list-style: none; }
.dg-company__part { padding: var(--space-2-5) var(--space-3); border-radius: var(--radius-md); background: var(--color-bg-surface); box-shadow: 0 0 0 1px var(--color-border); }
.dg-company__part-code { display: block; font-size: var(--text-lg); font-weight: 500; letter-spacing: 0.04em; font-variant-numeric: tabular-nums; }
.dg-company__part-label { display: block; margin-top: 2px; color: var(--color-text-tertiary); font-size: var(--text-xs); line-height: 1.25; }

@container (min-width: 448px) {
  .dg-company__parts { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@container (min-width: 592px) {
  .dg-company__cover { height: 208px; }
  .dg-company__orb--lg { top: -128px; right: -40px; width: 380px; height: 380px; }
  .dg-company__orb--sm { right: 38%; width: 72px; height: 72px; }
  .dg-company__identity { padding: 0 var(--space-8) 28px; }
  .dg-company__logo { margin-top: -64px; }
  .dg-company__logo-frame { width: 124px; height: 124px; border-radius: 34px; }
  .dg-company__mark { border-radius: var(--radius-3xl); font-size: 54px; }
  .dg-company__seal { width: var(--control-md); height: var(--control-md); }
  .dg-company__seal .dg-icon { width: 32px; height: 32px; }
  .dg-company__name { font-size: 34px; }
  .dg-company__actions .dg-btn { flex: none; }
  .dg-company__record { padding: var(--space-8); }
  .dg-company__cin-box { padding: var(--space-5); }
}
@container (min-width: 834px) {
  .dg-company__identity { flex-direction: row; align-items: flex-start; gap: var(--space-6); }
  .dg-company__main, .dg-company__actions { padding-top: var(--space-5); }
  .dg-company__body { grid-template-columns: minmax(0, 1fr) minmax(0, 420px); gap: var(--space-14); }
  .dg-company__parts { grid-template-columns: repeat(6, minmax(0, 1fr)); }
}`,
      js: String.raw`root.querySelectorAll(".dg-company__more").forEach((btn) => {
  const more = root.querySelector("#" + btn.getAttribute("aria-controls"));
  if (!more) return;
  btn.addEventListener("click", () => {
    const open = btn.getAttribute("aria-expanded") !== "true";
    btn.setAttribute("aria-expanded", String(open));
    more.hidden = !open;
    btn.textContent = open ? "Show less" : "Read more";
  });
});`,
      examples: [
        {
          name: "Cover and identity",
          note: "From 834px of width the name and the actions sit beside the monogram.",
          width: 1000,
          html: String.raw`<article class="dg-company" aria-labelledby="dg-ex-cp1-name">
  <div class="dg-company__cover" aria-hidden="true">
    <span class="dg-company__orb dg-company__orb--lg"></span>
    <span class="dg-company__orb dg-company__orb--sm"></span>
  </div>
  <div class="dg-company__identity">
    <div class="dg-company__logo">
      <div class="dg-company__logo-frame"><div class="dg-company__mark" aria-hidden="true"><span class="dg-company__letter">S</span></div></div>
      <span class="dg-company__seal" title="Verified with MCA">{{icon:SealCheck:fill}}<span class="dg-sr-only">Verified with MCA</span></span>
    </div>
    <div class="dg-company__main">
      <h1 class="dg-company__name" id="dg-ex-cp1-name">Samparkisu Private Limited</h1>
      <p class="dg-company__summary">An edtech services company working with schools, registered in Karnataka.</p>
      <div class="dg-company__meta">
        <button class="dg-copy-chip dg-company__cin" type="button" data-copy="U80100KA2021PTC154319" aria-label="Copy CIN U80100KA2021PTC154319">
          <span class="dg-copy-chip__label">CIN</span>
          <span class="dg-copy-chip__value">U80100KA2021PTC154319</span>
          <span class="dg-copy-chip__copy">{{icon:CopySimple}}</span>
          <span class="dg-copy-chip__done">{{icon:Check}}</span>
          <span class="dg-sr-only" aria-live="polite"></span>
        </button>
        <span class="dg-company__synced">{{icon:SealCheck:fill}}Synced from MCA · 06 Nov 2026</span>
      </div>
    </div>
    <div class="dg-company__actions">
      <button class="dg-icon-btn" type="button" aria-label="More actions" title="More actions" aria-haspopup="menu" aria-expanded="false">{{icon:DotsThree:bold}}</button>
      <a class="dg-btn dg-btn--secondary dg-btn--sm" href="#documents">{{icon:UploadSimple}}Add documents</a>
      <button class="dg-btn dg-btn--primary dg-btn--sm" type="button">{{icon:DownloadSimple}}Download record</button>
    </div>
  </div>
</article>`,
        },
        {
          name: "Company record",
          note: "About beside the facts from 834px, then the CIN in its six parts.",
          width: 1000,
          html: String.raw`<article class="dg-company" aria-labelledby="dg-ex-cp2-title">
  <section class="dg-company__record" aria-labelledby="dg-ex-cp2-title" style="border-top:0">
    <div class="dg-company__record-head">
      <div>
        <h2 class="dg-company__h2" id="dg-ex-cp2-title">Company record</h2>
        <p class="dg-company__note">What MCA has on file. Read-only; contact support if anything is wrong.</p>
      </div>
      <span class="dg-status dg-status--accent"><span class="dg-status__dot" aria-hidden="true"></span>Verified with MCA</span>
    </div>
    <div class="dg-company__body">
      <div>
        <h3 class="dg-company__h3">About</h3>
        <div class="dg-company__about">
          <p>Samparkisu Private Limited is a private limited company, incorporated in Karnataka on 11 December 2021. It sells learning services to schools and other organisations.</p>
          <div>
            <h4 class="dg-company__h4">What it sells</h4>
            <ul class="dg-company__offers">
              <li class="dg-company__offer">Paid schools</li>
              <li class="dg-company__offer">Online classes</li>
              <li class="dg-company__offer">Learning kits</li>
              <li class="dg-company__offer">Teacher training</li>
              <li class="dg-company__offer">CSR-funded placements</li>
            </ul>
          </div>
          <div id="dg-ex-cp2-more" hidden>
            <p>In FY 2024-25 it reported revenue of ₹9.93 lakh, up 68.3% on the year before, and an operating profit of ₹36,500.</p>
          </div>
        </div>
        <button class="dg-company__more" type="button" aria-expanded="false" aria-controls="dg-ex-cp2-more">Read more</button>
      </div>
      <dl class="dg-company__facts">
        <div class="dg-company__fact">
          <dt class="dg-company__label">Location</dt>
          <dd class="dg-company__value"><span class="dg-company__with-icon"><svg class="dg-company__flag" viewBox="0 0 18 12" aria-hidden="true"><rect width="18" height="4" fill="#FF9933"/><rect y="4" width="18" height="4" fill="#FFFFFF"/><rect y="8" width="18" height="4" fill="#138808"/><circle cx="9" cy="6" r="1.45" fill="none" stroke="#000080" stroke-width="0.45"/></svg>Karnataka, IN</span></dd>
        </div>
        <div class="dg-company__fact">
          <dt class="dg-company__label">Incorporated</dt>
          <dd class="dg-company__value"><span class="dg-tabular">11 Dec 2021</span><span class="dg-company__aside">5 years ago</span></dd>
        </div>
        <div class="dg-company__fact"><dt class="dg-company__label">Legal form</dt><dd class="dg-company__value">Private limited</dd></div>
        <div class="dg-company__fact"><dt class="dg-company__label">Paid-up capital</dt><dd class="dg-company__value dg-tabular">₹1,00,000</dd></div>
        <div class="dg-company__fact"><dt class="dg-company__label">Industry</dt><dd class="dg-company__value">Education</dd></div>
        <div class="dg-company__fact"><dt class="dg-company__label">Sells to</dt><dd class="dg-company__value">Schools and organisations (B2B)</dd></div>
        <div class="dg-company__fact dg-company__fact--wide">
          <dt class="dg-company__label">Registered office</dt>
          <dd class="dg-company__value"><span class="dg-company__with-icon dg-company__with-icon--top">{{icon:MapPin}}<span>6th Main Road, JCSTM Block, Kuvempu Nagar, J T Extension</span></span></dd>
        </div>
        <div class="dg-company__fact dg-company__fact--wide">
          <dt class="dg-company__label">Source</dt>
          <dd class="dg-company__value"><a class="dg-company__ext" href="https://www.mca.gov.in" target="_blank" rel="noreferrer">Ministry of Corporate Affairs{{icon:ArrowUpRight}}<span class="dg-sr-only"> (opens in a new tab)</span></a></dd>
        </div>
      </dl>
    </div>
    <div class="dg-company__cin-box">
      <div class="dg-company__cin-head">
        <h3 class="dg-company__cin-title">Your CIN, decoded</h3>
        <span class="dg-company__cin-code">U80100KA2021PTC154319</span>
      </div>
      <ol class="dg-company__parts">
        <li class="dg-company__part"><span class="dg-company__part-code">U</span><span class="dg-company__part-label">Unlisted</span></li>
        <li class="dg-company__part"><span class="dg-company__part-code">80100</span><span class="dg-company__part-label">Industry code · education</span></li>
        <li class="dg-company__part"><span class="dg-company__part-code">KA</span><span class="dg-company__part-label">Karnataka</span></li>
        <li class="dg-company__part"><span class="dg-company__part-code">2021</span><span class="dg-company__part-label">Year incorporated</span></li>
        <li class="dg-company__part"><span class="dg-company__part-code">PTC</span><span class="dg-company__part-label">Private limited</span></li>
        <li class="dg-company__part"><span class="dg-company__part-code">154319</span><span class="dg-company__part-label">Registration number</span></li>
      </ol>
    </div>
  </section>
</article>`,
        },
        {
          name: "Phone",
          note: "A 144px cover, a 96px monogram, and the two buttons sharing the row.",
          width: 358,
          html: String.raw`<article class="dg-company" aria-labelledby="dg-ex-cp3-name">
  <div class="dg-company__cover" aria-hidden="true">
    <span class="dg-company__orb dg-company__orb--lg"></span>
    <span class="dg-company__orb dg-company__orb--sm"></span>
  </div>
  <div class="dg-company__identity">
    <div class="dg-company__logo">
      <div class="dg-company__logo-frame"><div class="dg-company__mark" aria-hidden="true"><span class="dg-company__letter">S</span></div></div>
      <span class="dg-company__seal" title="Verified with MCA">{{icon:SealCheck:fill}}<span class="dg-sr-only">Verified with MCA</span></span>
    </div>
    <div class="dg-company__main">
      <h1 class="dg-company__name" id="dg-ex-cp3-name">Samparkisu Private Limited</h1>
      <p class="dg-company__summary">An edtech services company working with schools, registered in Karnataka.</p>
      <div class="dg-company__meta">
        <button class="dg-copy-chip dg-company__cin" type="button" data-copy="U80100KA2021PTC154319" aria-label="Copy CIN U80100KA2021PTC154319">
          <span class="dg-copy-chip__label">CIN</span>
          <span class="dg-copy-chip__value">U80100KA2021PTC154319</span>
          <span class="dg-copy-chip__copy">{{icon:CopySimple}}</span>
          <span class="dg-copy-chip__done">{{icon:Check}}</span>
          <span class="dg-sr-only" aria-live="polite"></span>
        </button>
        <span class="dg-company__synced">{{icon:SealCheck:fill}}Synced from MCA · 06 Nov 2026</span>
      </div>
    </div>
    <div class="dg-company__actions">
      <button class="dg-icon-btn" type="button" aria-label="More actions" title="More actions" aria-haspopup="menu" aria-expanded="false">{{icon:DotsThree:bold}}</button>
      <a class="dg-btn dg-btn--secondary dg-btn--sm" href="#documents">{{icon:UploadSimple}}Add documents</a>
      <button class="dg-btn dg-btn--primary dg-btn--sm" type="button">{{icon:DownloadSimple}}Download record</button>
    </div>
  </div>
</article>`,
        },
        {
          name: "CIN chip, hover",
          pin: "is-hover",
          html: String.raw`<button class="dg-copy-chip dg-company__cin" type="button" data-copy="U80100KA2021PTC154319" aria-label="Copy CIN U80100KA2021PTC154319">
  <span class="dg-copy-chip__label">CIN</span>
  <span class="dg-copy-chip__value">U80100KA2021PTC154319</span>
  <span class="dg-copy-chip__copy">{{icon:CopySimple}}</span>
  <span class="dg-copy-chip__done">{{icon:Check}}</span>
  <span class="dg-sr-only" aria-live="polite"></span>
</button>`,
          stage: "surface",
        },
        {
          name: "CIN chip, copied",
          pin: "is-copied",
          note: "For 1.6 seconds after a click; the live region says Copied.",
          stage: "surface",
          html: String.raw`<button class="dg-copy-chip dg-company__cin" type="button" data-copy="U80100KA2021PTC154319" aria-label="Copy CIN U80100KA2021PTC154319">
  <span class="dg-copy-chip__label">CIN</span>
  <span class="dg-copy-chip__value">U80100KA2021PTC154319</span>
  <span class="dg-copy-chip__copy">{{icon:CopySimple}}</span>
  <span class="dg-copy-chip__done">{{icon:Check}}</span>
  <span class="dg-sr-only" aria-live="polite">Copied</span>
</button>`,
        },
        {
          name: "Missing fields",
          note: "Not in the prototype yet. A field MCA hasn't filed says so in grey.",
          width: 460,
          html: String.raw`<article class="dg-company" aria-label="Company record, part">
  <div class="dg-company__record" style="border-top:0">
    <dl class="dg-company__facts">
      <div class="dg-company__fact"><dt class="dg-company__label">Legal form</dt><dd class="dg-company__value">Private limited</dd></div>
      <div class="dg-company__fact"><dt class="dg-company__label">Paid-up capital</dt><dd class="dg-company__value dg-company__value--missing">Not on file</dd></div>
      <div class="dg-company__fact"><dt class="dg-company__label">Industry</dt><dd class="dg-company__value">Education</dd></div>
      <div class="dg-company__fact"><dt class="dg-company__label">Sells to</dt><dd class="dg-company__value dg-company__value--missing">Not on file</dd></div>
    </dl>
  </div>
</article>`,
        },
        {
          name: "Loading",
          note: "Not in the prototype yet. The cover stays; the monogram, name and CIN pulse in their own shapes.",
          width: 1000,
          html: String.raw`<article class="dg-company" aria-label="Company profile" aria-busy="true">
  <span class="dg-sr-only" role="status">Loading the company record</span>
  <div class="dg-company__cover" aria-hidden="true"></div>
  <div class="dg-company__identity">
    <div class="dg-company__logo"><div class="dg-company__logo-frame"><span class="dg-skeleton" aria-hidden="true" style="width:100%;height:100%;border-radius:28px"></span></div></div>
    <div class="dg-company__main" style="display:flex;flex-direction:column;gap:12px">
      <span class="dg-skeleton" aria-hidden="true" style="width:340px;max-width:100%;height:32px"></span>
      <span class="dg-skeleton" aria-hidden="true" style="width:420px;max-width:100%;height:14px"></span>
      <span class="dg-skeleton" aria-hidden="true" style="width:220px;height:32px;border-radius:999px"></span>
    </div>
  </div>
</article>`,
        },
        {
          name: "Error",
          note: "Not in the prototype yet. The record failed to load; the identity above it, from registration, stays.",
          width: 1000,
          html: String.raw`<article class="dg-company" aria-labelledby="dg-ex-cp4-title">
  <section class="dg-company__record" aria-labelledby="dg-ex-cp4-title" style="border-top:0">
    <div class="dg-company__record-head">
      <div>
        <h2 class="dg-company__h2" id="dg-ex-cp4-title">Company record</h2>
        <p class="dg-company__note">What MCA has on file. Read-only; contact support if anything is wrong.</p>
      </div>
    </div>
    <div class="dg-error" role="alert">
      <span class="dg-error__icon" aria-hidden="true">{{icon:WarningCircle}}</span>
      <p class="dg-error__title">Couldn’t load the company record</p>
      <p class="dg-error__body">MCA didn’t respond. Your documents and scores are safe.</p>
      <div class="dg-error__action"><button class="dg-retry" type="button">{{icon:ArrowClockwise}}Retry</button></div>
    </div>
  </section>
</article>`,
        },
      ],
    },

    /* ------------------------------------------------------------------------------------------------ Founders */
    {
      id: "founders",
      name: "Founders",
      summary: "Who started the company, what each founder did before it, and how many people are on the team today.",
      source: "src/components/datags/company/founders.tsx (FoundersCard) · src/data/mock/talent.ts · src/data/mock/registry.ts",
      guidelines: [
        "One card per founder: initials, name, role and total experience, then the roles they held before, newest first.",
        "The newest role's dot is violet; earlier ones are grey. Founded it marks a company they started.",
        "The DIN line is optional and comes from the MCA register. Show only its last four digits.",
        "Nothing here is scored, so there are no status colours.",
        "Loading and empty states aren't in the prototype yet; they follow the shared ones (dg-skeleton, dg-empty).",
      ],
      a11y: [
        "The founders are a list; each role path is an ordered list with a hidden heading (Roles before Aditiya started the company, newest first).",
        "Initials are aria-hidden: the name follows in text.",
      ],
      stage: "canvas",
      css: String.raw`.dg-founders {
  container-type: inline-size;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  background: var(--color-bg-surface);
  box-shadow: var(--shadow-card);
  color: var(--color-text);
  font-family: var(--font-sans);
}
.dg-founders__body { padding: var(--space-6); }
.dg-founders__head { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--space-4); }
.dg-founders__title { margin: 0; font-size: var(--text-2xl); font-weight: 500; letter-spacing: var(--tracking-tight); }
.dg-founders__sub { margin: var(--space-1) 0 0; color: var(--color-text-tertiary); font-size: var(--text-md); }
.dg-founders__team { flex: none; margin: 0; text-align: right; }
.dg-founders__team-n { display: block; font-size: 22px; font-weight: 500; line-height: 1; letter-spacing: var(--tracking-tighter); font-variant-numeric: tabular-nums; } /* 22px: no token */
.dg-founders__team-label { display: block; margin-top: var(--space-1); color: var(--color-text-tertiary); font-size: var(--text-sm); }
.dg-founders__list { display: grid; gap: var(--space-4); margin: var(--space-6) 0 0; padding: 0; list-style: none; }

.dg-founders__person { display: flex; flex-direction: column; padding: var(--space-5); border-radius: var(--radius-xl); background: var(--color-bg-surface); box-shadow: 0 0 0 1px var(--color-border); }
.dg-founders__who { display: flex; align-items: center; gap: var(--space-4); }
.dg-founders__avatar {
  display: grid;
  place-items: center;
  flex: none;
  width: 48px;
  height: 48px;
  border-radius: var(--radius-full);
  background: var(--color-action);
  color: var(--color-on-action);
  font-size: var(--text-lg);
  font-weight: 500;
  letter-spacing: var(--tracking-tight);
}
.dg-founders__name-wrap { flex: 1; min-width: 0; }
.dg-founders__name { margin: 0; font-size: var(--text-xl); font-weight: 500; line-height: 1.375; letter-spacing: -0.01em; }
.dg-founders__role { margin: 0; color: var(--color-text-tertiary); font-size: var(--text-md); }
.dg-founders__din { margin: 2px 0 0; color: var(--color-text-tertiary); font-size: var(--text-sm); font-variant-numeric: tabular-nums; }
.dg-founders__exp { display: none; flex: none; margin: 0; text-align: right; }
.dg-founders__exp-n { display: block; font-size: var(--text-xl); font-weight: 500; letter-spacing: var(--tracking-tight); font-variant-numeric: tabular-nums; }
.dg-founders__exp-label { display: block; color: var(--color-text-tertiary); font-size: var(--text-xs); }

/* Roles before the company, newest first */
.dg-founders__roles { display: flex; flex-direction: column; margin: var(--space-5) 0 0; padding: var(--space-4) 0 0; border-top: 1px solid var(--color-border); list-style: none; }
.dg-founders__step { position: relative; display: flex; gap: var(--space-3); padding-bottom: var(--space-4); }
.dg-founders__step:last-child { padding-bottom: 0; }
.dg-founders__rail { position: relative; display: flex; flex: none; justify-content: center; width: 12px; }
.dg-founders__rail::before { content: ""; position: relative; z-index: 1; width: 7px; height: 7px; margin-top: 7px; border-radius: var(--radius-full); background: var(--color-border-input-hover); }
.dg-founders__step:first-child .dg-founders__rail::before { background: var(--color-primary); }
.dg-founders__rail::after { content: ""; position: absolute; top: 18px; bottom: -7px; width: 1px; background: var(--color-border-strong); }
.dg-founders__step:last-child .dg-founders__rail::after { display: none; }
.dg-founders__role-title { margin: 0; font-size: var(--text-base); font-weight: 500; line-height: 1.375; }
.dg-founders__founded { margin-left: var(--space-2); color: var(--color-text-tertiary); font-size: var(--text-sm); font-weight: 400; }
.dg-founders__org { margin: 2px 0 0; color: var(--color-text-tertiary); font-size: var(--text-md); }
.dg-founders__months { white-space: nowrap; font-variant-numeric: tabular-nums; }

@container (min-width: 592px) {
  .dg-founders__body { padding: 28px; }
  .dg-founders__person { padding: var(--space-6); }
  .dg-founders__exp { display: block; }
  .dg-founders__inline-exp { display: none; }
}
@container (min-width: 834px) {
  .dg-founders__list { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}`,
      examples: [
        {
          name: "Default",
          note: "Two founders side by side from 834px. The DIN line comes from the MCA register.",
          width: 1000,
          html: String.raw`<section class="dg-founders" aria-labelledby="dg-ex-fo1-title">
  <div class="dg-founders__body">
    <div class="dg-founders__head">
      <div>
        <h2 class="dg-founders__title" id="dg-ex-fo1-title">Founders</h2>
        <p class="dg-founders__sub">Who started the company and what they did before it.</p>
      </div>
      <p class="dg-founders__team"><span class="dg-founders__team-n">14</span><span class="dg-founders__team-label">people on the team</span></p>
    </div>
    <ul class="dg-founders__list">
      <li class="dg-founders__person">
        <div class="dg-founders__who">
          <span class="dg-founders__avatar" aria-hidden="true">AK</span>
          <div class="dg-founders__name-wrap">
            <h3 class="dg-founders__name">Aditiya Kashyap</h3>
            <p class="dg-founders__role">CEO<span class="dg-founders__inline-exp dg-tabular"> · 10 yrs of experience</span></p>
            <p class="dg-founders__din">DIN ending 4821 · Director since Dec 2021</p>
          </div>
          <p class="dg-founders__exp"><span class="dg-founders__exp-n">10 yrs</span><span class="dg-founders__exp-label">of experience</span></p>
        </div>
        <h4 class="dg-sr-only">Roles before Aditiya started the company, newest first</h4>
        <ol class="dg-founders__roles">
          <li class="dg-founders__step"><span class="dg-founders__rail" aria-hidden="true"></span><div><p class="dg-founders__role-title">School partnerships manager</p><p class="dg-founders__org">Edtech company, Bengaluru <span class="dg-founders__months">· 3 yrs</span></p></div></li>
          <li class="dg-founders__step"><span class="dg-founders__rail" aria-hidden="true"></span><div><p class="dg-founders__role-title">Curriculum lead</p><p class="dg-founders__org">Learning-content company <span class="dg-founders__months">· 2.5 yrs</span></p></div></li>
          <li class="dg-founders__step"><span class="dg-founders__rail" aria-hidden="true"></span><div><p class="dg-founders__role-title">Mathematics teacher</p><p class="dg-founders__org">CBSE school, Mysuru <span class="dg-founders__months">· 4.5 yrs</span></p></div></li>
        </ol>
      </li>
      <li class="dg-founders__person">
        <div class="dg-founders__who">
          <span class="dg-founders__avatar" aria-hidden="true">RS</span>
          <div class="dg-founders__name-wrap">
            <h3 class="dg-founders__name">Raghav Shetty</h3>
            <p class="dg-founders__role">COO<span class="dg-founders__inline-exp dg-tabular"> · 8.5 yrs of experience</span></p>
            <p class="dg-founders__din">DIN ending 7730 · Director since Dec 2021</p>
          </div>
          <p class="dg-founders__exp"><span class="dg-founders__exp-n">8.5 yrs</span><span class="dg-founders__exp-label">of experience</span></p>
        </div>
        <h4 class="dg-sr-only">Roles before Raghav started the company, newest first</h4>
        <ol class="dg-founders__roles">
          <li class="dg-founders__step"><span class="dg-founders__rail" aria-hidden="true"></span><div><p class="dg-founders__role-title">Co-founder<span class="dg-founders__founded">Founded it</span></p><p class="dg-founders__org">Tutoring marketplace, closed 2020 <span class="dg-founders__months">· 2 yrs</span></p></div></li>
          <li class="dg-founders__step"><span class="dg-founders__rail" aria-hidden="true"></span><div><p class="dg-founders__role-title">Operations manager</p><p class="dg-founders__org">Logistics startup <span class="dg-founders__months">· 3 yrs</span></p></div></li>
          <li class="dg-founders__step"><span class="dg-founders__rail" aria-hidden="true"></span><div><p class="dg-founders__role-title">Chartered accountant</p><p class="dg-founders__org">Audit firm, Bengaluru <span class="dg-founders__months">· 3.5 yrs</span></p></div></li>
        </ol>
      </li>
    </ul>
  </div>
</section>`,
        },
        {
          name: "Phone",
          note: "Under 592px the experience moves into the role line. One founder shown.",
          width: 358,
          html: String.raw`<section class="dg-founders" aria-labelledby="dg-ex-fo2-title">
  <div class="dg-founders__body">
    <div class="dg-founders__head">
      <div>
        <h2 class="dg-founders__title" id="dg-ex-fo2-title">Founders</h2>
        <p class="dg-founders__sub">Who started the company and what they did before it.</p>
      </div>
      <p class="dg-founders__team"><span class="dg-founders__team-n">14</span><span class="dg-founders__team-label">people on the team</span></p>
    </div>
    <ul class="dg-founders__list">
      <li class="dg-founders__person">
        <div class="dg-founders__who">
          <span class="dg-founders__avatar" aria-hidden="true">RS</span>
          <div class="dg-founders__name-wrap">
            <h3 class="dg-founders__name">Raghav Shetty</h3>
            <p class="dg-founders__role">COO<span class="dg-founders__inline-exp dg-tabular"> · 8.5 yrs of experience</span></p>
          </div>
          <p class="dg-founders__exp"><span class="dg-founders__exp-n">8.5 yrs</span><span class="dg-founders__exp-label">of experience</span></p>
        </div>
        <h4 class="dg-sr-only">Roles before Raghav started the company, newest first</h4>
        <ol class="dg-founders__roles">
          <li class="dg-founders__step"><span class="dg-founders__rail" aria-hidden="true"></span><div><p class="dg-founders__role-title">Co-founder<span class="dg-founders__founded">Founded it</span></p><p class="dg-founders__org">Tutoring marketplace, closed 2020 <span class="dg-founders__months">· 2 yrs</span></p></div></li>
          <li class="dg-founders__step"><span class="dg-founders__rail" aria-hidden="true"></span><div><p class="dg-founders__role-title">Operations manager</p><p class="dg-founders__org">Logistics startup <span class="dg-founders__months">· 3 yrs</span></p></div></li>
          <li class="dg-founders__step"><span class="dg-founders__rail" aria-hidden="true"></span><div><p class="dg-founders__role-title">Chartered accountant</p><p class="dg-founders__org">Audit firm, Bengaluru <span class="dg-founders__months">· 3.5 yrs</span></p></div></li>
        </ol>
      </li>
    </ul>
  </div>
</section>`,
        },
        {
          name: "Loading",
          note: "Not in the prototype yet. The heading stays; each founder pulses in its own shape.",
          width: 1000,
          html: String.raw`<section class="dg-founders" aria-labelledby="dg-ex-fo3-title" aria-busy="true">
  <div class="dg-founders__body">
    <div class="dg-founders__head">
      <div>
        <h2 class="dg-founders__title" id="dg-ex-fo3-title">Founders</h2>
        <p class="dg-founders__sub">Who started the company and what they did before it.</p>
      </div>
      <span class="dg-skeleton" aria-hidden="true" style="width:48px;height:36px"></span>
    </div>
    <span class="dg-sr-only" role="status">Loading founders</span>
    <ul class="dg-founders__list" aria-hidden="true">
      <li class="dg-founders__person">
        <div class="dg-founders__who"><span class="dg-skeleton" style="width:48px;height:48px;border-radius:999px"></span><div class="dg-founders__name-wrap" style="display:flex;flex-direction:column;gap:8px"><span class="dg-skeleton" style="width:60%;height:16px"></span><span class="dg-skeleton" style="width:30%;height:12px"></span></div></div>
        <div class="dg-founders__roles" style="gap:12px"><span class="dg-skeleton" style="width:70%;height:12px"></span><span class="dg-skeleton" style="width:55%;height:12px"></span><span class="dg-skeleton" style="width:62%;height:12px"></span></div>
      </li>
      <li class="dg-founders__person">
        <div class="dg-founders__who"><span class="dg-skeleton" style="width:48px;height:48px;border-radius:999px"></span><div class="dg-founders__name-wrap" style="display:flex;flex-direction:column;gap:8px"><span class="dg-skeleton" style="width:55%;height:16px"></span><span class="dg-skeleton" style="width:30%;height:12px"></span></div></div>
        <div class="dg-founders__roles" style="gap:12px"><span class="dg-skeleton" style="width:66%;height:12px"></span><span class="dg-skeleton" style="width:58%;height:12px"></span><span class="dg-skeleton" style="width:50%;height:12px"></span></div>
      </li>
    </ul>
  </div>
</section>`,
        },
        {
          name: "Empty",
          note: "Not in the prototype yet. No directors came back from the MCA register.",
          width: 600,
          html: String.raw`<section class="dg-founders" aria-labelledby="dg-ex-fo4-title">
  <div class="dg-founders__body">
    <div class="dg-founders__head">
      <div>
        <h2 class="dg-founders__title" id="dg-ex-fo4-title">Founders</h2>
        <p class="dg-founders__sub">Who started the company and what they did before it.</p>
      </div>
    </div>
    <div class="dg-empty">
      <span class="dg-empty__icon" aria-hidden="true">{{icon:UsersThree}}</span>
      <p class="dg-empty__title">No founders on record yet</p>
      <p class="dg-empty__body">We list the directors on your MCA record. They appear here after the next sync.</p>
    </div>
  </div>
</section>`,
        },
      ],
    },

    /* ------------------------------------------------------------------------------------------------ Metric card */
    {
      id: "metric-card",
      name: "Metric card",
      summary: "One metric on the Metrics page: a summary row that stays visible, and a body with its facts and chart that can be minimised.",
      source: "src/components/datags/metrics/metric-card.tsx (MetricCard, Highlight) · metrics/graphics.tsx · src/pages/MetricsLibrary.tsx",
      guidelines: [
        "The icon tile takes the group's category colour (Revenue 1, Profitability 4, Cash 3, Customers 2) so groups are easy to tell apart. Everything that shows data stays violet.",
        "The small graphic is the quarterly sparkline, dashed when the data is a sample, or thin bars for a breakdown. Its span sits under it.",
        "The round button minimises the card to its summary row. A minimised card loses its shadow; the page remembers the choice.",
        "Search matches are marked in the name and the definition (dg-metric-card__mark).",
        "A KPI that isn't live shows what it will measure (dg-metric-soon) instead of cards.",
      ],
      a11y: [
        "The toggle has aria-expanded, aria-controls and hidden words: Minimise Adjusted revenue, or Show Adjusted revenue chart.",
        "Graphics are aria-hidden: the same numbers are in the text beside them.",
        "View details ends with hidden words naming the metric.",
      ],
      stage: "canvas",
      css: String.raw`.dg-metric-card {
  position: relative; isolation: isolate; overflow: hidden; container-type: inline-size; scroll-margin-top: 176px;
  border: 1px solid var(--color-border); border-radius: var(--radius-2xl); background: var(--color-bg-surface); box-shadow: var(--shadow-card);
  color: var(--color-text); font-family: var(--font-sans);
  transition: box-shadow var(--dur-base) var(--ease-out);
}
.dg-metric-card:has(.dg-metric-card__toggle[aria-expanded="false"]) { box-shadow: none; }

/* Summary row. Phone: tile | name | toggle, then value and trend in a white strip. */
.dg-metric-card__summary { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: var(--space-3) var(--space-4); padding: var(--space-4) var(--space-5); }
.dg-metric-card__tile { display: grid; place-items: center; align-self: start; width: 40px; height: 40px; border-radius: 13px; box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor 15%, transparent); } /* 13px: no token */
.dg-metric-card__tile .dg-icon { width: 20px; height: 20px; }
.dg-metric-card__tile--1 { background: var(--color-category-1-bg); color: var(--color-category-1-text); }
.dg-metric-card__tile--2 { background: var(--color-category-2-bg); color: var(--color-category-2-text); }
.dg-metric-card__tile--3 { background: var(--color-category-3-bg); color: var(--color-category-3-text); }
.dg-metric-card__tile--4 { background: var(--color-category-4-bg); color: var(--color-category-4-text); }
.dg-metric-card__main { min-width: 0; }
.dg-metric-card__title-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }
.dg-metric-card__title { margin: 0; font-size: 16px; font-weight: 500; letter-spacing: -0.015em; } /* 16px: no token */
.dg-metric-card__def { max-width: 64ch; margin: var(--space-1) 0 0; color: var(--color-text-secondary); font-size: var(--text-md); line-height: 1.5; }
.dg-metric-card__mark { padding: 0 2px; border-radius: var(--radius-2xs); background: var(--color-primary-subtle); color: inherit; }
.dg-metric-card__trend { position: relative; z-index: 1; grid-column: 2 / -1; grid-row: 2; justify-self: end; display: flex; flex-direction: column; align-items: flex-end; gap: var(--space-1); margin: var(--space-2) 0; padding-right: var(--space-4); }
.dg-metric-card__graphic { display: block; width: 112px; height: 36px; overflow: visible; }
.dg-metric-card__span { color: var(--color-text-tertiary); font-size: var(--text-2xs); line-height: 1; white-space: nowrap; font-variant-numeric: tabular-nums; }
.dg-metric-card__stop { stop-color: var(--color-primary); stop-opacity: 0.16; }
.dg-metric-card__stop--end { stop-opacity: 0; }
.dg-metric-card__line { fill: none; stroke: var(--color-primary); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
.dg-metric-card__line--sample { stroke: var(--color-primary-border); stroke-dasharray: 3 3; }
.dg-metric-card__halo { fill: var(--color-primary); opacity: 0.14; }
.dg-metric-card__knob { fill: var(--color-bg-surface); stroke: var(--color-primary); stroke-width: 1.75; }
.dg-metric-card__bars { display: flex; flex-direction: column; gap: 5px; width: 112px; }
.dg-metric-card__bar { position: relative; display: block; height: 5px; overflow: hidden; border-radius: var(--radius-full); background: var(--color-bg-disabled); }
.dg-metric-card__bar-fill { position: absolute; inset: 0 auto 0 0; border-radius: var(--radius-full); background: var(--color-primary-muted); }
.dg-metric-card__bar:last-child .dg-metric-card__bar-fill { background: var(--color-primary); }
.dg-metric-card__value-row {
  grid-column: 1 / -1; grid-row: 2; align-self: stretch; display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); min-width: 0;
  padding: var(--space-2) var(--space-3); border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-bg-surface) 70%, transparent); box-shadow: 0 0 0 1px var(--color-hairline);
}
.dg-metric-card__readout { display: flex; align-items: baseline; gap: var(--space-3); }
.dg-metric-card__value { font-size: 22px; font-weight: 500; line-height: 1; letter-spacing: var(--tracking-tighter); white-space: nowrap; font-variant-numeric: tabular-nums; } /* 22px: no token */
.dg-metric-card__value--none { color: var(--color-text-tertiary); }
.dg-metric-card__toggle {
  grid-column: 3; grid-row: 1; align-self: start; display: grid; place-items: center; width: 36px; height: 36px; padding: 0;
  border: 1px solid var(--color-border-strong); border-radius: var(--radius-full); background: var(--color-bg-surface); color: var(--color-text-secondary);
  cursor: pointer; transition: border-color var(--dur-fast) ease, color var(--dur-fast) ease;
}
.dg-metric-card__toggle .dg-icon { width: 16px; height: 16px; transition: transform var(--dur-slow) var(--ease-out); }
.dg-metric-card__toggle[aria-expanded="false"] .dg-icon { transform: rotate(-90deg); }
.dg-metric-card__toggle:hover, .dg-metric-card__toggle.is-hover { border-color: var(--color-border-input-hover); color: var(--color-text); }
.dg-metric-card__toggle:focus-visible, .dg-metric-card__toggle.is-focus { outline: 2px solid var(--color-focus); outline-offset: 2px; }

/* Open body: facts, chart, note, link */
.dg-metric-card__body { display: flex; flex-direction: column; gap: var(--space-4); padding: var(--space-4) var(--space-5) var(--space-5); border-top: 1px solid var(--color-border); }
.dg-metric-card__body[hidden] { display: none; }
.dg-metric-card__facts { display: flex; flex-wrap: wrap; gap: var(--space-3) var(--space-8); margin: 0; }
.dg-metric-card__fact { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.dg-metric-card__fact-label { color: var(--color-text-tertiary); font-size: var(--text-xs); }
.dg-metric-card__fact-value { display: flex; align-items: center; gap: var(--space-2-5); margin: 0; font-size: var(--text-md); font-weight: 500; }
.dg-metric-card__met { margin-left: -4px; color: var(--color-text-tertiary); font-weight: 400; }
.dg-metric-card__met--yes { color: var(--color-positive); }
.dg-metric-card__scorebar { position: relative; display: block; width: 80px; height: 6px; overflow: hidden; border-radius: var(--radius-full); background: var(--color-bg-disabled); }
.dg-metric-card__scorebar-fill { position: absolute; inset: 0 auto 0 0; border-radius: var(--radius-full); background: linear-gradient(90deg, var(--color-primary-muted), var(--color-primary)); }
.dg-metric-card__chart { height: 200px; padding: var(--space-5); border-radius: 16px; background-color: var(--color-bg-chart); background-image: radial-gradient(var(--color-border-strong) 1px, transparent 1.3px); background-size: 14px 14px; }
.dg-metric-card__chart svg { display: block; width: 100%; height: 100%; overflow: visible; }
.dg-metric-card__reason { display: flex; align-items: flex-start; gap: var(--space-2); margin: 0; padding: var(--space-2-5) var(--space-3-5); border-radius: var(--radius-md); background: var(--color-bg-chart); color: var(--color-text-secondary); font-size: var(--text-md); line-height: 1.5; }
.dg-metric-card__reason .dg-icon { width: 16px; height: 16px; margin-top: 2px; color: var(--color-text-tertiary); }
.dg-metric-card__link { display: inline-flex; align-items: center; gap: var(--space-1); width: fit-content; }
.dg-metric-card__link .dg-icon { width: 14px; height: 14px; }

@container (min-width: 592px) {
  .dg-metric-card__summary { grid-template-columns: auto minmax(0, 1fr) auto minmax(120px, auto) auto; column-gap: var(--space-6); padding: var(--space-5) var(--space-6); }
  .dg-metric-card__trend { grid-column: auto; grid-row: auto; justify-self: auto; margin: 0; padding: 0; }
  .dg-metric-card__value-row { grid-column: auto; grid-row: auto; align-self: auto; flex-direction: column; align-items: flex-end; justify-content: center; gap: var(--space-1); padding: 0; border-radius: 0; background: none; box-shadow: none; }
  .dg-metric-card__readout { flex-direction: column; align-items: flex-end; gap: var(--space-1); }
  .dg-metric-card__toggle { grid-column: auto; grid-row: auto; align-self: center; }
  .dg-metric-card__body { padding: var(--space-4) var(--space-6) var(--space-6); }
}

/* A KPI that isn't live yet */
.dg-metric-soon { display: flex; flex-direction: column; align-items: flex-start; gap: var(--space-4); padding: var(--space-8); border: 1px dashed var(--color-border); border-radius: var(--radius-2xl); background: var(--color-bg-surface); color: var(--color-text); font-family: var(--font-sans); }
.dg-metric-soon__icon { display: grid; place-items: center; width: 48px; height: 48px; border-radius: 16px; background: var(--color-hairline); color: var(--color-text-tertiary); }
.dg-metric-soon__icon .dg-icon { width: 24px; height: 24px; }
.dg-metric-soon__kicker { margin: 0; color: var(--color-text-tertiary); font-size: var(--text-sm); font-weight: 500; }
.dg-metric-soon__title { margin: var(--space-1-5) 0 0; font-size: 26px; font-weight: 500; line-height: 1.15; letter-spacing: var(--tracking-tighter); } /* 26px: no token */
.dg-metric-soon__desc { max-width: 56ch; margin: var(--space-2) 0 0; color: var(--color-text-secondary); font-size: var(--text-lg); line-height: 1.6; }
.dg-metric-soon__foot { max-width: 56ch; margin: 0; color: var(--color-text-tertiary); font-size: var(--text-md); line-height: 1.55; }
@media (min-width: 640px) { .dg-metric-soon { padding: var(--space-10); } }`,
      js: String.raw`root.querySelectorAll(".dg-metric-card__toggle").forEach((btn) => {
  const body = root.querySelector("#" + btn.getAttribute("aria-controls"));
  const label = btn.querySelector(".dg-sr-only");
  const name = btn.dataset.name || "";
  btn.addEventListener("click", () => {
    const open = btn.getAttribute("aria-expanded") !== "true";
    btn.setAttribute("aria-expanded", String(open));
    if (body) body.hidden = !open;
    if (label) label.textContent = open ? "Minimise " + name : "Show " + name + " chart";
  });
});`,
      examples: [
        {
          name: "Open",
          note: "Adjusted revenue with its chart open. The chart slot takes the metric's chart from Charts; a stand-in line is drawn here.",
          width: 1000,
          html: String.raw`<section class="dg-metric-card" id="metric-ar" aria-labelledby="dg-ex-mc1-title">
  <div class="dg-metric-card__summary">
    <span class="dg-metric-card__tile dg-metric-card__tile--1" aria-hidden="true">{{icon:CurrencyInr}}</span>
    <div class="dg-metric-card__main">
      <div class="dg-metric-card__title-row"><h3 class="dg-metric-card__title" id="dg-ex-mc1-title">Adjusted revenue</h3><span class="dg-status dg-status--strong"><span class="dg-status__dot" aria-hidden="true"></span>Strong</span></div>
      <p class="dg-metric-card__def">Sales for the year, counting invoices raised but not yet paid.</p>
    </div>
    <span class="dg-metric-card__trend" title="Q1 FY23 to Q4 FY25">
      <svg class="dg-metric-card__graphic" viewBox="0 0 112 36" aria-hidden="true"><defs><linearGradient id="dg-ex-mc1-wash" x1="0" x2="0" y1="0" y2="1"><stop offset="0" class="dg-metric-card__stop"/><stop offset="1" class="dg-metric-card__stop dg-metric-card__stop--end"/></linearGradient></defs><path fill="url(#dg-ex-mc1-wash)" d="M4,32 L13.5,31.9 L22.9,31.6 L32.4,31.3 L41.8,23.7 L51.3,20 L60.7,17.2 L70.2,12.5 L79.6,13.4 L89.1,10.6 L98.5,7.8 L108,4 L108,36 L4,36 Z"/><path class="dg-metric-card__line" d="M4,32 L13.5,31.9 L22.9,31.6 L32.4,31.3 L41.8,23.7 L51.3,20 L60.7,17.2 L70.2,12.5 L79.6,13.4 L89.1,10.6 L98.5,7.8 L108,4"/><circle class="dg-metric-card__halo" cx="108" cy="4" r="5.5"/><circle class="dg-metric-card__knob" cx="108" cy="4" r="2.75"/></svg>
      <span class="dg-metric-card__span">Q1 FY23 to Q4 FY25</span>
    </span>
    <div class="dg-metric-card__value-row"><span class="dg-metric-card__readout"><span class="dg-metric-card__value">₹9.9 L</span><span class="dg-change dg-change--good"><span class="dg-change__value"><span class="dg-change__glyph" aria-hidden="true">▲</span><span class="dg-sr-only">Up </span>+68%</span></span></span></div>
    <button class="dg-metric-card__toggle" type="button" aria-expanded="true" aria-controls="dg-ex-mc1-body" data-name="Adjusted revenue"><span class="dg-sr-only">Minimise Adjusted revenue</span>{{icon:CaretDown:bold}}</button>
  </div>
  <div class="dg-metric-card__body" id="dg-ex-mc1-body">
    <dl class="dg-metric-card__facts">
      <div class="dg-metric-card__fact"><dt class="dg-metric-card__fact-label">Target</dt><dd class="dg-metric-card__fact-value">₹15 L <span class="dg-metric-card__met">· Not yet</span></dd></div>
      <div class="dg-metric-card__fact"><dt class="dg-metric-card__fact-label">Score</dt><dd class="dg-metric-card__fact-value"><span class="dg-tabular">92/100</span><span class="dg-metric-card__scorebar" aria-hidden="true"><span class="dg-metric-card__scorebar-fill" style="width:92%"></span></span></dd></div>
      <div class="dg-metric-card__fact"><dt class="dg-metric-card__fact-label">Compared with</dt><dd class="dg-metric-card__fact-value">FY 2023-24</dd></div>
    </dl>
    <div class="dg-metric-card__chart" aria-hidden="true"><svg viewBox="0 0 112 36" preserveAspectRatio="none"><path class="dg-metric-card__line" vector-effect="non-scaling-stroke" d="M4,32 L13.5,31.9 L22.9,31.6 L32.4,31.3 L41.8,23.7 L51.3,20 L60.7,17.2 L70.2,12.5 L79.6,13.4 L89.1,10.6 L98.5,7.8 L108,4"/></svg></div>
    <a class="dg-link dg-metric-card__link" href="#">View details{{icon:ArrowUpRight}}<span class="dg-sr-only"> for Adjusted revenue</span></a>
  </div>
</section>`,
        },
        {
          name: "Minimised, search match",
          note: "Searching cash: matches are marked. The card has no shadow while minimised.",
          width: 1000,
          html: String.raw`<section class="dg-metric-card" aria-labelledby="dg-ex-mc2-title">
  <div class="dg-metric-card__summary">
    <span class="dg-metric-card__tile dg-metric-card__tile--3" aria-hidden="true">{{icon:ArrowsClockwise}}</span>
    <div class="dg-metric-card__main">
      <div class="dg-metric-card__title-row"><h3 class="dg-metric-card__title" id="dg-ex-mc2-title"><mark class="dg-metric-card__mark">Cash</mark> conversion</h3><span class="dg-status dg-status--healthy"><span class="dg-status__dot" aria-hidden="true"></span>Healthy</span></div>
      <p class="dg-metric-card__def">Days for money tied up in stock and unpaid invoices to come back as <mark class="dg-metric-card__mark">cash</mark>.</p>
    </div>
    <span class="dg-metric-card__trend" title="Q1 FY23 to Q4 FY25">
      <svg class="dg-metric-card__graphic" viewBox="0 0 112 36" aria-hidden="true"><defs><linearGradient id="dg-ex-mc2-wash" x1="0" x2="0" y1="0" y2="1"><stop offset="0" class="dg-metric-card__stop"/><stop offset="1" class="dg-metric-card__stop dg-metric-card__stop--end"/></linearGradient></defs><path fill="url(#dg-ex-mc2-wash)" d="M4,4 L13.5,6.3 L22.9,9.8 L32.4,13.3 L41.8,15.7 L51.3,18 L60.7,20.3 L70.2,22.7 L79.6,25 L89.1,27.3 L98.5,29.7 L108,32 L108,36 L4,36 Z"/><path class="dg-metric-card__line" d="M4,4 L13.5,6.3 L22.9,9.8 L32.4,13.3 L41.8,15.7 L51.3,18 L60.7,20.3 L70.2,22.7 L79.6,25 L89.1,27.3 L98.5,29.7 L108,32"/><circle class="dg-metric-card__halo" cx="108" cy="32" r="5.5"/><circle class="dg-metric-card__knob" cx="108" cy="32" r="2.75"/></svg>
      <span class="dg-metric-card__span">Q1 FY23 to Q4 FY25</span>
    </span>
    <div class="dg-metric-card__value-row"><span class="dg-metric-card__readout"><span class="dg-metric-card__value">41 days</span><span class="dg-change dg-change--good"><span class="dg-change__value"><span class="dg-change__glyph" aria-hidden="true">▼</span><span class="dg-sr-only">Down </span>−8 days</span></span></span></div>
    <button class="dg-metric-card__toggle" type="button" aria-expanded="false" aria-controls="dg-ex-mc2-body" data-name="Cash conversion"><span class="dg-sr-only">Show Cash conversion chart</span>{{icon:CaretDown:bold}}</button>
  </div>
  <div class="dg-metric-card__body" id="dg-ex-mc2-body" hidden><!-- facts, chart and View details, as in Open --></div>
</section>`,
        },
        {
          name: "Not scored, breakdown",
          note: "Customer concentration: sample bars, no value yet, and the reason under the chart when it opens.",
          width: 1000,
          html: String.raw`<section class="dg-metric-card" aria-labelledby="dg-ex-mc3-title">
  <div class="dg-metric-card__summary">
    <span class="dg-metric-card__tile dg-metric-card__tile--2" aria-hidden="true">{{icon:ChartPieSlice}}</span>
    <div class="dg-metric-card__main">
      <div class="dg-metric-card__title-row"><h3 class="dg-metric-card__title" id="dg-ex-mc3-title">Customer concentration</h3><span class="dg-status dg-status--na"><span class="dg-status__dot" aria-hidden="true"></span>Not scored</span></div>
      <p class="dg-metric-card__def">Share of revenue that comes from your largest customers.</p>
    </div>
    <span class="dg-metric-card__trend" title="Breakdown · sample data">
      <span class="dg-metric-card__bars" aria-hidden="true"><span class="dg-metric-card__bar"><span class="dg-metric-card__bar-fill" style="width:18%"></span></span><span class="dg-metric-card__bar"><span class="dg-metric-card__bar-fill" style="width:34%"></span></span><span class="dg-metric-card__bar"><span class="dg-metric-card__bar-fill" style="width:46%"></span></span></span>
      <span class="dg-metric-card__span">Breakdown · sample</span>
    </span>
    <div class="dg-metric-card__value-row"><span class="dg-metric-card__readout"><span class="dg-metric-card__value dg-metric-card__value--none"><span aria-hidden="true">–</span><span class="dg-sr-only">No value yet</span></span></span></div>
    <button class="dg-metric-card__toggle" type="button" aria-expanded="true" aria-controls="dg-ex-mc3-body" data-name="Customer concentration"><span class="dg-sr-only">Minimise Customer concentration</span>{{icon:CaretDown:bold}}</button>
  </div>
  <div class="dg-metric-card__body" id="dg-ex-mc3-body">
    <dl class="dg-metric-card__facts">
      <div class="dg-metric-card__fact"><dt class="dg-metric-card__fact-label">Target</dt><dd class="dg-metric-card__fact-value">Top 5 under 40%</dd></div>
      <div class="dg-metric-card__fact"><dt class="dg-metric-card__fact-label">Score</dt><dd class="dg-metric-card__fact-value">Not scored</dd></div>
    </dl>
    <p class="dg-metric-card__reason">{{icon:Info}}Not in MCA filings. Add your top-customer share to your MIS.</p>
  </div>
</section>`,
        },
        {
          name: "Phone",
          note: "Under 592px the value and the trend share a white strip under the name.",
          width: 358,
          html: String.raw`<section class="dg-metric-card" aria-labelledby="dg-ex-mc4-title">
  <div class="dg-metric-card__summary">
    <span class="dg-metric-card__tile dg-metric-card__tile--4" aria-hidden="true">{{icon:Percent}}</span>
    <div class="dg-metric-card__main">
      <div class="dg-metric-card__title-row"><h3 class="dg-metric-card__title" id="dg-ex-mc4-title">Margins</h3><span class="dg-status dg-status--strong"><span class="dg-status__dot" aria-hidden="true"></span>Strong</span></div>
      <p class="dg-metric-card__def">Share of each rupee of sales left after the direct cost of what you sell.</p>
    </div>
    <span class="dg-metric-card__trend" title="Q1 FY23 to Q4 FY25">
      <svg class="dg-metric-card__graphic" viewBox="0 0 112 36" aria-hidden="true"><defs><linearGradient id="dg-ex-mc4-wash" x1="0" x2="0" y1="0" y2="1"><stop offset="0" class="dg-metric-card__stop"/><stop offset="1" class="dg-metric-card__stop dg-metric-card__stop--end"/></linearGradient></defs><path fill="url(#dg-ex-mc4-wash)" d="M4,32 L13.5,31.1 L22.9,29.8 L32.4,28.1 L41.8,9.6 L51.3,7 L60.7,4.9 L70.2,4 L79.6,6.2 L89.1,7 L98.5,7.9 L108,8.3 L108,36 L4,36 Z"/><path class="dg-metric-card__line" d="M4,32 L13.5,31.1 L22.9,29.8 L32.4,28.1 L41.8,9.6 L51.3,7 L60.7,4.9 L70.2,4 L79.6,6.2 L89.1,7 L98.5,7.9 L108,8.3"/><circle class="dg-metric-card__halo" cx="108" cy="8.3" r="5.5"/><circle class="dg-metric-card__knob" cx="108" cy="8.3" r="2.75"/></svg>
      <span class="dg-metric-card__span">Q1 FY23 to Q4 FY25</span>
    </span>
    <div class="dg-metric-card__value-row"><span class="dg-metric-card__readout"><span class="dg-metric-card__value">65.3%</span><span class="dg-change dg-change--bad"><span class="dg-change__value"><span class="dg-change__glyph" aria-hidden="true">▼</span><span class="dg-sr-only">Down </span>−2.2 pts</span></span></span></div>
    <button class="dg-metric-card__toggle" type="button" aria-expanded="false" aria-controls="dg-ex-mc4-body" data-name="Margins"><span class="dg-sr-only">Show Margins chart</span>{{icon:CaretDown:bold}}</button>
  </div>
  <div class="dg-metric-card__body" id="dg-ex-mc4-body" hidden><!-- facts, chart and View details, as in Open --></div>
</section>`,
        },
        { name: "Toggle, hover", pin: "is-hover", stage: "surface", html: String.raw`<button class="dg-metric-card__toggle" type="button" aria-expanded="true"><span class="dg-sr-only">Minimise Adjusted revenue</span>{{icon:CaretDown:bold}}</button>` },
        { name: "Toggle, focus", pin: "is-focus", stage: "surface", note: "Keyboard focus only (:focus-visible).", html: String.raw`<button class="dg-metric-card__toggle" type="button" aria-expanded="false"><span class="dg-sr-only">Show Cash conversion chart</span>{{icon:CaretDown:bold}}</button>` },
        {
          name: "Loading",
          note: "Not in the prototype yet: the summary row pulses in its own shape.",
          width: 1000,
          html: String.raw`<section class="dg-metric-card" aria-busy="true" aria-label="Loading metric">
  <span class="dg-sr-only" role="status">Loading metrics</span>
  <div class="dg-metric-card__summary" aria-hidden="true">
    <span class="dg-skeleton" style="width:40px;height:40px;border-radius:13px"></span>
    <span style="display:flex;flex-direction:column;gap:8px"><span class="dg-skeleton" style="width:40%;height:16px"></span><span class="dg-skeleton" style="width:70%;height:12px"></span></span>
    <span class="dg-skeleton" style="width:36px;height:36px;border-radius:999px"></span>
  </div>
</section>`,
        },
        {
          name: "KPI not live",
          note: "A Soon tab shows what the KPI will measure instead of cards.",
          width: 800,
          html: String.raw`<section class="dg-metric-soon" aria-labelledby="dg-ex-mc5-title">
  <span class="dg-metric-soon__icon" aria-hidden="true">{{icon:Clock}}</span>
  <div>
    <p class="dg-metric-soon__kicker">KPI CG · Coming soon</p>
    <h2 class="dg-metric-soon__title" id="dg-ex-mc5-title">Customer Growth</h2>
    <p class="dg-metric-soon__desc">New, active and returning customers over time.</p>
  </div>
  <p class="dg-metric-soon__foot">Its metrics and charts appear on this tab when the KPI launches. Until then, Revenue &amp; Financial Health is live.</p>
</section>`,
        },
      ],
    },

    /* ------------------------------------------------------------------------------------------------ KPI sections */
    {
      id: "kpi-section",
      name: "KPI sections",
      summary: "How a page is divided by KPI and by metric group, and the card each metric gets: index, name, facts, chart and notes.",
      source: "src/components/datags/kpi-section.tsx (KpiSection, ComingSoonKpis) · kpi/metric-section.tsx (MetricSection, MetricGroupSection, MedianFact, MetricNotes)",
      guidelines: [
        "One section per KPI, headed by its pill (KPI RFH) and name. A KPI that isn't live keeps its place with a dashed Coming soon card.",
        "Only the KPI pages are divided this way. The Report page isn't: its reports cover the whole company, so they carry no KPI pill or heading.",
        "On KPI pages every group uses the same violet; groups differ by icon and heading, never by shade.",
        "A metric leads with its current value, the largest figure. With no target it is an observation: no health pill, the cohort median instead.",
        "The coral asterisk after a metric's name is the report's block marker, as in the app.",
        "Notes say in words what the numbers point to. The chart slot takes the metric's chart from Charts.",
      ],
      a11y: [
        "Sections are <section aria-labelledby> their heading; the metric card takes tabindex=\"-1\" so a jump link can focus it.",
        "Loading sets aria-busy with one role=\"status\" label; errors use role=\"alert\" with a Retry button.",
        "The two-digit index and the asterisk are aria-hidden.",
      ],
      stage: "canvas",
      css: String.raw`.dg-kpi-section { container-type: inline-size; scroll-margin-top: 96px; color: var(--color-text); font-family: var(--font-sans); }
.dg-kpi-section__head { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); margin-bottom: var(--space-4); }
.dg-kpi-section__title { margin: 0; font-size: 22px; font-weight: 500; letter-spacing: var(--tracking-tight); } /* 22px: no token */
.dg-kpi-section__body { display: flex; flex-direction: column; gap: var(--space-4); }
.dg-kpi-section__soon { display: flex; flex-direction: column; gap: var(--space-1); padding: var(--space-6); border: 1px dashed var(--color-border); border-radius: var(--radius-2xl); background: var(--color-bg-surface); color: var(--color-text-tertiary); }
.dg-kpi-section__soon-title { margin: 0; color: var(--color-text-secondary); font-size: var(--text-base); font-weight: 500; }
.dg-kpi-section__soon-body { margin: 0; font-size: var(--text-md); }
@container (min-width: 592px) { .dg-kpi-section__body { gap: var(--space-5); } }

/* One line for every KPI that isn't live yet */
.dg-soon-kpis { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3) var(--space-5); padding: var(--space-5); border: 1px dashed var(--color-border); border-radius: var(--radius-2xl); background: var(--color-bg-surface); font-family: var(--font-sans); }
.dg-soon-kpis__title { flex: none; margin: 0; color: var(--color-text-secondary); font-size: var(--text-base); font-weight: 500; }
.dg-soon-kpis__body { flex: 1 1 320px; margin: 0; color: var(--color-text-tertiary); font-size: var(--text-md); }

/* Metric group heading */
.dg-metric-group { display: flex; align-items: center; gap: var(--space-3-5); padding-top: var(--space-2); scroll-margin-top: 156px; font-family: var(--font-sans); }
.dg-metric-group__icon { display: grid; place-items: center; flex: none; width: 44px; height: 44px; border: 1px solid var(--color-rim); border-radius: 16px; background: var(--color-primary-wash); color: var(--color-primary); box-shadow: inset 0 1px 0 var(--color-rim), 0 6px 16px -8px rgb(60 40 140 / 0.35); }
.dg-metric-group__icon .dg-icon { width: 20px; height: 20px; }
.dg-metric-group__title { margin: 0; color: var(--color-text); font-size: 22px; font-weight: 500; letter-spacing: var(--tracking-tight); }
.dg-metric-group__desc { margin: 2px 0 0; color: var(--color-text-tertiary); font-size: var(--text-md); }

/* One metric */
.dg-metric-section {
  container-type: inline-size; scroll-margin-top: 156px; outline: none;
  border: 1px solid var(--color-border); border-radius: var(--radius-2xl); background: var(--color-bg-surface); box-shadow: var(--shadow-card);
  color: var(--color-text); font-family: var(--font-sans);
}
.dg-metric-section:focus-visible, .dg-metric-section.is-focus { box-shadow: 0 0 0 2px color-mix(in srgb, var(--color-primary) 40%, transparent), var(--shadow-card); }
.dg-metric-section__inner { padding: var(--space-6); }
.dg-metric-section__head { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: var(--space-3); }
.dg-metric-section__heading { display: grid; flex: 1; gap: var(--space-1) var(--space-3); min-width: 0; }
.dg-metric-section__index { color: var(--color-text-tertiary); font-size: var(--text-md); font-weight: 500; font-variant-numeric: tabular-nums; }
.dg-metric-section__title-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1-5) var(--space-3); }
.dg-metric-section__title { margin: 0; font-size: var(--text-2xl); font-weight: 500; line-height: 1.2; letter-spacing: -0.025em; text-wrap: balance; }
.dg-metric-section__ast { margin-left: var(--space-1); color: var(--color-text-tertiary); /* the app draws this in coral; the library keeps coral for targets and losses */ font-size: 0.8em; vertical-align: top; }
.dg-metric-section__def { max-width: 68ch; margin: var(--space-1-5) 0 0; color: var(--color-text-secondary); font-size: var(--text-base); line-height: 1.55; }
.dg-metric-section__link { display: inline-flex; flex: none; align-items: center; gap: var(--space-1); }
.dg-metric-section__link .dg-icon { width: 14px; height: 14px; }
.dg-metric-section__content { display: flex; flex-direction: column; gap: var(--space-6); margin-top: var(--space-6); }
.dg-metric-section__facts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-5) var(--space-4); margin: 0; }
.dg-metric-section__fact { min-width: 0; }
.dg-metric-section__fact--lead { grid-column: span 2; }
.dg-metric-section__label { color: var(--color-text-tertiary); font-size: var(--text-sm); line-height: 16px; }
.dg-metric-section__value { margin: var(--space-2) 0 0; }
.dg-metric-section__note { margin: var(--space-1-5) 0 0; color: var(--color-text-tertiary); font-size: var(--text-sm); line-height: 16px; }
.dg-metric-section__lead { display: inline-flex; flex-wrap: wrap; align-items: baseline; gap: 0 var(--space-1-5); font-variant-numeric: tabular-nums; }
.dg-metric-section__lead-n { font-size: var(--text-4xl); line-height: 1; letter-spacing: -0.035em; }
.dg-metric-section__lead-n--none { color: var(--color-text-tertiary); }
.dg-metric-section__lead-unit { color: var(--color-text-tertiary); font-size: var(--text-lg); line-height: 1; }
.dg-metric-section__plain { display: block; font-size: 16px; line-height: 1.375; font-variant-numeric: tabular-nums; }
.dg-metric-section__plain-n { font-weight: 500; }
.dg-metric-section__plain-unit { color: var(--color-text-tertiary); font-size: var(--text-md); }
.dg-metric-section__not-yet { color: var(--color-secondary-text); }
.dg-metric-section__met { color: var(--color-positive); }
.dg-metric-section__chart { min-height: 220px; border-radius: 16px; background-color: var(--color-bg-chart); background-image: radial-gradient(var(--color-border-strong) 1px, transparent 1.3px); background-size: 14px 14px; }
.dg-metric-section__reason { margin: var(--space-4) 0 0; padding: var(--space-2-5) var(--space-3-5); border-radius: var(--radius-md); background: var(--color-bg-sunken); color: var(--color-text-secondary); font-size: var(--text-md); }
.dg-metric-section__error { margin-top: var(--space-5); border: 1px solid var(--color-negative-border); border-radius: 16px; background: var(--color-negative-surface); }

/* Compact: the facts sit beside the title (Talent Pool) */
.dg-metric-section--compact .dg-metric-section__head { gap: var(--space-5) var(--space-10); }
.dg-metric-section--compact .dg-metric-section__heading { min-width: 220px; }
.dg-metric-section--compact .dg-metric-section__facts { gap: var(--space-5) var(--space-6); }

@container (min-width: 592px) {
  .dg-metric-section__inner { padding: var(--space-8); }
  .dg-metric-section__heading:has(.dg-metric-section__index) { grid-template-columns: 36px minmax(0, 1fr); }
  .dg-metric-section__index { padding-top: 5px; }
  .dg-metric-section__title { font-size: 21px; }
  .dg-metric-section__facts { grid-template-columns: repeat(3, minmax(0, 1fr)); grid-template-rows: auto auto auto; row-gap: 0; }
  .dg-metric-section__fact { display: grid; grid-row: span 3; grid-template-rows: subgrid; }
  .dg-metric-section__fact--lead { grid-column: span 1; }
  .dg-metric-section__fact:not(:last-child) { border-right: 1px solid var(--color-border); }
  .dg-metric-section__fact + .dg-metric-section__fact { padding-left: var(--space-5); }
  .dg-metric-section__value { align-self: baseline; }
  .dg-metric-section--compact .dg-metric-section__facts { grid-template-columns: none; grid-auto-columns: max-content; grid-auto-flow: column; gap: 0; }
  .dg-metric-section--compact .dg-metric-section__fact { padding: 0 var(--space-8); }
  .dg-metric-section--compact .dg-metric-section__fact:first-child { padding-left: 0; }
  .dg-metric-section--compact .dg-metric-section__fact:last-child { padding-right: 0; }
}

/* The cohort median, a neutral reference */
.dg-median { font-family: var(--font-sans); }
.dg-median__value { color: var(--color-text); font-size: var(--text-base); font-weight: 500; }
.dg-median__note { color: var(--color-text-secondary); font-weight: 400; }
.dg-median__cohort { display: block; color: var(--color-text-tertiary); font-size: var(--text-xs); }

/* Notes under a chart */
.dg-metric-notes { display: flex; flex-direction: column; gap: var(--space-2); margin: 0; padding: 0; list-style: none; font-family: var(--font-sans); }
.dg-metric-notes__item { padding: var(--space-3) var(--space-4); border-radius: var(--radius-md); background: var(--color-bg-sunken); color: var(--color-text-secondary); font-size: var(--text-md); line-height: 1.55; }
.dg-metric-notes__title { margin: 0; color: var(--color-text); font-weight: 500; }
.dg-metric-notes__body { max-width: 80ch; margin: 2px 0 0; }`,
      examples: [
        {
          name: "Section, group and metric",
          note: "A live KPI's section, its first group, and the group's first metric with a target.",
          width: 1000,
          html: String.raw`<section class="dg-kpi-section" id="rfh-section" aria-labelledby="dg-ex-ks1-title">
  <div class="dg-kpi-section__head">
    <span class="dg-status dg-status--accent"><span class="dg-status__dot" aria-hidden="true"></span>KPI RFH</span>
    <h2 class="dg-kpi-section__title" id="dg-ex-ks1-title">Revenue &amp; Financial Health</h2>
  </div>
  <div class="dg-kpi-section__body">
    <div class="dg-metric-group" id="group-revenue">
      <span class="dg-metric-group__icon" aria-hidden="true">{{icon:TrendUp}}</span>
      <div><h3 class="dg-metric-group__title">Revenue</h3><p class="dg-metric-group__desc">How much you sell and whether it keeps growing.</p></div>
    </div>
    <section class="dg-metric-section" id="metric-ar" tabindex="-1" aria-labelledby="dg-ex-ks1-ar">
      <div class="dg-metric-section__inner">
        <div class="dg-metric-section__head">
          <div class="dg-metric-section__heading">
            <span class="dg-metric-section__index" aria-hidden="true">01</span>
            <div>
              <div class="dg-metric-section__title-row"><h4 class="dg-metric-section__title" id="dg-ex-ks1-ar">Adjusted revenue<span class="dg-metric-section__ast" aria-hidden="true">*</span></h4><span class="dg-status dg-status--strong"><span class="dg-status__dot" aria-hidden="true"></span>Strong</span></div>
              <p class="dg-metric-section__def">Sales for the year, counting invoices raised but not yet paid.</p>
            </div>
          </div>
          <a class="dg-link dg-metric-section__link" href="#">View details{{icon:ArrowUpRight}}<span class="dg-sr-only"> for Adjusted revenue</span></a>
        </div>
        <div class="dg-metric-section__content">
          <dl class="dg-metric-section__facts">
            <div class="dg-metric-section__fact dg-metric-section__fact--lead"><dt class="dg-metric-section__label">Current</dt><dd class="dg-metric-section__value"><span class="dg-metric-section__lead"><span class="dg-metric-section__lead-n">₹9.9</span><span class="dg-metric-section__lead-unit">L</span></span></dd></div>
            <div class="dg-metric-section__fact"><dt class="dg-metric-section__label">Change</dt><dd class="dg-metric-section__value"><span class="dg-change dg-change--good dg-change--lg"><span class="dg-change__value"><span class="dg-change__glyph" aria-hidden="true">▲</span><span class="dg-sr-only">Up </span>+68%</span></span></dd><dd class="dg-metric-section__note">vs FY 2023-24</dd></div>
            <div class="dg-metric-section__fact"><dt class="dg-metric-section__label">Target</dt><dd class="dg-metric-section__value"><span class="dg-metric-section__plain"><span class="dg-metric-section__plain-n">₹15</span><span class="dg-metric-section__plain-unit"> L</span></span></dd><dd class="dg-metric-section__note"><span class="dg-metric-section__not-yet">Not yet</span></dd></div>
          </dl>
          <div class="dg-metric-section__chart" aria-hidden="true"></div>
        </div>
      </div>
    </section>
  </div>
</section>`,
        },
        {
          name: "Compact, with cohort median and notes",
          note: "Talent Pool's Retention: an observation, so no health pill and the cohort median instead of a target.",
          width: 1000,
          html: String.raw`<section class="dg-metric-section dg-metric-section--compact" id="metric-ret" tabindex="-1" aria-labelledby="dg-ex-ks2-title">
  <div class="dg-metric-section__inner">
    <div class="dg-metric-section__head">
      <div class="dg-metric-section__heading">
        <span class="dg-metric-section__index" aria-hidden="true">05</span>
        <div class="dg-metric-section__title-row"><h4 class="dg-metric-section__title" id="dg-ex-ks2-title">Retention<span class="dg-metric-section__ast" aria-hidden="true">*</span></h4></div>
      </div>
      <dl class="dg-metric-section__facts">
        <div class="dg-metric-section__fact dg-metric-section__fact--lead"><dt class="dg-metric-section__label">Current</dt><dd class="dg-metric-section__value"><span class="dg-metric-section__lead"><span class="dg-metric-section__lead-n">57</span><span class="dg-metric-section__lead-unit">%</span></span></dd><dd class="dg-metric-section__note">4 of the 7 here in April 2024</dd></div>
        <div class="dg-metric-section__fact"><dt class="dg-metric-section__label">Change</dt><dd class="dg-metric-section__value"><span class="dg-change dg-change--neutral dg-change--lg"><span class="dg-change__value"><span class="dg-change__glyph" aria-hidden="true">▼</span><span class="dg-sr-only">Down </span>−10</span> <span class="dg-change__unit">pts</span></span></dd><dd class="dg-metric-section__note">vs FY 2023-24</dd></div>
        <div class="dg-metric-section__fact"><dt class="dg-metric-section__label">Cohort median</dt><dd class="dg-metric-section__value"><span class="dg-metric-section__plain"><span class="dg-metric-section__plain-n">71%</span></span></dd><dd class="dg-metric-section__note">Across 64 similar startups</dd></div>
      </dl>
    </div>
    <div class="dg-metric-section__content">
      <div class="dg-metric-section__chart" aria-hidden="true"></div>
      <ul class="dg-metric-notes">
        <li class="dg-metric-notes__item"><p class="dg-metric-notes__title">Coverage fell as people left</p><p class="dg-metric-notes__body">Role coverage went from 6 of 6 departments to 4 of 6 in FY 2024-25, and retention from 67% to 57%. The same departures explain both: the marketer left in Q1, the tech lead in Q2 and the developer in Q3.</p></li>
        <li class="dg-metric-notes__item"><p class="dg-metric-notes__title">The team’s gap is the founders’ gap</p><p class="dg-metric-notes__body">Software engineering and product management are the critical skills neither founder has, and Product &amp; tech is the department that’s empty now.</p></li>
      </ul>
    </div>
  </div>
</section>`,
        },
        {
          name: "Not scored",
          note: "Customer concentration: no value yet, so a grey dash, Not scored, and the reason under the card.",
          width: 1000,
          html: String.raw`<section class="dg-metric-section" id="metric-conc" tabindex="-1" aria-labelledby="dg-ex-ks3-title">
  <div class="dg-metric-section__inner">
    <div class="dg-metric-section__head">
      <div class="dg-metric-section__heading">
        <span class="dg-metric-section__index" aria-hidden="true">07</span>
        <div>
          <div class="dg-metric-section__title-row"><h4 class="dg-metric-section__title" id="dg-ex-ks3-title">Customer concentration<span class="dg-metric-section__ast" aria-hidden="true">*</span></h4><span class="dg-status dg-status--na"><span class="dg-status__dot" aria-hidden="true"></span>Not scored</span></div>
          <p class="dg-metric-section__def">Share of revenue that comes from your largest customers.</p>
        </div>
      </div>
    </div>
    <div class="dg-metric-section__content">
      <dl class="dg-metric-section__facts">
        <div class="dg-metric-section__fact dg-metric-section__fact--lead"><dt class="dg-metric-section__label">Current</dt><dd class="dg-metric-section__value"><span class="dg-metric-section__lead"><span class="dg-metric-section__lead-n dg-metric-section__lead-n--none" aria-hidden="true">–</span><span class="dg-sr-only">No value yet</span></span></dd></div>
        <div class="dg-metric-section__fact"><dt class="dg-metric-section__label">Target</dt><dd class="dg-metric-section__value"><span class="dg-metric-section__plain"><span class="dg-metric-section__plain-n">Top 5 under 40%</span></span></dd></div>
      </dl>
    </div>
    <p class="dg-metric-section__reason">Not in MCA filings. Add your top-customer share to your MIS.</p>
  </div>
</section>`,
        },
        {
          name: "Loading",
          width: 1000,
          html: String.raw`<section class="dg-metric-section" id="metric-ccc" tabindex="-1" aria-labelledby="dg-ex-ks4-title" aria-busy="true">
  <div class="dg-metric-section__inner">
    <div class="dg-metric-section__heading"><div class="dg-metric-section__title-row"><h4 class="dg-metric-section__title" id="dg-ex-ks4-title">Cash conversion<span class="dg-metric-section__ast" aria-hidden="true">*</span></h4><span class="dg-skeleton" aria-hidden="true" style="width:64px;height:20px;border-radius:999px"></span></div></div>
    <div class="dg-metric-section__content" aria-hidden="true">
      <div class="dg-metric-section__facts">
        <div class="dg-metric-section__fact dg-metric-section__fact--lead"><span class="dg-metric-section__label">Current</span><span class="dg-skeleton dg-metric-section__value" style="width:96px;height:32px"></span></div>
        <div class="dg-metric-section__fact"><span class="dg-metric-section__label">Change</span><span class="dg-skeleton dg-metric-section__value" style="width:80px;height:16px"></span></div>
        <div class="dg-metric-section__fact"><span class="dg-metric-section__label">Target</span><span class="dg-skeleton dg-metric-section__value" style="width:64px;height:16px"></span></div>
      </div>
      <span class="dg-skeleton" style="height:220px;border-radius:16px"></span>
    </div>
    <span class="dg-sr-only" role="status">Loading Cash conversion</span>
  </div>
</section>`,
        },
        {
          name: "Error",
          width: 1000,
          html: String.raw`<section class="dg-metric-section" id="metric-gm" tabindex="-1" aria-labelledby="dg-ex-ks5-title">
  <div class="dg-metric-section__inner">
    <div class="dg-metric-section__heading"><div class="dg-metric-section__title-row"><h4 class="dg-metric-section__title" id="dg-ex-ks5-title">Margins<span class="dg-metric-section__ast" aria-hidden="true">*</span></h4></div></div>
    <div class="dg-error dg-metric-section__error" role="alert">
      <span class="dg-error__icon" aria-hidden="true">{{icon:WarningCircle}}</span>
      <p class="dg-error__title">Couldn’t load margins</p>
      <p class="dg-error__body">We couldn’t reach the scoring service. Your filings and scores are safe.</p>
      <div class="dg-error__action"><button class="dg-retry" type="button">{{icon:ArrowClockwise}}Retry</button></div>
    </div>
  </div>
</section>`,
        },
        {
          name: "Median fact",
          note: "On the Metrics page: the cohort median where a target would be, never coloured as met or missed.",
          html: String.raw`<div class="dg-median"><span class="dg-median__value">83% <span class="dg-median__note">of needed departments</span></span><span class="dg-median__cohort">Median of 64 similar startups</span></div>`,
        },
        {
          name: "KPI coming soon",
          width: 1000,
          html: String.raw`<section class="dg-kpi-section" id="customer-growth-section" aria-labelledby="dg-ex-ks6-title">
  <div class="dg-kpi-section__head">
    <span class="dg-status dg-status--na"><span class="dg-status__dot" aria-hidden="true"></span>KPI CG</span>
    <h2 class="dg-kpi-section__title" id="dg-ex-ks6-title">Customer Growth</h2>
  </div>
  <div class="dg-kpi-section__soon">
    <p class="dg-kpi-section__soon-title">Coming soon</p>
    <p class="dg-kpi-section__soon-body">This KPI isn’t available yet. Its content will appear here when it launches.</p>
  </div>
</section>`,
        },
        {
          name: "Every KPI still to come",
          note: "One line at the end of a page instead of an empty section each. Wraps under 592px.",
          width: 1000,
          html: String.raw`<div class="dg-soon-kpis">
  <p class="dg-soon-kpis__title">Coming soon</p>
  <p class="dg-soon-kpis__body">Assessments for Customer Growth, Retention, Unit Economics, Operational Efficiency, Product Engagement will appear here when each KPI launches.</p>
</div>`,
        },
      ],
    },

    /* ------------------------------------------------------------------------------------------------ Report index */
    {
      id: "report-index",
      name: "Report index",
      summary: "In this report: the report's sections in order, the one you are reading highlighted, as a sticky column or, on narrow screens, a select.",
      source: "src/components/datags/report/report-index.tsx (ReportIndex, ReportIndexSelect) · src/pages/Report.tsx",
      guidelines: [
        "An index, not tabs: the report is one long read, and the index shows where you are and what's next without hiding anything.",
        "The reports are the company's, not one KPI's, so each one is a top-level entry with no KPI heading above it. Its caret opens and closes its blocks.",
        "The section being read gets aria-current=\"location\" from the scroll-spy; its parent stays dark with a violet number (is-parent).",
        "Sections not built yet keep their place in the order, greyed, with a clock and Coming soon in words.",
        "From 1280px it is a 232px sticky column left of the report. Narrower, the same list is a sticky select; upcoming sections are disabled options.",
      ],
      a11y: [
        "A <nav> labelled In this report. Each report's caret is a button with aria-expanded and aria-controls, labelled Collapse or Expand and the report's name.",
        "The select has a visible label and jumps to the chosen section.",
      ],
      stage: "canvas",
      css: String.raw`.dg-report-index { color: var(--color-text); font-family: var(--font-sans); font-size: var(--text-base); }
.dg-report-index__title { margin: 0 0 var(--space-3); padding: 0 var(--space-3); color: var(--color-text-tertiary); font-size: var(--text-sm); font-weight: 500; }
.dg-report-index__caret { display: grid; flex: none; width: 14px; height: 14px; font-size: 14px; color: var(--color-text-tertiary); transition: transform var(--dur-fast) ease; }
.dg-report-index [aria-expanded="false"] > .dg-report-index__caret { transform: rotate(-90deg); }
.dg-report-index__list { display: flex; flex-direction: column; gap: 2px; margin: 0; padding: 0; border-left: 1px solid var(--color-border); list-style: none; }
.dg-report-index__sublist { display: flex; flex-direction: column; gap: 2px; margin: 2px 0 var(--space-1); padding: 0; list-style: none; }
.dg-report-index__list[hidden], .dg-report-index__sublist[hidden] { display: none; }
.dg-report-index__item { position: relative; }
.dg-report-index__link {
  position: relative; display: flex; align-items: flex-start; gap: var(--space-2-5); padding: var(--space-1-5) var(--space-2) var(--space-1-5) var(--space-3);
  border-radius: 8px; color: var(--color-text-secondary); font-size: var(--text-md); font-weight: 500; line-height: 1.375; text-decoration: none;
  transition: color var(--dur-fast) ease, background-color var(--dur-fast) ease;
}
.dg-report-index__link--has-sub { padding-right: 36px; }
.dg-report-index__link--sub { padding-left: 42px; color: var(--color-text-tertiary); font-weight: 400; }
.dg-report-index__link:hover, .dg-report-index__link.is-hover { color: var(--color-text); }
.dg-report-index__link:focus-visible, .dg-report-index__link.is-focus { outline: 2px solid var(--color-focus-quiet); outline-offset: 1px; }
.dg-report-index__link.is-parent { color: var(--color-text); font-weight: 500; }
.dg-report-index__link[aria-current="location"] { background: var(--color-primary-wash); color: var(--color-primary); font-weight: 500; }
.dg-report-index__link[aria-current="location"]::before { content: ""; position: absolute; top: 6px; bottom: 6px; left: 0; width: 3px; border-radius: 0 999px 999px 0; background: var(--color-primary); }
.dg-report-index__num { flex: none; width: 20px; color: var(--color-text-tertiary); font-variant-numeric: tabular-nums; }
.dg-report-index__link.is-parent .dg-report-index__num, .dg-report-index__link[aria-current="location"] .dg-report-index__num { color: var(--color-primary); }
.dg-report-index__sub-toggle {
  position: absolute; top: var(--space-1); right: var(--space-1); display: grid; place-items: center; width: 28px; height: 28px; padding: 0;
  border: 0; border-radius: 6px; background: none; color: var(--color-text-tertiary); cursor: pointer; transition: background-color var(--dur-fast) ease, color var(--dur-fast) ease;
}
.dg-report-index__sub-toggle:hover, .dg-report-index__sub-toggle.is-hover { background: rgb(var(--rgb-ink) / 0.05); color: var(--color-text); }
.dg-report-index__sub-toggle:focus-visible, .dg-report-index__sub-toggle.is-focus { outline: 2px solid var(--color-focus-quiet); outline-offset: 1px; }
.dg-report-index__coming { display: flex; align-items: flex-start; gap: var(--space-2-5); padding: var(--space-1-5) var(--space-2) var(--space-1-5) var(--space-3); color: var(--color-text-tertiary); font-size: var(--text-md); line-height: 1.375; }
.dg-report-index__soon { display: flex; align-items: center; gap: var(--space-1); margin-top: 2px; font-size: var(--text-sm); }
.dg-report-index__soon .dg-icon { width: 12px; height: 12px; }

/* Narrow screens: a sticky select */
.dg-report-select {
  display: flex; align-items: center; gap: var(--space-3); padding: var(--space-1) var(--space-1) var(--space-1) var(--space-4);
  border: 1px solid var(--color-border); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-bg-surface) 90%, transparent); box-shadow: var(--shadow-card);
  -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); font-family: var(--font-sans);
}
.dg-report-select__label { flex: none; color: var(--color-text-tertiary); font-size: var(--text-sm); }
.dg-report-select__field { position: relative; flex: 1; min-width: 0; }
.dg-report-select__control {
  width: 100%; height: var(--control-md); padding: 0 36px 0 var(--space-2); overflow: hidden; border: 0; border-radius: var(--radius-full);
  background: transparent; color: var(--color-text); font: 500 var(--text-base) var(--font-sans); text-overflow: ellipsis; white-space: nowrap; cursor: pointer;
  -webkit-appearance: none; appearance: none;
}
.dg-report-select__control:focus-visible, .dg-report-select__control.is-focus { outline: 2px solid var(--color-focus); outline-offset: 1px; }
.dg-report-select__field > .dg-icon { position: absolute; top: 50%; right: var(--space-3); width: 16px; height: 16px; color: var(--color-text-tertiary); pointer-events: none; transform: translateY(-50%); }`,
      js: String.raw`const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const jump = (id) => { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }); };
root.querySelectorAll(".dg-report-index__sub-toggle").forEach((btn) => {
  btn.addEventListener("click", () => {
    const open = btn.getAttribute("aria-expanded") !== "true";
    btn.setAttribute("aria-expanded", String(open));
    const list = root.querySelector("#" + btn.getAttribute("aria-controls"));
    if (list) list.hidden = !open;
    if (btn.dataset.title) btn.setAttribute("aria-label", (open ? "Collapse " : "Expand ") + btn.dataset.title);
  });
});
root.querySelectorAll(".dg-report-index").forEach((nav) => {
  nav.addEventListener("click", (e) => {
    const link = e.target.closest(".dg-report-index__link");
    if (!link) return;
    e.preventDefault();
    nav.querySelectorAll(".dg-report-index__link").forEach((a) => { a.removeAttribute("aria-current"); a.classList.remove("is-parent"); });
    link.setAttribute("aria-current", "location");
    const item = link.closest(".dg-report-index__item");
    const parent = item && item.querySelector(".dg-report-index__link");
    if (parent && parent !== link) parent.classList.add("is-parent");
    jump(link.getAttribute("href").slice(1));
  });
});
root.querySelectorAll(".dg-report-select__control").forEach((sel) => sel.addEventListener("change", () => jump(sel.value)));`,
      examples: [
        {
          name: "Reading a block",
          note: "Break-even is being read, so Financial gap stays dark with a violet number. Click a row to move the highlight.",
          width: 260,
          html: String.raw`<nav class="dg-report-index" aria-labelledby="dg-ex-ri1-title">
  <p class="dg-report-index__title" id="dg-ex-ri1-title">In this report</p>
  <ol class="dg-report-index__list">
    <li class="dg-report-index__item">
      <a class="dg-report-index__link dg-report-index__link--has-sub is-parent" href="#rfh-financial-gap"><span class="dg-report-index__num" aria-hidden="true">01</span><span>Financial gap and opportunity</span></a>
      <button class="dg-report-index__sub-toggle" type="button" aria-expanded="true" aria-controls="dg-ex-ri1-gap" aria-label="Collapse Financial gap and opportunity" data-title="Financial gap and opportunity"><span class="dg-report-index__caret">{{icon:CaretDown}}</span></button>
      <ol class="dg-report-index__sublist" id="dg-ex-ri1-gap">
        <li><a class="dg-report-index__link dg-report-index__link--sub" href="#rfh-gap-block-break-even" aria-current="location">Break-even</a></li>
        <li><a class="dg-report-index__link dg-report-index__link--sub" href="#rfh-gap-block-waterfall">Where revenue went</a></li>
        <li><a class="dg-report-index__link dg-report-index__link--sub" href="#rfh-gap-block-plan">Deck vs filed</a></li>
        <li><a class="dg-report-index__link dg-report-index__link--sub" href="#rfh-gap-block-peers">How you compare</a></li>
        <li><a class="dg-report-index__link dg-report-index__link--sub" href="#rfh-gap-block-actions">Where to act</a></li>
        <li><a class="dg-report-index__link dg-report-index__link--sub" href="#rfh-gap-block-data">Improve this read</a></li>
      </ol>
    </li>
    <li class="dg-report-index__item">
      <a class="dg-report-index__link dg-report-index__link--has-sub" href="#rfh-claims"><span class="dg-report-index__num" aria-hidden="true">02</span><span>Market claims and market size</span></a>
      <button class="dg-report-index__sub-toggle" type="button" aria-expanded="false" aria-controls="dg-ex-ri1-claims" aria-label="Expand Market claims and market size" data-title="Market claims and market size"><span class="dg-report-index__caret">{{icon:CaretDown}}</span></button>
      <ol class="dg-report-index__sublist" id="dg-ex-ri1-claims" hidden>
        <li><a class="dg-report-index__link dg-report-index__link--sub" href="#rfh-claims-block-claims">Claims against our data</a></li>
        <li><a class="dg-report-index__link dg-report-index__link--sub" href="#rfh-claims-block-detail">Claim by claim</a></li>
        <li><a class="dg-report-index__link dg-report-index__link--sub" href="#rfh-claims-block-sizes">TAM, SAM and SOM</a></li>
        <li><a class="dg-report-index__link dg-report-index__link--sub" href="#rfh-claims-block-customers">Who the deck sells to</a></li>
        <li><a class="dg-report-index__link dg-report-index__link--sub" href="#rfh-claims-block-fixes">What to fix</a></li>
      </ol>
    </li>
    <li class="dg-report-index__coming"><span class="dg-report-index__num" aria-hidden="true">03</span><span>Growth drivers<span class="dg-report-index__soon">{{icon:Clock}}Coming soon</span></span></li>
    <li class="dg-report-index__coming"><span class="dg-report-index__num" aria-hidden="true">04</span><span>Unit economics and pricing<span class="dg-report-index__soon">{{icon:Clock}}Coming soon</span></span></li>
  </ol>
</nav>`,
        },
        {
          name: "Reports collapsed",
          note: "Each report's caret hides its blocks; the reports themselves always stay listed. Click a caret to open one.",
          width: 260,
          html: String.raw`<nav class="dg-report-index" aria-labelledby="dg-ex-ri2-title">
  <p class="dg-report-index__title" id="dg-ex-ri2-title">In this report</p>
  <ol class="dg-report-index__list">
    <li class="dg-report-index__item">
      <a class="dg-report-index__link dg-report-index__link--has-sub" href="#rfh-financial-gap" aria-current="location"><span class="dg-report-index__num" aria-hidden="true">01</span><span>Financial gap and opportunity</span></a>
      <button class="dg-report-index__sub-toggle" type="button" aria-expanded="false" aria-controls="dg-ex-ri2-gap" aria-label="Expand Financial gap and opportunity" data-title="Financial gap and opportunity"><span class="dg-report-index__caret">{{icon:CaretDown}}</span></button>
      <ol class="dg-report-index__sublist" id="dg-ex-ri2-gap" hidden>
        <li><a class="dg-report-index__link dg-report-index__link--sub" href="#rfh-gap-block-break-even">Break-even</a></li>
        <li><a class="dg-report-index__link dg-report-index__link--sub" href="#rfh-gap-block-waterfall">Where revenue went</a></li>
        <li><a class="dg-report-index__link dg-report-index__link--sub" href="#rfh-gap-block-plan">Deck vs filed</a></li>
      </ol>
    </li>
    <li class="dg-report-index__item">
      <a class="dg-report-index__link dg-report-index__link--has-sub" href="#rfh-claims"><span class="dg-report-index__num" aria-hidden="true">02</span><span>Market claims and market size</span></a>
      <button class="dg-report-index__sub-toggle" type="button" aria-expanded="false" aria-controls="dg-ex-ri2-claims" aria-label="Expand Market claims and market size" data-title="Market claims and market size"><span class="dg-report-index__caret">{{icon:CaretDown}}</span></button>
      <ol class="dg-report-index__sublist" id="dg-ex-ri2-claims" hidden>
        <li><a class="dg-report-index__link dg-report-index__link--sub" href="#rfh-claims-block-claims">Claims against our data</a></li>
        <li><a class="dg-report-index__link dg-report-index__link--sub" href="#rfh-claims-block-sizes">TAM, SAM and SOM</a></li>
      </ol>
    </li>
  </ol>
</nav>`,
        },
        { name: "Row, hover", pin: "is-hover", width: 260, html: String.raw`<a class="dg-report-index__link" href="#rfh-claims"><span class="dg-report-index__num" aria-hidden="true">02</span><span>Market claims and market size</span></a>` },
        { name: "Row, focus", pin: "is-focus", width: 260, note: "The quiet grey ring used on navigation rows.", html: String.raw`<a class="dg-report-index__link" href="#rfh-claims"><span class="dg-report-index__num" aria-hidden="true">02</span><span>Market claims and market size</span></a>` },
        {
          name: "Phone select",
          note: "Under 1280px. The reports and their blocks in one list, with no KPI group; upcoming sections are listed but disabled.",
          width: 358,
          html: String.raw`<div class="dg-report-select">
  <label class="dg-report-select__label" for="dg-ex-ri3-select">In this report</label>
  <div class="dg-report-select__field">
    <select class="dg-report-select__control" id="dg-ex-ri3-select">
      <option value="rfh-financial-gap">01 Financial gap and opportunity</option>
      <option value="rfh-gap-block-break-even" selected>   Break-even</option>
      <option value="rfh-gap-block-waterfall">   Where revenue went</option>
      <option value="rfh-claims">02 Market claims and market size</option>
      <option value="growth-drivers" disabled>03 Growth drivers (coming soon)</option>
    </select>
    {{icon:CaretDown}}
  </div>
</div>`,
        },
      ],
    },

    /* ------------------------------------------------------------------------------------------------ Split accordion */
    {
      id: "accordion",
      name: "Split accordion",
      summary: "Rows on a card, split by hairlines; the open row lifts away onto its own rounded panel. One open at a time.",
      source: "src/components/watermelon/card-split-accordian.tsx (SplitAccordion)",
      guidelines: [
        "Rows sit flat on the parent card. Opening one closes the others; clicking the open row closes it.",
        "The open row's round caret turns black and points up; the panel's hairlines above and below it go.",
        "A row with nothing to open is plain text with an optional trailing element, greyed when it is muted.",
        "Not placed on a page in the prototype yet; the rows here use Talent Pool's next moves.",
      ],
      a11y: [
        "Each row is a <button> with aria-expanded and aria-controls; its panel is role=\"region\" named after the row, and hidden while closed.",
        "A row's header holds no other interactive element.",
      ],
      stage: "surface",
      css: String.raw`.dg-accordion { container-type: inline-size; display: flex; flex-direction: column; margin: 0; padding: 0; list-style: none; color: var(--color-text); font-family: var(--font-sans); }
.dg-accordion__card {
  overflow: hidden; border-bottom: 1px solid var(--color-border); border-radius: 0; background: transparent;
  transition: border-radius var(--dur-base) var(--ease-spring), margin var(--dur-base) var(--ease-spring), background-color var(--dur-base) var(--ease-spring);
}
.dg-accordion__card:has(> [aria-expanded="true"]) { margin: var(--space-2) 0; border-bottom-color: transparent; border-radius: 18px; background: var(--color-bg-open); } /* 18px: no token */
.dg-accordion__item:has(+ .dg-accordion__item > .dg-accordion__card > [aria-expanded="true"]) > .dg-accordion__card { border-bottom-color: transparent; }
.dg-accordion__trigger {
  display: flex; align-items: center; gap: var(--space-4); width: 100%; padding: var(--space-4) var(--space-3);
  border: 0; border-radius: inherit; background: none; color: inherit; font: inherit; text-align: left; cursor: pointer; transition: background-color var(--dur-fast) ease;
}
.dg-accordion__trigger:hover, .dg-accordion__trigger.is-hover { background: color-mix(in srgb, var(--color-bg-open) 60%, transparent); }
.dg-accordion__trigger:focus-visible, .dg-accordion__trigger.is-focus { outline: 2px solid var(--color-focus); outline-offset: -3px; }
.dg-accordion__header { flex: 1; min-width: 0; }
.dg-accordion__kicker { display: block; color: var(--color-text-tertiary); font-size: var(--text-sm); }
.dg-accordion__title { display: block; margin-top: 2px; font-size: var(--text-lg); font-weight: 500; }
.dg-accordion__chevron {
  display: grid; place-items: center; flex: none; width: var(--control-sm); height: var(--control-sm);
  border: 1px solid var(--color-border-strong); border-radius: var(--radius-full); background: var(--color-bg-surface); color: var(--color-text);
  transition: transform var(--dur-base) var(--ease-spring), background-color var(--dur-fast) ease, border-color var(--dur-fast) ease, color var(--dur-fast) ease;
}
.dg-accordion__chevron .dg-icon { width: 16px; height: 16px; }
[aria-expanded="true"] > .dg-accordion__chevron { border-color: var(--color-action); background: var(--color-action); color: var(--color-on-action); transform: rotate(180deg); }
.dg-accordion__panel[hidden] { display: none; }
.dg-accordion__body { max-width: 72ch; margin: 0; padding: 0 var(--space-3) var(--space-4); color: var(--color-text-secondary); font-size: var(--text-base); line-height: 1.55; }
.dg-accordion__static { display: flex; align-items: center; gap: var(--space-4); padding: var(--space-4) var(--space-3); }
.dg-accordion__static--muted { color: var(--color-text-tertiary); }
.dg-accordion__trailing { display: inline-flex; align-items: center; gap: var(--space-1); font-size: var(--text-sm); }
.dg-accordion__trailing .dg-icon { width: 12px; height: 12px; }
@container (min-width: 592px) {
  .dg-accordion__trigger, .dg-accordion__static { padding: var(--space-4); }
  .dg-accordion__body { padding: 0 var(--space-4) var(--space-4); }
}`,
      js: String.raw`root.querySelectorAll(".dg-accordion").forEach((list) => {
  list.addEventListener("click", (e) => {
    const btn = e.target.closest(".dg-accordion__trigger");
    if (!btn || !list.contains(btn)) return;
    const open = btn.getAttribute("aria-expanded") !== "true";
    list.querySelectorAll(".dg-accordion__trigger").forEach((b) => {
      const on = b === btn && open;
      b.setAttribute("aria-expanded", String(on));
      const panel = list.querySelector("#" + b.getAttribute("aria-controls"));
      if (panel) panel.hidden = !on;
    });
  });
});`,
      examples: [
        {
          name: "One open",
          note: "Click another row to move the panel; click the open row to close it.",
          width: 640,
          html: String.raw`<ul class="dg-accordion">
  <li class="dg-accordion__item"><div class="dg-accordion__card">
    <button class="dg-accordion__trigger" type="button" aria-expanded="true" aria-controls="dg-ex-ac1-p1"><span class="dg-accordion__header"><span class="dg-accordion__kicker">Close a gap</span><span class="dg-accordion__title">Get product and engineering onto the team</span></span><span class="dg-accordion__chevron">{{icon:CaretDown}}</span></button>
    <div class="dg-accordion__panel" id="dg-ex-ac1-p1" role="region" aria-label="Get product and engineering onto the team details"><p class="dg-accordion__body">Neither founder has worked in software engineering or product management, and Product &amp; tech has had no one since Q3 FY25. A technical co-founder, a fractional CTO or a contract team would cover both while you hire.</p></div>
  </div></li>
  <li class="dg-accordion__item"><div class="dg-accordion__card">
    <button class="dg-accordion__trigger" type="button" aria-expanded="false" aria-controls="dg-ex-ac1-p2"><span class="dg-accordion__header"><span class="dg-accordion__kicker">Keep people</span><span class="dg-accordion__title">Find out why people left this year</span></span><span class="dg-accordion__chevron">{{icon:CaretDown}}</span></button>
    <div class="dg-accordion__panel" id="dg-ex-ac1-p2" role="region" aria-label="Find out why people left this year details" hidden><p class="dg-accordion__body">3 of the 7 people here in April 2024 have gone: the marketer, tech lead and developer. Short conversations with them would show whether it was pay, the role or something else.</p></div>
  </div></li>
  <li class="dg-accordion__item"><div class="dg-accordion__card">
    <button class="dg-accordion__trigger" type="button" aria-expanded="false" aria-controls="dg-ex-ac1-p3"><span class="dg-accordion__header"><span class="dg-accordion__kicker">Decide</span><span class="dg-accordion__title">Choose whether marketing needs an owner</span></span><span class="dg-accordion__chevron">{{icon:CaretDown}}</span></button>
    <div class="dg-accordion__panel" id="dg-ex-ac1-p3" role="region" aria-label="Choose whether marketing needs an owner details" hidden><p class="dg-accordion__body">Marketing has had no one since the marketer left in Q1 FY25. Schools reach you through partnerships today, so leaving it empty may be fine; it’s worth deciding on purpose.</p></div>
  </div></li>
  <li class="dg-accordion__item"><div class="dg-accordion__card">
    <div class="dg-accordion__static dg-accordion__static--muted"><span class="dg-accordion__header"><span class="dg-accordion__title">Growth drivers</span></span><span class="dg-accordion__trailing">{{icon:Clock}}Coming soon</span></div>
  </div></li>
</ul>`,
        },
        {
          name: "Closed",
          width: 640,
          html: String.raw`<ul class="dg-accordion">
  <li class="dg-accordion__item"><div class="dg-accordion__card">
    <button class="dg-accordion__trigger" type="button" aria-expanded="false" aria-controls="dg-ex-ac2-p1"><span class="dg-accordion__header"><span class="dg-accordion__kicker">Close a gap</span><span class="dg-accordion__title">Get product and engineering onto the team</span></span><span class="dg-accordion__chevron">{{icon:CaretDown}}</span></button>
    <div class="dg-accordion__panel" id="dg-ex-ac2-p1" role="region" aria-label="Get product and engineering onto the team details" hidden><p class="dg-accordion__body">Neither founder has worked in software engineering or product management, and Product &amp; tech has had no one since Q3 FY25.</p></div>
  </div></li>
  <li class="dg-accordion__item"><div class="dg-accordion__card">
    <button class="dg-accordion__trigger" type="button" aria-expanded="false" aria-controls="dg-ex-ac2-p2"><span class="dg-accordion__header"><span class="dg-accordion__kicker">Keep people</span><span class="dg-accordion__title">Find out why people left this year</span></span><span class="dg-accordion__chevron">{{icon:CaretDown}}</span></button>
    <div class="dg-accordion__panel" id="dg-ex-ac2-p2" role="region" aria-label="Find out why people left this year details" hidden><p class="dg-accordion__body">3 of the 7 people here in April 2024 have gone: the marketer, tech lead and developer.</p></div>
  </div></li>
</ul>`,
        },
        { name: "Row, hover", pin: "is-hover", width: 640, html: String.raw`<button class="dg-accordion__trigger" type="button" aria-expanded="false"><span class="dg-accordion__header"><span class="dg-accordion__kicker">Keep people</span><span class="dg-accordion__title">Find out why people left this year</span></span><span class="dg-accordion__chevron">{{icon:CaretDown}}</span></button>` },
        { name: "Row, focus", pin: "is-focus", width: 640, note: "Keyboard focus only (:focus-visible), drawn inside the row.", html: String.raw`<button class="dg-accordion__trigger" type="button" aria-expanded="false"><span class="dg-accordion__header"><span class="dg-accordion__kicker">Keep people</span><span class="dg-accordion__title">Find out why people left this year</span></span><span class="dg-accordion__chevron">{{icon:CaretDown}}</span></button>` },
      ],
    },

    /* ------------------------------------------------------------------------------------------------ First assessment */
    {
      id: "first-assessment",
      name: "First assessment",
      summary: "Ask me straight after registration: one card that shows the first assessment being prepared, stage by stage, until it is ready.",
      source: "src/components/datags/first-assessment.tsx (FirstAssessmentView) · src/lib/first-assessment.ts",
      guidelines: [
        "Three stages: Fetching filings, Analysing, Ready. The headline and the line under it change with each.",
        "While it works, promise an email so the founder can leave. When it's ready, one black pill opens Ask me: See where you stand.",
        "In the app the sphere is a canvas animation that gathers, links up and settles. This is its still frame, which reduced motion also shows; the links fade with the stage.",
        "The error state isn't in the prototype yet; it follows the shared one (dg-error with dg-retry).",
      ],
      a11y: [
        "The headline sits in an aria-live=\"polite\" region, so each stage is announced.",
        "The steps are an <ol> labelled Progress, the current one aria-current=\"step\" with hidden words (in progress) or (done).",
        "The sphere is decorative. The Ready button takes focus when it appears.",
      ],
      stage: "canvas",
      css: String.raw`.dg-first { container-type: inline-size; color: var(--color-text); font-family: var(--font-sans); }
.dg-first__h1 { margin: 0; font-size: 28px; font-weight: 500; letter-spacing: var(--tracking-tighter); } /* 28px and 34px: no tokens */
.dg-first__card {
  width: 100%; max-width: 600px; margin: var(--space-6) auto 0; padding: var(--space-8) var(--space-6); text-align: center;
  border: 1px solid var(--color-border); border-radius: var(--radius-2xl); background: var(--color-bg-surface); box-shadow: var(--shadow-card);
}
/* The still sphere: links and dots drawn from the app's 96 points; the app's canvas paints them in the primary violet */
.dg-first__sphere { position: relative; width: 240px; height: 240px; margin: 0 auto; background: radial-gradient(circle closest-side, color-mix(in srgb, var(--color-primary) 12%, transparent), transparent); }
.dg-first__sphere::before, .dg-first__sphere::after { content: ""; position: absolute; inset: 0; background-position: center; background-repeat: no-repeat; background-size: contain; }
.dg-first__sphere::before { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 240' fill='none' stroke='%235546e0' stroke-width='.9'%3E%3Cpath stroke-opacity='0.2' d='M120 186L117 201M120 186L109 187M109 187L86 181M91 184L94 173M94 173L69 156M163 149L142 127M163 149L181 127M115 108L135 88M50 118L66 93M86 98L103 71M135 88L149 72M66 93L83 71M103 71L123 56M149 72L156 61M83 71L71 70M156 61L132 53M124 62L120 53'/%3E%3Cpath stroke-opacity='0.1' d='M120 186L149 191M120 186L91 184M117 201L149 191M117 201L91 184M117 201L140 182M109 187L130 192M149 191L140 182M149 191L158 182M149 191L172 177M91 184L86 181M91 184L71 169M130 192L108 194M130 192L153 189M140 182L172 177M140 182L127 162M86 181L71 169M86 181L83 177M158 182L186 174M158 182L170 169M94 173L127 162M94 173L97 140M108 194L125 179M172 177L163 149M172 177L182 146M71 169L69 156M71 169L55 168M71 169L54 146M153 189L170 169M127 162L97 140M127 162L142 127M83 177L95 169M83 177L69 155M186 174L182 146M186 174L185 151M69 156L54 146M69 156L61 127M125 179L144 167M125 179L112 164M55 168L69 155M55 168L48 140M170 169L185 151M170 169L162 152M97 140L61 127M97 140L115 108M95 169L112 164M95 169L76 156M182 146L181 127M182 146L204 134M54 146L48 140M54 146L50 118M144 167L162 152M144 167L134 154M142 127L115 108M142 127L168 103M142 127L135 88M69 155L47 138M185 151L204 134M185 151L181 138M61 127L50 118M61 127L86 98M112 164L99 146M181 127L168 103M181 127L201 109M48 140L47 138M48 140L48 115M162 152L181 138M162 152L154 140M115 108L86 98M204 134L201 109M204 134L189 119M50 118L48 115M134 154L120 138M168 103L135 88M168 103L180 86M47 138L51 113M181 138L189 119M181 138L175 125M86 98L66 93M86 98L83 71M99 146L90 127M201 109L180 86M201 109L189 98M48 115L51 113M48 115L56 91M154 140L139 125M135 88L103 71M73 132L90 127M73 132L59 111M189 119L189 98M189 119L174 108M66 93L56 91M180 86L149 72M180 86L183 73M51 113L59 111M51 113L58 91M175 125L155 111M103 71L83 71M90 127L109 120M90 127L83 107M189 98L183 73M189 98L182 86M56 91L58 91M56 91L71 70M139 125L155 111M139 125L126 110M149 72L123 56M59 111L83 107M59 111L65 88M174 108L182 86M174 108L162 95M83 71L98 44M109 120L126 110M109 120L102 101M183 73L156 61M183 73L166 72M58 91L65 88M58 91L66 63M155 111L162 95M155 111L140 95M123 56L98 44M123 56L132 53M83 107L102 101M83 107L86 86M182 86L166 72M182 86L159 79M71 70L66 63M71 70L92 51M126 110L140 95M156 61L166 72M156 61L149 54M65 88L86 86M162 95L159 79M98 44L92 51M102 101L117 87M166 72L159 79M166 72L149 54M66 63L92 51M66 63L85 66M140 95L145 72M132 53L149 54M132 53L116 38M86 86L85 66M86 86L106 77M159 79L144 58M92 51L116 38M92 51L102 50M117 87L106 77M149 54L144 58M85 66L102 50M145 72L124 62M116 38L102 50M106 77L124 62M144 58L120 53M102 50L120 53'/%3E%3C/svg%3E"); transition: opacity var(--dur-slow) ease; }
.dg-first__sphere::after { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 240' fill='%235546e0'%3E%3Cg fill-opacity='0.2'%3E%3Ccircle cx='120' cy='138' r='1.2'/%3E%3C/g%3E%3Cg fill-opacity='0.3'%3E%3Ccircle cx='99' cy='146' r='1.8'/%3E%3Ccircle cx='134' cy='154' r='1.8'/%3E%3Ccircle cx='109' cy='120' r='0.8'/%3E%3Ccircle cx='126' cy='110' r='1.5'/%3E%3Ccircle cx='139' cy='125' r='0.8'/%3E%3Ccircle cx='117' cy='87' r='1.1'/%3E%3Ccircle cx='140' cy='95' r='1.1'/%3E%3Ccircle cx='102' cy='101' r='1.6'/%3E%3Ccircle cx='90' cy='127' r='1.3'/%3E%3Ccircle cx='154' cy='140' r='1.3'/%3E%3Ccircle cx='155' cy='111' r='1.6'/%3E%3Ccircle cx='112' cy='164' r='1.1'/%3E%3Ccircle cx='83' cy='107' r='0.9'/%3E%3C/g%3E%3Cg fill-opacity='0.4'%3E%3Ccircle cx='145' cy='72' r='1.9'/%3E%3Ccircle cx='76' cy='156' r='1.2'/%3E%3Ccircle cx='175' cy='125' r='0.9'/%3E%3Ccircle cx='124' cy='62' r='2'/%3E%3Ccircle cx='106' cy='77' r='1.2'/%3E%3Ccircle cx='144' cy='167' r='1.2'/%3E%3Ccircle cx='86' cy='86' r='1.7'/%3E%3Ccircle cx='162' cy='95' r='1.3'/%3E%3Ccircle cx='59' cy='111' r='1.5'/%3E%3Ccircle cx='73' cy='132' r='2'/%3E%3Ccircle cx='125' cy='179' r='1.8'/%3E%3Ccircle cx='95' cy='169' r='1.8'/%3E%3Ccircle cx='162' cy='152' r='2.1'/%3E%3Ccircle cx='120' cy='53' r='1.1'/%3E%3Ccircle cx='65' cy='88' r='1.1'/%3E%3C/g%3E%3Cg fill-opacity='0.5'%3E%3Ccircle cx='159' cy='79' r='2.2'/%3E%3Ccircle cx='181' cy='138' r='1.7'/%3E%3Ccircle cx='174' cy='108' r='1.9'/%3E%3Ccircle cx='85' cy='66' r='1.9'/%3E%3Ccircle cx='144' cy='58' r='1.7'/%3E%3Ccircle cx='108' cy='194' r='1.2'/%3E%3Ccircle cx='153' cy='189' r='2'/%3E%3Ccircle cx='47' cy='138' r='1.5'/%3E%3Ccircle cx='69' cy='155' r='2'/%3E%3Ccircle cx='102' cy='50' r='2'/%3E%3Ccircle cx='170' cy='169' r='1.5'/%3E%3Ccircle cx='83' cy='177' r='1.3'/%3E%3Ccircle cx='182' cy='86' r='1.5'/%3E%3Ccircle cx='51' cy='113' r='2.3'/%3E%3Ccircle cx='189' cy='119' r='1.3'/%3E%3C/g%3E%3Cg fill-opacity='0.6'%3E%3Ccircle cx='130' cy='192' r='1.4'/%3E%3Ccircle cx='58' cy='91' r='1.9'/%3E%3Ccircle cx='185' cy='151' r='2.4'/%3E%3Ccircle cx='66' cy='63' r='1.4'/%3E%3Ccircle cx='166' cy='72' r='2.4'/%3E%3Ccircle cx='149' cy='54' r='1.9'/%3E%3Ccircle cx='116' cy='38' r='1.5'/%3E%3Ccircle cx='55' cy='168' r='1.5'/%3E%3Ccircle cx='86' cy='181' r='2'/%3E%3Ccircle cx='109' cy='187' r='2'/%3E%3Ccircle cx='158' cy='182' r='2.2'/%3E%3Ccircle cx='48' cy='140' r='2.3'/%3E%3Ccircle cx='189' cy='98' r='2.3'/%3E%3Ccircle cx='92' cy='51' r='1.5'/%3E%3Ccircle cx='204' cy='134' r='2.1'/%3E%3Ccircle cx='48' cy='115' r='1.8'/%3E%3C/g%3E%3Cg fill-opacity='0.7'%3E%3Ccircle cx='186' cy='174' r='1.8'/%3E%3Ccircle cx='71' cy='70' r='2.1'/%3E%3Ccircle cx='56' cy='91' r='2.6'/%3E%3Ccircle cx='132' cy='53' r='2.1'/%3E%3Ccircle cx='120' cy='186' r='1.6'/%3E%3Ccircle cx='71' cy='169' r='2.2'/%3E%3Ccircle cx='183' cy='73' r='1.9'/%3E%3Ccircle cx='156' cy='61' r='2.7'/%3E%3Ccircle cx='182' cy='146' r='2.7'/%3E%3Ccircle cx='149' cy='191' r='2.5'/%3E%3Ccircle cx='54' cy='146' r='1.7'/%3E%3Ccircle cx='98' cy='44' r='2.2'/%3E%3Ccircle cx='201' cy='109' r='1.7'/%3E%3Ccircle cx='91' cy='184' r='2.8'/%3E%3Ccircle cx='83' cy='71' r='2.8'/%3E%3C/g%3E%3Cg fill-opacity='0.8'%3E%3Ccircle cx='50' cy='118' r='2.6'/%3E%3Ccircle cx='66' cy='93' r='2.1'/%3E%3Ccircle cx='117' cy='201' r='2.1'/%3E%3Ccircle cx='123' cy='56' r='2.8'/%3E%3Ccircle cx='149' cy='72' r='2.1'/%3E%3Ccircle cx='180' cy='86' r='2.6'/%3E%3Ccircle cx='181' cy='127' r='2.4'/%3E%3Ccircle cx='172' cy='177' r='2.1'/%3E%3Ccircle cx='69' cy='156' r='2.4'/%3E%3Ccircle cx='140' cy='182' r='2.2'/%3E%3Ccircle cx='163' cy='149' r='3'/%3E%3Ccircle cx='94' cy='173' r='3'/%3E%3Ccircle cx='86' cy='98' r='2.7'/%3E%3Ccircle cx='103' cy='71' r='2.2'/%3E%3Ccircle cx='135' cy='88' r='2.7'/%3E%3Ccircle cx='142' cy='127' r='2.5'/%3E%3Ccircle cx='168' cy='103' r='2'/%3E%3C/g%3E%3Cg fill-opacity='0.9'%3E%3Ccircle cx='61' cy='127' r='2.1'/%3E%3Ccircle cx='127' cy='162' r='3.1'/%3E%3Ccircle cx='97' cy='140' r='2.6'/%3E%3Ccircle cx='115' cy='108' r='2.1'/%3E%3C/g%3E%3C/svg%3E"); }
.dg-first__card[data-stage="fetching"] .dg-first__sphere::before { opacity: 0.3; }
.dg-first__card[data-stage="ready"] .dg-first__sphere::before { opacity: 0.65; }
.dg-first__card[data-stage="error"] .dg-first__sphere { opacity: 0.35; filter: grayscale(1); }
.dg-first__copy { margin-top: var(--space-5); }
.dg-first__h2 { margin: 0; font-size: 22px; font-weight: 500; letter-spacing: var(--tracking-tight); }
.dg-first__sub { max-width: 40ch; margin: var(--space-1) auto 0; color: var(--color-text-tertiary); font-size: var(--text-base); }
.dg-first__steps { display: flex; align-items: center; gap: var(--space-2-5); max-width: 420px; margin: var(--space-6) auto 0; padding: 0; list-style: none; }
.dg-first__step { display: flex; align-items: center; gap: var(--space-2); }
.dg-first__step:not(:last-child) { flex: 1; }
.dg-first__marker { display: grid; place-items: center; flex: none; width: 20px; height: 20px; border-radius: var(--radius-full); background: var(--color-bg-surface); box-shadow: inset 0 0 0 1px var(--color-border-strong); transition: background-color var(--dur-slow) ease; }
.dg-first__marker .dg-icon { width: 12px; height: 12px; }
.dg-first__step.is-done .dg-first__marker { background: var(--color-primary); box-shadow: none; color: var(--color-on-primary); }
.dg-first__step[aria-current="step"] .dg-first__marker { box-shadow: inset 0 0 0 1.5px var(--color-primary), 0 0 0 3px var(--color-primary-subtle); }
.dg-first__pulse { width: 8px; height: 8px; border-radius: var(--radius-full); background: var(--color-primary); animation: dg-first-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
@keyframes dg-first-pulse { 50% { opacity: 0.5; } }
.dg-first__label { color: var(--color-text-tertiary); font-size: 13.5px; white-space: nowrap; }
.dg-first__step.is-done .dg-first__label { color: var(--color-text-secondary); }
.dg-first__step[aria-current="step"] .dg-first__label { color: var(--color-text); font-weight: 500; }
.dg-first__line { flex: 1; min-width: var(--space-3); height: 1px; background: var(--color-border-strong); }
.dg-first__step.is-done .dg-first__line { background: var(--color-primary-muted); }
.dg-first__note { display: flex; align-items: flex-start; gap: var(--space-2-5); width: fit-content; max-width: 100%; margin: 28px auto 0; padding: var(--space-3) var(--space-4); border-radius: var(--radius-lg); background: var(--color-primary-wash); color: var(--color-text-secondary); font-size: 13.5px; line-height: 1.375; text-align: left; }
.dg-first__note .dg-icon { width: 18px; height: 18px; margin-top: 1px; color: var(--color-primary); }
.dg-first__email { color: var(--color-text); font-weight: 500; }
.dg-first__cta.dg-btn { height: 48px; margin-top: 28px; padding: 0 28px; font-size: var(--text-lg); }
.dg-first__card .dg-error { margin-top: var(--space-2); }
/* Narrow: only the current step keeps its label on screen; the others stay readable to screen readers */
@container (max-width: 431px) {
  .dg-first__step:not([aria-current]) .dg-first__label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
}
@container (min-width: 592px) {
  .dg-first__h1 { font-size: 34px; }
  .dg-first__card { margin-top: var(--space-10); padding: var(--space-8) var(--space-10) var(--space-10); }
}`,
      examples: [
        {
          name: "Fetching filings",
          note: "The first stage. The links are faint while filings arrive.",
          width: 760,
          html: String.raw`<main class="dg-first">
  <h1 class="dg-first__h1">Welcome to Datags</h1>
  <section class="dg-first__card" data-stage="fetching" aria-labelledby="dg-ex-fa1-title">
    <div class="dg-first__sphere" aria-hidden="true"></div>
    <div class="dg-first__copy" aria-live="polite"><h2 class="dg-first__h2" id="dg-ex-fa1-title">Fetching your filings from MCA</h2><p class="dg-first__sub">A few minutes</p></div>
    <ol class="dg-first__steps" aria-label="Progress">
      <li class="dg-first__step" aria-current="step"><span class="dg-first__marker"><span class="dg-first__pulse" aria-hidden="true"></span></span><span class="dg-first__label">Fetching filings<span class="dg-sr-only"> (in progress)</span></span><span class="dg-first__line" aria-hidden="true"></span></li>
      <li class="dg-first__step"><span class="dg-first__marker"></span><span class="dg-first__label">Analysing</span><span class="dg-first__line" aria-hidden="true"></span></li>
      <li class="dg-first__step"><span class="dg-first__marker"></span><span class="dg-first__label">Ready</span></li>
    </ol>
    <p class="dg-first__note">{{icon:EnvelopeSimple}}<span>You can leave this page. We’ll email <span class="dg-first__email">aditiya@samparkisu.in</span> when it’s ready.</span></p>
  </section>
</main>`,
        },
        {
          name: "Analysing, phone",
          note: "Under 432px only the current step keeps its label on screen.",
          width: 358,
          html: String.raw`<main class="dg-first">
  <h1 class="dg-first__h1">Welcome to Datags</h1>
  <section class="dg-first__card" data-stage="analysing" aria-labelledby="dg-ex-fa2-title">
    <div class="dg-first__sphere" aria-hidden="true"></div>
    <div class="dg-first__copy" aria-live="polite"><h2 class="dg-first__h2" id="dg-ex-fa2-title">Analysing your filings</h2><p class="dg-first__sub">Scoring revenue and financial health against comparable companies</p></div>
    <ol class="dg-first__steps" aria-label="Progress">
      <li class="dg-first__step is-done"><span class="dg-first__marker">{{icon:Check:bold}}</span><span class="dg-first__label">Fetching filings<span class="dg-sr-only"> (done)</span></span><span class="dg-first__line" aria-hidden="true"></span></li>
      <li class="dg-first__step" aria-current="step"><span class="dg-first__marker"><span class="dg-first__pulse" aria-hidden="true"></span></span><span class="dg-first__label">Analysing<span class="dg-sr-only"> (in progress)</span></span><span class="dg-first__line" aria-hidden="true"></span></li>
      <li class="dg-first__step"><span class="dg-first__marker"></span><span class="dg-first__label">Ready</span></li>
    </ol>
    <p class="dg-first__note">{{icon:EnvelopeSimple}}<span>You can leave this page. We’ll email <span class="dg-first__email">aditiya@samparkisu.in</span> when it’s ready.</span></p>
  </section>
</main>`,
        },
        {
          name: "Ready",
          width: 760,
          html: String.raw`<main class="dg-first">
  <h1 class="dg-first__h1">Welcome to Datags</h1>
  <section class="dg-first__card" data-stage="ready" aria-labelledby="dg-ex-fa3-title">
    <div class="dg-first__sphere" aria-hidden="true"></div>
    <div class="dg-first__copy" aria-live="polite"><h2 class="dg-first__h2" id="dg-ex-fa3-title">Your first assessment is ready</h2><p class="dg-first__sub">Built from your MCA filings, pitch deck and MIS</p></div>
    <ol class="dg-first__steps" aria-label="Progress">
      <li class="dg-first__step is-done"><span class="dg-first__marker">{{icon:Check:bold}}</span><span class="dg-first__label">Fetching filings<span class="dg-sr-only"> (done)</span></span><span class="dg-first__line" aria-hidden="true"></span></li>
      <li class="dg-first__step is-done"><span class="dg-first__marker">{{icon:Check:bold}}</span><span class="dg-first__label">Analysing<span class="dg-sr-only"> (done)</span></span><span class="dg-first__line" aria-hidden="true"></span></li>
      <li class="dg-first__step is-done"><span class="dg-first__marker">{{icon:Check:bold}}</span><span class="dg-first__label">Ready<span class="dg-sr-only"> (done)</span></span></li>
    </ol>
    <button class="dg-btn dg-btn--primary dg-first__cta" type="button">See where you stand</button>
  </section>
</main>`,
        },
        {
          name: "Error",
          note: "Not in the prototype yet. The sphere greys out and the stage stays where it stopped.",
          width: 760,
          html: String.raw`<main class="dg-first">
  <h1 class="dg-first__h1">Welcome to Datags</h1>
  <section class="dg-first__card" data-stage="error" aria-labelledby="dg-ex-fa4-title">
    <div class="dg-first__sphere" aria-hidden="true"></div>
    <div class="dg-error" role="alert">
      <span class="dg-error__icon" aria-hidden="true">{{icon:WarningCircle}}</span>
      <p class="dg-error__title" id="dg-ex-fa4-title">Couldn’t fetch your filings from MCA</p>
      <p class="dg-error__body">MCA didn’t respond. We’ll try again in a few minutes and email aditiya@samparkisu.in when your assessment is ready.</p>
      <div class="dg-error__action"><button class="dg-retry" type="button">{{icon:ArrowClockwise}}Try now</button></div>
    </div>
  </section>
</main>`,
        },
      ],
    },
    /* ------------------------------------------------------------------------------------------------ Login story */
    loginStory,
  ],
};
