/*
  Review switch (v2), 4.9: "Check for new filings" and its results.

    checking   asking MCA
    new        a filing we don't have yet
    none       checked, nothing new
    failed     MCA couldn't be reached; the last-checked time stays as it was

  The last-checked time moves only after a check that worked, and is kept in this browser.

  Mock: a check answers "none", or "failed" while the browser is offline. To see the others, open any page with
  ?filings=new, ?filings=failed or ?filings=none; the choice lasts until the tab closes. Replace `lookUp` with the
  MCA call when it exists.
*/
import { useSyncExternalStore } from "react";
import { company } from "@/data/overview";

export type FilingState = "idle" | "checking" | "new" | "none" | "failed";
export interface FilingCheck {
  state: FilingState;
  /** ISO time of the last check that worked, or null before the first one in this browser. */
  checkedAt: string | null;
}

const KEY = "datags.filings.checkedAt";
const DEMO_KEY = "datags.filings.demo";
/** The filing the mock "finds". */
export const NEW_FILING = "FY 2025-26 accounts (AOC-4)";

function read<T>(fn: () => T, fallback: T): T {
  try {
    return fn();
  } catch {
    return fallback;
  }
}

const demo = read(() => {
  const p = new URLSearchParams(window.location.search).get("filings");
  if (p === "new" || p === "failed" || p === "none") window.sessionStorage.setItem(DEMO_KEY, p);
  return window.sessionStorage.getItem(DEMO_KEY) as "new" | "failed" | "none" | null;
}, null);

let current: FilingCheck = { state: "idle", checkedAt: read(() => window.localStorage.getItem(KEY), null) };
const listeners = new Set<() => void>();
const set = (next: FilingCheck) => {
  current = next;
  listeners.forEach((l) => l());
};

async function lookUp(): Promise<"new" | "none"> {
  await new Promise((r) => setTimeout(r, 1400));
  if (demo === "failed" || !navigator.onLine) throw new Error("MCA could not be reached");
  return demo === "new" ? "new" : "none";
}

export async function checkFilings() {
  if (current.state === "checking") return;
  set({ ...current, state: "checking" });
  try {
    const state = await lookUp();
    const checkedAt = new Date().toISOString();
    read(() => window.localStorage.setItem(KEY, checkedAt), undefined);
    set({ state, checkedAt });
  } catch {
    set({ ...current, state: "failed" });
  }
}

export function closeFilingResult() {
  if (current.state !== "checking") set({ ...current, state: "idle" });
}

export function useFilingCheck() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => current,
    () => current,
  );
}

/** "today, 14:32", "21 Dec 2026", or the sample date before the first check. */
export function lastCheckedText(checkedAt: string | null) {
  if (!checkedAt) return company.lastChecked;
  const d = new Date(checkedAt);
  if (d.toDateString() === new Date().toDateString()) {
    return `today, ${d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`;
  }
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}
