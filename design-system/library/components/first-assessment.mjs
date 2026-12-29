// First assessment: the screen straight after registration. Part of the Layout category (layout.mjs imports it).
// The picture is the app's own animation, from datags-motion.js.
const STAGES = ["Fetching filings", "Analysing", "Ready"];
const COPY = {
  fetching: ["Fetching your filings from MCA", "A few minutes"],
  analysing: ["Analysing your filings", "Scoring revenue and financial health against comparable companies"],
  ready: ["Your assessment is ready", "Built from your MCA filings, pitch deck and MIS"],
};
const steps = (at) => `<ol class="dg-first__steps" aria-label="Progress">
${STAGES.map((label, i) => {
  const done = i < at || at === 2;
  const now = i === at && !done;
  return `        <li class="dg-first__step${done ? " is-done" : ""}"${now ? ` aria-current="step"` : ""}><span class="dg-first__marker" aria-hidden="true">{{icon:Check:bold}}<span class="dg-first__pulse"></span></span><span class="dg-first__label">${label}<span class="dg-sr-only">${done ? " (done)" : now ? " (in progress)" : ""}</span></span>${i < 2 ? `<span class="dg-first__line" aria-hidden="true"></span>` : ""}</li>`;
}).join("\n")}
      </ol>`;
const screen = (uid, stage, { play = false, error = "", stars = false } = {}) => `<main class="dg-first${stars ? " dg-first--stars" : ""}"${play ? ` data-play="loop"` : ""}>
  <div class="dg-first__field" aria-hidden="true"></div>
  <h1 class="dg-first__h1">Welcome to Datags</h1>
  <div class="dg-first__frame">
${stars ? "" : `    <div class="dg-first__glow" aria-hidden="true"></div>
`}    <section class="dg-first__card" data-stage="${stage}" aria-labelledby="dg-ex-${uid}-title">
      <div class="dg-first__scene" aria-hidden="true"></div>
      ${error || `<div class="dg-first__copy" aria-live="polite"><h2 class="dg-first__h2" id="dg-ex-${uid}-title">${COPY[stage][0]}</h2><p class="dg-first__sub">${COPY[stage][1]}</p></div>
      ${steps(Object.keys(COPY).indexOf(stage))}
      <p class="dg-first__note">{{icon:EnvelopeSimple}}<span>You can leave this page. We’ll email <span class="dg-first__email">aditiya@samparkisu.in</span> when it’s ready.</span></p>
      <p class="dg-first__leaving">Taking you to Ask me</p>`}
    </section>
  </div>
</main>`;

export default {
  id: "first-assessment",
  name: "First assessment",
  summary: "The screen straight after registration: particles build a globe, then a bar graph, then Flowmate, while the first assessment is prepared.",
  motion: true,
  source: "src/components/datags/first-assessment.tsx (FirstAssessmentView) · src/components/guide/dot-assembly.ts",
  guidelines: [
    "Three stages. Fetching filings: fine particles stream in from eight directions, just enough to build a globe. The streams then stop, the globe turns, and a faint band of light crosses it now and then. Analysing: the globe unrolls flat and every particle slides into a bar graph, with no score because there is none yet. Ready: everything spirals into the middle and becomes Flowmate, who says the assessment is ready.",
    "The picture is the app's own animation from datags-motion.js, not a copy. Analysis animation has it on its own. Without the script the space stays empty and the words still work.",
    "In the prototype each stage lasts 6 seconds. With a backend, call setStage(1) and setStage(2) on the handle when the work is really done.",
    "The words wait for Flowmate: the Ready text appears when Flowmate opens its eyes (onAwake). Ask me opens by itself 3.2 seconds later, counted only while the tab is in view.",
    "New look: add dg-first--stars. Slow stars drift across the whole page behind a plain card, and the shadow and characters go. Analysis background has the stars on their own.",
    "A violet and rose shadow drifts behind the card over 8 seconds each way. Behind that sits a very faint field of characters.",
    "data-play plays the stages and then sends dg-first-done from the screen, where a page opens Ask me. data-play=\"loop\" starts again instead, for demos like this one.",
    "The error state isn't in the prototype yet; it follows the shared one (dg-error with dg-retry).",
  ],
  a11y: [
    "The headline sits in an aria-live=\"polite\" region, so each stage is announced.",
    "The steps are an <ol> labelled Progress, the current one aria-current=\"step\" with hidden words (in progress) or (done).",
    "The picture, the shadow and the characters are decorative. With reduced motion each stage shows its finished picture, still.",
  ],
  stage: "canvas",
  css: String.raw`.dg-first { position: relative; container-type: inline-size; overflow: hidden; overflow: clip; padding: var(--space-2) var(--space-4) 48px; color: var(--color-text); font-family: var(--font-sans); }
.dg-first__h1 { position: relative; z-index: 1; margin: 0; font-size: 28px; font-weight: 500; letter-spacing: var(--tracking-tighter); } /* 28px and 34px: no tokens */
.dg-first__frame { position: relative; isolation: isolate; width: 100%; max-width: 600px; margin: var(--space-6) auto 0; }
/* The faint characters, fading out at the edges */
.dg-first__field { position: absolute; inset: 0; opacity: 0.5; pointer-events: none; -webkit-mask-image: radial-gradient(closest-side, #000 35%, transparent); mask-image: radial-gradient(closest-side, #000 35%, transparent); }
/* New look: stars across the whole page, behind a plain card */
.dg-first--stars { min-height: 800px; }
.dg-first--stars .dg-first__field { opacity: 1; -webkit-mask-image: none; mask-image: none; }
/* The drifting shadow sits under the card's edge, so only its glow shows. Its pink and lilac are Flowmate's: no tokens. */
.dg-first__glow { position: absolute; inset: var(--space-6) 0 calc(-1 * var(--space-4)); overflow: hidden; border-radius: 36px; opacity: var(--glow-strength); filter: blur(28px); pointer-events: none; }
.dg-first__glow::before { content: ""; position: absolute; inset: 0 -30%; background: linear-gradient(90deg, var(--color-primary), #ff9fcf, var(--color-primary), #b38cff, var(--color-primary)); animation: dg-first-drift 8s var(--ease-out) infinite alternate; }
@keyframes dg-first-drift { from { transform: translateX(-12%); } to { transform: translateX(12%); } }
.dg-first__card { position: relative; box-sizing: border-box; padding: 0 var(--space-6) var(--space-8); text-align: center; border: 1px solid var(--color-border); border-radius: var(--radius-2xl); background: var(--color-bg-surface); box-shadow: var(--shadow-card); }
/* The full width of the card, so the particles can come in from its sides */
.dg-first__scene { height: 292px; margin: 0 calc(-1 * var(--space-6)); overflow: hidden; border-radius: inherit; border-bottom-left-radius: 0; border-bottom-right-radius: 0; }
.dg-first__card[data-stage="error"] .dg-first__scene { opacity: 0.35; filter: grayscale(1); }
.dg-first__copy { margin-top: var(--space-5); }
.dg-first__h2 { margin: 0; font-size: 22px; font-weight: 500; line-height: 1.5; letter-spacing: var(--tracking-tight); }
.dg-first__sub { max-width: 40ch; margin: var(--space-1) auto 0; color: var(--color-text-tertiary); font-size: var(--text-base); line-height: 1.5; }
/* Ready: Flowmate says it, in a speech bubble */
.dg-first__card[data-stage="ready"] .dg-first__h2 { position: relative; width: fit-content; margin: calc(-1 * var(--space-10)) auto 0; padding: var(--space-2) var(--space-5); border-radius: 16px; background: var(--color-primary-wash); }
.dg-first__card[data-stage="ready"] .dg-first__h2::before { content: ""; position: absolute; top: -6px; left: 50%; width: 12px; height: 12px; border-top-left-radius: 3px; background: inherit; transform: translateX(-50%) rotate(45deg); }
.dg-first__card[data-stage="ready"] .dg-first__sub { margin-top: var(--space-4); }
.dg-first__steps { display: flex; align-items: center; gap: var(--space-2-5); max-width: 420px; margin: var(--space-6) auto 0; padding: 0; list-style: none; }
.dg-first__step { display: flex; align-items: center; gap: var(--space-2); }
.dg-first__step:not(:last-child) { flex: 1; }
.dg-first__marker { display: grid; place-items: center; flex: none; width: 20px; height: 20px; border-radius: var(--radius-full); background: var(--color-bg-surface); box-shadow: inset 0 0 0 1px var(--color-border-strong); transition: background-color var(--dur-slow) ease; }
.dg-first__marker > * { display: none; }
.dg-first__marker .dg-icon { width: 12px; height: 12px; }
.dg-first__step.is-done .dg-first__marker { background: var(--color-primary); box-shadow: none; color: var(--color-on-primary); }
.dg-first__step.is-done .dg-icon { display: block; }
.dg-first__step[aria-current="step"] .dg-first__marker { box-shadow: inset 0 0 0 1.5px var(--color-primary), 0 0 0 3px var(--color-primary-subtle); }
.dg-first__step[aria-current="step"] .dg-first__pulse { display: block; }
.dg-first__pulse { width: 8px; height: 8px; border-radius: var(--radius-full); background: var(--color-primary); animation: dg-first-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
@keyframes dg-first-pulse { 50% { opacity: 0.5; } }
.dg-first__label { color: var(--color-text-tertiary); font-size: 13.5px; white-space: nowrap; }
.dg-first__step.is-done .dg-first__label { color: var(--color-text-secondary); }
.dg-first__step[aria-current="step"] .dg-first__label { color: var(--color-text); font-weight: 500; }
.dg-first__line { flex: 1; min-width: var(--space-3); height: 1px; background: var(--color-border-strong); transition: background-color var(--dur-slow) ease; }
.dg-first__step.is-done .dg-first__line { background: var(--color-primary-muted); }
.dg-first__note { display: flex; align-items: flex-start; gap: var(--space-2-5); box-sizing: border-box; width: fit-content; max-width: 100%; margin: 28px auto 0; padding: var(--space-3) var(--space-4); border-radius: var(--radius-lg); background: var(--color-primary-wash); color: var(--color-text-secondary); font-size: var(--text-base); line-height: 1.6; text-align: left; }
.dg-first__note .dg-icon { flex: none; width: 18px; height: 18px; margin-top: 1px; color: var(--color-primary); }
.dg-first__email { color: var(--color-text); font-weight: 500; }
.dg-first__leaving { display: none; place-items: center; min-height: 68px; margin: 28px 0 0; color: var(--color-text-secondary); font-size: var(--text-base); }
.dg-first__card[data-stage="ready"] .dg-first__note { display: none; }
.dg-first__card[data-stage="ready"] .dg-first__leaving { display: grid; }
.dg-first__card .dg-error { margin-top: var(--space-2); }
/* Narrow: each label sits under its circle */
@container (max-width: 559px) {
  .dg-first__step, .dg-first__step:not(:last-child) { position: relative; flex: 1; flex-direction: column; gap: 6px; }
  .dg-first__line { position: absolute; top: 10px; right: calc(-50% + 10px); left: calc(50% + 20px); }
  .dg-first__label { font-size: 12.5px; }
}
@container (min-width: 560px) {
  .dg-first__h1 { font-size: 34px; }
  .dg-first__frame { margin-top: var(--space-10); }
  .dg-first__card { padding: 0 var(--space-10) var(--space-10); }
  .dg-first__scene { margin: 0 calc(-1 * var(--space-10)); }
}
@media (prefers-reduced-motion: reduce) { .dg-first__glow::before, .dg-first__pulse { animation: none; } }`,
  js: String.raw`const NAMES = ["fetching", "analysing", "ready"];
const COPY = [
  ["Fetching your filings from MCA", "A few minutes"],
  ["Analysing your filings", "Scoring revenue and financial health against comparable companies"],
  ["Your assessment is ready", "Built from your MCA filings, pitch deck and MIS"],
];
const STAGE_MS = 6000; // how long each stage lasts in the prototype
const HOLD_MS = 3200; // how long Flowmate's message stays up
root.querySelectorAll(".dg-first").forEach((screen) => {
  if (screen.dataset.ready) return;
  screen.dataset.ready = "true";
  const card = screen.querySelector(".dg-first__card");
  const motion = window.DatagsMotion;
  const playing = screen.hasAttribute("data-play");
  let timer = 0;

  // The words and the steps for one stage.
  const say = (at) => {
    card.dataset.stage = NAMES[at];
    card.querySelector(".dg-first__h2").textContent = COPY[at][0];
    card.querySelector(".dg-first__sub").textContent = COPY[at][1];
    card.querySelectorAll(".dg-first__step").forEach((step, i) => {
      const done = i < at || at === 2;
      const now = i === at && !done;
      step.classList.toggle("is-done", done);
      if (now) step.setAttribute("aria-current", "step");
      else step.removeAttribute("aria-current");
      step.querySelector(".dg-sr-only").textContent = done ? " (done)" : now ? " (in progress)" : "";
    });
  };
  // Flowmate is there: say so, wait while the tab is in view, then move on.
  const awake = () => {
    if (!playing) return;
    say(2);
    const wait = () => {
      clearTimeout(timer);
      if (!document.hidden) timer = setTimeout(finish, HOLD_MS);
    };
    const finish = () => {
      document.removeEventListener("visibilitychange", wait);
      if (!screen.isConnected) return;
      if (screen.dataset.play === "loop") { if (picture) picture.restart(); play(); }
      else screen.dispatchEvent(new CustomEvent("dg-first-done", { bubbles: true }));
    };
    document.addEventListener("visibilitychange", wait);
    wait();
  };
  const play = () => {
    if (!screen.isConnected) return;
    say(0);
    timer = setTimeout(() => {
      say(1);
      if (picture) picture.setStage(1);
      timer = setTimeout(() => (picture ? picture.setStage(2) : awake()), STAGE_MS);
    }, STAGE_MS);
  };

  const start = Math.max(0, NAMES.indexOf(card.dataset.stage));
  let picture = null;
  // Starts once the card can be seen, so nobody misses the globe being built.
  new IntersectionObserver(([entry], view) => {
    if (!entry.isIntersecting) return;
    view.disconnect();
    if (motion) {
      picture = motion.firstAssessment(screen.querySelector(".dg-first__scene"), { stage: playing ? 0 : start, onAwake: awake });
      motion[screen.classList.contains("dg-first--stars") ? "starField" : "asciiField"](screen.querySelector(".dg-first__field"));
    }
    if (playing) play();
  }, { threshold: 0.25 }).observe(card);
});`,
  examples: [
    { name: "Playing, New look", note: "The page while the first assessment loads: stars drift behind the card through all three stages, then it starts again.", width: 1040, html: screen("fa5", "fetching", { play: true, stars: true }) },
    { name: "Playing", note: "All three stages, as after registration, then again from the start.", width: 760, html: screen("fa0", "fetching", { play: true }) },
    { name: "Fetching filings", note: "Particles arrive from eight directions, build the globe and stop. It turns, and a faint band of light crosses it.", width: 760, html: screen("fa1", "fetching") },
    { name: "Analysing, phone", note: "The globe unrolls and its particles become a bar graph. On narrow screens each label sits under its circle.", width: 390, html: screen("fa2", "analysing") },
    { name: "Ready", note: "The bars spiral in and become Flowmate.", width: 760, html: screen("fa3", "ready") },
    {
      name: "Error",
      note: "Not in the prototype yet. The picture greys out.",
      width: 760,
      html: screen("fa4", "error", {
        error: `<div class="dg-error" role="alert">
        <span class="dg-error__icon" aria-hidden="true">{{icon:WarningCircle}}</span>
        <p class="dg-error__title" id="dg-ex-fa4-title">Couldn’t fetch your filings from MCA</p>
        <p class="dg-error__body">MCA didn’t respond. We’ll try again in a few minutes and email aditiya@samparkisu.in when your assessment is ready.</p>
        <div class="dg-error__action"><button class="dg-retry" type="button">{{icon:ArrowClockwise}}Try now</button></div>
      </div>`,
      }),
    },
  ],
};
