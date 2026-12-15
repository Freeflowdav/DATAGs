// Layout and page blocks: the frame every page sits in, and the large blocks pages are built from.
// Composes shared classes from other categories: dg-btn, dg-icon-btn, dg-link, dg-copy-chip (Actions) and
// dg-status, dg-change, dg-tag, dg-skeleton, dg-empty, dg-error, dg-retry (Feedback).
// Blocks that change with width use a container query on themselves, so a phone layout shows in any narrow box.
// Their breakpoints are the app's, measured inside the page frame: 592px is sm, 720px md, 834px lg.
export default {
  id: "layout",
  name: "Layout and page blocks",
  intro: "The frame every page sits in, and the big blocks pages are made of: titles, the KPI header, sections, metric cards, the company profile and the report index.",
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
.dg-shell__main { position: relative; min-width: 0; min-height: var(--dg-shell-height, 100dvh); background: rgb(255 255 255 / 0.45); }

/* The glass bar on top of the panel; Navigation › Page header fills it */
.dg-shell__header {
  position: sticky;
  top: 0;
  z-index: 30;
  height: 72px;
  border-bottom: 1px solid rgb(255 255 255 / 0.6);
  background: linear-gradient(180deg, rgb(255 255 255 / 0.62), rgb(255 255 255 / 0.32));
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.9), 0 1px 0 rgb(18 17 24 / 0.04), 0 8px 24px -16px rgb(60 40 140 / 0.25);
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
    border-radius: var(--radius-3xl);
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
    border: 1px solid rgb(255 255 255 / 0.8);
    border-radius: var(--radius-4xl);
    box-shadow: inset 0 1px 0 #ffffff;
  }
  .dg-shell__header { border-radius: 31px 31px 0 0; }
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
    <img src="{{logo}}" alt="DATAGs" width="121" height="32" style="margin:18px 16px 8px">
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
      <p class="dg-page-title__sub">Your assessment reports, one section per KPI.</p>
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
  background-image: repeating-linear-gradient(90deg, rgb(255 255 255 / 0.7) 0 1px, rgb(255 255 255 / 0) 1px 6.25%);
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
  border: 1px solid rgb(255 255 255 / 0.9);
  border-radius: 16px; /* no 16px radius token */
  background: rgb(255 255 255 / 0.75);
  box-shadow: inset 0 1px 0 #ffffff;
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
.dg-kpi-header__state--error { border: 1px solid var(--color-negative-border); background: rgb(255 255 255 / 0.8); }
.dg-kpi-header__state--empty { padding: var(--space-5); border: 1px dashed var(--color-border-strong); background: rgb(255 255 255 / 0.7); }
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
//__CONTINUE__
  ],
};
