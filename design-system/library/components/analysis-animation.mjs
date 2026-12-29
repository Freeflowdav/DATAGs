// Analysis animation: the picture from the first assessment on its own. Part of Flowmate and Ask me (guide.mjs imports it).
// The picture is the app's own animation, from datags-motion.js.
const STAGES = ["Globe", "Bar graph", "Flowmate"];
const animation = (uid, stage, { play = false, controls = true } = {}) => `<figure class="dg-analysis" data-stage="${stage}"${play ? " data-play" : ""}>
  <div class="dg-analysis__scene" role="img" aria-label="Particles build a globe, then a bar graph, then Flowmate"></div>${controls ? `
  <figcaption class="dg-analysis__controls">
    <div class="dg-segmented" role="radiogroup" aria-label="Stage">
${STAGES.map((label, i) => `      <label class="dg-segmented__option"><input type="radio" name="dg-ex-${uid}" value="${i}"${i === stage ? " checked" : ""}><span>${label}</span></label>`).join("\n")}
    </div>
    <button class="dg-btn dg-btn--secondary" type="button" data-replay>{{icon:ArrowCounterClockwise}}Play again</button>
  </figcaption>` : ""}
</figure>`;

export default {
  id: "analysis-animation",
  name: "Analysis animation",
  summary: "The animation from the first assessment on its own: particles build a globe, the globe becomes a bar graph, and the graph becomes Flowmate.",
  motion: true,
  source: "src/components/guide/guide-avatar.tsx (building) · src/components/guide/dot-assembly.ts",
  guidelines: [
    "Globe: fine particles come in from eight directions, build the globe and stop. Bar graph: the globe unrolls and the same particles become bars. Flowmate: the bars spiral into the middle and become Flowmate.",
    "For the full screen, with the words, the progress steps and the email note, use First assessment.",
    "The stage control and Play again are for demos and reviews. The app doesn't show them: leave out the figcaption there.",
    "data-play moves to the next stage every 6 seconds and stops at Flowmate. Choosing a stage by hand stops it.",
    "Give the picture at least 292px of height, and the full width of its card, so the particles can come in from the sides.",
    "Not for ordinary loading. Use Skeleton there.",
  ],
  a11y: [
    "The picture has one short description. Where text beside it already says what is happening, use aria-hidden=\"true\" instead.",
    "The stages are radio buttons, so the arrow keys move between them.",
    "With reduced motion each stage shows its finished picture, still.",
  ],
  stage: "surface",
  css: String.raw`.dg-analysis { width: 100%; margin: 0; font-family: var(--font-sans); }
.dg-analysis__scene { height: 292px; overflow: hidden; }
.dg-analysis__controls { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--space-3); margin-top: var(--space-4); }`,
  js: String.raw`const STAGE_MS = 6000; // how long each stage lasts
root.querySelectorAll(".dg-analysis").forEach((figure) => {
  if (figure.dataset.ready) return;
  figure.dataset.ready = "true";
  const scene = figure.querySelector(".dg-analysis__scene");
  const choices = [...figure.querySelectorAll("input")];
  let at = Number(figure.dataset.stage) || 0;
  let picture = null;
  let timer = 0;

  const show = (next) => {
    // Forward carries the same particles on. Going back draws the stage afresh.
    if (picture && next > at) picture.setStage(next);
    else if (window.DatagsMotion) picture = window.DatagsMotion.firstAssessment(scene, { stage: next });
    at = next;
    figure.dataset.stage = at;
    choices.forEach((input, i) => { input.checked = i === at; });
  };
  const play = () => {
    clearTimeout(timer);
    if (at < 2) timer = setTimeout(() => { if (figure.isConnected) { show(at + 1); play(); } }, STAGE_MS);
  };
  choices.forEach((input, i) => input.addEventListener("change", () => { clearTimeout(timer); show(i); }));
  figure.querySelector("[data-replay]")?.addEventListener("click", () => { show(0); play(); });
  // Starts once it can be seen, so nobody misses the globe being built.
  new IntersectionObserver(([entry], view) => {
    if (!entry.isIntersecting) return;
    view.disconnect();
    show(at);
    if (figure.hasAttribute("data-play")) play();
  }, { threshold: 0.25 }).observe(scene);
});`,
  examples: [
    { name: "Playing", note: "All three stages in order. Choose a stage to look at it, or play it again.", width: 600, html: animation("an0", 0, { play: true }) },
    { name: "Globe", note: "While filings are fetched.", width: 600, html: animation("an1", 0, { controls: false }) },
    { name: "Bar graph", note: "While the filings are analysed.", width: 600, html: animation("an2", 1, { controls: false }) },
    { name: "Flowmate", note: "The assessment is ready.", width: 600, html: animation("an3", 2, { controls: false }) },
  ],
};
