import { useLayoutEffect, useSyncExternalStore } from "react";

/**
 * The New look switch. On, the portal takes the `new-look` theme (styles/new-look.css) and the components in
 * components/new-look; off, everything is drawn as before. The choice is kept in this browser. Registration never
 * takes the new look: only the portal shell applies it.
 */
const KEY = "datags.new-look";

function readStored() {
  try {
    return window.localStorage.getItem(KEY) === "on";
  } catch {
    return false;
  }
}

let on = typeof window === "undefined" ? false : readStored();
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function setNewLook(next: boolean) {
  on = next;
  try {
    window.localStorage.setItem(KEY, next ? "on" : "off");
  } catch {
    /* storage blocked: the choice lasts for this visit */
  }
  listeners.forEach((l) => l());
}

export const useNewLook = () => useSyncExternalStore(subscribe, () => on, () => false);

/** Puts the theme's class on <html>, so menus and dialogs outside the page take it too. Runs before paint. */
export function useNewLookTheme() {
  const active = useNewLook();
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("new-look", active);
    return () => root.classList.remove("new-look");
  }, [active]);
}
