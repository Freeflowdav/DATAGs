/*
  Whether the person has answered Dot's offer of a tour, kept in this browser, and a way to ask for the tour from
  anywhere (the profile menu, or Dot on Ask me). A request made on another page waits until Ask me opens.
*/
const KEY = "datags.tour";
const EVENT = "datags:tour-start";
let waiting = false;

export function tourAnswered() {
  try {
    return window.localStorage.getItem(KEY) !== null;
  } catch {
    // Storage blocked: don't offer on every visit.
    return true;
  }
}

export function answerTour(how: "done" | "skipped") {
  try {
    window.localStorage.setItem(KEY, how);
  } catch {
    /* storage blocked: lasts for this visit */
  }
}

export function startTour() {
  waiting = true;
  window.dispatchEvent(new Event(EVENT));
}

/** Runs `start` for a request already waiting, and for each one after it. */
export function onTourStart(start: () => void) {
  const run = () => {
    if (!waiting) return;
    waiting = false;
    start();
  };
  // A tick later, so React's double-run of effects in development can't drop the request.
  const t = window.setTimeout(run, 0);
  window.addEventListener(EVENT, run);
  return () => {
    window.clearTimeout(t);
    window.removeEventListener(EVENT, run);
  };
}
