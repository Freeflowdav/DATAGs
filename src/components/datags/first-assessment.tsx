/*
  Ask me while the first assessment is being prepared (straight after registration).

  One card in the middle of the page: a sphere of filings that gathers while we fetch, links up while we analyse and
  settles when the result is ready; the stage in words; three steps (Fetching filings, Analysing, Ready); and the
  promise that the founder can leave and will get an email. When it's ready, one action opens the usual Ask me page.
*/
import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CheckIcon, EnvelopeSimpleIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { PageContainer } from "@/components/datags/page-container";
import { STAGE_MS, type FirstAssessment } from "@/lib/first-assessment";

const STAGES = ["Fetching filings", "Analysing", "Ready"] as const;

const COPY = [
  { title: "Fetching your filings from MCA", sub: "A few minutes" },
  { title: "Analysing your filings", sub: "Scoring revenue and financial health against comparable companies" },
  { title: "Your first assessment is ready", sub: "Built from your MCA filings, pitch deck and MIS" },
] as const;

/* ---------- the sphere ---------- */

type Pt = { x: number; y: number; z: number; r: number };

function spherePoints(n: number): Pt[] {
  const pts: Pt[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const ring = Math.sqrt(1 - y * y);
    const th = golden * i;
    // A little depth jitter so it reads as a cloud, not a ball.
    const r = 0.78 + ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * 0.22;
    pts.push({ x: Math.cos(th) * ring * r, y: y * r, z: Math.sin(th) * ring * r, r: 0.6 + (i % 5) * 0.25 });
  }
  return pts;
}

/** The theme's violet (--color-data) as "r,g,b" for canvas colours; the light violet if it can't be read. */
function violetRgb(el: Element) {
  const m = /^#([0-9a-f]{6})$/i.exec(getComputedStyle(el).getPropertyValue("--color-data").trim());
  if (!m) return "85,70,224";
  const n = parseInt(m[1], 16);
  return `${n >> 16},${(n >> 8) & 255},${n & 255}`;
}

function FilingsSphere({ stage, size = 240 }: { stage: 0 | 1 | 2; size?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef(stage);
  stageRef.current = stage;
  const reduce = useReducedMotion();
  // Under reduced motion there is no loop, so redraw the still frame when the stage changes.
  const stillKey = reduce ? stage : 0;

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = canvas.height = Math.round(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const pts = spherePoints(96);
    const start = performance.now();
    let links = stageRef.current === 0 ? 0.25 : 1;
    let spin = 0;
    let last = start;
    let raf = 0;

    const draw = (now: number) => {
      // Read each frame, so the cloud follows a theme switch (the dark theme's violet is lighter).
      const violet = violetRgb(canvas);
      const s = stageRef.current;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = (now - start) / 1000;
      // Fetching: links faint and dots still arriving. Analysing: fully linked, turning faster. Ready: calm.
      links += ((s === 0 ? 0.3 : s === 1 ? 1 : 0.65) - links) * Math.min(1, dt * 2.5);
      spin += dt * (s === 1 ? 0.55 : s === 0 ? 0.3 : 0.16);
      const shown = reduce || s > 0 ? pts.length : Math.min(pts.length, Math.round(pts.length * (0.3 + t / (STAGE_MS / 1000) * 0.7)));

      const cy = Math.cos(reduce ? 0.7 : spin), sy = Math.sin(reduce ? 0.7 : spin);
      const tilt = 0.38, cx = Math.cos(tilt), sx = Math.sin(tilt);
      const R = size * 0.36, mid = size / 2;
      const proj = pts.slice(0, shown).map((p) => {
        const x1 = p.x * cy + p.z * sy;
        const z1 = -p.x * sy + p.z * cy;
        const y2 = p.y * cx - z1 * sx;
        const z2 = p.y * sx + z1 * cx;
        const k = 1 / (1.55 - z2 * 0.45);
        return { X: mid + x1 * R * k * 1.5, Y: mid + y2 * R * k * 1.5, z: z2, p };
      });

      ctx.clearRect(0, 0, size, size);
      // Soft violet light behind the cloud.
      const glow = ctx.createRadialGradient(mid, mid, 0, mid, mid, size * 0.5);
      glow.addColorStop(0, `rgba(${violet},0.12)`);
      glow.addColorStop(1, `rgba(${violet},0)`);
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, size, size);

      ctx.lineWidth = 0.9;
      for (let i = 0; i < proj.length; i++) {
        for (let j = i + 1; j < proj.length; j++) {
          const a = proj[i].p, b = proj[j].p;
          const d = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
          if (d > 0.42) continue;
          const depth = (proj[i].z + proj[j].z + 2) / 4;
          const alpha = (1 - d / 0.42) * (0.18 + 0.6 * depth) * links * 0.85;
          if (alpha < 0.02) continue;
          ctx.strokeStyle = `rgba(${violet},${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(proj[i].X, proj[i].Y);
          ctx.lineTo(proj[j].X, proj[j].Y);
          ctx.stroke();
        }
      }
      proj.sort((m, n) => m.z - n.z);
      for (const q of proj) {
        const depth = (q.z + 1) / 2;
        ctx.fillStyle = `rgba(${violet},${(0.22 + 0.7 * depth).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(q.X, q.Y, q.p.r + depth * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduce) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [size, reduce, stillKey]);

  return <canvas ref={ref} aria-hidden style={{ width: size, height: size }} className="mx-auto block" />;
}

/* ---------- the card ---------- */

export function FirstAssessmentView({ record, stage, onOpen }: { record: FirstAssessment; stage: 0 | 1 | 2; onOpen: () => void }) {
  const reduce = useReducedMotion();
  const copy = COPY[stage];
  return (
    <PageContainer className="flex flex-col pb-16 pt-4 sm:pt-6">
      <h1 className="text-[28px] font-medium tracking-[-0.03em] text-ink sm:text-[34px]">Welcome to Datags</h1>
      <section aria-labelledby="first-title" className="card mx-auto mt-6 w-full max-w-[600px] px-6 pb-8 pt-8 text-center sm:mt-10 sm:px-10 sm:pb-10">
        <FilingsSphere stage={stage} />
        <div aria-live="polite" className="mt-5">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={stage} initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4 }} transition={{ duration: 0.25 }}>
              <h2 id="first-title" className="text-[22px] font-medium tracking-[-0.02em] text-ink">
                {copy.title}
              </h2>
              <p className="mx-auto mt-1 max-w-[40ch] text-[14px] text-ink-3">{copy.sub}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        <ol className="mx-auto mt-6 flex max-w-[420px] items-center gap-2.5" aria-label="Progress">
          {STAGES.map((label, i) => {
            const done = i < stage || stage === 2;
            const now = i === stage && stage !== 2;
            return (
              <li key={label} aria-current={now ? "step" : undefined} className={cn("flex items-center gap-2", i < STAGES.length - 1 && "flex-1")}>
                <span
                  className={cn(
                    "grid size-5 shrink-0 place-items-center rounded-full transition-colors duration-300",
                    done ? "bg-data text-on-data" : now ? "bg-surface shadow-[inset_0_0_0_1.5px_var(--color-data),0_0_0_3px_var(--color-data-100)]" : "bg-surface shadow-[inset_0_0_0_1px_var(--color-line-2)]",
                  )}
                >
                  {done ? <CheckIcon weight="bold" className="size-3" aria-hidden /> : now ? <span className="size-2 rounded-full bg-data motion-safe:animate-pulse" aria-hidden /> : null}
                </span>
                <span className={cn("whitespace-nowrap text-[13.5px]", now ? "font-medium text-ink" : done ? "text-ink-2" : "text-ink-3")}>
                  {label}
                  <span className="sr-only">{done ? " (done)" : now ? " (in progress)" : ""}</span>
                </span>
                {i < STAGES.length - 1 ? <span aria-hidden className={cn("h-px min-w-3 flex-1 transition-colors duration-300", done ? "bg-data-300" : "bg-line-2")} /> : null}
              </li>
            );
          })}
        </ol>

        {stage === 2 ? (
          <button
            type="button"
            onClick={onOpen}
            autoFocus
            className="btn-ink mt-7 inline-flex h-12 items-center justify-center rounded-full px-7 text-[15px] font-medium"
          >
            See where you stand
          </button>
        ) : (
          <p className="mx-auto mt-7 flex w-fit max-w-full items-start gap-2.5 rounded-[14px] bg-data-50 px-4 py-3 text-left text-sm leading-[1.6] text-ink-2">
            <EnvelopeSimpleIcon className="mt-px size-[18px] shrink-0 text-data" aria-hidden />
            <span>
              You can leave this page. We’ll email <span className="font-medium text-ink">{record.email}</span> when it’s ready.
            </span>
          </p>
        )}
      </section>
      {stage < 2 ? <p className="mx-auto mt-4 text-[12.5px] text-ink-3">No backend yet: each stage takes a few seconds here.</p> : null}
    </PageContainer>
  );
}
