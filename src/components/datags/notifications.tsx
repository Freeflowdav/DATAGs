/*
  Notifications: the bell in the page header opens a compact panel that drops
  down from it. Filing alerts live here instead of taking a card on Overview.
*/
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BellIcon, BellSimpleSlashIcon, FileXIcon, UploadSimpleIcon, XIcon } from "@phosphor-icons/react";
import { EmptyState, ErrorState, LoadingLabel, Skeleton, type DataState } from "./states";
import { cn } from "@/lib/utils";
import { alerts } from "@/data/overview";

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
        <BellIcon className="block size-4" aria-hidden />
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
            <NotificationsList items={items} onDismiss={(id) => setItems((list) => list.filter((x) => x.id !== id))} />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

type Alert = (typeof alerts)[number];

/** Panel body. Also used on the States page to show its loading, empty and error states. */
export function NotificationsList({
  items,
  state = "ready",
  onDismiss,
  onRetry,
}: {
  items: Alert[];
  state?: DataState;
  onDismiss?: (id: string) => void;
  onRetry?: () => void;
}) {
  return (
    <>
      <p className="px-3 pb-1 pt-2 text-xs text-ink-3">Notifications</p>
      {state === "loading" ? (
        <div aria-busy className="flex flex-col gap-3 px-3 py-2.5">
          <LoadingLabel>Loading notifications</LoadingLabel>
          {[0, 1].map((i) => (
            <div key={i} className="flex gap-3">
              <Skeleton className="size-7 shrink-0 rounded-lg" />
              <div className="flex flex-1 flex-col gap-1.5">
                <Skeleton className="h-3 w-4/5" />
                <Skeleton className="h-2.5 w-3/5" />
              </div>
            </div>
          ))}
        </div>
      ) : state === "error" ? (
        <ErrorState compact title="Couldn’t load notifications" body="We’ll keep trying in the background." onRetry={onRetry} />
      ) : state === "empty" || !items.length ? (
        <EmptyState compact icon={<BellSimpleSlashIcon />} title="You’re all caught up" body="Filing alerts and score changes will show up here." />
      ) : (
        <ul className="flex flex-col gap-0.5">
          {items.map((a) => (
            <li key={a.id} className="group relative flex gap-3 rounded-xl px-3 py-2.5 hover:bg-sunk">
              <span aria-hidden className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-tint-peach text-warn">
                <FileXIcon className="size-3.5" />
              </span>
              <div className="min-w-0 flex-1 pr-5">
                <p className="text-[13px] font-medium leading-snug text-ink">{a.title}</p>
                <p className="mt-0.5 text-xs leading-snug text-ink-3">Left out of your score until a clearer copy is uploaded.</p>
                <button
                  type="button"
                  className="mt-2 inline-flex h-7 items-center gap-1.5 rounded-full bg-ink px-3 text-xs font-medium text-white transition hover:bg-ink/85"
                >
                  <UploadSimpleIcon aria-hidden className="size-3" />
                  {a.action}
                </button>
              </div>
              {onDismiss ? (
                <button
                  type="button"
                  aria-label={`Dismiss: ${a.title}`}
                  onClick={() => onDismiss(a.id)}
                  className="absolute right-2 top-2 grid size-6 place-items-center rounded-full text-ink-3 opacity-60 transition hover:bg-white hover:text-ink hover:opacity-100 focus-visible:opacity-100"
                >
                  <XIcon aria-hidden className="size-3.5" />
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
