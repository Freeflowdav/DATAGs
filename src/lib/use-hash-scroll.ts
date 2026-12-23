import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { revealFold } from "@/lib/report-folds";

/**
 * react-router doesn't scroll to #hash targets; this does, after the page has rendered.
 * Arriving on a deep link jumps straight to the target (the expected behaviour for links);
 * in-page smooth scrolling is handled by the buttons that trigger it.
 */
export function useHashScroll() {
  const { hash, pathname } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0 });
      return;
    }
    const id = decodeURIComponent(hash.slice(1));
    let tries = 0;
    let timer: number | undefined;
    const go = () => {
      const el = document.getElementById(id);
      if (!el) {
        // The target may render a frame or two later (lazy content); retry briefly.
        if (tries++ < 20) timer = window.setTimeout(go, 50);
        return;
      }
      revealFold(el); // v2: a link into a closed report section opens it first
      el.scrollIntoView({ behavior: "auto", block: "start" });
      if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
    };
    timer = window.setTimeout(go, 0);
    return () => window.clearTimeout(timer);
  }, [hash, pathname]);
}
