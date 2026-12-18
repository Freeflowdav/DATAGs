import { useLayoutEffect, useSyncExternalStore } from "react";

/**
 * The colour theme. The person picks Light, Dark or Match system; the choice is kept in this browser and turns the
 * `dark` class on <html> on or off, which swaps the colour tokens in index.css. The script in index.html does the
 * same before the first paint, so keep its key, default and colours in step with these.
 */
export type ThemeChoice = "light" | "dark" | "system";

const KEY = "datags.theme";
/** Light stays the default until every page has been checked in dark. */
const DEFAULT: ThemeChoice = "light";
/** The browser chrome colour (meta theme-color) for each theme. */
const CHROME = { light: "#f7f7fb", dark: "#0e0d12" } as const;

const isChoice = (v: unknown): v is ThemeChoice => v === "light" || v === "dark" || v === "system";

function readStored(): ThemeChoice {
  try {
    const v = window.localStorage.getItem(KEY);
    return isChoice(v) ? v : DEFAULT;
  } catch {
    return DEFAULT;
  }
}

let choice: ThemeChoice = typeof window === "undefined" ? DEFAULT : readStored();
/** Pages that are only drawn in light (registration) hold this while they are on screen. */
let lightOnly = 0;
const listeners = new Set<() => void>();

const systemDark = () => window.matchMedia("(prefers-color-scheme: dark)").matches;

function apply({ quiet = false } = {}) {
  const dark = lightOnly === 0 && (choice === "dark" || (choice === "system" && systemDark()));
  const root = document.documentElement;
  if (root.classList.contains("dark") === dark) return;
  // Switch every colour at once: without this, each transition-colors element would fade on its own clock.
  if (!quiet) root.classList.add("theme-switching");
  root.classList.toggle("dark", dark);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? CHROME.dark : CHROME.light);
  if (!quiet) requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-switching")));
}

const notify = () => listeners.forEach((l) => l());

export function setThemeChoice(next: ThemeChoice) {
  choice = next;
  try {
    window.localStorage.setItem(KEY, next);
  } catch {
    /* storage blocked: the choice lasts for this visit */
  }
  apply();
  notify();
}

/**
 * Call once before the first render: follows the system setting and other tabs from then on. The script in
 * index.html has already set the first theme (and left registration light), so this doesn't apply one itself.
 */
export function initTheme() {
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if (choice === "system") apply();
  });
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY) return;
    choice = readStored();
    apply();
    notify();
  });
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** The person's choice (not what it resolves to) and a setter. */
export function useThemeChoice() {
  const current = useSyncExternalStore(subscribe, () => choice, () => DEFAULT);
  return [current, setThemeChoice] as const;
}

const subscribeToClass = (l: () => void) => {
  const watch = new MutationObserver(l);
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => watch.disconnect();
};

/**
 * True while the dark theme is showing, after the choice, the system setting and light-only pages are applied. For
 * the few things CSS can't reach, such as colours handed to a canvas or WebGL.
 */
export function useDarkTheme() {
  return useSyncExternalStore(subscribeToClass, () => document.documentElement.classList.contains("dark"), () => false);
}

/** Keeps the page in the light theme while it is mounted, whatever the choice. Runs before paint, so no flash. */
export function useLightOnly() {
  useLayoutEffect(() => {
    lightOnly += 1;
    apply({ quiet: true });
    return () => {
      lightOnly -= 1;
      apply({ quiet: true });
    };
  }, []);
}
