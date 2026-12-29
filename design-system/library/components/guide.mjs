// Guide: the pieces added in December 2026. Flowmate, the Ask me cards and their loading shapes, and the switches.
import analysisAnimation from "./analysis-animation.mjs";
import analysisBackground from "./analysis-background.mjs";

const track = `<span class="dg-switch__track" aria-hidden="true"></span>`;
const flip = (label, on) => `<button class="dg-switch" type="button" role="switch" aria-checked="${on}">${track}<span>${label}</span><span class="dg-switch__state" aria-hidden="true">${on ? "On" : "Off"}</span></button>`;
const card = (name, value, unit, note, ask) => `<article class="dg-ask-card">
  <div class="dg-ask-card__body">
    <h3 class="dg-ask-card__name">${name}</h3>
    <p class="dg-ask-card__value">${value}${unit ? ` <small>${unit}</small>` : ""}</p>
    <p class="dg-ask-card__note">${note}</p>
  </div>
  <button class="dg-ask-card__ask" type="button"><span>${ask}</span>{{icon:ArrowRight}}</button>
</article>`;
const change = (way, by) => `<span class="dg-ask-card__change dg-ask-card__change--${way}"><span aria-hidden="true">${way === "up" ? "▲" : "▼"}</span> ${by}</span> <span class="dg-ask-card__since">vs FY 2023-24</span>`;
const dot = (size = 160) => `<img class="dg-dot" src="{{asset:dot.png}}" alt="" width="${size}" height="${size}">`;
const theme = (pick) => `<fieldset class="dg-theme">
  <legend class="dg-sr-only">Theme</legend>
  ${[["light", "Light", "Sun"], ["dark", "Dark", "Moon"], ["system", "Match system", "Desktop"]].map(([v, l, i]) => `<label class="dg-theme__choice" title="${l}"><input type="radio" name="dg-theme-${pick}" value="${v}" aria-label="${l}"${v === pick ? " checked" : ""}>{{icon:${i}}}</label>`).join("\n  ")}
</fieldset>`;

export default {
  id: "guide",
  name: "Flowmate and Ask me",
  intro: "Flowmate the guide, the analysis animation, the three cards on Ask me and the shapes that stand in while it loads, and the switches for theme and demos.",
  components: [
    {
      id: "dot",
      name: "Flowmate",
      summary: "The guide: a see-through violet and rose orb with two white pill eyes and a turning pixel ring.",
      source: "src/components/guide/guide-avatar.tsx, dot-orb.ts, dot-shader.ts",
      guidelines: [
        "This is a still picture for mocks. In the app Flowmate is drawn live with WebGL and blinks, looks around and waves.",
        "The pixel ring shows only when Flowmate is full size and centred. In the tour card Flowmate has no ring.",
        "Never on the register screens.",
      ],
      a11y: ["Decorative: an empty alt. The words beside Flowmate say everything."],
      stage: "surface",
      css: String.raw`.dg-dot { display: block; flex: none; object-fit: contain; user-select: none; }`,
      examples: [
        { name: "Full size", html: dot() },
        { name: "In the greeting", note: "96 px.", html: dot(96) },
      ],
    },
    analysisAnimation,
    analysisBackground,
    {
      id: "dot-welcome",
      name: "Flowmate's welcome",
      summary: "Shown once, on the first visit to Ask me: one question, two answers.",
      source: "src/components/guide/dot-welcome.tsx",
      guidelines: [
        "The page behind goes grey and blurs, and Flowmate floats from the greeting to the middle of the screen.",
        "Say how many pages the tour covers, and that the person can stop at any point.",
        "Uses Button and Flowmate.",
      ],
      a11y: ["role=\"dialog\" with aria-modal, labelled by the heading. Focus starts on Show me around and stays inside.", "Escape means Not now."],
      stage: "canvas",
      css: String.raw`.dg-welcome { display: flex; flex-direction: column; align-items: center; gap: var(--space-8); max-width: 360px; margin: 0 auto; font-family: var(--font-sans); }
.dg-welcome__card { box-sizing: border-box; width: 100%; padding: var(--space-6); border: 1px solid var(--color-border); border-radius: var(--radius-xl); background: var(--color-bg-raise); box-shadow: var(--shadow-float); text-align: center; }
.dg-welcome__title { margin: 0; color: var(--color-text); font-size: 22px; font-weight: 500; line-height: 1.25; letter-spacing: var(--tracking-tight); }
.dg-welcome__text { margin: var(--space-2) 0 0; color: var(--color-text-secondary); font-size: var(--text-lg); line-height: 1.6; text-wrap: pretty; }
.dg-welcome__actions { display: flex; flex-direction: column; gap: var(--space-2); margin-top: var(--space-6); }
.dg-welcome__skip { height: var(--control-lg); border: 0; border-radius: var(--radius-full); background: transparent; color: var(--color-text-secondary); font: 500 var(--text-lg) var(--font-sans); cursor: pointer; transition: background-color var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out); }
.dg-welcome__skip:hover, .dg-welcome__skip.is-hover { background: rgb(var(--rgb-ink) / 0.05); color: var(--color-text); }
.dg-welcome__skip:focus-visible, .dg-welcome__skip.is-focus { outline: 2px solid var(--color-focus); outline-offset: 2px; }`,
      examples: [
        {
          name: "Default",
          width: 400,
          html: `<div class="dg-welcome">
  ${dot()}
  <div class="dg-welcome__card" role="dialog" aria-modal="true" aria-labelledby="dg-welcome-title" aria-describedby="dg-welcome-text">
    <h2 class="dg-welcome__title" id="dg-welcome-title">Hi, I’m Flowmate</h2>
    <p class="dg-welcome__text" id="dg-welcome-text">New here? I’ll open the 6 main pages and tell you what each one is for. You can stop at any point.</p>
    <div class="dg-welcome__actions">
      <button class="dg-btn dg-btn--primary dg-btn--block" type="button">Show me around</button>
      <button class="dg-welcome__skip" type="button">Not now</button>
    </div>
  </div>
</div>`,
        },
      ],
    },
    {
      id: "ask-card",
      name: "Ask me summary card",
      summary: "One card for each side of the company: a name, a value, what changed, and a question to ask about it.",
      source: "src/components/datags/ask-datags.tsx (SummaryCard) · ask-skeleton.tsx",
      guidelines: [
        "Three on Ask me: Revenue & Financial Health, Talent Pool and Compliance.",
        "The question at the foot sends itself to the chat.",
        "While loading, keep the same shape and size, so nothing jumps when the page arrives.",
      ],
      a11y: ["The arrow and the sign say which way it moved, so colour is never the only cue.", "While loading, set aria-busy=\"true\" and put the words Loading and the name in hidden text."],
      stage: "canvas",
      css: String.raw`.dg-ask-card { display: flex; flex-direction: column; box-sizing: border-box; overflow: hidden; border: 1px solid var(--color-border); border-radius: 16px; background: var(--color-bg-surface); color: var(--color-text); font-family: var(--font-sans); }
.dg-ask-card__body { flex: 1; padding: var(--space-4) var(--space-5); }
.dg-ask-card__name { margin: 0; overflow: hidden; color: var(--color-text-secondary); font-size: var(--text-md); font-weight: 500; line-height: 20px; text-overflow: ellipsis; white-space: nowrap; }
.dg-ask-card__value { margin: var(--space-2-5) 0 0; font-size: var(--text-3xl); font-weight: 500; line-height: 1; letter-spacing: var(--tracking-tighter); font-variant-numeric: tabular-nums; }
.dg-ask-card__value small { color: var(--color-text-secondary); font-size: var(--text-md); font-weight: 400; letter-spacing: 0; }
.dg-ask-card__note { margin: var(--space-2) 0 0; font-size: var(--text-sm); line-height: 22px; }
.dg-ask-card__change { font-weight: 500; font-variant-numeric: tabular-nums; }
.dg-ask-card__change--up { color: var(--color-positive); }
.dg-ask-card__change--down { color: var(--color-negative); }
.dg-ask-card__since { color: var(--color-text-tertiary); }
.dg-ask-card__due { color: var(--color-warning); font-size: var(--text-base); font-weight: 500; }
.dg-ask-card__ask, .dg-ask-card__foot { display: flex; align-items: center; gap: var(--space-2); box-sizing: border-box; width: 100%; min-height: 44px; padding: 0 var(--space-5); border: 0; border-top: 1px solid var(--color-hairline); background: transparent; color: var(--color-text); font: 500 var(--text-md) var(--font-sans); text-align: left; }
.dg-ask-card__ask { cursor: pointer; transition: background-color var(--dur-fast) var(--ease-out); }
.dg-ask-card__ask span { flex: 1; min-width: 0; }
.dg-ask-card__ask .dg-icon { width: 14px; height: 14px; color: var(--color-text-secondary); transition: transform var(--dur-fast) var(--ease-out); }
.dg-ask-card__ask:hover, .dg-ask-card__ask.is-hover { background: var(--color-bg-canvas); }
.dg-ask-card__ask:hover .dg-icon, .dg-ask-card__ask.is-hover .dg-icon { transform: translateX(2px); }
.dg-ask-card__ask:focus-visible, .dg-ask-card__ask.is-focus { outline: 2px solid var(--color-focus); outline-offset: -2px; }
.dg-ask-card__bone { display: block; border-radius: 6px; background: rgb(var(--rgb-ink) / 0.07); animation: dg-ask-card-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
@keyframes dg-ask-card-pulse { 50% { opacity: 0.5; } }`,
      examples: [
        { name: "Went up", width: 260, html: card("Revenue &amp; Financial Health", "77", "/100", change("up", "+35 pts"), "Why did it go up?") },
        { name: "Went down", width: 260, html: card("Talent Pool", "67", "/100", change("down", "−5 pts"), "Why did it go down?") },
        { name: "Filing due", width: 260, html: card("Compliance", "1 filing due", "", `<span class="dg-ask-card__due">FY 2025-26 accounts</span>`, "What do I need to file?") },
        {
          name: "Loading",
          note: "The same height as a full card.",
          width: 260,
          html: `<article class="dg-ask-card" aria-busy="true">
  <span class="dg-sr-only">Loading Revenue &amp; Financial Health</span>
  <div class="dg-ask-card__body" aria-hidden="true">
    <span class="dg-ask-card__bone" style="width:150px;height:14px;margin-top:3px"></span>
    <span class="dg-ask-card__bone" style="width:80px;height:24px;margin-top:13px"></span>
    <span class="dg-ask-card__bone" style="width:130px;height:14px;margin-top:12px"></span>
  </div>
  <div class="dg-ask-card__foot" aria-hidden="true"><span class="dg-ask-card__bone" style="width:120px;height:14px"></span></div>
</article>`,
        },
      ],
    },
    {
      id: "theme-switch",
      name: "Theme switch",
      summary: "Light, dark or match the system, in the sidebar footer.",
      source: "src/components/datags/nav.tsx (ThemeItem) · src/lib/theme.ts",
      guidelines: ["Light is the default.", "Register stays light whatever is chosen here."],
      a11y: ["Three radio buttons in a named group, so the arrow keys move between them.", "Each icon has its name as the label and the tooltip."],
      stage: "surface",
      css: String.raw`.dg-theme { display: inline-flex; gap: 2px; margin: 0; padding: 2px; border: 0; border-radius: var(--radius-full); background: rgb(var(--rgb-ink) / 0.05); }
.dg-theme__choice { position: relative; display: grid; place-items: center; width: 28px; height: 28px; border-radius: var(--radius-full); color: var(--color-text-tertiary); cursor: pointer; transition: background-color var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out); }
.dg-theme__choice input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }
.dg-theme__choice .dg-icon { width: 16px; height: 16px; }
.dg-theme__choice:hover, .dg-theme__choice.is-hover { color: var(--color-text); }
.dg-theme__choice:has(:checked) { background: var(--color-bg-raise); box-shadow: var(--shadow-chip); color: var(--color-text); }
.dg-theme__choice:has(:focus-visible), .dg-theme__choice.is-focus { outline: 2px solid var(--color-focus); outline-offset: 1px; }`,
      examples: [
        { name: "Light", html: theme("light") },
        { name: "Dark", html: theme("dark") },
        { name: "Match system", html: theme("system") },
      ],
    },
    {
      id: "floating-switch",
      name: "Floating switch",
      summary: "The Analysis pill, for demos: it plays the first assessment again.",
      source: "src/components/datags/analysis-switch.tsx",
      guidelines: [
        "For demos only. Take it out before launch.",
        "On Ask me. Wide screens: bottom left of the page. Narrower screens: top right, under the top bar, 36 px tall.",
      ],
      a11y: ["A button with role=\"switch\" and aria-checked. On and Off are hidden from screen readers, which say it themselves."],
      stage: "canvas",
      css: String.raw`.dg-switch { display: inline-flex; align-items: center; gap: var(--space-2-5); height: var(--control-md); padding: 0 var(--space-3-5); border: 1px solid var(--color-border-strong); border-radius: var(--radius-full); background: var(--color-bg-surface); box-shadow: var(--shadow-float); color: var(--color-text); font: 500 var(--text-md) var(--font-sans); white-space: nowrap; cursor: pointer; transition: background-color var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out); }
.dg-switch__track { position: relative; flex: none; width: 28px; height: 16px; border-radius: var(--radius-full); background: color-mix(in srgb, currentColor 15%, transparent); }
.dg-switch__track::after { content: ""; position: absolute; top: 2px; left: 2px; width: 12px; height: 12px; border-radius: var(--radius-full); background: currentColor; transition: transform var(--dur-fast) var(--ease-out); }
.dg-switch__state { color: var(--color-text-tertiary); font-size: var(--text-sm); }
.dg-switch[aria-checked="true"] { border-color: var(--color-text); background: var(--color-text); color: var(--color-bg-surface); }
.dg-switch[aria-checked="true"] .dg-switch__track { background: color-mix(in srgb, currentColor 30%, transparent); }
.dg-switch[aria-checked="true"] .dg-switch__track::after { transform: translateX(12px); }
.dg-switch[aria-checked="true"] .dg-switch__state { color: inherit; opacity: 0.7; }
.dg-switch:focus-visible, .dg-switch.is-focus { outline: 2px solid var(--color-focus); outline-offset: 2px; }`,
      js: String.raw`root.querySelectorAll(".dg-switch").forEach((el) => {
  el.addEventListener("click", () => {
    const on = el.getAttribute("aria-checked") !== "true";
    el.setAttribute("aria-checked", String(on));
    el.querySelector(".dg-switch__state").textContent = on ? "On" : "Off";
  });
});`,
      examples: [
        { name: "Analysis, on", html: flip("Analysis", true) },
        { name: "Analysis, off", html: flip("Analysis", false) },
        { name: "Focus", pin: "is-focus", html: flip("Analysis", true) },
      ],
    },
  ],
};
