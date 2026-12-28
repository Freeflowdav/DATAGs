/* Stands in for src/lib/theme.ts in the bundle: the library's dark theme is a class or data-theme on <html>. */
import { useSyncExternalStore } from "react";

const subscribe = (l: () => void) => {
  const watch = new MutationObserver(l);
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });
  return () => watch.disconnect();
};
const isDark = () => document.documentElement.classList.contains("dark") || document.documentElement.dataset.theme === "dark";

export const useDarkTheme = () => useSyncExternalStore(subscribe, isDark, () => false);
