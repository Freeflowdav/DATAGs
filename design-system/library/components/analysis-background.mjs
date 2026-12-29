// Analysis background: what moves behind the first assessment card. Part of Flowmate and Ask me (guide.mjs imports it).
// Both are the app's own animations, from datags-motion.js.
const background = (kind, label) => `<div class="dg-analysis-bg" data-kind="${kind}" role="img" aria-label="${label}"></div>`;

export default {
  id: "analysis-background",
  name: "Analysis background",
  summary: "The moving background behind the analysis animation while the first assessment loads: stars in the New look, faint characters otherwise.",
  motion: true,
  source: "src/components/datags/first-assessment.tsx · src/components/new-look/galaxy.jsx · src/components/GradientASCII.jsx",
  guidelines: [
    "Stars belong to the New look. They fill the whole page behind the card and drift slowly; the card itself stays plain.",
    "Characters belong to the design with New look off. They sit around the card only and fade out at the edges.",
    "Use one or the other, and only on this page. First assessment shows both in place, with the card.",
    "Colours follow the theme: deeper violet, rose and peach stars in light, paler ones in dark.",
  ],
  a11y: [
    "On the page the background is decorative: use aria-hidden=\"true\" in place of the role and label.",
    "It never takes clicks, so nothing behind the card can be pressed by mistake.",
  ],
  stage: "canvas",
  css: String.raw`.dg-analysis-bg { width: 100%; height: 480px; overflow: hidden; pointer-events: none; }
.dg-analysis-bg[data-kind="characters"] { opacity: 0.5; -webkit-mask-image: radial-gradient(closest-side, #000 35%, transparent); mask-image: radial-gradient(closest-side, #000 35%, transparent); }`,
  js: String.raw`root.querySelectorAll(".dg-analysis-bg").forEach((el) => {
  if (el.dataset.ready) return;
  el.dataset.ready = "true";
  const motion = window.DatagsMotion;
  if (motion) motion[el.dataset.kind === "stars" ? "starField" : "asciiField"](el);
});`,
  examples: [
    { name: "Stars, New look", note: "Fills the whole page behind the card.", width: 1040, html: background("stars", "Small violet, rose and peach stars drifting slowly") },
    { name: "Characters", note: "With New look off: a faint field around the card.", width: 1040, html: background("characters", "A faint field of small characters") },
  ],
};
