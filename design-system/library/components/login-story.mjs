// The login story: the motion panel beside the sign-in form. Part of the Layout category (layout.mjs imports it).
// Its four chapters are the app's own SVG, captured at the end of each chapter (login-story.frames.mjs).
import FRAMES from "./login-story.frames.mjs";

const CHAPTERS = [
  { key: "read", line: "We read every measure in your filings and your team" },
  { key: "compare", line: "We compare you with similar startups worldwide to see where you stand" },
  { key: "score", line: "It all comes down to one score" },
  { key: "improve", line: "Do what your report suggests, and watch your score rise" },
];

// Step 2's three startup profiles, placed in stage units (the stage is 480 wide) as the app places them.
const PROFILES = [
  { initials: "KL", name: "Kestrel Learn", sector: "Edtech · Teacher training", place: "Nairobi, Kenya", x: 6, y: 90, origin: "80% 100%" },
  { initials: "SL", name: "Shiksha Loop", sector: "Edtech · School software", place: "Pune, India", x: 298, y: 268, origin: "0% 50%" },
  { initials: "NT", name: "Nuvola Tutors", sector: "Edtech · Assessments", place: "São Paulo, Brazil", x: 22, y: 410, origin: "80% 0%" },
];

const COMPACT_VIEWBOX = 'viewBox="0 -20 480 580"';
const card = (p) => `      <div class="dg-login-story__card" style="--x: ${p.x}; --y: ${p.y}; --origin: ${p.origin}">
        <span class="dg-login-story__avatar">${p.initials}</span>
        <span class="dg-login-story__who">
          <span class="dg-login-story__name">${p.name}</span>
          <span class="dg-login-story__meta">${p.sector}</span>
          <span class="dg-login-story__meta dg-login-story__place">{{icon:MapPin:fill}}${p.place}</span>
        </span>
      </div>`;
// Every panel on a page needs its own SVG ids, so each copy gets a prefix (uid) of its own.
const chapter = (i, uid, compact = false) => {
  const c = CHAPTERS[i];
  let svg = FRAMES[c.key].replace(/\bls-(read|compare|score|improve)-/g, `ls-${uid}-$1-`);
  if (compact) svg = svg.replace('viewBox="0 -100 480 740"', COMPACT_VIEWBOX);
  return `    <div class="dg-login-story__chapter" data-step="${i + 1}" data-line="${c.line}">
      ${svg}${c.key === "compare" ? `\n${PROFILES.map(card).join("\n")}` : ""}
    </div>`;
};
const story = ({ uid, chapters, current = 4, play = false, compact = false, height = 640 }) => `<div class="dg-login-story${compact ? " dg-login-story--compact" : ""}" data-chapter="${current}"${play ? " data-play" : ""} aria-hidden="true" style="height: ${height}px">
  <img class="dg-login-story__haze" src="{{asset:register-haze.webp}}" alt="">
  <div class="dg-login-story__shade"></div>
  <div class="dg-login-story__waves"><div class="dg-login-story__dots"></div></div>
  <div class="dg-login-story__stage">
${chapters.map((i) => chapter(i, uid, compact)).join("\n")}
  </div>
  <div class="dg-login-story__caption">
    <div class="dg-login-story__bars">
      <span class="dg-login-story__bar"><span class="dg-login-story__fill"></span></span>
      <span class="dg-login-story__bar"><span class="dg-login-story__fill"></span></span>
      <span class="dg-login-story__bar"><span class="dg-login-story__fill"></span></span>
      <span class="dg-login-story__bar"><span class="dg-login-story__fill"></span></span>
    </div>
    <p class="dg-login-story__line">${CHAPTERS[current - 1].line}</p>
  </div>
</div>`;

export default {
  id: "login-story",
  name: "Login story",
  summary: "The animated panel beside the sign-in form: in four chapters it shows how DATAGs reads a startup's numbers, compares it with similar startups, scores it, and helps the score rise.",
  source: "src/components/register/login-story.tsx · src/pages/RegisterPage.tsx",
  guidelines: [
    "Each chapter's picture is the app's own SVG, captured as the chapter ends. Inside a chapter the app also moves things (pills fly out of the mark, the sphere turns, the ring fills); this version cross-fades from one finished picture to the next. For the full motion, use the React component the page names.",
    "The frames live in design-system/library/components/login-story.frames.mjs. When the story changes in the app, run design-system/library/capture-login-story.mjs with the dev server up, then build again, rather than editing the SVG by hand.",
    "Ids inside the SVG start with ls- and a name for the panel (ls-play-, ls-c1-). Two panels on one page need different names, or the second one's gradients and filters point at the first.",
    "Three layers sit behind the story: the haze photo (src/assets/register-haze.webp, cover, centred), a violet shade in the top left so the white caption reads, and the dot field. The dots here are a still stand-in; in the app, mount DottedWaves (src/components/backgrounds/DottedWaves.tsx, transparent background, speed 0.3) inside the waves layer.",
    "On wide screens the panel fills the left 60% of the page, sticky at full height. On narrow screens it is a 320 to 520px tall panel under the logo, on the first step only.",
    "A panel under 600px tall crops the empty sky and floor so the story draws larger. The script switches every frame's view box to 0 -20 480 580 and adds the compact class; a static copy can do the same by hand.",
  ],
  a11y: [
    "The whole panel is decorative: aria-hidden on the root and nothing focusable inside. The sign-in form carries everything a person needs.",
    "Under reduced motion it holds the last chapter, still, as the app does. It also pauses while off screen or while the tab is hidden.",
  ],
  stage: "surface",
  css: String.raw`/* Scene colours are the haze's own, not tokens: they only exist on this panel. */
.dg-login-story {
  --dg-ls-violet: 60 20 190;   /* the haze's deep violet, as RGB channels */
  --dg-ls-night: 20 10 110;    /* the deep indigo the profile cards are tinted with */
  --dg-ls-vb-top: 100;         /* how far the view box starts above the stage, in stage units */
  --dg-ls-vb-h: 740;           /* the view box's height; it is always 480 wide */
  position: relative;
  isolation: isolate;
  overflow: hidden;
  container-type: size;
  width: 100%;
  min-height: 320px;
  border-radius: var(--radius-3xl);
  background: rgb(var(--dg-ls-violet));
  color: #fff;
  font-family: var(--font-sans);
  user-select: none;
}
.dg-login-story--compact { --dg-ls-vb-top: 20; --dg-ls-vb-h: 580; }
.dg-login-story__haze {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  pointer-events: none;
}
.dg-login-story__shade {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image: radial-gradient(75% 42% at 0% 0%, rgb(var(--dg-ls-violet) / 0.78) 0%, rgb(var(--dg-ls-violet) / 0.62) 32%, rgb(var(--dg-ls-violet) / 0.3) 62%, rgb(var(--dg-ls-violet) / 0) 100%);
}
/* The dot field clears out under the caption. */
.dg-login-story__waves {
  position: absolute;
  inset: 0;
  pointer-events: none;
  mix-blend-mode: plus-lighter;
  -webkit-mask-image: radial-gradient(62% 34% at 0% 0%, transparent 55%, #000 100%);
  mask-image: radial-gradient(62% 34% at 0% 0%, transparent 55%, #000 100%);
}
/* A still stand-in for DottedWaves: its 24px grid and its violet to red colouring, fading towards the edges. */
.dg-login-story__dots {
  position: absolute;
  inset: 0;
  opacity: 0.4;
  background: linear-gradient(206deg, #5b48ef, #fa3141);
  -webkit-mask-image: radial-gradient(circle, #000 0 1.4px, transparent 2.4px), radial-gradient(closest-side, #000 35%, transparent 100%);
  mask-image: radial-gradient(circle, #000 0 1.4px, transparent 2.4px), radial-gradient(closest-side, #000 35%, transparent 100%);
  -webkit-mask-size: 24px 24px, 100% 100%;
  mask-size: 24px 24px, 100% 100%;
  -webkit-mask-repeat: repeat, no-repeat;
  mask-repeat: repeat, no-repeat;
  -webkit-mask-composite: source-in;
  mask-composite: intersect;
}
/* The stage: the view box fitted into the panel (meet, centred). Its children measure in stage units. */
.dg-login-story__stage {
  position: absolute;
  left: 50%;
  top: 50%;
  translate: -50% -50%;
  width: min(100cqw, 100cqh * 480 / var(--dg-ls-vb-h));
  aspect-ratio: 480 / var(--dg-ls-vb-h);
  container-type: inline-size;
}
.dg-login-story__chapter {
  --u: calc(100cqw / 480);
  position: absolute;
  inset: 0;
  opacity: 0;
  transition: opacity 450ms var(--ease-out);
}
.dg-login-story[data-chapter="1"] .dg-login-story__chapter[data-step="1"],
.dg-login-story[data-chapter="2"] .dg-login-story__chapter[data-step="2"],
.dg-login-story[data-chapter="3"] .dg-login-story__chapter[data-step="3"],
.dg-login-story[data-chapter="4"] .dg-login-story__chapter[data-step="4"] { opacity: 1; }
.dg-login-story__frame { display: block; width: 100%; height: 100%; overflow: visible; }
/* Step 2's startup profiles: see-through glass cards, each tied by a line to its point on the sphere. */
.dg-login-story__card {
  position: absolute;
  left: calc(var(--x) / 480 * 100%);
  top: calc((var(--y) + var(--dg-ls-vb-top)) / var(--dg-ls-vb-h) * 100%);
  display: flex;
  align-items: center;
  gap: calc(9 * var(--u));
  width: calc(176 * var(--u));
  height: calc(60 * var(--u));
  padding: 0 calc(12 * var(--u)) 0 calc(10 * var(--u));
  border: 1px solid rgb(255 255 255 / 0.4);
  border-radius: calc(12 * var(--u));
  background: linear-gradient(160deg, rgb(255 255 255 / 0.2), rgb(255 255 255 / 0.03) 60%), rgb(var(--dg-ls-night) / 0.07);
  -webkit-backdrop-filter: blur(5px) saturate(115%);
  backdrop-filter: blur(5px) saturate(115%);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.45), 0 12px 30px -14px rgb(var(--dg-ls-night));
  transform: scale(0.91);
  transform-origin: var(--origin, 50% 50%);
}
.dg-login-story__avatar {
  display: grid;
  flex: none;
  place-items: center;
  width: calc(32 * var(--u));
  height: calc(32 * var(--u));
  border: 1px solid rgb(255 255 255 / 0.35);
  border-radius: calc(9 * var(--u));
  background: rgb(255 255 255 / 0.15);
  font-size: calc(11 * var(--u));
  font-weight: 700;
  letter-spacing: 0.02em;
}
.dg-login-story__who { min-width: 0; white-space: nowrap; }
.dg-login-story__name { display: block; font-size: calc(12.5 * var(--u)); font-weight: 600; line-height: calc(15 * var(--u)); }
.dg-login-story__meta { display: block; margin-top: calc(2 * var(--u)); color: rgb(255 255 255 / 0.8); font-size: calc(10.5 * var(--u)); font-weight: 500; line-height: calc(13 * var(--u)); }
.dg-login-story__place { display: flex; align-items: center; gap: calc(3 * var(--u)); }
.dg-login-story__place .dg-icon { width: calc(10 * var(--u)); height: calc(10 * var(--u)); }
/* The caption and its four-part progress bar, top left, in white. */
.dg-login-story__caption { position: absolute; inset: 0 0 auto 0; padding: 28px; pointer-events: none; }
@container (min-width: 720px) { .dg-login-story__caption { padding: 36px; } }
.dg-login-story__bars { display: flex; gap: 6px; }
.dg-login-story__bar { position: relative; width: 32px; height: 3px; overflow: hidden; border-radius: var(--radius-full); background: rgb(255 255 255 / 0.25); }
.dg-login-story__fill { position: absolute; inset: 0; background: #fff; transform: scaleX(0); transform-origin: left; }
.dg-login-story[data-chapter="1"] .dg-login-story__bar:nth-child(-n+1) .dg-login-story__fill,
.dg-login-story[data-chapter="2"] .dg-login-story__bar:nth-child(-n+2) .dg-login-story__fill,
.dg-login-story[data-chapter="3"] .dg-login-story__bar:nth-child(-n+3) .dg-login-story__fill,
.dg-login-story[data-chapter="4"] .dg-login-story__bar:nth-child(-n+4) .dg-login-story__fill { transform: scaleX(1); }
.dg-login-story__line {
  max-width: 22rem;
  margin: 16px 0 0;
  color: #fff;
  font-size: 17px;
  font-weight: 600;
  line-height: 1.375;
  letter-spacing: -0.01em;
  text-wrap: balance;
}`,
  js: String.raw`// Chapter lengths in ms, as in the app: 11.7 s a loop.
const DUR = [2600, 3000, 1200, 4900];
const FULL = "0 -100 480 740";
const COMPACT = "0 -20 480 580";
root.querySelectorAll(".dg-login-story").forEach((story) => {
  if (story.dataset.ready) return;
  story.dataset.ready = "true";
  const frames = story.querySelectorAll(".dg-login-story__frame");
  // A short panel crops the empty sky and floor so the story draws larger, as the app does under 600px.
  const fit = () => {
    const compact = story.clientHeight > 0 && story.clientHeight < 600;
    story.classList.toggle("dg-login-story--compact", compact);
    frames.forEach((f) => f.setAttribute("viewBox", compact ? COMPACT : FULL));
  };
  new ResizeObserver(fit).observe(story);
  fit();
  if (!story.hasAttribute("data-play")) return;

  const chapters = [...story.querySelectorAll(".dg-login-story__chapter")];
  const fills = [...story.querySelectorAll(".dg-login-story__fill")];
  const line = story.querySelector(".dg-login-story__line");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let step = 0;
  let timer = 0;
  let visible = true;
  const show = (i) => {
    step = i;
    story.dataset.chapter = String(i + 1);
    const text = chapters[i] && chapters[i].dataset.line;
    if (line && text && line.textContent !== text) {
      line.textContent = text;
      if (line.animate) line.animate([{ opacity: 0, filter: "blur(4px)", transform: "translateY(6px)" }, { opacity: 1, filter: "blur(0)", transform: "none" }], { duration: 500, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    }
    fills.forEach((f, k) => { f.style.transition = "none"; f.style.transform = "scaleX(" + (k < i ? 1 : 0) + ")"; });
    const now = fills[i];
    if (now) {
      now.getBoundingClientRect();
      now.style.transition = "transform " + DUR[i] + "ms linear";
      now.style.transform = "scaleX(1)";
    }
  };
  const run = () => {
    clearTimeout(timer);
    if (reduce.matches) {
      // Reduced motion: the last chapter, still.
      show(3);
      fills.forEach((f) => { f.style.transition = "none"; f.style.transform = "scaleX(1)"; });
      return;
    }
    if (!visible || document.hidden) return;
    timer = setTimeout(() => { show((step + 1) % chapters.length); run(); }, DUR[step]);
  };
  const resume = () => { show(step); run(); };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) resume(); else clearTimeout(timer); }, { threshold: 0.2 }).observe(story);
  document.addEventListener("visibilitychange", () => { if (document.hidden) clearTimeout(timer); else if (visible) resume(); });
  show(0);
  run();
});`,
  examples: [
    {
      name: "Playing",
      width: 560,
      note: "All four chapters in one panel. The script plays them in 11.7 seconds and loops; the progress bar fills as each chapter runs.",
      html: story({ uid: "play", chapters: [0, 1, 2, 3], current: 1, play: true }),
    },
    { name: "Chapter 1, read", width: 560, note: "The DATAGs mark reads the filings; the five live KPIs show one healthy measure each, the rest are blurred.", html: story({ uid: "c1", chapters: [0], current: 1 }) },
    { name: "Chapter 2, compare", width: 560, note: "The cohort sphere, with three similar startups on glass cards and You linked to its nearest peers.", html: story({ uid: "c2", chapters: [1], current: 2 }) },
    { name: "Chapter 3, score", width: 560, note: "The sphere settles onto a ring that fills to 72.", html: story({ uid: "c3", chapters: [2], current: 3 }) },
    { name: "Chapter 4, improve", width: 560, note: "A weak measure is fixed and the score rises to 78. This is also the still shown under reduced motion.", html: story({ uid: "c4", chapters: [3], current: 4 }) },
    { name: "Phone", width: 360, note: "A panel under 600px tall: the view box is cropped so the story draws larger.", html: story({ uid: "phone", chapters: [3], current: 4, compact: true, height: 420 }) },
  ],
};
