import { useSyncExternalStore } from "react";

/**
 * The review switch for the December 2026 accessibility and UX pass ("v2").
 *
 * Off: the portal stays exactly as it was before the pass. On: every change from the pass applies. The choice is
 * kept in this browser. `?v2=1` or `?v2=0` in any link sets it too, so a review link can open straight into either
 * version. While on, <html> carries `data-v2`, so CSS can hook the new rules without touching the old ones.
 *
 * Once the pass is approved, delete this file, keep the v2 branches and drop the old ones.
 */
const KEY = "datags.v2";
const listeners = new Set<() => void>();

function readInitial(): boolean {
  if (typeof window === "undefined") return false;
  const param = new URLSearchParams(window.location.search).get("v2");
  if (param === "1" || param === "0") {
    try {
      window.localStorage.setItem(KEY, param);
    } catch {
      /* storage blocked: lasts for this visit */
    }
    return param === "1";
  }
  try {
    return window.localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

let on = readInitial();

function apply() {
  if (typeof document === "undefined") return;
  document.documentElement.toggleAttribute("data-v2", on);
}
apply();

export function setV2(next: boolean) {
  on = next;
  try {
    window.localStorage.setItem(KEY, next ? "1" : "0");
  } catch {
    /* storage blocked */
  }
  apply();
  listeners.forEach((l) => l());
}

export function isV2() {
  return on;
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** True while the review switch is on. */
export function useV2() {
  return useSyncExternalStore(subscribe, isV2, () => false);
}
