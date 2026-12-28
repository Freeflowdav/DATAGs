/*
  Dot's tour of the portal. It runs in the shell and goes from page to page; tour-stops.ts holds what it says.

    offer   Once, on the first visit to Ask me: the page goes grey and Dot asks whether to show the person around
            (dot-welcome.tsx).
    stops   Dot leaves the greeting for a card that opens the page, brings the thing it describes into view and lights
            it. Dot sits half in the card and half out, and the card's edge wraps around it. The rest of the page dims
            and can't be clicked. Back and Next, the arrow keys, the page steps to jump ahead, and Escape or Skip to
            leave, which stays on the page being shown.

  Something too tall to fit beside the card is lit from its top down to the card. A stop whose target isn't on its page
  is passed over. Dot in the greeting, and "Take the tour" in the profile menu, start the tour again.
*/
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { closeTour, offerTour, startTour, tourAnswered, useTourPhase, withdrawOffer } from "@/lib/tour";
import { DotWelcome } from "./dot-welcome";
import { GuideAvatar } from "./guide-avatar";
import { CHAPTERS, STOPS, type Side } from "./tour-stops";

const EASE = [0.22, 1, 0.36, 1] as const;
/** Space around the ring, between the ring and the card, and at the screen edge. */
const PAD = 8;
const GAP = 12;
const EDGE = 16;
/** How far the part of the card that wraps around Dot stands above its top edge. */
const DOT = 48;

/* The wrap, in pixels from the middle of Dot, which lies on the card's top edge: a half circle that leaves 8px around
   a 72px Dot, running into the edge through a small curve on each side. */
const WRAP = 44;
const BEND = 10;
/** Dot's middle from the card's left side: clear of the rounded corner. */
const DOT_X = 76;
const FOOT = Math.sqrt(WRAP * WRAP + 2 * WRAP * BEND);
const SHARE = WRAP / (WRAP + BEND);
const OUTLINE = `M${-FOOT} 0A${BEND} ${BEND} 0 0 0 ${-FOOT * SHARE} ${-BEND * SHARE}A${WRAP} ${WRAP} 0 0 1 ${FOOT * SHARE} ${-BEND * SHARE}A${BEND} ${BEND} 0 0 0 ${FOOT} 0`;

type Box = { x: number; y: number; w: number; h: number };

function visible(selectors: string[]): HTMLElement | null {
  for (const selector of selectors) {
    for (const el of document.querySelectorAll<HTMLElement>(selector)) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) return el;
    }
  }
  return null;
}

function boxOf(el: HTMLElement): Box {
  const r = el.getBoundingClientRect();
  return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) };
}

/** Where a target's top goes when the page scrolls to it: under the top bar, and under whatever sticks below it (the KPI
    tabs on Metrics; "On this page" on narrower KPI and Report pages). */
const readingLine = (path: string) => ((window.innerWidth < 1280 || path === "/metrics") && /^\/(kpi|report|metrics)/.test(path) ? 152 : 96);

/** The first side with room for the card and Dot. With no room on any, the card goes to the foot of the screen and the
    light stops above it. */
function place(target: Box, card: { w: number; h: number }, sides: Side[]): { target: Box; at: { x: number; y: number } } {
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const off = PAD + GAP;
  const middle = target.x + target.w / 2 - card.w / 2;
  let at = { x: 0, y: 0 };
  let roomy = false;
  for (const side of sides) {
    at =
      side === "right"
        ? { x: target.x + target.w + off, y: target.y + target.h / 2 - card.h / 2 }
        : side === "above"
          ? { x: middle, y: target.y - off - card.h }
          : side === "left"
            ? { x: target.x - off - card.w, y: (Math.max(target.y, 0) + Math.min(target.y + target.h, vh)) / 2 - card.h / 2 }
            : { x: middle, y: target.y + target.h + off + DOT };
    const fits = side === "right" ? at.x + card.w <= vw - EDGE : side === "left" ? at.x >= EDGE : at.y - DOT >= EDGE && at.y + card.h <= vh - EDGE;
    if (fits) {
      roomy = true;
      break;
    }
  }
  const x = Math.round(Math.max(EDGE, Math.min(roomy ? at.x : middle, vw - EDGE - card.w)));
  if (roomy) return { target, at: { x, y: Math.round(Math.max(EDGE + DOT, Math.min(at.y, vh - EDGE - card.h))) } };
  const y = vh - EDGE - card.h;
  return { target: { ...target, h: Math.max(48, Math.min(target.h, y - DOT - off - target.y)) }, at: { x, y } };
}

/** Offers the tour once Ask me has settled, and only if the person hasn't started a question. Rendered by Ask me. */
export function TourOffer() {
  useEffect(() => {
    if (tourAnswered()) return;
    const t = window.setTimeout(() => {
      const typing = document.querySelector<HTMLTextAreaElement>('[data-tour="composer"] textarea')?.value;
      if (!typing && visible(['[data-tour="dot"]'])) offerTour();
    }, 700);
    return () => {
      window.clearTimeout(t);
      withdrawOffer();
    };
  }, []);
  return null;
}

/** `target` is null while the page opens or scrolls: the light closes behind the card until its target is still. */
type Spot = { target: Box | null; at: { x: number; y: number } };

export function GuideTour() {
  const still = useReducedMotion();
  const phase = useTourPhase();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const [spot, setSpot] = useState<Spot | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  /** Which way the person is going, so a stop with nothing to show is passed over in that direction. */
  const heading = useRef<1 | -1>(1);
  /** The stop whose page has opened. Leaving that page (the browser's Back) ends the tour. */
  const arrived = useRef<string | null>(null);
  const titleId = useId();
  const bodyId = useId();
  const stop = phase === "stops" ? STOPS[index] : undefined;

  const skip = useCallback(() => closeTour("skipped"), []);

  const go = useCallback((to: number) => {
    if (to >= STOPS.length) return closeTour("done");
    setIndex((from) => {
      heading.current = to < from ? -1 : 1;
      return Math.max(0, to);
    });
  }, []);

  // Each tour starts from the first stop.
  useEffect(() => {
    if (phase !== "stops") return;
    heading.current = 1;
    arrived.current = null;
    setIndex(0);
    setSpot(null);
  }, [phase]);

  // Open the stop's page, bring its target into view, then follow it every frame: the sidebar, the charts and the
  // greeting all move and resize.
  useEffect(() => {
    if (!stop) return;
    if (pathname !== stop.path) {
      if (arrived.current === stop.id) return skip();
      setSpot((s) => (s ? { ...s, target: null } : s));
      navigate(stop.path);
      return;
    }
    arrived.current = stop.id;
    let frame = 0;
    let shown = "";
    let previous = "";
    let calm = 0;
    let scrolled = false;
    let readyAt = 0;
    const began = performance.now();

    const follow = (t: number) => {
      frame = requestAnimationFrame(follow);
      if (!card.current) return;
      const size = { w: card.current.offsetWidth, h: card.current.offsetHeight };
      const el = visible(stop.narrow && window.innerWidth < 1024 ? [...stop.narrow, ...stop.target] : stop.target);
      if (!el) {
        // The page is up but has nothing for this stop, or it never came up: go on.
        if (!readyAt && visible(["main h1", "main h2", '[data-tour="composer"]'])) readyAt = t;
        setSpot((s) => s ?? { target: null, at: { x: Math.round((document.documentElement.clientWidth - size.w) / 2), y: Math.round((window.innerHeight - size.h) / 2) } });
        if ((readyAt && t - readyAt > 800) || t - began > 6000) {
          cancelAnimationFrame(frame);
          const to = STOPS.indexOf(stop) + heading.current;
          go(to < 0 ? 0 : to);
        }
        return;
      }
      if (!scrolled && stop.path !== "/ask-me") {
        const by = el.getBoundingClientRect().top - readingLine(stop.path);
        const limit = document.documentElement.scrollHeight - window.innerHeight;
        const to = Math.max(0, Math.min(limit, window.scrollY + by));
        if (Math.abs(to - window.scrollY) > 4) {
          setSpot((s) => (s ? { ...s, target: null } : s));
          window.scrollTo({ top: to, behavior: still ? "auto" : "smooth" });
          shown = "";
          previous = "";
          calm = -6; // smooth scrolling takes a few frames to start
        }
        scrolled = true;
      }
      const box = boxOf(el);
      const now = JSON.stringify([box, size]);
      calm = now === previous ? calm + 1 : Math.min(calm, 0);
      previous = now;
      // Wait until it stops moving, but not for ever.
      if (!shown && calm < 4 && t - began < 2500) return;
      if (now !== shown) {
        shown = now;
        setSpot(place(box, size, stop.sides));
      }
    };
    frame = requestAnimationFrame(follow);
    // A new window size moves everything on the page, so bring the target back into view.
    const onResize = () => {
      scrolled = false;
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
    };
  }, [stop, pathname, navigate, go, skip, still]);

  // While the stops run the page is out of reach, so keys belong to the card.
  useEffect(() => {
    if (phase !== "stops") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") skip();
      else if (e.key === "ArrowRight") go(index + 1);
      else if (e.key === "ArrowLeft") go(index - 1);
      else if (e.key === "Tab" && card.current) {
        const items = [...card.current.querySelectorAll<HTMLElement>("button")];
        const at = items.indexOf(document.activeElement as HTMLElement);
        items[(at + (e.shiftKey ? -1 : 1) + items.length) % items.length]?.focus();
      } else return;
      e.preventDefault();
      e.stopPropagation();
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [phase, index, go, skip]);

  // Focus goes to the card at each stop (a new page takes it for itself), and back to Dot or the page at the end.
  const settled = !!spot?.target;
  useEffect(() => {
    if (phase !== "stops") return;
    if (!card.current?.contains(document.activeElement)) next.current?.focus({ preventScroll: true });
  }, [phase, index, settled]);
  const open = phase !== "closed";
  useEffect(() => {
    if (!open) return;
    return () => {
      window.setTimeout(() => (visible(['[data-tour="dot"]']) ?? document.getElementById("main-content"))?.focus({ preventScroll: true }), 0);
    };
  }, [open]);

  const look = spot?.target
    ? {
        x: Math.max(-1, Math.min(1, (spot.target.x + spot.target.w / 2 - (spot.at.x + DOT_X)) / 160)),
        y: spot.target.y > spot.at.y ? 1 : -1,
      }
    : undefined;
  const last = index === STOPS.length - 1;
  // With nothing to light yet, the light is a point behind Dot.
  const light = spot?.target
    ? { x: spot.target.x - PAD, y: spot.target.y - PAD, width: spot.target.w + PAD * 2, height: spot.target.h + PAD * 2 }
    : spot
      ? { x: spot.at.x + DOT_X, y: spot.at.y + DOT, width: 0, height: 0 }
      : null;
  const move = { duration: still ? 0 : 0.42, ease: EASE };

  return createPortal(
    <AnimatePresence>
      {phase === "offer" ? <DotWelcome key="welcome" onShow={startTour} onSkip={skip} /> : null}

      {phase === "stops" && light ? (
        <motion.div key="veil" aria-hidden className="fixed inset-0 z-[70] overflow-hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          <motion.div
            className="absolute left-0 top-0 rounded-[20px] ring-2 ring-white/90"
            style={{ boxShadow: "0 0 0 2px var(--color-data), 0 0 0 200vmax rgb(18 17 24 / 0.45)" }}
            initial={false}
            animate={light}
            transition={move}
          />
        </motion.div>
      ) : null}

      {stop ? (
        <motion.div
          key="card"
          ref={card}
          role="dialog"
          aria-modal
          aria-labelledby={titleId}
          aria-describedby={bodyId}
          className="fixed left-0 top-0 z-[71] w-[min(380px,calc(100vw-32px))] isolate p-5 pt-3 text-left"
          initial={{ opacity: 0 }}
          animate={spot ? { opacity: 1, x: spot.at.x, y: spot.at.y } : { opacity: 0 }}
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
          transition={{ x: move, y: move, opacity: { duration: 0.2 } }}
        >
          {/* The light Dot throws behind the card. */}
          <span aria-hidden className="absolute inset-x-3 -bottom-3 -top-5 -z-20 rounded-[32px] bg-[linear-gradient(115deg,var(--color-data),#b38cff_45%,#ff9fcf)] opacity-50 blur-[24px] dark:opacity-30" />
          <span aria-hidden className="absolute inset-0 -z-10 rounded-[20px] bg-raise ring-1 ring-line" />
          <span aria-hidden className="absolute top-0 -z-10" style={{ left: DOT_X }}>
            <svg width="1" height="1" className="absolute left-0 top-0 overflow-visible">
              {/* Reaches into the card, over the stretch of its edge that would cross behind Dot. */}
              <path d={`${OUTLINE}V2H${-FOOT}Z`} className="fill-raise" />
              <path d={OUTLINE} transform="translate(0 -0.5)" fill="none" className="stroke-line" />
            </svg>
            <span className="absolute -left-9 -top-9 size-[72px] rounded-full shadow-[0_8px_16px_-4px_rgb(85_70_224/0.45)]" />
          </span>
          <GuideAvatar mood="talk" beat={index} look={look} ring={false} className="absolute -top-9 left-10 size-[72px]" />
          <p className="mb-5 truncate pl-24 text-right text-xs tabular-nums leading-5 text-ink-3">
            <span className="font-medium text-ink-2">{CHAPTERS[stop.chapter]!.page}</span> · {index + 1} of {STOPS.length}
          </p>

          <motion.div key={stop.id} aria-live="polite" initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
            <h2 id={titleId} className="text-base font-medium text-ink">
              {stop.title}
            </h2>
            <div id={bodyId} className="text-sm leading-[1.6]">
              <p className="mt-1 text-pretty text-ink-2">{stop.body}</p>
              <p className="mt-3 text-xs text-ink-3">Pay attention to</p>
              <p className="mt-0.5 text-pretty text-ink">{stop.watch}</p>
            </div>
          </motion.div>

          {/* One step for each page: filled up to this one. Press a step to go straight to that page. */}
          <div role="group" aria-label="Pages in this tour" className="mt-3 flex gap-1">
            {CHAPTERS.map((c, i) => (
              <button
                key={i}
                type="button"
                onClick={() => go(STOPS.findIndex((s) => s.chapter === i))}
                aria-label={i === CHAPTERS.length - 1 ? "Last stop" : c.page}
                aria-current={i === stop.chapter ? "step" : undefined}
                title={i === CHAPTERS.length - 1 ? "Last stop" : c.page}
                className="group h-6 flex-1 rounded-md focus-visible:outline-2 focus-visible:outline-action"
              >
                <span className={cn("block h-1 rounded-full transition-colors duration-150", i <= stop.chapter ? "bg-action" : "bg-ink/[0.12] group-hover:bg-ink/30")} />
              </button>
            ))}
          </div>

          <div className="mt-2 flex items-center gap-1">
            {last ? null : (
              <button type="button" onClick={skip} className={`${QUIET} -ml-3`}>
                Skip
              </button>
            )}
            <span className="mr-auto" />
            {index > 0 ? (
              <button type="button" onClick={() => go(index - 1)} className={QUIET}>
                Back
              </button>
            ) : null}
            <button ref={next} type="button" onClick={() => go(index + 1)} className="btn-ink ml-1 h-10 rounded-full px-5 text-sm font-medium">
              {last ? "Done" : "Next"}
            </button>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}

const QUIET =
  "h-10 rounded-full px-3 text-sm font-medium text-ink-2 transition-colors duration-150 hover:bg-ink/[0.05] hover:text-ink focus-visible:outline-2 focus-visible:outline-action";
