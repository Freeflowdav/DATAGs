/*
  Flowmate's tour: whether the person has answered the offer (kept in this browser), what the tour is doing now, and a way
  to start it from anywhere (the profile menu, or Flowmate on Ask me). The tour itself runs in the portal shell, because it
  goes from page to page (components/guide/guide-tour.tsx).
*/
import { useSyncExternalStore } from "react";

/** closed · offer: Flowmate asks whether to show the person around · stops: the tour is running */
export type TourPhase = "closed" | "offer" | "stops";

const KEY = "datags.tour";
let phase: TourPhase = "closed";
const listeners = new Set<() => void>();

function setPhase(next: TourPhase) {
  if (next === phase) return;
  phase = next;
  listeners.forEach((l) => l());
}

export function tourAnswered() {
  try {
    return window.localStorage.getItem(KEY) !== null;
  } catch {
    // Storage blocked: don't offer on every visit.
    return true;
  }
}

export function startTour() {
  setPhase("stops");
}

/** Flowmate's question on the first visit. Does nothing if the tour is already running. */
export function offerTour() {
  if (phase === "closed") setPhase("offer");
}

export function closeTour(how: "done" | "skipped") {
  try {
    window.localStorage.setItem(KEY, how);
  } catch {
    /* storage blocked: lasts for this visit */
  }
  setPhase("closed");
}

/** The page the offer was on has gone. It isn't an answer, so the offer comes back next time. */
export function withdrawOffer() {
  if (phase === "offer") setPhase("closed");
}

export function useTourPhase() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => phase,
    () => "closed" as TourPhase,
  );
}
