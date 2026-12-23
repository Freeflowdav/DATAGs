/*
  Review switch (v2), 4.12: which report sections are open. One store, so the index, deep links, the claims panel and
  "Open all" can open a section before scrolling into it. Kept until the page reloads. Closed sections stay in the
  document (with `hidden`), and the print rules in index.css show them all.
*/
import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";

let open: ReadonlySet<string> = new Set();
const listeners = new Set<() => void>();
const set = (next: ReadonlySet<string>) => {
  open = next;
  listeners.forEach((l) => l());
};

export function toggleFold(id: string) {
  const next = new Set(open);
  if (!next.delete(id)) next.add(id);
  set(next);
}

export function setOpenFolds(ids: string[]) {
  set(new Set(ids));
}

export function useOpenFolds() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    () => open,
    () => open,
  );
}

/** Opens the section `el` is in (or is), at once, so it can be scrolled to. Does nothing outside a report section. */
export function revealFold(el: Element) {
  const id = el.closest("[data-fold]")?.id;
  if (id && !open.has(id)) flushSync(() => set(new Set([...open, id])));
}
