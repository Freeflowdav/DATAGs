/*
  Dot's welcome, on the first visit to Ask me (v2 only). The page behind turns grey and out of reach, and Dot floats
  from the greeting to the middle of the screen: the only colour left. One question, two answers. Escape is "Not now".
*/
import { useEffect, useId, useLayoutEffect, useRef } from "react";
import { animate, motion, useReducedMotion } from "motion/react";
import { GuideAvatar } from "./guide-avatar";

const EASE = [0.22, 1, 0.36, 1] as const;
const COUNT = ["no", "one", "two", "three", "four", "five"];

export function DotWelcome({ stops, onShow, onSkip }: { /** How many stops the tour has here. */ stops: number; onShow: () => void; onSkip: () => void }) {
  const still = useReducedMotion();
  const titleId = useId();
  const bodyId = useId();
  const dot = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const show = useRef<HTMLButtonElement>(null);

  // Dot starts where it stands in the greeting.
  useLayoutEffect(() => {
    const el = dot.current;
    const from = document.querySelector('[data-tour="dot"] > span')?.getBoundingClientRect();
    if (!el || !from?.width || still) return;
    const to = el.getBoundingClientRect();
    const move = animate(
      el,
      {
        x: [from.left + from.width / 2 - (to.left + to.width / 2), 0],
        y: [from.top + from.height / 2 - (to.top + to.height / 2), 0],
        scale: [from.width / to.width, 1],
      },
      { duration: 0.8, ease: EASE },
    );
    return () => {
      move.stop();
      el.style.transform = "";
    };
  }, [still]);

  useEffect(() => {
    show.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onSkip();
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
  }, [onSkip]);

  return (
    <motion.div className="fixed inset-0 z-[70]" exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
      <motion.div
        aria-hidden
        className="absolute inset-0 bg-[rgb(18_17_24/0.6)] backdrop-blur-[6px] backdrop-grayscale"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: still ? 0 : 0.4 }}
      />
      <div className="relative grid h-full place-items-center overflow-y-auto p-4">
        <div className="flex w-full max-w-[360px] flex-col items-center">
          <div ref={dot}>
            <GuideAvatar mood="wave" dimmed className="size-32 [@media(min-height:720px)]:size-40" />
          </div>
          <motion.div
            ref={card}
            role="dialog"
            aria-modal
            aria-labelledby={titleId}
            aria-describedby={bodyId}
            className="mt-8 w-full rounded-[20px] bg-raise p-6 text-center shadow-float ring-1 ring-line"
            initial={{ opacity: 0, y: still ? 0 : 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: still ? 0 : 0.4, delay: still ? 0 : 0.35, ease: EASE }}
          >
            <h2 id={titleId} className="text-[22px] font-medium leading-tight tracking-[-0.02em] text-ink">
              Hi, I’m Dot
            </h2>
            <p id={bodyId} className="mt-2 text-pretty text-[15px] leading-[1.6] text-ink-2">
              New here? I can show you around in {COUNT[stops]} quick stops.
            </p>
            <div className="mt-6 flex flex-col gap-2">
              <button ref={show} type="button" onClick={onShow} className="btn-ink h-11 rounded-full px-6 text-[15px] font-medium">
                Show me around
              </button>
              <button
                type="button"
                onClick={onSkip}
                className="h-11 rounded-full px-6 text-[15px] font-medium text-ink-2 transition-colors duration-150 hover:bg-ink/[0.05] hover:text-ink focus-visible:outline-2 focus-visible:outline-action"
              >
                Not now
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
