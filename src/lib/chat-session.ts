import { useCallback, useSyncExternalStore } from "react";

/**
 * Keeps the Ask me conversation for the browser session, so it survives a change of page.
 * Lives in module memory and sessionStorage: a reload keeps it, closing the tab ends it. An answer still
 * loading when the page reloads can't finish, so it comes back as stopped.
 */
const KEY = "datags.chat";

type Stored = { id: number; stopped?: boolean; failed?: boolean; answer: unknown };

function load<T extends Stored>(): T[] {
  try {
    const raw = window.sessionStorage.getItem(KEY);
    const list = raw ? (JSON.parse(raw) as T[]) : [];
    return list.map((t) => (t.answer || t.failed || t.stopped ? t : { ...t, stopped: true }));
  } catch {
    return [];
  }
}

let turns: Stored[] = typeof window === "undefined" ? [] : load();
const listeners = new Set<() => void>();

function write(next: Stored[]) {
  turns = next;
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage blocked: kept in memory for this visit */
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

type Update<T> = T[] | ((prev: T[]) => T[]);

/** The conversation's turns, kept in the session store. */
export function useChatTurns<T extends Stored>(): [T[], (u: Update<T>) => void] {
  const shared = useSyncExternalStore(subscribe, () => turns as T[], () => [] as T[]);
  const setShared = useCallback((u: Update<T>) => write(typeof u === "function" ? u(turns as T[]) : u), []);
  return [shared, setShared];
}

/** The next free turn id across the stored conversation. */
export function nextTurnId(list: { id: number }[]) {
  return list.reduce((m, t) => Math.max(m, t.id), 0) + 1;
}
