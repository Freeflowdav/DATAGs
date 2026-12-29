/*
  Flowmate, the guide: an orb with two eyes. See-through layers turn around the eyes and a pixel orbit circles the orb
  (both drawn in dot-orb.ts). The eyes blink and look towards whatever Flowmate is describing, or follow the pointer.
  When Flowmate has something new to say (`beat` changes) the layers and the orbit speed up for a moment, with a wink for
  a hello or a small bounce of the eyes for talking, then settle. Under reduced motion it is a still picture.

  With `building`, Flowmate isn't there yet: its pixels take other shapes while the first assessment is prepared
  (dot-assembly.ts). When the last stage starts they fly together into the orb, the eyes open and Flowmate says hello.
*/
import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { cn } from "@/lib/utils";
import { useDarkTheme } from "@/lib/theme";
import { settledAt, startAt, type Stage } from "./dot-assembly";
import { createOrb, SPREAD } from "./dot-orb";

export type GuideMood = "idle" | "talk" | "wave";

/** Radians a second: the layers, the orbit, and how much a greeting adds to each. */
const TURN = 0.42;
const ORBIT = 1.5;
const LIFT_TURN = 1.6;
const LIFT_ORBIT = 3.4;
/** Where a still Flowmate is drawn: the bright part of the orbit is in front. */
const STILL = { turn: 2.2, orbit: 5.4 };

const clamp = (n: number) => Math.max(-1, Math.min(1, n));

export function GuideAvatar({
  mood = "idle",
  beat = "",
  look,
  building,
  onAwake,
  dimmed = false,
  ring = true,
  className,
}: {
  mood?: GuideMood;
  /** Changing this plays the mood again. */
  beat?: string | number;
  /** Where the eyes point, each from -1 to 1 (y down). Without it they follow the pointer. */
  look?: { x: number; y: number };
  /** Puts Flowmate together from pixels, stage by stage; 2 finishes it. The pixels are drawn across the nearest size
      container around Flowmate, not just around the orb. */
  building?: Stage;
  /** Flowmate has formed and opened its eyes. */
  onAwake?: () => void;
  /** Flowmate is over a greyed-out page, so its orbit uses the light colours. */
  dimmed?: boolean;
  /** The pixel orbit, for a Flowmate that stands on its own. Leave it out where Flowmate is small or set into a card. */
  ring?: boolean;
  /** Sets the size of the orb. The orbit reaches about a quarter of that size past it on each side. */
  className?: string;
}) {
  const still = useReducedMotion() ?? false;
  const dark = useDarkTheme() || dimmed;
  const box = useRef<HTMLSpanElement>(null);
  const holder = useRef<HTMLSpanElement>(null);
  const lift = useRef(0);
  const [drawn, setDrawn] = useState(true);
  const loose = building !== undefined;
  const [awake, setAwake] = useState(!loose);
  const stage = useRef<Stage>(building ?? 2);
  /** Kept here so a theme change, which needs a new canvas, carries on from the same point. */
  const [progress] = useState(() => startAt(building ?? 0));
  /** Only a still picture has to be redrawn for each stage; the moving one picks it up as it goes. */
  const stillStage = still ? building : undefined;
  const lookX = look?.x;
  const lookY = look?.y;

  useEffect(() => {
    lift.current = mood === "idle" || !awake ? 0 : 1;
  }, [mood, beat, awake]);

  useEffect(() => {
    stage.current = building ?? 2;
  }, [building]);

  useEffect(() => {
    // Where nothing can be drawn the eyes are open from the start, so the last stage has to be checked too.
    if (building === 2 && awake) onAwake?.();
  }, [building, awake, onAwake]);

  useEffect(() => {
    const parent = holder.current;
    if (!parent) return;
    // A fresh canvas each time: a canvas whose context was given up can't be drawn on again.
    const canvas = document.createElement("canvas");
    canvas.className = "block size-full";
    parent.append(canvas);
    const orb = createOrb(canvas, loose ? progress : undefined);
    setDrawn(orb !== null);
    if (!orb) {
      canvas.remove();
      setAwake(true);
      return;
    }
    let { turn, orbit } = STILL;
    let frame = 0;
    let last = 0;
    let seen = true;
    if (loose && still) {
      Object.assign(progress, settledAt(stillStage ?? 2));
      setAwake(stillStage === 2);
    }
    const paint = () => orb.draw({ turn, orbit, lift: still ? 0 : lift.current, solid: loose ? progress.solid : 1, dark, ring });
    /** Moves the pixels on; once they are all home, melts them together and opens the eyes. */
    const build = (dt: number) => {
      if (!orb.assemble(stage.current, dt)) return;
      progress.solid = Math.min(1, progress.solid + dt / 1.1);
      if (progress.solid > 0.2) setAwake(true);
    };
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0);
      last = now;
      // Goes on while scrolled out of view, because the page waits for Flowmate to wake up.
      if (loose && progress.solid < 1) build(dt);
      if (!seen) return;
      lift.current *= Math.exp(-dt * 1.3);
      turn += dt * (TURN + LIFT_TURN * lift.current);
      orbit += dt * (ORBIT + LIFT_ORBIT * lift.current);
      paint();
    };
    const size = new ResizeObserver(() => {
      orb.resize(box.current?.clientWidth ?? 0);
      paint();
    });
    size.observe(canvas);
    const view = new IntersectionObserver(([entry]) => (seen = entry.isIntersecting));
    view.observe(canvas);
    if (!still) frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      view.disconnect();
      orb.dispose();
      canvas.remove();
    };
  }, [still, dark, ring, loose, stillStage, progress]);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const eyeX = useSpring(x, { stiffness: 170, damping: 24 });
  const eyeY = useSpring(y, { stiffness: 170, damping: 24 });
  useEffect(() => {
    // In the drawing's units: a tenth of the orb each way.
    const aim = (toX: number, toY: number) => {
      x.set(clamp(toX) * 10);
      y.set(clamp(toY) * 6);
    };
    if (lookX !== undefined && lookY !== undefined) return aim(lookX, lookY);
    if (still) return;
    const onMove = (e: PointerEvent) => {
      const r = box.current?.getBoundingClientRect();
      if (r) aim((e.clientX - r.left - r.width / 2) / 320, (e.clientY - r.top - r.height / 2) / 320);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [lookX, lookY, still, x, y]);

  const talking = mood === "talk" && !still;
  const greeting = mood === "wave" && awake && !still;
  const spread = `${SPREAD * 100}%`;
  return (
    <span ref={box} aria-hidden className={cn("relative block", className)}>
      {drawn ? null : (
        <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_62%_30%,var(--color-data),#b38cff_60%,#ff9fcf)]" />
      )}
      <span
        ref={holder}
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        style={loose ? { width: "100cqw", height: "100cqh" } : { width: spread, height: spread }}
      />
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full">
        <motion.g style={{ x: eyeX, y: eyeY }} initial={false} animate={{ opacity: awake ? 1 : 0 }} transition={{ duration: still ? 0 : 0.3 }}>
          <motion.g
            key={`${mood}-${beat}-${awake}`}
            initial={{ y: 0 }}
            animate={{ y: talking ? [0, -3, 0, -2, 0, -3, 0] : greeting ? [0, -7, 0, -3, 0] : 0 }}
            transition={{ duration: talking ? 1.6 : 1.2, ease: "easeInOut" }}
          >
            {[40, 60].map((cx, i) => (
              // The wink: only the right eye closes, just after the hop.
              <motion.g
                key={cx}
                style={{ transformBox: "fill-box", transformOrigin: "center" }}
                initial={{ scaleY: 1 }}
                animate={{ scaleY: greeting && i === 1 ? [1, 1, 0.16, 0.16, 1] : 1 }}
                transition={{ duration: 1.5, times: [0, 0.5, 0.6, 0.82, 1] }}
              >
                <motion.rect
                  x={cx - 4.5}
                  y={35}
                  width="9"
                  height="18"
                  rx="4.5"
                  fill="#ffffff"
                  style={{ transformBox: "fill-box", transformOrigin: "center" }}
                  animate={still ? undefined : { scaleY: [1, 1, 0.1, 1] }}
                  transition={{ duration: 4.4, repeat: Infinity, times: [0, 0.94, 0.97, 1] }}
                />
              </motion.g>
            ))}
          </motion.g>
        </motion.g>
      </svg>
    </span>
  );
}
