/*
  datags-motion.js: the app's own animations, for pages that don't use React. build.mjs bundles this file, so the
  library plays the same code as the app and picks up its changes on the next build.

    DatagsMotion.loginStory(el)                          the panel beside the sign-in form
    DatagsMotion.firstAssessment(el, { stage, onAwake })  the pixels: 0 globe, 1 bar graph, 2 Flowmate
    DatagsMotion.asciiField(el)                          the faint characters behind the first assessment card
    DatagsMotion.starField(el)                           the New look's stars, across the whole first assessment page

  Each draws inside a shadow root on `el`, so its styles stay out of the page and whatever `el` holds shows until the
  script runs. Each returns a handle with stop(), and stops by itself once `el` leaves the page.
*/
import type { ReactNode } from "react";
import { flushSync } from "react-dom";
import { createRoot, type Root } from "react-dom/client";
import { LoginStory } from "@/components/register/login-story";
import { GuideAvatar } from "@/components/guide/guide-avatar";
import { useDarkTheme } from "@/lib/theme";
import GradientASCII from "@/components/GradientASCII";
import Galaxy from "@/components/new-look/galaxy";
import css from "./motion.css?inline";

type Stage = 0 | 1 | 2;
const live = new Map<Element, () => void>();
let watch: MutationObserver | undefined;

/** @property rules only count in the document, so they go there; everything else stays in the shadow roots. */
function shareProperties() {
  if (document.getElementById("datags-motion-properties")) return;
  const style = document.createElement("style");
  style.id = "datags-motion-properties";
  style.textContent = (css.match(/@property [^{]+\{[^}]*\}/g) ?? []).join("\n");
  document.head.append(style);
}

function mount(el: HTMLElement) {
  live.get(el)?.();
  shareProperties();
  const shadow = el.shadowRoot ?? el.attachShadow({ mode: "open" });
  shadow.innerHTML = "";
  const style = document.createElement("style");
  style.textContent = css;
  const box = document.createElement("div");
  box.style.cssText = "width:100%;height:100%";
  shadow.append(style, box);
  const root: Root = createRoot(box);
  const stop = () => {
    if (!live.delete(el)) return;
    root.unmount();
    if (!live.size) {
      watch?.disconnect();
      watch = undefined;
    }
  };
  live.set(el, stop);
  watch ??= new MutationObserver(() => live.forEach((end, host) => host.isConnected || end()));
  watch.observe(document, { childList: true, subtree: true });
  return { render: (node: ReactNode) => live.get(el) === stop && flushSync(() => root.render(node)), stop };
}

export function loginStory(el: HTMLElement) {
  const { render, stop } = mount(el);
  render(<LoginStory />);
  return { stop };
}

export function firstAssessment(el: HTMLElement, { stage = 0, onAwake }: { stage?: Stage; onAwake?: () => void } = {}) {
  const { render, stop } = mount(el);
  let now = stage;
  let run = 0;
  const draw = () =>
    render(
      <div style={{ display: "grid", placeItems: "center", width: "100%", height: "100%", containerType: "size" }}>
        <GuideAvatar key={run} building={now} onAwake={onAwake} mood="wave" className="size-32" />
      </div>,
    );
  draw();
  return {
    setStage(next: Stage) {
      now = next;
      draw();
    },
    /** Plays from the first pixel again. */
    restart() {
      now = 0;
      run += 1;
      draw();
    },
    stop,
  };
}

/* The same settings as the app's first assessment screen. */
function Field() {
  const dark = useDarkTheme();
  return (
    <GradientASCII
      colors={dark ? ["#8e83ff", "#0e0d12", "#3b3172", "#4a2341"] : ["#5546e0", "#ffffff", "#cbc3ff", "#ffc8e4"]}
      shape="horizon"
      characters=" .:-=+x*#"
      cellSize={12}
      density={0.6}
      glyphOpacity={0.8}
      glow={0.05}
      flicker={0.1}
      softness={0.6}
      flow={0.3}
      speed={0.4}
      gradientOpacity={0.6}
      grain={0.02}
      intro
    />
  );
}

export function asciiField(el: HTMLElement) {
  const { render, stop } = mount(el);
  render(<Field />);
  return { stop };
}

/* The New look's stars: the same settings as the app's first assessment screen. */
function Stars() {
  const dark = useDarkTheme();
  return (
    <Galaxy
      transparent
      lightMode={!dark}
      starColors={dark ? ["#8e83ff", "#cbc3ff", "#ffb0d3", "#ffc9a3"] : ["#5546e0", "#7a5cff", "#d6437f", "#e07a3f"]}
      density={1.2}
      glowIntensity={0.4}
      starSpeed={0.4}
      rotationSpeed={0.04}
      mouseRepulsion={false}
      clickWarp={false}
    />
  );
}

export function starField(el: HTMLElement) {
  const { render, stop } = mount(el);
  render(<Stars />);
  return { stop };
}
