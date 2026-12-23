import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { revealFold } from "@/lib/report-folds";

/** Sticky header height + breathing room; sections scroll to just below this line. */
export const SPY_OFFSET_DESKTOP = 104;
/** Below xl the "On this page" dropdown also sticks under the header. */
export const SPY_OFFSET_NARROW = 156;
const XL = "(min-width: 1280px)";
/** A section counts as "current" once its top is within this distance of the line. */
const SLACK = 32;

function currentOffset() {
  return typeof window !== "undefined" && window.matchMedia(XL).matches ? SPY_OFFSET_DESKTOP : SPY_OFFSET_NARROW;
}

/**
 * Scroll-spy for an ordered list of section ids.
 *
 * IntersectionObserver watches every section and fires whenever one crosses the reading
 * line just below the sticky chrome (plus a rAF-throttled scroll check as a safety net).
 * The current section is the last one whose top has reached that line — so a long card
 * stays current until the next one takes over. At the very bottom of the page the last
 * section wins, since it may never reach the line.
 *
 * `scrollTo(id)` smooth-scrolls (instant under reduced motion), updates the URL hash without
 * a router navigation, moves focus for keyboard users, and holds the highlight on the target
 * until the scroll settles so the list doesn't flicker through the sections in between.
 */
export function useScrollSpy(ids: readonly string[]) {
  const [activeId, setActiveId] = useState<string | undefined>(ids[0]);
  const reduce = useReducedMotion();
  const lockUntil = useRef(0);
  const key = ids.join("|");

  useEffect(() => {
    const list = key ? key.split("|") : [];
    const els = list.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    if (els.length === 0) return;

    const compute = () => {
      if (Date.now() < lockUntil.current) return;
      const doc = document.documentElement;
      if (window.innerHeight + window.scrollY >= doc.scrollHeight - 4) {
        setActiveId(els[els.length - 1].id);
        return;
      }
      const line = currentOffset() + SLACK;
      let current = els[0].id;
      for (const el of els) {
        if (el.getBoundingClientRect().top <= line) current = el.id;
        else break;
      }
      setActiveId(current);
    };

    let io: IntersectionObserver | undefined;
    const observe = () => {
      io?.disconnect();
      // A thin band at the reading line: any section entering or leaving it triggers a recompute.
      const top = currentOffset();
      io = new IntersectionObserver(compute, {
        rootMargin: `-${top}px 0px -${Math.max(0, window.innerHeight - top - SLACK * 2)}px 0px`,
        threshold: [0, 1],
      });
      els.forEach((el) => io!.observe(el));
      compute();
    };
    observe();

    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(compute);
    };
    const mq = window.matchMedia(XL);
    mq.addEventListener("change", observe);
    window.addEventListener("resize", observe);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io?.disconnect();
      cancelAnimationFrame(frame);
      mq.removeEventListener("change", observe);
      window.removeEventListener("resize", observe);
      window.removeEventListener("scroll", onScroll);
    };
  }, [key]);

  const scrollTo = useCallback(
    (id: string, focusTarget = true) => {
      const el = document.getElementById(id);
      if (!el) return;
      revealFold(el);
      setActiveId(id);
      lockUntil.current = Date.now() + (reduce ? 50 : 900);
      el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      // Update the hash without a router navigation (which would re-run page-level hash handling).
      window.history.replaceState(window.history.state, "", `${window.location.pathname}${window.location.search}#${id}`);
      if (focusTarget) {
        if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
        el.focus({ preventScroll: true });
      }
    },
    [reduce],
  );

  return { activeId, scrollTo };
}
