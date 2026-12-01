/*
  Notifications: the bell in the page header opens a compact panel that drops
  down from it. Filing alerts live here instead of taking a card on Overview.
*/
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FileWarning, Upload, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { alerts } from "@/data/overview";
import bell from "@/assets/figma/bell.svg";

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export function NotificationsMenu() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState(alerts);
  const [seen, setSeen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const unread = seen ? 0 : items.length;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggle = () => {
    setOpen((v) => !v);
    setSeen(true);
  };

  return (
    <div ref={wrap} className="relative">
      <button
        ref={button}
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={unread ? `Notifications, ${unread} new` : "Notifications"}
        className={cn(
          "relative grid size-10 place-items-center rounded-full border border-line-2 bg-white text-ink transition hover:border-ink/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-data",
          open && "border-ink/30",
        )}
      >
        <img alt="" src={bell} width={16} height={16} className="block" />
        {unread ? (
          <span aria-hidden className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-warn px-1 text-[10px] font-medium leading-none text-white ring-2 ring-white">
            {unread}
          </span>
        ) : null}
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            id={panelId}
            role="region"
            aria-label="Notifications"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98, transition: { duration: 0.12 } }}
            transition={{ duration: 0.22, ease: EASE_OUT }}
            style={{ transformOrigin: "top right" }}
            className="absolute right-0 top-[calc(100%+8px)] z-40 w-[min(340px,calc(100vw-32px))] rounded-2xl border border-line bg-white p-1.5 shadow-float"
          >
            <p className="px-3 pb-1 pt-2 text-xs text-ink-3">Notifications</p>
            {items.length ? (
              <ul className="flex flex-col gap-0.5">
                {items.map((a) => (
                  <li key={a.id} className="group relative flex gap-3 rounded-xl px-3 py-2.5 hover:bg-sunk">
                    <span aria-hidden className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-tint-peach text-warn">
                      <FileWarning className="size-3.5" />
                    </span>
                    <div className="min-w-0 flex-1 pr-5">
                      <p className="text-[13px] font-medium leading-snug text-ink">{a.title}</p>
                      <p className="mt-0.5 text-xs leading-snug text-ink-3">Left out of your score until a clearer copy is uploaded.</p>
                      <button
                        type="button"
                        className="mt-2 inline-flex h-7 items-center gap-1.5 rounded-full bg-ink px-3 text-xs font-medium text-white transition hover:bg-ink/85"
                      >
                        <Upload aria-hidden className="size-3" />
                        {a.action}
                      </button>
                    </div>
                    <button
                      type="button"
                      aria-label={`Dismiss: ${a.title}`}
                      onClick={() => setItems((list) => list.filter((x) => x.id !== a.id))}
                      className="absolute right-2 top-2 grid size-6 place-items-center rounded-full text-ink-3 opacity-60 transition hover:bg-white hover:text-ink hover:opacity-100 focus-visible:opacity-100"
                    >
                      <X aria-hidden className="size-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-3 pb-3 pt-1 text-[13px] text-ink-2">You’re all caught up.</p>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
