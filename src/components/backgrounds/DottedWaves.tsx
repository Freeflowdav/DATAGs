/*
  DottedWaves: a field of dots riding a moving height map, drawn on one 2D canvas.

  Built in-house to match the React Bits Pro "Dotted Waves" controls (its registry isn't public). Every control
  from that panel is a prop, and the defaults are the settings the Datags registration screen uses
  (preset "aurora", noise pattern, circles coloured by position from #5b48ef to #fa3141 on #0A0A0A).

    Grid        spacing, rotation, tilt, centerX / centerY (−1…1, the field's origin)
    Height      pattern ("noise" | "ripple" | "flat") at frequency, with turbulence (second octave), drift
                (the field slides along direction°), arms (a slow spiral swirl around the origin), speed
    Projection  jump (how far dots rise, in dot-spacings), depth + perspective (raised dots come closer, so they
                grow and spread), shrink (low dots get smaller)
    Look        shape, colorBy ("position" | "height"), backColor → frontColor, size, glow, softness, opacity,
                fade (vignette toward the edges)
    Pointer     interactive: a resting pointer lifts the dots under it a little, moving leaves a wake, pressing on the
                background sends a splash ring that travels at rippleSpeed
    Other       stagger (dots appear outward from the origin on load), quality (pixel density), paused

  On an image: background="transparent" draws only the dots. Put the canvas over the image with mix-blend-mode
  plus-lighter and the dots light up the dark parts of the image and vanish into its white (the registration glow).

  Cheap by design:
    - each colour step is pre-rendered once as a small sprite (glow and soft edge baked in), sized to the largest dot,
      so every dot is one drawImage that barely scales
    - everything about a dot that only changes on resize (position, vignette, colour position, the spiral's phase) is
      worked out once into typed arrays; a frame only computes the moving height
    - 1.25× pixel density at most, and at most 60 frames a second (every other frame on a 120 Hz screen)
    - pauses when the tab is hidden; one still frame under prefers-reduced-motion
  The pointer drives an eased follower, and each dot eases its own lift (quick up, slow down), so the wake is one
  smooth stroke that settles behind the pointer.
*/
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export interface DottedWavesProps {
  preset?: "aurora";
  pattern?: "noise" | "ripple" | "flat";
  shape?: "circle" | "square" | "diamond";
  colorBy?: "position" | "height";
  backColor?: string;
  frontColor?: string;
  /** Ground colour, or "transparent" to draw the dots over whatever is behind the canvas (e.g. an image). */
  background?: string;
  /** How dots combine: "lighter" adds light (dark grounds); "source-over" paints them (light grounds). */
  blend?: "lighter" | "source-over";
  /** px between dots */
  spacing?: number;
  /** dot diameter in px */
  size?: number;
  jump?: number;
  speed?: number;
  frequency?: number;
  turbulence?: number;
  drift?: number;
  /** degrees */
  direction?: number;
  arms?: number;
  shrink?: number;
  depth?: number;
  /** degrees */
  rotation?: number;
  /** degrees */
  tilt?: number;
  perspective?: number;
  centerX?: number;
  centerY?: number;
  glow?: number;
  softness?: number;
  opacity?: number;
  fade?: number;
  wake?: number;
  splash?: number;
  rippleSpeed?: number;
  quality?: number;
  stagger?: boolean;
  interactive?: boolean;
  paused?: boolean;
  className?: string;
}

const DEFAULTS: Required<Omit<DottedWavesProps, "className">> = {
  preset: "aurora",
  pattern: "noise",
  shape: "circle",
  colorBy: "position",
  backColor: "#5b48ef",
  frontColor: "#fa3141",
  background: "#0A0A0A",
  blend: "lighter",
  spacing: 24,
  size: 5.5,
  jump: 3.0,
  speed: 0.25,
  frequency: 0.05,
  turbulence: 0.14,
  drift: 0.06,
  direction: 206,
  arms: 3,
  shrink: 1.0,
  depth: 0.52,
  rotation: 0,
  tilt: 0,
  perspective: 1.35,
  centerX: 0,
  centerY: 0,
  glow: 0.7,
  softness: 0.4,
  opacity: 1.0,
  fade: 0.79,
  wake: 0.7,
  splash: 1.0,
  rippleSpeed: 5.0,
  quality: 1.0,
  stagger: true,
  interactive: true,
  paused: false,
};

/* ---------- small maths ---------- */

const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.replace(/./g, (c) => c + c) : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Hash-based 3D value noise, smooth-stepped; returns −1…1. */
function hash(x: number, y: number, z: number) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) & 0xffff) / 0x7fff - 1;
}
function noise3(x: number, y: number, z: number) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const x00 = lerp(hash(xi, yi, zi), hash(xi + 1, yi, zi), u);
  const x10 = lerp(hash(xi, yi + 1, zi), hash(xi + 1, yi + 1, zi), u);
  const x01 = lerp(hash(xi, yi, zi + 1), hash(xi + 1, yi, zi + 1), u);
  const x11 = lerp(hash(xi, yi + 1, zi + 1), hash(xi + 1, yi + 1, zi + 1), u);
  return lerp(lerp(x00, x10, v), lerp(x01, x11, v), w);
}

/* ---------- sprites: one per colour step, glow and soft edge baked in ---------- */

const STEPS = 48;

type Settings = Required<Omit<DottedWavesProps, "className">>;

/** `core` is the dot's radius inside the sprite, in device pixels: about the largest a dot is ever drawn, so sprites are
    only ever scaled down a little (sharper, and far less texture to read than a big sprite squeezed to a few pixels). */
function buildSprites(p: Settings, core: number) {
  const a = hexToRgb(p.backColor);
  const b = hexToRgb(p.frontColor);
  const halo = core * (1 + p.glow * 1.6);
  const dim = Math.ceil(halo * 2 + 2);
  const sprites: HTMLCanvasElement[] = [];
  for (let i = 0; i < STEPS; i++) {
    const t = i / (STEPS - 1);
    const r = Math.round(a[0] + (b[0] - a[0]) * t);
    const g = Math.round(a[1] + (b[1] - a[1]) * t);
    const bl = Math.round(a[2] + (b[2] - a[2]) * t);
    const c = document.createElement("canvas");
    c.width = c.height = dim;
    const ctx = c.getContext("2d")!;
    const mid = dim / 2;
    if (p.glow > 0) {
      const gr = ctx.createRadialGradient(mid, mid, core * 0.6, mid, mid, halo);
      gr.addColorStop(0, `rgba(${r},${g},${bl},${0.45 * p.glow})`);
      gr.addColorStop(1, `rgba(${r},${g},${bl},0)`);
      ctx.fillStyle = gr;
      ctx.fillRect(0, 0, dim, dim);
    }
    const edge = clamp(1 - p.softness * 0.9, 0.08, 1);
    if (p.shape === "circle") {
      const gr = ctx.createRadialGradient(mid, mid, 0, mid, mid, core);
      gr.addColorStop(0, `rgba(${r},${g},${bl},1)`);
      gr.addColorStop(edge, `rgba(${r},${g},${bl},1)`);
      gr.addColorStop(1, `rgba(${r},${g},${bl},0)`);
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.arc(mid, mid, core, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = `rgb(${r},${g},${bl})`;
      ctx.filter = `blur(${(p.softness * core * 0.25).toFixed(1)}px)`;
      ctx.translate(mid, mid);
      if (p.shape === "diamond") ctx.rotate(Math.PI / 4);
      const s = core * (p.shape === "diamond" ? 1.25 : 1.55);
      ctx.fillRect(-s / 2, -s / 2, s, s);
    }
    sprites.push(c);
  }
  return { sprites, haloScale: halo / core };
}

/* ---------- component ---------- */

type Ripple = { x: number; y: number; t0: number };

/** Draw at most this often: 60 fps on a 120 Hz screen (every other frame), every frame at 60 Hz. */
const MIN_FRAME_MS = 12;

export function DottedWaves({ className, ...rest }: DottedWavesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const settings: Settings = { ...DEFAULTS, ...rest };
  // The settings are read once per run; changing any prop restarts the field.
  const key = JSON.stringify(settings);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const p: Settings = JSON.parse(key);
    const clear = p.background === "transparent";
    const ctx = canvas.getContext("2d", { alpha: clear });
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const still = reduce || p.paused;
    const live = p.interactive && !reduce;

    let W = 0, H = 0, dpr = 1;
    let left = 0, top = 0;
    let sprites: HTMLCanvasElement[] = [];
    let haloScale = 1;
    let spriteCore = 0;

    // Per-dot values that only change on resize, so each frame does the moving parts only.
    let n = 0;
    let SX = new Float32Array(0); // position on screen before the height lift
    let SY = new Float32Array(0);
    let PX = new Float32Array(0); // position relative to the origin
    let PY = new Float32Array(0);
    let UX = new Float32Array(0); // noise coordinates
    let UY = new Float32Array(0);
    let SA = new Float32Array(0); // sin and cos of the spiral arms' phase
    let CA = new Float32Array(0);
    let BASE = new Float32Array(0); // opacity × vignette
    let DN = new Float32Array(0); // distance from the origin, 0 at the centre, ~1 at the edges
    let POS = new Float32Array(0); // colour position along the drift direction
    let LIFT = new Float32Array(0); // the pointer's lift on this dot, eased every frame

    const dir = (p.direction * Math.PI) / 180;
    const dx = Math.cos(dir), dy = Math.sin(dir);
    const rot = (p.rotation * Math.PI) / 180;
    const cr = Math.cos(rot), sr = Math.sin(rot);
    const tiltK = Math.cos((p.tilt * Math.PI) / 180);
    const f = p.frequency * 0.055;
    const lift = p.jump * p.spacing * 0.2;
    const sigma = p.spacing * 3.2;
    const inv2s2 = 1 / (2 * sigma * sigma);
    const reachP = (3 * sigma) ** 2;
    const ringW = p.spacing * 1.6;
    const inv2r2 = 1 / (2 * ringW * ringW);
    const turbW = p.turbulence * 2;
    const turbN = 1 / (1 + turbW);
    let cx = 0, cy = 0, reach = 1;

    const layout = () => {
      cx = (W / 2) * (1 + p.centerX);
      cy = (H / 2) * (1 + p.centerY);
      reach = Math.sqrt(W * W + H * H) / 2;
      const minDim = Math.min(W, H);
      const pad = p.spacing * 4;
      const span = reach + pad;
      const side = Math.floor((span * 2) / p.spacing) + 1;
      const cap = side * side;
      const sx = new Float32Array(cap), sy = new Float32Array(cap), px_ = new Float32Array(cap), py_ = new Float32Array(cap);
      const ux = new Float32Array(cap), uy = new Float32Array(cap), sa = new Float32Array(cap), ca = new Float32Array(cap);
      const base = new Float32Array(cap), dn_ = new Float32Array(cap), pos = new Float32Array(cap);
      let i = 0;
      for (let gy = -span; gy <= span; gy += p.spacing) {
        for (let gx = -span; gx <= span; gx += p.spacing) {
          // Rotate the grid around the origin, then flatten by tilt.
          const px = gx * cr - gy * sr;
          const py = (gx * sr + gy * cr) * tiltK;
          const x = cx + px, y = cy + py;
          if (x < -pad || x > W + pad || y < -pad || y > H + pad) continue;
          const dn = Math.sqrt((px / (W / 2)) ** 2 + (py / (H / 2)) ** 2);
          const b = p.opacity * (1 - smooth(1.15 - p.fade * 0.85, 1.25, dn));
          if (b < 0.02) continue; // never bright enough to see
          const phase = p.arms * Math.atan2(py, px) + (Math.sqrt(px * px + py * py) / minDim) * 7;
          sx[i] = x;
          sy[i] = y;
          px_[i] = px;
          py_[i] = py;
          ux[i] = px * f;
          uy[i] = py * f;
          sa[i] = Math.sin(phase);
          ca[i] = Math.cos(phase);
          base[i] = b;
          dn_[i] = dn;
          pos[i] = clamp(0.5 + (0.5 * (px * dx + py * dy)) / reach);
          i++;
        }
      }
      n = i;
      [SX, SY, PX, PY, UX, UY, SA, CA, BASE, DN, POS] = [sx, sy, px_, py_, ux, uy, sa, ca, base, dn_, pos];
      LIFT = new Float32Array(n);
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      left = rect.left;
      top = rect.top;
      // Soft, glowing dots don't need full retina density; 1.25× looks the same and fills ~half the pixels of 2×.
      dpr = Math.min(window.devicePixelRatio || 1, 1 + 0.25 * p.quality);
      W = Math.max(1, rect.width);
      H = Math.max(1, rect.height);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      const core = Math.max(4, Math.ceil(p.size * 0.75 * dpr * 1.4));
      if (core !== spriteCore) {
        spriteCore = core;
        ({ sprites, haloScale } = buildSprites(p, core));
      }
      layout();
      draw(performance.now(), 0);
    };

    /* Pointer: the canvas eases a follower toward the real pointer, so the wake is one continuous smooth stroke
       rather than a string of separate bumps. */
    const pointer = { x: 0, y: 0, inside: false, seen: false };
    let fx = 0, fy = 0; // follower
    let speed = 0; // follower speed, 0…1, smoothed
    let presence = 0; // eases in when the pointer arrives, out when it leaves
    const ripples: Ripple[] = [];

    const start = performance.now();
    const introEnd = 0.7 * 1.6 + 0.6;
    let last = start;

    const draw = (now: number, dt: number) => {
      const elapsed = (now - start) / 1000;
      const t = still ? 0 : elapsed * p.speed;
      const driftX = still ? 0 : dx * p.drift * elapsed;
      const driftY = still ? 0 : dy * p.drift * elapsed;
      const armT = t * 2.2;
      const cosT = Math.cos(armT), sinT = Math.sin(armT);
      const tz1 = t * 0.9, tz2 = t * 1.6;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      if (clear) ctx.clearRect(0, 0, W, H);
      else {
        ctx.fillStyle = p.background;
        ctx.fillRect(0, 0, W, H);
      }
      ctx.globalCompositeOperation = p.blend;

      // Pointer follower and envelopes.
      let amp = 0, attack = 0, release = 0;
      if (live && dt > 0) {
        if (pointer.seen) {
          const k = 1 - Math.exp(-dt * 14);
          const nx = fx + (pointer.x - fx) * k;
          const ny = fy + (pointer.y - fy) * k;
          const v = Math.sqrt((nx - fx) ** 2 + (ny - fy) ** 2) / dt;
          fx = nx;
          fy = ny;
          speed += (clamp(v / 900) - speed) * (1 - Math.exp(-dt * 6));
        }
        presence += ((pointer.inside ? 1 : 0) - presence) * (1 - Math.exp(-dt * 5));
        // A resting pointer lifts the dots under it a little; moving it lifts more and leaves a wake that settles.
        amp = p.wake * 1.7 * presence * (0.2 + 0.8 * speed);
        attack = 1 - Math.exp(-dt / 0.07);
        release = 1 - Math.exp(-dt / 0.5);
      }
      while (ripples.length && now - ripples[0].t0 > 2600) ripples.shift();
      const nr = live ? ripples.length : 0;

      const introOn = p.stagger && !reduce && elapsed < introEnd;
      const lineK = p.perspective;

      for (let i = 0; i < n; i++) {
        // Height field.
        let h = 0;
        if (p.pattern === "noise") {
          const u = UX[i] + driftX, v = UY[i] + driftY;
          h = (noise3(u, v, tz1) + turbW * noise3(u * 2.3 + 7.1, v * 2.3 - 3.7, tz2)) * turbN;
        } else if (p.pattern === "ripple") {
          h = Math.sin(Math.sqrt(PX[i] * PX[i] + PY[i] * PY[i]) * f * 9 - t * 4);
        }
        // Spiral arms: sin(phase − armT), from the phase's sin and cos worked out once.
        if (p.arms > 0) h = h * 0.72 + 0.28 * (SA[i] * cosT - CA[i] * sinT);

        if (live) {
          const sx = SX[i], sy = SY[i];
          // Pointer lift, eased per dot: quick to rise, slow to settle, which draws the wake.
          let target = 0;
          if (amp > 0.001) {
            const d2 = (sx - fx) * (sx - fx) + (sy - fy) * (sy - fy);
            if (d2 < reachP) target = amp * Math.exp(-d2 * inv2s2);
          }
          let cur = LIFT[i];
          if (target > cur) cur += (target - cur) * attack;
          else if (cur > 0.0005) cur += (target - cur) * release;
          else cur = 0;
          LIFT[i] = cur;
          h += cur;
          // Splash rings: fade in over a moment, travel out, die away.
          for (let k = 0; k < nr; k++) {
            const rp = ripples[k];
            const age = (now - rp.t0) / 1000;
            const d = Math.sqrt((sx - rp.x) ** 2 + (sy - rp.y) ** 2) - age * p.rippleSpeed * 70;
            if (d > ringW * 4 || d < -ringW * 4) continue;
            h += p.splash * 1.1 * Math.exp(-d * d * inv2r2) * Math.exp(-age * 1.4) * smooth(0, 0.15, age);
          }
        }
        h = clamp(h, -1, 1.6);
        const hn = clamp((h + 1) / 2);

        // Projection: raised dots lift up and come closer.
        const kp = lineK / Math.max(0.35, lineK - h * p.depth * 0.45);
        const x = cx + PX[i] * kp;
        const y = cy + (PY[i] - h * lift) * kp;

        // Visibility: vignette and the staggered intro.
        let alpha = BASE[i] * (0.42 + 0.58 * hn);
        if (introOn) alpha *= clamp((elapsed - DN[i] * 0.7) / 0.6);
        if (alpha < 0.02) continue;

        const r = (p.size / 2) * kp * (1 - p.shrink * 0.5 * (1 - hn));
        if (r < 0.25) continue;

        // Colour: along the direction (position) or by height, warmed toward the front colour on peaks.
        const base = p.colorBy === "position" ? POS[i] : hn;
        const c = clamp(0.08 + base * 0.62 + (hn - 0.5) * 0.75);
        const half = r * haloScale;
        ctx.globalAlpha = alpha;
        ctx.drawImage(sprites[Math.round(c * (STEPS - 1))], x - half, y - half, half * 2, half * 2);
      }
    };

    let raf = 0;
    let running = false;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < MIN_FRAME_MS) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      draw(now, dt);
    };
    const play = () => {
      if (running || still || document.hidden) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();
    play();

    const onVisibility = () => (document.hidden ? stop() : play());
    const onScroll = () => {
      const rect = canvas.getBoundingClientRect();
      left = rect.left;
      top = rect.top;
    };
    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX - left;
      pointer.y = e.clientY - top;
      pointer.inside = true;
      if (!pointer.seen) {
        // First sighting: start the follower where the pointer is, not sweeping in from a corner.
        pointer.seen = true;
        fx = pointer.x;
        fy = pointer.y;
      }
    };
    const onOut = (e: PointerEvent) => {
      if (!e.relatedTarget) pointer.inside = false; // left the window
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") pointer.inside = false; // a finger lifted
    };
    // Splash only when the press lands on the background, never on the form.
    const onDown = (e: PointerEvent) => {
      onMove(e);
      const target = e.target as Element | null;
      if (target?.closest("[data-no-splash], a, button, input, label, textarea, select")) return;
      ripples.push({ x: e.clientX - left, y: e.clientY - top, t0: performance.now() });
      if (ripples.length > 4) ripples.shift();
    };

    document.addEventListener("visibilitychange", onVisibility);
    if (live) {
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerout", onOut, { passive: true });
      window.addEventListener("pointerup", onUp, { passive: true });
      window.addEventListener("pointercancel", onUp, { passive: true });
      window.addEventListener("pointerdown", onDown, { passive: true });
    }

    return () => {
      stop();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerout", onOut);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [key]);

  return <canvas ref={canvasRef} aria-hidden className={cn("block size-full", className)} />;
}
