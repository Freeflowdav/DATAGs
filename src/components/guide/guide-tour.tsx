/*
  Dot's tour of the portal, on Ask me (v2 only).

    offer   Once, on the first visit: the page goes grey and Dot asks whether to show the person around
            (dot-welcome.tsx).
    stops   Dot leaves the greeting for a card that moves to each thing it describes. Dot sits half in the card and
            half out, and the card's edge wraps around it. The rest of the page
            dims and can't be clicked. Back and Next, the arrow keys, and Escape or Skip to leave.

  A stop is only included if what it describes is on screen, so phones (where the sidebar is a menu) and an open
  conversation (where the summary cards are hidden) get a shorter tour, and the count is always right.
  Dot in the greeting, and "Take the tour" in the profile menu, start it again.
*/
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ENABLED_KPIS } from "@/config/kpis";
import { answerTour, onTourStart, tourAnswered } from "@/lib/tour";
import { DotWelcome } from "./dot-welcome";
import { GuideAvatar } from "./guide-avatar";

export type TourPhase = "closed" | "offer" | "stops";
type Side = "right" | "above" | "below";

interface Stop {
  id: string;
  title: string;
  body: string;
  sides: Side[];
}

const OPEN_KPIS = new Intl.ListFormat("en-GB", { type: "conjunction" }).format(ENABLED_KPIS.map((k) => k.name));

/** Each id is also the `data-tour` name of what the stop describes. */
const STOPS: Stop[] = [
  {
    id: "score",
    title: "Where you stand",
    body: "A card each for your finances, your team and your filings. Tap the question on a card and I’ll explain it.",
    sides: ["above", "below"],
  },
  {
    id: "composer",
    title: "Ask in your own words",
    body: "Type any question about your company here, such as why a number moved.",
    sides: ["above"],
  },
  {
    id: "kpis",
    title: "Go deeper on a KPI",
    body: `Each KPI has its own page, with every measure behind the score. ${OPEN_KPIS} ${ENABLED_KPIS.length === 1 ? "is" : "are"} open now.`,
    sides: ["right"],
  },
  {
    id: "company",
    title: "Keep your documents current",
    body: "Your MCA record, pitch deck and MIS are here. Add a new deck and MIS once each fiscal year.",
    sides: ["right"],
  },
  {
    id: "menu",
    title: "The rest is in the menu",
    body: "Open it for your KPIs, your company’s documents and your report.",
    sides: ["below"],
  },
];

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

function visibleBox(id: string): Box | null {
  for (const el of document.querySelectorAll(`[data-tour="${id}"]`)) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) };
  }
  return null;
}

/** The first side with room for the card and Dot; otherwise the last one, kept inside the screen. */
function place(target: Box, card: { w: number; h: number }, sides: Side[]) {
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const off = PAD + GAP;
  const middle = target.x + target.w / 2 - card.w / 2;
  let at = { x: 0, y: 0 };
  for (const side of sides) {
    at =
      side === "right"
        ? { x: target.x + target.w + off, y: target.y + target.h / 2 - card.h / 2 }
        : side === "above"
          ? { x: middle, y: target.y - off - card.h }
          : { x: middle, y: target.y + target.h + off + DOT };
    const fits = side === "right" ? at.x + card.w <= vw - EDGE : at.y - DOT >= EDGE && at.y + card.h <= vh - EDGE;
    if (fits) break;
  }
  return {
    x: Math.round(Math.max(EDGE, Math.min(at.x, vw - EDGE - card.w))),
    y: Math.round(Math.max(EDGE + DOT, Math.min(at.y, vh - EDGE - card.h))),
  };
}

export function GuideTour({ onPhase }: { onPhase: (phase: TourPhase) => void }) {
  const still = useReducedMotion();
  const [phase, setPhase] = useState<TourPhase>("closed");
  const [stops, setStops] = useState<Stop[]>([]);
  const [index, setIndex] = useState(0);
  const [spot, setSpot] = useState<{ target: Box; at: { x: number; y: number } } | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const bodyId = useId();
  const stop = phase === "stops" ? stops[index] : undefined;
  const targetId = stop?.id;

  const available = () => STOPS.filter((s) => visibleBox(s.id));

  const begin = useCallback(() => {
    const list = available();
    if (!list.length) return;
    setStops(list);
    setIndex(0);
    setPhase("stops");
  }, []);

  const close = useCallback((how: "done" | "skipped") => {
    answerTour(how);
    setPhase("closed");
  }, []);

  const skip = useCallback(() => close("skipped"), [close]);

  useEffect(() => onTourStart(begin), [begin]);

  // The offer: once the greeting has settled, and only if the person hasn't started a question.
  useEffect(() => {
    if (tourAnswered()) return;
    const t = window.setTimeout(() => {
      const typing = document.querySelector<HTMLTextAreaElement>('[data-tour="composer"] textarea')?.value;
      if (typing || !visibleBox("dot")) return;
      setStops(available());
      setPhase((p) => (p === "closed" ? "offer" : p));
    }, 700);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => onPhase(phase), [phase, onPhase]);

  // Follow the target every frame while open: the sidebar and the greeting both move and resize.
  useEffect(() => {
    if (!targetId) return setSpot(null);
    let frame = 0;
    let last = "";
    const follow = () => {
      frame = requestAnimationFrame(follow);
      const target = visibleBox(targetId);
      if (!target || !card.current) return;
      const at = place(target, { w: card.current.offsetWidth, h: card.current.offsetHeight }, stop?.sides ?? []);
      const now = JSON.stringify([target, at]);
      if (now !== last) {
        last = now;
        setSpot({ target, at });
      }
    };
    follow();
    return () => cancelAnimationFrame(frame);
  }, [targetId, stop]);

  const go = useCallback(
    (by: 1 | -1) => {
      if (by === 1 && index === stops.length - 1) close("done");
      else setIndex(Math.max(0, index + by));
    },
    [index, stops.length, close],
  );

  // While the stops run the page is out of reach, so keys belong to the card.
  useEffect(() => {
    if (phase !== "stops") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close("skipped");
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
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
  }, [phase, go, close]);

  // Focus goes to the card when the stops start, and back to Dot in the greeting once it's all over.
  useEffect(() => {
    if (phase === "stops") next.current?.focus({ preventScroll: true });
  }, [phase]);
  const open = phase !== "closed";
  useEffect(() => {
    if (!open) return;
    return () => {
      window.setTimeout(() => document.querySelector<HTMLElement>('[data-tour="dot"]')?.focus({ preventScroll: true }), 0);
    };
  }, [open]);

  const look = spot
    ? {
        x: Math.max(-1, Math.min(1, (spot.target.x + spot.target.w / 2 - (spot.at.x + DOT_X)) / 160)),
        y: spot.target.y > spot.at.y ? 1 : -1,
      }
    : undefined;
  const last = index === stops.length - 1;
  const move = { duration: still ? 0 : 0.42, ease: EASE };

  return createPortal(
    <AnimatePresence>
      {phase === "offer" ? <DotWelcome key="welcome" stops={stops.length} onShow={begin} onSkip={skip} /> : null}

      {phase === "stops" && spot ? (
        <motion.div key="veil" aria-hidden className="fixed inset-0 z-[70] overflow-hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          <motion.div
            className="absolute left-0 top-0 rounded-[20px] ring-2 ring-white/90"
            style={{ boxShadow: "0 0 0 2px var(--color-data), 0 0 0 200vmax rgb(18 17 24 / 0.45)" }}
            initial={false}
            animate={{ x: spot.target.x - PAD, y: spot.target.y - PAD, width: spot.target.w + PAD * 2, height: spot.target.h + PAD * 2 }}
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
          className="fixed left-0 top-0 z-[71] w-[min(340px,calc(100vw-32px))] isolate p-5 pt-3 text-left"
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
          <p className="mb-5 text-right text-xs tabular-nums leading-5 text-ink-3">
            {index + 1} of {stops.length}
          </p>

          <motion.div key={stop.id} aria-live="polite" initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
            <h2 id={titleId} className="text-base font-medium text-ink">
              {stop.title}
            </h2>
            <p id={bodyId} className="mt-1 text-pretty text-sm leading-[1.6] text-ink-2">
              {stop.body}
            </p>
          </motion.div>

          <div className="mt-5 flex items-center gap-1">
            {last ? null : (
              <button type="button" onClick={skip} className={`${QUIET} -ml-3`}>
                Skip
              </button>
            )}
            <span className="mr-auto" />
            {index > 0 ? (
              <button type="button" onClick={() => go(-1)} className={QUIET}>
                Back
              </button>
            ) : null}
            <button ref={next} type="button" onClick={() => go(1)} className="btn-ink ml-1 h-10 rounded-full px-5 text-sm font-medium">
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
