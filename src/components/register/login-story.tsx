/*
  LoginStory: the motion graphic on the left of the registration screen. In about ten seconds it shows how Datags
  scores a startup and how acting on its advice lifts the score. Storyboard, with timings and every line of
  placeholder copy: docs/login-story-storyboard.md.

  Graphics first, very little text: the DATAGs mark, pills, a glass sphere, a ring. The only cards are step 2's three
  glass startup profiles.

    1 Read      0.0–2.6 s   the DATAGs mark builds in the centre (corner brackets slide in, dots pop in column by
                            column), and thirteen KPI pills fly out of it to scattered spots around it, each drifting
                            on its own. Eight are blurred (KPIs still to come). The five live ones come into focus one
                            by one, each showing one healthy measure rather than the KPI's name: three from Revenue &
                            Financial Health, two from Talent Pool. Data streams from every pill into the mark, and a
                            light runs across its dots as it reads.
    2 Compare   2.6–5.6 s   the mark gives way to the cohort: a rotating 3D sphere of similar startups inside a sphere
                            of lit glass (blue core, fresnel rim, reeded texture, grain, a specular highlight). Three
                            startups from round the world pop up on see-through glass cards (name, sector, place), each
                            tied by a thin line to its point on the sphere. Then "You" links to its nearest peers and
                            pings twice while it finds its place.
    3 Score     5.6–6.8 s   the sphere flattens onto a ring that fills to 72 while the number counts up.
    4 Improve   6.8–11.3 s  the ring shrinks to the centre and the pills return, dimmed. A weak measure slides out of the
                            Talent Pool pill in orange (Expert density 28), with its fix under it. A pointer ticks the
                            fix: a large green check bursts open, green flows into the pill (28 → 64, orange → green),
                            then on into the ring, which grows a green arc from 72 to 78, with "+6".

  Three layers, back to front: a purple haze (register-haze.webp) filling the panel as its background, centred; the
  DottedWaves field, so the dots under the pointer lift and trail a wake; and the motion graphics. A caption and a
  four-part progress bar sit at the top left in white, on a soft shade of the haze's own violet that evens out its
  pale corner; the dots clear out under them. The story itself is centred in the panel.

  Colour follows the haze: what is drawn on it is white; the adaptive paint (one radial gradient centred on the haze,
  white inside it and deep indigo beyond) covers anything that could reach its pale edges.

  The sphere is drawn by one animation-frame loop that only runs during steps 2 and 3 and writes attributes straight
  to its elements (the profile cards' lines included); everything else is declarative motion. The profile cards are
  HTML on a layer fitted to the stage the way the SVG's view box is, so their glass can blur what is behind it. Pauses while off screen or while the tab is hidden; under
  reduced motion it holds the end of step 4, still (fix done, score 78). Decorative only (aria-hidden).

  Two motion quirks shape the code. A zero-length transition on a value a native (WAAPI) animation moved last updates
  the value but never repaints it, so every snap is 10 ms (`instant`). And a delayed native opacity animation shows its
  first keyframe during the delay, so every delayed flash starts from 0 (`[0, peak, 0]`).
*/
import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  animate,
  AnimatePresence,
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type Easing,
  type Transition,
} from "motion/react";
import { MapPin } from "lucide-react";
import { DottedWaves } from "@/components/backgrounds/DottedWaves";
import hazeImage from "@/assets/register-haze.webp";
import { cn } from "@/lib/utils";

const C = {
  sky: "#F8F7FC",
  /** What the adaptive paint turns to in the pale sky. */
  night: "#140A6E",
  /** The mark's corner brackets: the logo's #2F00FF, lifted so it reads on the haze. */
  bracket: "#8E9BFF",
  /** A weak measure, on the haze. */
  weak: "#FFA472",
  /** Healthy, done, improved. */
  good: "#3DDC97",
  /** The haze's deep violet. It shades the caption's corner so the white caption reads. */
  violet: "#3C14BE",
  /** The same healthy green, deep enough to read on the white step-1 pills. */
  goodInk: "#12B76A",
  /** The glass sphere's blues, from deep to pale. */
  cobalt: "#1951FC",
  azure: "#3781FC",
  ice: "#CBE9FD",
};

/** Travel: a gentle start and a long settle. */
const TRAVEL = [0.45, 0, 0.15, 1] as const;
/** Entrances: quick to show, soft to land. */
const ENTER = [0.22, 1, 0.36, 1] as const;

/** The stage is 480 × 640; the view box adds 100 units of sky above it for the caption. Everything centres on
    (CX, CY), which puts the story in the middle of the panel: the view box's middle is y 270, and step 4 (the
    tallest frame) reaches further below the centre than above it. */
const VW = 480;
const VB_Y = -100;
const VB_H = 740;
const CX = 240;
const CY = 262;

/** The haze image is the panel's background: it fills the panel (cover), centred, and the stage is fitted (meet) and
    centred too, so the haze's middle always lands near the view box's middle, about (CX, HAZE_Y). The image is never
    drawn smaller than 740 / 1728 of a stage unit per image px, so white reads at least ~280 stage units out from that
    middle at any panel shape; HAZE_INK covers everything the story draws. */
const HAZE_Y = VB_Y + VB_H / 2 + 7;
const HAZE_INK = 290;

/** A short panel (the phone and tablet layout) crops the stage's empty sky and floor so the story draws larger. The
    crop keeps the same middle (y 270), so the haze still lines up, and it still holds everything the story draws:
    the sphere's bloom reaches y 37 and step 4's fix y 502. */
const COMPACT_BELOW = 600;
const VB_COMPACT = { y: 270 - 290, h: 580 };

/* ---------- timeline ---------- */

const READ = 0;
const COMPARE = 1;
const SCORE_STEP = 2;
const REPORT = 3;
const OUT = 4;
/** How long each phase holds, in ms: 11.7 s a loop. */
const PHASE_MS = [2600, 3000, 1200, 4500, 400];

const CHAPTERS = [
  { phases: [READ], line: "We read every measure in your filings and your team" },
  { phases: [COMPARE], line: "We compare you with similar startups worldwide to see where you stand" },
  { phases: [SCORE_STEP], line: "It all comes down to one score" },
  { phases: [REPORT, OUT], line: "Do what your report suggests, and watch your score rise" },
];
const chapterOf = (phase: number) => CHAPTERS.findIndex((c) => c.phases.includes(phase));
/** ms left in a chapter from the start of `phase`. */
const chapterLeft = (phase: number) => {
  const { phases } = CHAPTERS[chapterOf(phase)];
  return phases.slice(phases.indexOf(phase)).reduce((sum, p) => sum + PHASE_MS[p], 0);
};

/* ---------- step 1: the DATAGs mark and the KPI pills ---------- */

/** The DATAGs mark, measured off the logo (datags-logo.png, its 335 × 338 px mark): a 5 × 5 grid of dots that shrink
    to the right, inside four corner brackets. Drawn `size` stage units tall, centred on (CX, CY). */
const MARK = { size: 92, w: 335, h: 338, bracket: 75, stroke: 7.5 };
const MARK_K = MARK.size / MARK.h;
const MARK_COLS = [75.5, 129.5, 183.5, 233.5, 275.5];
const MARK_ROWS = [77.5, 123.5, 171.5, 219.5, 265.5];
const MARK_DOTS = [
  [22, 18, 14, 10, 0],
  [22, 22, 18, 14, 10],
  [22, 22, 22, 18, 14],
  [22, 22, 18, 14, 10],
  [22, 18, 14, 10, 0],
].flatMap((row, j) => row.flatMap((r, i) => (r ? [{ x: MARK_COLS[i], y: MARK_ROWS[j], r, col: i, row: j }] : [])));
/** One corner bracket (the top-left one), as a stroked path along its centre line. */
const BRACKET_PATH = (() => {
  const t = MARK.stroke / 2;
  const end = MARK.bracket - t;
  return `M${t} ${end} V${t + 11} A11 11 0 0 1 ${t + 11} ${t} H${end}`;
})();
/** The four brackets: mirrored copies of the top-left one, and which way each slides in from. */
const BRACKETS = [
  { flip: "", dx: -1, dy: -1 },
  { flip: `translate(${MARK.w} 0) scale(-1 1)`, dx: 1, dy: -1 },
  { flip: `translate(0 ${MARK.h}) scale(1 -1)`, dx: -1, dy: 1 },
  { flip: `translate(${MARK.w} ${MARK.h}) scale(-1 -1)`, dx: 1, dy: 1 },
];
/** Step 1 plays for READ_S seconds of keyframes; the dots' light passes across the columns at SCAN_AT. */
const READ_S = 2.4;
const SCAN_AT = 1.3;

const PILL_H = 34;
const BLUR_H = 22;

type Pill = {
  x: number;
  y: number;
  w: number;
  /** When it leaves the mark, in seconds. */
  fly: number;
  /** Deeper in the scene: smaller, fainter, more blurred. */
  far?: boolean;
  /** A live KPI, shown by one healthy measure (placeholder readings) rather than by its name; `at` is when it comes
      into focus, `score` how full its gauge is. */
  live?: { kpi: string; metric: string; value: string; score: number; at: number };
};
/** Thirteen KPI pills scattered round the mark, placed (relative to the centre) by hand, so they look random but
    never cover each other, the mark, step 4's score ring, its "+6" (left of the ring), the weak measure or the fix
    below it. Five are live, sub-metrics of the two KPIs that are live today (Revenue & Financial Health and Talent
    Pool); they come into focus one by one, alternating between the two. The rest are blurred, KPIs still to come.
    Margins, Cash conversion, Hiring velocity and Founder conviction carry the mock KPI data's readings; Adjusted
    revenue is a placeholder. */
const PILLS: Pill[] = [
  { x: 138, y: CY - 98, w: 184, fly: 0.1, live: { kpi: "Revenue & Financial Health", metric: "Adjusted revenue", value: "$2.4M", score: 78, at: 0.75 } },
  { x: 252, y: CY - 140, w: 60, fly: 0.22, far: true },
  { x: 350, y: CY - 110, w: 66, fly: 0.14 },
  { x: 432, y: CY - 130, w: 52, fly: 0.3, far: true },
  { x: 372, y: CY - 66, w: 190, fly: 0.08, live: { kpi: "Revenue & Financial Health", metric: "Cash conversion", value: "41 days", score: 60, at: 1.35 } },
  { x: 398, y: CY + 24, w: 146, fly: 0.24, live: { kpi: "Revenue & Financial Health", metric: "Margins", value: "65.3%", score: 91, at: 1.05 } },
  { x: 346, y: CY + 102, w: 172, fly: 0.12, live: { kpi: "Talent Pool", metric: "Hiring velocity", value: "8/yr", score: 66, at: 0.9 } },
  { x: 412, y: CY + 172, w: 58, fly: 0.18, far: true },
  { x: 150, y: CY + 70, w: 70, fly: 0.26 },
  { x: 128, y: CY + 120, w: 180, fly: 0.16, live: { kpi: "Talent Pool", metric: "Founder conviction", value: "82", score: 82, at: 1.2 } },
  { x: 80, y: CY + 168, w: 62, fly: 0.38, far: true },
  { x: 58, y: CY + 60, w: 54, fly: 0.2, far: true },
  { x: 80, y: CY - 20, w: 62, fly: 0.06 },
];
/** The pill the weak measure is pulled out of in step 4. */
const TALENT = PILLS.find((p) => p.live?.metric === "Hiring velocity")!;
/** A pill flies out of the mark in FLY_S. */
const FLY_S = 0.55;
/** A pill's gauge: a small ring just inside its left end. */
const gauge = (x: number, w: number) => ({ x: x - w / 2 + 18, r: 8.5 });

/** The data streaming from each pill into the mark: two dots from a blurred pill, four from a live one. */
const STREAM = PILLS.flatMap((p, i) => {
  const { live } = p;
  return Array.from({ length: live ? 4 : 2 }, (_, k) => {
    const delay = (live ? live.at + 0.1 : 0.6) + ((i * 0.29 + k * 0.37) % (live ? 1 : 1.3));
    const bend = (k % 2 ? 1 : -1) * 12;
    const dx = CX - p.x;
    const dy = CY - p.y;
    const len = Math.hypot(dx, dy);
    return {
      key: `${i}-${k}`,
      from: { x: p.x, y: p.y },
      mid: { x: (p.x + CX) / 2 + (-dy / len) * bend, y: (p.y + CY) / 2 + (dx / len) * bend },
      delay,
      live: !!live,
    };
  });
});

/* ---------- step 2: the cohort sphere ---------- */

type Vec = [number, number, number];
const SPHERE_R = 150;
const FOCAL = 520;
const TILT = -0.38;
const COHORT_SIZE = 84;
/** Smaller points filling the sphere's inside, so it reads full. They turn with the cohort but don't join the score
    ring: they fade out as the sphere flattens, which keeps the ring's spacing. */
const DUST_SIZE = 72;
const YOU: Vec = [48, -22, -78];
const LINKS = 6;
/** How fast the cohort turns, in radians a second. Step 2 always starts from the same angle (YAW0), so "You" and the
    profiles' points take the same path every loop. */
const SPIN = 0.32;
const YAW0 = 0;
const COMPARE_S = PHASE_MS[COMPARE] / 1000;
/** Step 2's beats, in seconds from its start: the three profiles pop up one by one, then "You" draws its links to its
    nearest peers and pings twice while it finds its place. */
const COMPARE_BEAT = { profiles: [0.55, 0.9, 1.25], links: 1.6, pings: [2.0, 2.45] };

/** Three startups from the cohort, on glass cards round the sphere, each tied by a thin line to its point. Placeholder
    names, sectors and places: edtech companies (startups like the one in the mock data) from round the world. `x`, `y`
    is the card's top-left corner in stage units; `dock` is where its point should stay near (pickAnchors finds it);
    `from` is the corner the card grows out of, on the side that faces its point. Placed by hand clear of "You" and the
    caption, and inside the haze's middle so white reads on the glass. `yCompact` moves a card down in the short
    (phone and tablet) panel, where the caption takes two lines over a larger stage. */
type Profile = {
  name: string;
  initials: string;
  sector: string;
  place: string;
  x: number;
  y: number;
  yCompact?: number;
  dock: { x: number; y: number };
  from: string;
};
const PROFILE_W = 176;
const PROFILE_H = 60;
const PROFILES: Profile[] = [
  { name: "Kestrel Learn", initials: "KL", sector: "Edtech · Teacher training", place: "Nairobi, Kenya", x: 6, y: 90, yCompact: 112, dock: { x: 176, y: 196 }, from: "80% 100%" },
  { name: "Shiksha Loop", initials: "SL", sector: "Edtech · School software", place: "Pune, India", x: 298, y: 268, dock: { x: 268, y: 300 }, from: "0% 50%" },
  { name: "Nuvola Tutors", initials: "NT", sector: "Edtech · Assessments", place: "São Paulo, Brazil", x: 22, y: 410, dock: { x: 186, y: 376 }, from: "80% 0%" },
];

/** Points spread through a sphere: a golden-angle spiral, each at a seeded random depth (`depth` turns a random
    0 to 1 into a fraction of the radius). */
function spiral(count: number, turn: number, depth: (u: number) => number, rand: () => number) {
  return Array.from({ length: count }, (_, i): Vec => {
    const y = 1 - ((i + 0.5) * 2) / count;
    const ring = Math.sqrt(1 - y * y);
    const a = i * 2.39996 + turn;
    const r = SPHERE_R * depth(rand());
    return [Math.cos(a) * ring * r, y * r, Math.sin(a) * ring * r];
  });
}

/** The cohort: points spread through the sphere, the peers nearest to "You", and the dust inside. */
function buildCohort() {
  let seed = 11;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const points = spiral(COHORT_SIZE, 0, (u) => 0.62 + 0.38 * Math.sqrt(u), rand);
  const dist = (p: Vec) => Math.hypot(p[0] - YOU[0], p[1] - YOU[1], p[2] - YOU[2]);
  const links = points
    .map((p, i) => [i, dist(p)] as const)
    .sort((a, b) => a[1] - b[1])
    .slice(0, LINKS)
    .map(([i]) => i);
  const dust = spiral(DUST_SIZE, 1.2, (u) => 0.28 + 0.66 * Math.cbrt(u), rand);
  return { points, links, dust };
}

/** Turn (yaw) and tilt a point, then put it in perspective. `scale` grows the cloud out of its centre. `near` is 1 at
    the front of the sphere, 0 at the back. */
function project([x, y, z]: Vec, yaw: number, scale: number) {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const x1 = x * cy + z * sy;
  const z1 = -x * sy + z * cy;
  const ct = Math.cos(TILT);
  const st = Math.sin(TILT);
  const y2 = y * ct - z1 * st;
  const z2 = y * st + z1 * ct;
  const f = FOCAL / (FOCAL + z2 * scale);
  return { x: CX + x1 * scale * f, y: CY + y2 * scale * f, near: clamp01(0.5 - z2 / (2 * SPHERE_R)) };
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const circlePath = (x: number, y: number, r: number) => `M${x} ${y - r} A${r} ${r} 0 1 1 ${x} ${y + r} A${r} ${r} 0 1 1 ${x} ${y - r}`;
/** A point `f` of the way round a circle, clockwise from 12 o'clock. */
const onCircle = (x: number, y: number, r: number, f: number) => {
  const a = -Math.PI / 2 + f * 2 * Math.PI;
  return { x: x + r * Math.cos(a), y: y + r * Math.sin(a) };
};
/** The arc from `from` to `to` (fractions of a turn, clockwise from 12 o'clock). */
const arcPath = (x: number, y: number, r: number, from: number, to: number) => {
  const a = onCircle(x, y, r, from);
  const b = onCircle(x, y, r, to);
  return `M${a.x.toFixed(2)} ${a.y.toFixed(2)} A${r} ${r} 0 ${to - from > 0.5 ? 1 : 0} 1 ${b.x.toFixed(2)} ${b.y.toFixed(2)}`;
};

/** For each profile, the cohort point that stays nearest its dock while the card shows: on the front of the sphere,
    never under a card, clear of "You", and not one of the peers "You" links to. Step 2 turns the same way from the same
    angle every loop, so this is worked out once. */
function pickAnchors({ points, links }: ReturnType<typeof buildCohort>) {
  const taken = new Set(links);
  const underCard = (x: number, y: number) =>
    PROFILES.some((c) => x > c.x - 10 && x < c.x + PROFILE_W + 10 && y > c.y - 10 && y < c.y + PROFILE_H + 10);
  return PROFILES.map((card, k) => {
    const from = COMPARE_BEAT.profiles[k];
    let best = 0;
    let bestCost = Infinity;
    points.forEach((p, i) => {
      if (taken.has(i)) return;
      let cost = 0;
      for (let j = 0; j <= 8; j++) {
        const yaw = YAW0 + (from + ((COMPARE_S - from) * j) / 8) * SPIN;
        const s = project(p, yaw, 1);
        const you = project(YOU, yaw, 1);
        cost += Math.hypot(s.x - card.dock.x, s.y - card.dock.y);
        if (s.near < 0.55) cost += 300;
        if (underCard(s.x, s.y)) cost += 300;
        if (Math.hypot(s.x - you.x, s.y - you.y) < 40) cost += 300;
      }
      if (cost < bestCost) {
        bestCost = cost;
        best = i;
      }
    });
    taken.add(best);
    return best;
  });
}

const cardTop = (card: Profile, compact: boolean) => (compact ? (card.yCompact ?? card.y) : card.y);

/** Where a profile's line leaves its card: the side that faces its point, slid along that side towards it. */
function attach(card: Profile, compact: boolean, pt: { x: number; y: number }) {
  const top = cardTop(card, compact);
  const [x0, y0, x1, y1] = [card.x, top, card.x + PROFILE_W, top + PROFILE_H];
  const ax = Math.min(x1 - 16, Math.max(x0 + 16, pt.x));
  const ay = Math.min(y1 - 12, Math.max(y0 + 12, pt.y));
  if (pt.y > y1) return { x: ax, y: y1 };
  if (pt.y < y0) return { x: ax, y: y0 };
  return { x: pt.x > x1 ? x1 : x0, y: ay };
}

/* ---------- steps 3 and 4: the score, and the fix that lifts it ---------- */

const SCORE = 72;
const SCORE_FIXED = 78;
const RING_R = 118;
/** Step 4's score ring: the step 3 ring, shrunk where it stands. */
const HERO_R = 64;
/** Where the green from the fixed measure lands: the end of the score's arc. */
const ARC_END = onCircle(CX, CY, HERO_R, SCORE / 100);

/** The weak measure, pulled out of the Talent Pool pill to sit under the ring, and its fix under it. */
const WEAK = { metric: "Expert density", from: 28, to: 64, x: CX, y: CY + 164, w: 152 };
const FROM_TALENT = { x: TALENT.x - WEAK.x, y: TALENT.y - WEAK.y };
/** The fix, and the size of the check that marks it done. */
const FIX = { text: "Hire a domain expert", y: CY + 216, r: 24 };
const FIX_X = CX - 72;

/** Step 4's beats, in seconds from its start. */
const BEAT = {
  hero: 0.4,
  pills: 0.3,
  spawn: 0.45,
  pulse: 1.0,
  task: 1.0,
  pointer: 1.05,
  click: 1.7,
  flowIn: 1.85,
  fixPill: 2.1,
  flowOut: 2.45,
  fixScore: 2.75,
  gain: 3.2,
};

export function LoginStory({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.2 });
  const reduce = useReducedMotion() ?? false;
  const [step, setStep] = useState(READ);
  /** Counts loops, so the progress bar restarts when step 1 comes round again. */
  const [cycle, setCycle] = useState(0);
  const [hidden, setHidden] = useState(false);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const phase = reduce ? REPORT : step;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const compact = size.h > 0 && size.h < COMPACT_BELOW;
  const vb = compact ? VB_COMPACT : { y: VB_Y, h: VB_H };
  /** The stage fitted into the panel the way the SVG's view box is (meet, centred): the profile cards' layer uses it,
      so its units are stage units. */
  const fitK = size.w && size.h ? Math.min(size.w / VW, size.h / vb.h) : 0;
  const fit = { k: fitK, x: (size.w - VW * fitK) / 2, y: (size.h - vb.h * fitK) / 2 - vb.y * fitK };

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    if (reduce || !inView || hidden) return;
    const id = window.setTimeout(() => {
      const next = (step + 1) % PHASE_MS.length;
      setStep(next);
      if (next === READ) setCycle((c) => c + 1);
    }, PHASE_MS[step]);
    return () => window.clearTimeout(id);
  }, [step, inView, hidden, reduce]);

  const reading = phase === READ;
  const scoring = phase === SCORE_STEP;
  const reporting = phase === REPORT;
  /** Step 1 playing out (not the still frame of reduced motion). */
  const playRead = reading && !reduce;
  /** Step 4's end state holds through the fade-out, so nothing inside it jumps while it fades. */
  const told = reporting || phase === OUT;
  /** Step 4 playing out. */
  const live = reporting && !reduce;
  /** A snap: 10 ms, never 0 (see the note at the top). */
  const instant: Transition = { duration: 0.01 };
  /** Step 4's timing for one element: `at` seconds in (nothing moves under reduced motion). */
  const beat = (at: number, duration = 0.4, ease: Easing = ENTER): Transition => (reduce ? instant : { duration, ease, delay: at });
  /** A one-off flash at `at` seconds: keyframes that start from nothing, so the delay shows nothing. */
  const flash = (at: number, duration: number): Transition => ({ duration, delay: at, times: [0, 0.04, 1], ease: "easeOut" });

  // The score counts up with the ring in step 3, then rises when the fix lands in step 4, after the weak measure does.
  const count = useMotionValue(reduce ? SCORE_FIXED : 0);
  const countText = useTransform(count, (v) => String(Math.round(v)));
  const weak = useMotionValue(reduce ? WEAK.to : WEAK.from);
  const weakText = useTransform(weak, (v) => String(Math.round(v)));
  useEffect(() => {
    if (reduce) {
      count.set(SCORE_FIXED);
      weak.set(WEAK.to);
      return;
    }
    if (scoring) {
      count.set(0);
      const run = animate(count, SCORE, { duration: 0.8, delay: 0.25, ease: TRAVEL });
      return () => run.stop();
    }
    if (reporting) {
      count.set(SCORE);
      weak.set(WEAK.from);
      const runs = [
        animate(weak, WEAK.to, { duration: 0.6, delay: BEAT.fixPill, ease: TRAVEL }),
        animate(count, SCORE_FIXED, { duration: 0.7, delay: BEAT.fixScore, ease: TRAVEL }),
      ];
      return () => runs.forEach((r) => r.stop());
    }
  }, [scoring, reporting, reduce, count, weak]);

  /* The sphere: one frame loop, only while it shows (step 2, and step 3 while it flattens onto the ring). */
  const cohort = useMemo(buildCohort, []);
  const clock = useRef({ phase, start: 0 });
  useEffect(() => {
    clock.current = { phase, start: performance.now() };
  }, [phase]);
  const pointEls = useRef<(SVGCircleElement | null)[]>([]);
  /** Each point's soft glow. */
  const glowEls = useRef<(SVGCircleElement | null)[]>([]);
  const dustEls = useRef<(SVGCircleElement | null)[]>([]);
  const linkEls = useRef<(SVGLineElement | null)[]>([]);
  const wireEls = useRef<(SVGPathElement | null)[]>([]);
  /** The glass: its body behind the cohort, its rim and highlight in front of it. */
  const glassEls = useRef<(SVGGElement | null)[]>([]);
  const youEl = useRef<SVGGElement>(null);
  /** "You"'s pings while it finds its place. */
  const pingEls = useRef<(SVGCircleElement | null)[]>([]);
  /** Each profile card's line to its point, and the ring that marks the point. */
  const profileLineEls = useRef<(SVGLineElement | null)[]>([]);
  const profileRingEls = useRef<(SVGCircleElement | null)[]>([]);
  const anchors = useMemo(() => pickAnchors(cohort), [cohort]);
  const drawn = useRef(false);

  useAnimationFrame(() => {
    const { phase: ph, start } = clock.current;
    if (ph !== COMPARE && ph !== SCORE_STEP) {
      if (drawn.current) {
        drawn.current = false;
        for (const el of [
          ...pointEls.current,
          ...glowEls.current,
          ...dustEls.current,
          ...linkEls.current,
          ...wireEls.current,
          ...glassEls.current,
          ...pingEls.current,
          ...profileLineEls.current,
          ...profileRingEls.current,
          youEl.current,
        ]) {
          el?.setAttribute("opacity", "0");
        }
      }
      return;
    }
    drawn.current = true;
    const now = performance.now();
    const sec = (now - start) / 1000;
    const comparing = ph === COMPARE;
    // grow: the cloud bursts out of the mark; flat: it settles onto the score ring.
    const grow = comparing ? easeOut(clamp01((sec - 0.1) / 0.8)) : 1;
    const flat = comparing ? 0 : easeInOut(clamp01(sec / 0.6));
    const fade = grow * (1 - flat);
    // The sphere's furniture ("You", its links, the orbits) clears out quickly as it flattens, so nothing sits on top
    // of the number as it appears.
    const clear = comparing ? grow : 1 - clamp01(sec / 0.3);
    // The same turn every loop: from YAW0 at the start of step 2, on through step 3.
    const yaw = YAW0 + (comparing ? sec : COMPARE_S + sec) * SPIN;
    const view = (p: Vec) => project(p, yaw, grow);
    const set = (el: Element | null | undefined, attrs: Record<string, number | string>) => {
      if (!el) return;
      for (const k in attrs) el.setAttribute(k, typeof attrs[k] === "number" ? (attrs[k] as number).toFixed(2) : (attrs[k] as string));
    };

    const tail = comparing ? 1 : 1 - clamp01((sec - 0.5) / 0.3);
    const screen = cohort.points.map((p, i) => {
      const s = view(p);
      const a = -Math.PI / 2 + (i / COHORT_SIZE) * Math.PI * 2;
      const x = lerp(s.x, CX + Math.cos(a) * RING_R, flat);
      const y = lerp(s.y, CY + Math.sin(a) * RING_R, flat);
      const r = lerp(1.5 + 2.6 * s.near, 3, flat);
      const opacity = lerp(0.35 + 0.65 * s.near, 0.95, flat) * grow * tail;
      // Points at the front are white; those behind the glass's middle take its pale blue.
      set(pointEls.current[i], { cx: x, cy: y, r, opacity, fill: s.near > 0.45 || flat > 0.5 ? "#fff" : C.ice });
      set(glowEls.current[i], { cx: x, cy: y, r: r * 3.4, opacity: opacity * (0.2 + 0.6 * s.near) * (1 - flat) });
      return { x, y };
    });
    cohort.dust.forEach((p, i) => {
      const s = view(p);
      set(dustEls.current[i], {
        cx: s.x,
        cy: s.y,
        r: 0.9 + 1.3 * s.near,
        opacity: (0.3 + 0.5 * s.near) * fade * tail,
        fill: s.near > 0.45 ? "#fff" : C.ice,
      });
    });

    const you = view(YOU);
    const yx = lerp(you.x, CX, flat);
    const yy = lerp(you.y, CY, flat);
    set(youEl.current, { transform: `translate(${yx.toFixed(1)} ${yy.toFixed(1)})`, opacity: comparing ? clamp01((sec - 0.35) / 0.3) : clear });

    const reach = comparing ? easeOut(clamp01((sec - COMPARE_BEAT.links) / 0.45)) : 1;
    cohort.links.forEach((p, k) => {
      const end = screen[p];
      set(linkEls.current[k], { x1: yx, y1: yy, x2: lerp(yx, end.x, reach), y2: lerp(yy, end.y, reach), opacity: 0.7 * reach * clear });
    });
    // "You" pings as it finds its place among them.
    COMPARE_BEAT.pings.forEach((at, k) => {
      const u = comparing ? clamp01((sec - at) / 0.9) : 1;
      set(pingEls.current[k], { cx: yx, cy: yy, r: 12 + 44 * easeOut(u), opacity: u > 0 && u < 1 ? 0.75 * (1 - u) : 0 });
    });

    // Each profile card draws a line out to its startup's point once it has popped up, and a ring lands on the point.
    PROFILES.forEach((card, k) => {
      const pt = screen[anchors[k]];
      const at = COMPARE_BEAT.profiles[k];
      const draw = comparing ? easeOut(clamp01((sec - at - 0.22) / 0.35)) : 1;
      const land = comparing ? clamp01((sec - at - 0.5) / 0.25) : 1;
      const a = attach(card, compact, pt);
      set(profileLineEls.current[k], { x1: a.x, y1: a.y, x2: lerp(a.x, pt.x, draw), y2: lerp(a.y, pt.y, draw), opacity: 0.75 * draw * clear });
      set(profileRingEls.current[k], { cx: pt.x, cy: pt.y, r: 6.5 + 6 * (1 - easeOut(land)), opacity: land * clear });
    });

    const orbits: ((t: number) => Vec)[] = [
      (t) => [SPHERE_R * Math.cos(t), 0, SPHERE_R * Math.sin(t)],
      (t) => [0, SPHERE_R * Math.cos(t), SPHERE_R * Math.sin(t)],
    ];
    orbits.forEach((orbit, k) => {
      let d = "";
      for (let j = 0; j <= 48; j++) {
        const s = view(orbit((j / 48) * Math.PI * 2));
        d += `${j ? "L" : "M"}${s.x.toFixed(1)} ${s.y.toFixed(1)}`;
      }
      set(wireEls.current[k], { d, opacity: 0.45 * clear });
    });

    // The glass grows with the cloud and shrinks a little and fades as it flattens.
    const glass = `translate(${CX} ${CY}) scale(${(grow * (1 - 0.2 * flat)).toFixed(3)})`;
    for (const el of glassEls.current) set(el, { transform: glass, opacity: fade });
  });

  // Pointer depth: −0.5…0.5 across the panel, sprung so it glides.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 50, damping: 18, mass: 0.8 });
  const sy = useSpring(py, { stiffness: 50, damping: 18, mass: 0.8 });
  const sceneX = useTransform(sx, (v) => v * -14);
  const sceneY = useTransform(sy, (v) => v * -10);

  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - rect.left) / rect.width - 0.5);
    py.set((e.clientY - rect.top) / rect.height - 0.5);
  };
  const onLeave = () => {
    px.set(0);
    py.set(0);
  };

  const chapter = chapterOf(phase);

  return (
    <div
      ref={ref}
      aria-hidden
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={cn("relative isolate h-full w-full overflow-hidden", className)}
      style={{ backgroundColor: C.sky }}
    >
      {/* Layers, back to front: the haze (the background), the dotted field (the interaction), the motion graphics */}
      <img src={hazeImage} alt="" draggable={false} className="absolute inset-0 size-full select-none object-cover object-center" />
      {/* The haze is pale in its top-left corner, under the caption. A soft shade in its own deep violet evens it out,
          so the white caption reads at 4.5:1 or better from the first word to the last. */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: `radial-gradient(75% 42% at 0% 0%, ${C.violet}C7 0%, ${C.violet}9E 32%, ${C.violet}4D 62%, ${C.violet}00 100%)` }}
      />
      {/* plus-lighter: the dots light up the haze. They clear out under the caption, so it sits on calm colour. */}
      <div
        className="absolute inset-0 mix-blend-plus-lighter"
        style={{
          maskImage: "radial-gradient(62% 34% at 0% 0%, transparent 55%, #000 100%)",
          WebkitMaskImage: "radial-gradient(62% 34% at 0% 0%, transparent 55%, #000 100%)",
        }}
      >
        <DottedWaves background="transparent" speed={0.3} paused={!inView} />
      </div>

      <motion.svg
        viewBox={`0 ${vb.y} ${VW} ${vb.h}`}
        preserveAspectRatio="xMidYMid meet"
        className="absolute inset-0 size-full font-sans will-change-transform"
        style={{ x: sceneX, y: sceneY }}
      >
        <defs>
          {/* The adaptive paint: white over the haze, indigo beyond it. */}
          <radialGradient id="ls-ink" gradientUnits="userSpaceOnUse" cx={CX} cy={HAZE_Y} r={HAZE_INK}>
            <stop offset={0.9} stopColor="#fff" />
            <stop offset={1} stopColor={C.night} />
          </radialGradient>

          {/* The glass sphere, after luminous blue glass: a lit core, a fresnel edge, a reeded (fluted) texture and
              fine grain inside, a soft caustic at the bottom, a bloom round it, and a rim and specular highlight
              over the cohort. All drawn round (0, 0) at full size; the frame loop moves and scales it. */}
          <radialGradient id="ls-glass-bloom">
            <stop offset={0.55} stopColor={C.azure} stopOpacity={0.42} />
            <stop offset={0.72} stopColor={C.cobalt} stopOpacity={0.16} />
            <stop offset={1} stopColor={C.cobalt} stopOpacity={0} />
          </radialGradient>
          <radialGradient id="ls-glass-core" cx="0.46" cy="0.42" r="0.6">
            <stop offset={0} stopColor={C.azure} stopOpacity={0.55} />
            <stop offset={0.55} stopColor={C.cobalt} stopOpacity={0.3} />
            <stop offset={1} stopColor="#0B2CB1" stopOpacity={0.12} />
          </radialGradient>
          <radialGradient id="ls-glass-edge">
            <stop offset={0.62} stopColor={C.azure} stopOpacity={0} />
            <stop offset={0.88} stopColor="#6FA4FF" stopOpacity={0.22} />
            <stop offset={1} stopColor={C.ice} stopOpacity={0.62} />
          </radialGradient>
          <linearGradient id="ls-flute">
            <stop offset={0} stopColor="#fff" stopOpacity={0} />
            <stop offset={0.42} stopColor="#fff" stopOpacity={0.2} />
            <stop offset={0.58} stopColor="#fff" stopOpacity={0.04} />
            <stop offset={1} stopColor="#03195B" stopOpacity={0.18} />
          </linearGradient>
          <pattern id="ls-flutes" patternUnits="userSpaceOnUse" width={11} height={SPHERE_R * 2} x={-SPHERE_R} y={-SPHERE_R}>
            <rect width={11} height={SPHERE_R * 2} fill="url(#ls-flute)" />
          </pattern>
          {/* the flutes catch the light on the left and fade out to the right */}
          <radialGradient id="ls-flute-fade-g" cx="0.3" cy="0.38" r="0.78">
            <stop offset={0} stopColor="#fff" />
            <stop offset={1} stopColor="#000" />
          </radialGradient>
          <mask id="ls-flute-fade" maskUnits="userSpaceOnUse" x={-SPHERE_R} y={-SPHERE_R} width={SPHERE_R * 2} height={SPHERE_R * 2}>
            <rect x={-SPHERE_R} y={-SPHERE_R} width={SPHERE_R * 2} height={SPHERE_R * 2} fill="url(#ls-flute-fade-g)" />
          </mask>
          <filter id="ls-grain" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency={0.9} numOctaves={2} seed={4} stitchTiles="stitch" />
            <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.22 0 0 0 -0.04" />
          </filter>
          <clipPath id="ls-glass-clip">
            <circle r={SPHERE_R} />
          </clipPath>
          <radialGradient id="ls-caustic">
            <stop offset={0} stopColor={C.ice} stopOpacity={0.5} />
            <stop offset={1} stopColor={C.ice} stopOpacity={0} />
          </radialGradient>
          <radialGradient id="ls-glass-spec">
            <stop offset={0} stopColor="#fff" stopOpacity={0.85} />
            <stop offset={0.5} stopColor="#fff" stopOpacity={0.3} />
            <stop offset={1} stopColor="#fff" stopOpacity={0} />
          </radialGradient>
          <linearGradient id="ls-glass-rim" x1="0.18" y1="0.06" x2="0.82" y2="0.94">
            <stop offset={0} stopColor="#fff" stopOpacity={0.95} />
            <stop offset={0.32} stopColor="#fff" stopOpacity={0.22} />
            <stop offset={0.62} stopColor={C.ice} stopOpacity={0.08} />
            <stop offset={1} stopColor={C.ice} stopOpacity={0.75} />
          </linearGradient>
          <linearGradient id="ls-wire">
            <stop offset={0} stopColor={C.ice} stopOpacity={0.15} />
            <stop offset={0.5} stopColor="#fff" stopOpacity={0.9} />
            <stop offset={1} stopColor={C.ice} stopOpacity={0.15} />
          </linearGradient>
          <radialGradient id="ls-point-glow">
            <stop offset={0} stopColor="#fff" stopOpacity={0.7} />
            <stop offset={0.35} stopColor={C.azure} stopOpacity={0.35} />
            <stop offset={1} stopColor={C.azure} stopOpacity={0} />
          </radialGradient>
          <radialGradient id="ls-you-glow">
            <stop offset={0} stopColor="#fff" stopOpacity={0.55} />
            <stop offset={0.45} stopColor={C.azure} stopOpacity={0.4} />
            <stop offset={1} stopColor={C.azure} stopOpacity={0} />
          </radialGradient>
          <linearGradient id="ls-you" x1="0" y1="0" x2="1" y2="1">
            <stop offset={0} stopColor="#7FB0FF" />
            <stop offset={1} stopColor={C.cobalt} />
          </linearGradient>

          {/* The glow behind the mark */}
          <radialGradient id="ls-halo">
            <stop offset={0.35} stopColor="#fff" stopOpacity={0.35} />
            <stop offset={1} stopColor="#fff" stopOpacity={0} />
          </radialGradient>
          {/* The glow behind the check once the fix is done */}
          <radialGradient id="ls-good-glow">
            <stop offset={0} stopColor={C.good} stopOpacity={0.5} />
            <stop offset={1} stopColor={C.good} stopOpacity={0} />
          </radialGradient>
          {/* KPIs still to come: out of focus */}
          <filter id="ls-blur" x="-40%" y="-120%" width="180%" height="340%">
            <feGaussianBlur stdDeviation={2.4} />
          </filter>
          <filter id="ls-blur-far" x="-50%" y="-150%" width="200%" height="400%">
            <feGaussianBlur stdDeviation={3.8} />
          </filter>
        </defs>

        {/* ---------- Step 1 (and dimmed behind step 4): the KPI pills ---------- */}
        <motion.g
          initial={{ opacity: 0 }}
          animate={reading ? { opacity: 1, scale: 1 } : phase === COMPARE ? { opacity: 0, scale: 0.8 } : { opacity: told ? 0.45 : 0, scale: 1 }}
          transition={
            reduce ? instant : reading ? { duration: 0.2 } : phase === COMPARE ? { duration: 0.5, ease: TRAVEL } : reporting ? beat(BEAT.pills, 0.5) : { duration: phase === OUT ? 0.35 : 0.01 }
          }
        >
          {PILLS.map((p, i) => {
            const l = p.live;
            const flyT = p.fly + FLY_S;
            const g = gauge(p.x, p.w);
            return (
              <motion.g
                key={i}
                initial={{ x: CX - p.x, y: CY - p.y, scale: 0.3, opacity: 0 }}
                animate={playRead ? { x: [CX - p.x, CX - p.x, 0], y: [CY - p.y, CY - p.y, 0], scale: [0.3, 0.3, 1], opacity: [0, 0, 1] } : { x: 0, y: 0, scale: 1, opacity: 1 }}
                transition={playRead ? { duration: flyT, times: [0, p.fly / flyT, 1], ease: ["linear", ENTER] } : instant}
              >
                {/* each pill drifts on its own, so the cloud never looks set out */}
                <motion.g
                  initial={false}
                  animate={{ y: reduce ? 0 : [0, p.far ? -2 : -3.5, 0] }}
                  transition={reduce ? instant : { duration: 2.8 + (i % 4) * 0.6, delay: (i * 0.37) % 1.4, repeat: Infinity, ease: "easeInOut" }}
                >
                  {/* out of focus: a KPI still to come (and a live one, until it sharpens) */}
                  <motion.g
                    filter={p.far ? "url(#ls-blur-far)" : "url(#ls-blur)"}
                    initial={false}
                    animate={{ opacity: l ? (playRead ? [1, 1, 0] : 0) : p.far ? 0.6 : 1 }}
                    transition={l && playRead ? { duration: l.at + 0.3, times: [0, l.at / (l.at + 0.3), 1] } : instant}
                  >
                    <rect x={p.x - p.w / 2} y={p.y - BLUR_H / 2} width={p.w} height={BLUR_H} rx={BLUR_H / 2} fill="url(#ls-ink)" fillOpacity={0.24} />
                    <circle cx={p.x - p.w / 2 + 11} cy={p.y} r={4.5} fill="url(#ls-ink)" fillOpacity={0.65} />
                    <rect x={p.x - p.w / 2 + 21} y={p.y - 2.5} width={p.w - 32} height={5} rx={2.5} fill="url(#ls-ink)" fillOpacity={0.55} />
                  </motion.g>

                  {/* a live KPI comes into focus, showing one healthy measure.
                      In step 1 it is a solid frosted white pill; dimmed behind step 4 it
                      goes back to a translucent outline. The swap happens while the pills
                      are hidden (the start of step 4, the loop restart), so it never shows. */}
                  {l ? (
                    <motion.g
                      initial={{ opacity: 0, scale: 0.7 }}
                      animate={playRead ? { opacity: [0, 0, 1], scale: [0.7, 0.7, 1] } : { opacity: 1, scale: 1 }}
                      transition={playRead ? { duration: l.at + 0.45, times: [0, l.at / (l.at + 0.45), 1], ease: ["linear", ENTER] } : instant}
                    >
                      {!told ? (
                        <rect
                          x={p.x - p.w / 2 - 4}
                          y={p.y - PILL_H / 2 - 4}
                          width={p.w + 8}
                          height={PILL_H + 8}
                          rx={PILL_H / 2 + 4}
                          fill="#fff"
                          fillOpacity={0.35}
                          filter="url(#ls-blur)"
                        />
                      ) : null}
                      <rect
                        x={p.x - p.w / 2}
                        y={p.y - PILL_H / 2}
                        width={p.w}
                        height={PILL_H}
                        rx={PILL_H / 2}
                        fill="#fff"
                        fillOpacity={told ? 0.12 : 0.92}
                        stroke="#fff"
                        strokeOpacity={told ? 0.55 : 1}
                      />
                      <circle cx={g.x} cy={p.y} r={g.r} fill="none" stroke={told ? "#fff" : C.night} strokeOpacity={told ? 0.2 : 0.1} strokeWidth={3} />
                      <motion.path
                        d={circlePath(g.x, p.y, g.r)}
                        fill="none"
                        stroke={told ? C.good : C.goodInk}
                        strokeWidth={3}
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: playRead ? [0, 0, l.score / 100] : l.score / 100 }}
                        transition={playRead ? { duration: l.at + 0.75, times: [0, (l.at + 0.15) / (l.at + 0.75), 1], ease: ["linear", TRAVEL] } : instant}
                      />
                      <text x={p.x - p.w / 2 + 34} y={p.y + 4} fill={told ? "#fff" : C.night} fillOpacity={told ? 0.8 : 0.66} fontSize={10.5} fontWeight={500}>
                        {l.metric}
                      </text>
                      <text x={p.x + p.w / 2 - 15} y={p.y + 4.5} textAnchor="end" fill={told ? "#fff" : C.night} fontSize={13} fontWeight={700}>
                        {l.value}
                      </text>
                    </motion.g>
                  ) : null}
                </motion.g>
              </motion.g>
            );
          })}
        </motion.g>

        {/* Step 1: data streaming from every pill into the mark */}
        {STREAM.map((d) => (
          <motion.circle
            key={d.key}
            r={d.live ? 2.4 : 1.8}
            fill="#fff"
            initial={{ cx: d.from.x, cy: d.from.y, opacity: 0 }}
            animate={playRead ? { cx: [d.from.x, d.mid.x, CX], cy: [d.from.y, d.mid.y, CY], opacity: [0, d.live ? 1 : 0.7, d.live ? 1 : 0.7, 0] } : { cx: d.from.x, cy: d.from.y, opacity: 0 }}
            transition={
              playRead
                ? { default: { duration: 0.55, delay: d.delay, ease: "easeIn" }, opacity: { duration: 0.55, delay: d.delay, times: [0, 0.15, 0.85, 1] } }
                : instant
            }
          />
        ))}

        {/* Step 1: the DATAGs mark. Its brackets slide in, its dots pop in column by column, and a light runs across
            them as the data lands; it swells and fades into the sphere in step 2. */}
        <motion.g
          initial={{ opacity: 0, scale: 0.8 }}
          animate={reading ? { opacity: 1, scale: 1 } : phase === COMPARE ? { opacity: 0, scale: 2.2 } : { opacity: 0, scale: 0.8 }}
          transition={playRead ? { duration: 0.5, ease: ENTER } : phase === COMPARE ? { duration: 0.5, ease: TRAVEL } : instant}
        >
          <circle cx={CX} cy={CY} r={MARK.size * 0.8} fill="url(#ls-halo)" />
          <g transform={`translate(${CX - (MARK.w / 2) * MARK_K} ${CY - (MARK.h / 2) * MARK_K}) scale(${MARK_K})`}>
            {BRACKETS.map((b, k) => {
              const at = 0.05 + k * 0.05;
              const T = at + 0.5;
              const off = { x: b.dx * 34, y: b.dy * 34 };
              return (
                <motion.g
                  key={k}
                  initial={{ x: off.x, y: off.y, opacity: 0 }}
                  animate={playRead ? { x: [off.x, off.x, 0], y: [off.y, off.y, 0], opacity: [0, 0, 1] } : { x: 0, y: 0, opacity: 1 }}
                  transition={playRead ? { duration: T, times: [0, at / T, 1], ease: ["linear", ENTER] } : instant}
                >
                  <path d={BRACKET_PATH} transform={b.flip || undefined} fill="none" stroke={C.bracket} strokeWidth={MARK.stroke} strokeLinecap="round" strokeLinejoin="round" />
                </motion.g>
              );
            })}
            {MARK_DOTS.map((d, k) => {
              const t = 0.12 + d.col * 0.06 + d.row * 0.02;
              const scan = SCAN_AT + d.col * 0.09;
              return (
                <motion.circle
                  key={k}
                  cx={d.x}
                  cy={d.y}
                  fill="#fff"
                  initial={{ r: 0 }}
                  animate={{ r: playRead ? [0, 0, d.r, d.r, d.r * 1.28, d.r, d.r] : d.r }}
                  transition={
                    playRead
                      ? { duration: READ_S, times: [0, t / READ_S, (t + 0.35) / READ_S, scan / READ_S, (scan + 0.12) / READ_S, (scan + 0.34) / READ_S, 1], ease: "easeOut" }
                      : instant
                  }
                />
              );
            })}
          </g>
        </motion.g>

        {/* Step 2: the cohort inside a sphere of lit glass (drawn by the frame loop above) */}
        <g>
          {/* the glass, behind the cohort */}
          <g
            ref={(el) => {
              glassEls.current[0] = el;
            }}
            opacity={0}
          >
            <circle r={SPHERE_R * 1.5} fill="url(#ls-glass-bloom)" />
            <circle r={SPHERE_R} fill="url(#ls-glass-core)" />
            <circle r={SPHERE_R} fill="url(#ls-glass-edge)" />
            <g clipPath="url(#ls-glass-clip)">
              <rect x={-SPHERE_R} y={-SPHERE_R} width={SPHERE_R * 2} height={SPHERE_R * 2} fill="url(#ls-flutes)" mask="url(#ls-flute-fade)" />
              <rect x={-SPHERE_R} y={-SPHERE_R} width={SPHERE_R * 2} height={SPHERE_R * 2} filter="url(#ls-grain)" />
              <ellipse cx={SPHERE_R * 0.12} cy={SPHERE_R * 0.66} rx={SPHERE_R * 0.72} ry={SPHERE_R * 0.3} fill="url(#ls-caustic)" />
            </g>
          </g>
          {[0, 1].map((k) => (
            <path
              key={k}
              ref={(el) => {
                wireEls.current[k] = el;
              }}
              fill="none"
              stroke="url(#ls-wire)"
              strokeWidth={0.9}
              opacity={0}
            />
          ))}
          {cohort.dust.map((_, i) => (
            <circle
              key={`d${i}`}
              ref={(el) => {
                dustEls.current[i] = el;
              }}
              fill={C.ice}
              r={0}
              opacity={0}
            />
          ))}
          {cohort.links.map((_, k) => (
            <line
              key={k}
              ref={(el) => {
                linkEls.current[k] = el;
              }}
              stroke={C.ice}
              strokeWidth={1.1}
              strokeLinecap="round"
              opacity={0}
            />
          ))}
          {PROFILES.map((_, k) => (
            <line
              key={`pl${k}`}
              ref={(el) => {
                profileLineEls.current[k] = el;
              }}
              stroke="#fff"
              strokeWidth={1}
              strokeLinecap="round"
              opacity={0}
            />
          ))}
          {cohort.points.map((_, i) => (
            <circle
              key={`g${i}`}
              ref={(el) => {
                glowEls.current[i] = el;
              }}
              fill="url(#ls-point-glow)"
              r={0}
              opacity={0}
            />
          ))}
          {cohort.points.map((_, i) => (
            <circle
              key={i}
              ref={(el) => {
                pointEls.current[i] = el;
              }}
              fill="#fff"
              r={0}
              opacity={0}
            />
          ))}
          {PROFILES.map((_, k) => (
            <circle
              key={`pr${k}`}
              ref={(el) => {
                profileRingEls.current[k] = el;
              }}
              fill="none"
              stroke="#fff"
              strokeWidth={1.4}
              r={0}
              opacity={0}
            />
          ))}
          {COMPARE_BEAT.pings.map((_, k) => (
            <circle
              key={`ping${k}`}
              ref={(el) => {
                pingEls.current[k] = el;
              }}
              fill="none"
              stroke="#fff"
              strokeWidth={1.2}
              r={0}
              opacity={0}
            />
          ))}
          <g ref={youEl} opacity={0}>
            <circle r={24} fill="url(#ls-you-glow)" />
            <rect x={-8} y={-8} width={16} height={16} rx={3} transform="rotate(45)" fill="url(#ls-you)" stroke="#fff" strokeWidth={2.2} />
            <text x={15} y={-12} fill="#fff" fontSize={11.5} fontWeight={600}>
              You
            </text>
          </g>
          {/* the glass's rim and highlight, over the cohort */}
          <g
            ref={(el) => {
              glassEls.current[1] = el;
            }}
            opacity={0}
          >
            <ellipse cx={-SPHERE_R * 0.36} cy={-SPHERE_R * 0.52} rx={SPHERE_R * 0.36} ry={SPHERE_R * 0.15} transform={`rotate(-32 ${-SPHERE_R * 0.36} ${-SPHERE_R * 0.52})`} fill="url(#ls-glass-spec)" />
            <circle r={SPHERE_R} fill="none" stroke="url(#ls-glass-rim)" strokeWidth={1.5} />
          </g>
        </g>

        {/* Step 3: one score; step 4: the ring shrinks where it stands */}
        <motion.g
          initial={false}
          animate={scoring ? { opacity: 1, scale: 1 } : live ? { opacity: 0, scale: HERO_R / RING_R } : { opacity: 0, scale: 1 }}
          transition={
            scoring ? { opacity: { duration: 0.3, delay: 0.3 }, default: instant } : reporting ? { duration: 0.55, ease: TRAVEL, opacity: { duration: 0.2, delay: 0.4 } } : instant
          }
        >
          <circle cx={CX} cy={CY} r={RING_R} fill="none" stroke="url(#ls-ink)" strokeOpacity={0.2} strokeWidth={16} />
          <motion.path
            d={circlePath(CX, CY, RING_R)}
            fill="none"
            stroke="url(#ls-ink)"
            strokeWidth={16}
            strokeLinecap="round"
            initial={false}
            animate={{ pathLength: scoring || reporting ? SCORE / 100 : 0 }}
            transition={scoring ? { duration: 0.8, ease: TRAVEL, delay: 0.25 } : instant}
          />
          <motion.text x={CX} y={CY + 14} textAnchor="middle" fill="#fff" fontSize={52} fontWeight={600} letterSpacing={-1.5} style={{ fontVariantNumeric: "tabular-nums" }}>
            {countText}
          </motion.text>
          <text x={CX} y={CY + 38} textAnchor="middle" fill="#fff" fillOpacity={0.75} fontSize={12.5} fontWeight={500}>
            out of 100
          </text>
        </motion.g>

        {/* ---------- Step 4: the weak measure, its fix, and what the fix lifts ---------- */}
        <motion.g initial={false} animate={{ opacity: reporting ? 1 : 0 }} transition={reporting ? instant : { duration: phase === OUT ? 0.35 : 0.01 }}>
          {/* the score: white to 72, then a green arc for what the fix adds */}
          <motion.g initial={false} animate={{ opacity: told ? 1 : 0 }} transition={reporting ? beat(BEAT.hero, 0.2) : instant}>
            <motion.g
              initial={false}
              animate={{ scale: live ? [1, 1, 1.08, 1] : 1 }}
              transition={live ? { duration: BEAT.gain + 0.6, times: [0, BEAT.gain / (BEAT.gain + 0.6), (BEAT.gain + 0.2) / (BEAT.gain + 0.6), 1], ease: "easeOut" } : instant}
            >
              <circle cx={CX} cy={CY} r={HERO_R} fill="none" stroke="#fff" strokeOpacity={0.18} strokeWidth={9} />
              <path d={arcPath(CX, CY, HERO_R, 0, SCORE / 100)} fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" />
              <motion.path
                d={arcPath(CX, CY, HERO_R, SCORE / 100, SCORE_FIXED / 100)}
                fill="none"
                stroke={C.good}
                strokeWidth={9}
                strokeLinecap="round"
                initial={false}
                animate={{ pathLength: told ? 1 : 0, opacity: told ? 1 : 0 }}
                transition={reporting ? { pathLength: beat(BEAT.fixScore, 0.7, TRAVEL), opacity: beat(BEAT.fixScore, 0.05) } : instant}
              />
              <motion.text x={CX} y={CY + 11} textAnchor="middle" fill="#fff" fontSize={34} fontWeight={600} letterSpacing={-1} style={{ fontVariantNumeric: "tabular-nums" }}>
                {countText}
              </motion.text>
              <text x={CX} y={CY + 28} textAnchor="middle" fill="#fff" fillOpacity={0.72} fontSize={9.5} fontWeight={500}>
                out of 100
              </text>
            </motion.g>
            {/* the ring's pulse as the new score lands */}
            <motion.circle
              cx={CX}
              cy={CY}
              fill="none"
              stroke={C.good}
              strokeWidth={2}
              initial={false}
              animate={live ? { r: [HERO_R, HERO_R, HERO_R + 28], opacity: [0, 0.8, 0] } : { r: HERO_R, opacity: 0 }}
              transition={live ? flash(BEAT.gain, 0.7) : instant}
            />
            {/* "+6", beside the green arc */}
            <motion.text
              x={CX - HERO_R - 14}
              y={ARC_END.y + 10}
              textAnchor="end"
              fill={C.good}
              fontSize={28}
              fontWeight={700}
              letterSpacing={-0.5}
              initial={false}
              animate={told ? { opacity: 1, scale: 1, x: 0 } : { opacity: 0, scale: 0.5, x: 10 }}
              transition={live ? { type: "spring", stiffness: 380, damping: 16, delay: BEAT.gain, opacity: { duration: 0.15, delay: BEAT.gain } } : instant}
            >
              +{SCORE_FIXED - SCORE}
            </motion.text>
          </motion.g>

          {/* green flowing from the improved measure into the score */}
          {[0, 1, 2].map((k) => (
            <motion.circle
              key={`out-${k}`}
              r={3.4 - k * 0.6}
              fill={C.good}
              initial={false}
              animate={
                live
                  ? { cx: [WEAK.x, WEAK.x - 34, ARC_END.x], cy: [WEAK.y - PILL_H / 2, (WEAK.y + ARC_END.y) / 2 + 10, ARC_END.y], opacity: [0, 1, 1, 0] }
                  : { cx: WEAK.x, cy: WEAK.y, opacity: 0 }
              }
              transition={
                live
                  ? { default: { duration: 0.4, delay: BEAT.flowOut + k * 0.06, ease: "easeIn" }, opacity: { duration: 0.4, delay: BEAT.flowOut + k * 0.06, times: [0, 0.15, 0.9, 1] } }
                  : instant
              }
            />
          ))}

          {/* the weak measure: it slides out of the Talent Pool pill, orange, then turns green as the fix lands */}
          <motion.g
            initial={false}
            animate={live ? { x: [FROM_TALENT.x, FROM_TALENT.x, 0], y: [FROM_TALENT.y, FROM_TALENT.y, 0], scale: [0.6, 0.6, 1], opacity: [0, 0, 1] } : { x: 0, y: 0, scale: 1, opacity: told ? 1 : 0 }}
            transition={live ? { duration: BEAT.spawn + 0.55, times: [0, BEAT.spawn / (BEAT.spawn + 0.55), 1], ease: ["linear", TRAVEL] } : instant}
          >
            <motion.rect
              x={WEAK.x - WEAK.w / 2}
              y={WEAK.y - PILL_H / 2}
              width={WEAK.w}
              height={PILL_H}
              rx={PILL_H / 2}
              fill="#fff"
              fillOpacity={0.12}
              strokeWidth={1.4}
              initial={false}
              animate={{ stroke: live ? [C.weak, C.weak, C.good] : told ? C.good : C.weak }}
              transition={live ? { duration: BEAT.fixPill + 0.3, times: [0, BEAT.fixPill / (BEAT.fixPill + 0.3), 1] } : instant}
            />
            {/* its pulse while it waits for the fix */}
            <motion.rect
              x={WEAK.x - WEAK.w / 2}
              y={WEAK.y - PILL_H / 2}
              width={WEAK.w}
              height={PILL_H}
              rx={PILL_H / 2}
              fill="none"
              stroke={C.weak}
              strokeWidth={1.4}
              initial={false}
              animate={live ? { scale: [1, 1, 1.22], opacity: [0, 0.9, 0] } : { scale: 1, opacity: 0 }}
              transition={live ? { ...flash(BEAT.pulse, 0.55), repeat: 1 } : instant}
            />
            <circle cx={gauge(WEAK.x, WEAK.w).x} cy={WEAK.y} r={gauge(WEAK.x, WEAK.w).r} fill="none" stroke="#fff" strokeOpacity={0.2} strokeWidth={3} />
            <path
              d={circlePath(gauge(WEAK.x, WEAK.w).x, WEAK.y, gauge(WEAK.x, WEAK.w).r)}
              pathLength={1}
              strokeDasharray={`${WEAK.from / 100} 1`}
              fill="none"
              stroke={C.weak}
              strokeWidth={3}
              strokeLinecap="round"
            />
            <motion.path
              d={circlePath(gauge(WEAK.x, WEAK.w).x, WEAK.y, gauge(WEAK.x, WEAK.w).r)}
              fill="none"
              stroke={C.good}
              strokeWidth={3}
              strokeLinecap="round"
              initial={false}
              animate={{ pathLength: told ? WEAK.to / 100 : 0, opacity: told ? 1 : 0 }}
              transition={reporting ? { pathLength: beat(BEAT.fixPill, 0.6, TRAVEL), opacity: beat(BEAT.fixPill, 0.05) } : instant}
            />
            <text x={WEAK.x - WEAK.w / 2 + 34} y={WEAK.y + 4} fill="#fff" fillOpacity={0.85} fontSize={10.5} fontWeight={500}>
              {WEAK.metric}
            </text>
            <motion.text
              x={WEAK.x + WEAK.w / 2 - 15}
              y={WEAK.y + 4.5}
              textAnchor="end"
              fontSize={13}
              fontWeight={700}
              style={{ fontVariantNumeric: "tabular-nums" }}
              initial={false}
              animate={{ fill: live ? [C.weak, C.weak, C.good] : told ? C.good : C.weak }}
              transition={live ? { duration: BEAT.fixPill + 0.4, times: [0, BEAT.fixPill / (BEAT.fixPill + 0.4), 1] } : instant}
            >
              {weakText}
            </motion.text>
          </motion.g>

          {/* green flowing from the check into the weak measure */}
          {[0, 1, 2].map((k) => (
            <motion.circle
              key={`in-${k}`}
              r={3 - k * 0.5}
              fill={C.good}
              initial={false}
              animate={
                live
                  ? { cx: [FIX_X, FIX_X + 6, gauge(WEAK.x, WEAK.w).x], cy: [FIX.y - FIX.r, FIX.y - FIX.r - 14, WEAK.y + 9], opacity: [0, 1, 1, 0] }
                  : { cx: FIX_X, cy: FIX.y, opacity: 0 }
              }
              transition={
                live
                  ? { default: { duration: 0.3, delay: BEAT.flowIn + k * 0.05, ease: "easeIn" }, opacity: { duration: 0.3, delay: BEAT.flowIn + k * 0.05, times: [0, 0.15, 0.85, 1] } }
                  : instant
              }
            />
          ))}

          {/* the fix, and the large check that marks it done */}
          <motion.g initial={false} animate={{ opacity: told ? 1 : 0, y: told ? 0 : 6 }} transition={reporting ? beat(BEAT.task) : instant}>
            <motion.circle
              cx={FIX_X}
              cy={FIX.y}
              fill="url(#ls-good-glow)"
              initial={false}
              animate={live ? { r: [0, 0, 52, 46], opacity: [0, 0, 1, 0.75] } : { r: 46, opacity: told ? 0.75 : 0 }}
              transition={live ? { duration: BEAT.click + 0.65, times: [0, BEAT.click / (BEAT.click + 0.65), (BEAT.click + 0.35) / (BEAT.click + 0.65), 1], ease: "easeOut" } : instant}
            />
            <motion.circle
              cx={FIX_X}
              cy={FIX.y}
              r={13}
              fill="none"
              stroke="#fff"
              strokeWidth={1.8}
              initial={false}
              animate={{ opacity: live ? [0.85, 0.85, 0] : told ? 0 : 0.85 }}
              transition={live ? { duration: BEAT.click + 0.1, times: [0, BEAT.click / (BEAT.click + 0.1), 1] } : instant}
            />
            <motion.circle
              cx={FIX_X}
              cy={FIX.y}
              fill={C.good}
              initial={false}
              animate={live ? { r: [0, FIX.r + 5, FIX.r] } : { r: told ? FIX.r : 0 }}
              transition={live ? { duration: 0.45, delay: BEAT.click + 0.03, times: [0, 0.6, 1], ease: "easeOut" } : instant}
            />
            <motion.path
              d={`M${FIX_X - 9.8} ${FIX.y + 0.6} L${FIX_X - 2.9} ${FIX.y + 7.5} L${FIX_X + 10.3} ${FIX.y - 7.5}`}
              fill="none"
              stroke="#fff"
              strokeWidth={3.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={false}
              animate={{ pathLength: told ? 1 : 0 }}
              transition={reporting ? beat(BEAT.click + 0.15, 0.3, TRAVEL) : instant}
            />
            {/* the burst: a ring and eight sparks */}
            <motion.circle
              cx={FIX_X}
              cy={FIX.y}
              fill="none"
              stroke={C.good}
              strokeWidth={2}
              initial={false}
              animate={live ? { r: [FIX.r, FIX.r, FIX.r + 26], opacity: [0, 0.9, 0] } : { r: FIX.r, opacity: 0 }}
              transition={live ? flash(BEAT.click + 0.05, 0.55) : instant}
            />
            {Array.from({ length: 8 }, (_, s) => {
              const a = ((s * 45 + 22.5) * Math.PI) / 180;
              const at = (r: number) => ({ x: FIX_X + Math.cos(a) * r, y: FIX.y + Math.sin(a) * r });
              const [p0, p1, p2] = [at(FIX.r + 5), at(FIX.r + 13), at(FIX.r + 21)];
              return (
                <motion.line
                  key={s}
                  stroke={C.good}
                  strokeWidth={2.4}
                  strokeLinecap="round"
                  initial={false}
                  animate={
                    live
                      ? { x1: [p0.x, p0.x, p1.x], y1: [p0.y, p0.y, p1.y], x2: [p0.x, p0.x, p2.x], y2: [p0.y, p0.y, p2.y], opacity: [0, 1, 0] }
                      : { x1: p0.x, y1: p0.y, x2: p0.x, y2: p0.y, opacity: 0 }
                  }
                  transition={live ? flash(BEAT.click + 0.08, 0.5) : instant}
                />
              );
            })}
            {/* the click ripple, under the pointer */}
            <motion.circle
              cx={FIX_X}
              cy={FIX.y}
              fill="none"
              stroke="#fff"
              strokeWidth={1.5}
              initial={false}
              animate={live ? { r: [13, 13, 28], opacity: [0, 0.7, 0] } : { r: 13, opacity: 0 }}
              transition={live ? flash(BEAT.click, 0.4) : instant}
            />
            <text x={FIX_X + FIX.r + 11} y={FIX.y + 5} fill="#fff" fontSize={13} fontWeight={600}>
              {FIX.text}
            </text>
          </motion.g>

          {/* the pointer that does the fix */}
          <motion.g
            initial={false}
            animate={
              live
                ? {
                    x: [FIX_X + 260, FIX_X + 260, FIX_X + 2, FIX_X + 2, FIX_X + 2, FIX_X + 40],
                    y: [FIX.y + 70, FIX.y + 70, FIX.y + 3, FIX.y + 3, FIX.y + 3, FIX.y + 36],
                    scale: [1, 1, 1, 0.82, 1, 1],
                    opacity: [0, 1, 1, 1, 1, 0],
                  }
                : { x: FIX_X + 260, y: FIX.y + 70, scale: 1, opacity: 0 }
            }
            transition={live ? { duration: 1.4, delay: BEAT.pointer, times: [0, 0.1, 0.43, 0.47, 0.53, 1], ease: [ENTER, TRAVEL, "linear", "easeOut", TRAVEL] } : instant}
          >
            <Pointer />
          </motion.g>
        </motion.g>
      </motion.svg>

      {/* Step 2: three startups from the cohort on see-through glass cards round the sphere. HTML rather than SVG, so the
          glass can blur what is behind it; the layer is fitted to the stage the way the SVG is, and moves with it. The
          opacity animates on each card itself, never on a parent, which would cut the card off from its backdrop. */}
      {fit.k ? (
        <motion.div className="pointer-events-none absolute inset-0" style={{ x: sceneX, y: sceneY }}>
          <div className="absolute left-0 top-0 origin-top-left" style={{ width: VW, height: vb.h, transform: `translate(${fit.x}px, ${fit.y}px) scale(${fit.k})` }}>
            {PROFILES.map((p, i) => (
              <motion.div
                key={p.name}
                className="absolute flex items-center gap-[9px] rounded-[12px] border border-white/40 pl-[10px] pr-[12px]"
                style={{
                  left: p.x,
                  top: cardTop(p, compact),
                  width: PROFILE_W,
                  height: PROFILE_H,
                  transformOrigin: p.from,
                  // See-through glass: a faint white sheen and the lightest indigo tint, just enough to keep the white
                  // type clear of the points behind it.
                  background: `linear-gradient(160deg, rgb(255 255 255 / 0.2), rgb(255 255 255 / 0.03) 60%), ${C.night}12`,
                  backdropFilter: "blur(5px) saturate(115%)",
                  WebkitBackdropFilter: "blur(5px) saturate(115%)",
                  boxShadow: `inset 0 1px 0 rgb(255 255 255 / 0.45), 0 12px 30px -14px ${C.night}`,
                }}
                initial={{ opacity: 0, scale: 0.82, y: 6 }}
                animate={phase === COMPARE && !reduce ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.9, y: 0 }}
                transition={
                  phase === COMPARE && !reduce
                    ? { type: "spring", stiffness: 380, damping: 26, delay: COMPARE_BEAT.profiles[i], opacity: { duration: 0.2, delay: COMPARE_BEAT.profiles[i] } }
                    : { duration: 0.22, ease: TRAVEL }
                }
              >
                <span className="grid size-[32px] shrink-0 place-items-center rounded-[9px] border border-white/35 bg-white/15 text-[11px] font-semibold tracking-[0.02em] text-white">
                  {p.initials}
                </span>
                <span className="min-w-0 whitespace-nowrap">
                  <span className="block text-[12.5px] font-semibold leading-[15px] text-white">{p.name}</span>
                  <span className="mt-[2px] block text-[10.5px] font-medium leading-[13px] text-white/80">{p.sector}</span>
                  <span className="mt-[2px] flex items-center gap-[3px] text-[10.5px] font-medium leading-[13px] text-white/80">
                    <MapPin className="size-[10px] shrink-0" strokeWidth={2.2} />
                    {p.place}
                  </span>
                </span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      ) : null}

      {/* The caption: which of the four steps this is, in white on the shaded corner. One colour, two strengths. */}
      <div className={cn("pointer-events-none absolute inset-x-0 top-0", compact ? "p-5" : "p-7 xl:p-9")}>
        <div className="flex gap-1.5">
          {CHAPTERS.map((_, i) => (
            <span key={i} className="relative h-[3px] w-8 overflow-hidden rounded-full bg-white/25">
              {i < chapter || (reduce && i === chapter) ? <span className="absolute inset-0 bg-white" /> : null}
              {i === chapter && !reduce ? (
                <motion.span
                  key={`${cycle}-${chapter}`}
                  className="absolute inset-0 origin-left bg-white"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: chapterLeft(phase) / 1000, ease: "linear" }}
                />
              ) : null}
            </span>
          ))}
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={chapter}
            className={cn(
              "max-w-[22rem] text-balance font-semibold leading-snug tracking-[-0.01em] text-white",
              compact ? "mt-3 text-[15px]" : "mt-4 text-[17px]",
            )}
            initial={reduce ? false : { opacity: 0, y: 8, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={reduce ? undefined : { opacity: 0, y: -6, filter: "blur(4px)" }}
            transition={{ duration: 0.35, ease: ENTER }}
          >
            {CHAPTERS[chapter].line}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}

/** A mouse pointer, its tip at (0, 0). */
function Pointer() {
  return (
    <path
      d="M0 0 L0 16.5 L4.4 12.6 L7.3 19 L10.2 17.8 L7.4 11.5 L13 11.5 Z"
      fill="#fff"
      stroke={C.night}
      strokeWidth={1.2}
      strokeLinejoin="round"
    />
  );
}
