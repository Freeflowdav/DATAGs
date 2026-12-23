/*
  Motion for the Financial gap section: one easing, two durations, transform/opacity/clip-path only.
  Bars draw in once when they scroll into view; with prefers-reduced-motion everything is instant.
*/
import { useContext, useRef } from "react";
import { InFold } from "./fold-context";
import { useInView, useReducedMotion } from "motion/react";

/** Exponential ease-out, shared with the rest of the portal (primitives.tsx). */
export const EASE = [0.16, 1, 0.3, 1] as const;
/** Duration for a bar drawing in. */
export const DRAW = 0.8;
/** Gap between bars that draw in sequence. */
export const STAGGER = 0.09;

/** `drawn` turns true once the element has scrolled into view (straight away with reduced motion). */
export function useDrawn<T extends Element>() {
  const ref = useRef<T>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const reduce = useReducedMotion();
  const folded = useContext(InFold);
  const instant = Boolean(reduce) || folded;
  return { ref, drawn: seen || instant, instant };
}
