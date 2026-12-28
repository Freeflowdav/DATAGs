/*
  The bell. "Seen" and "resolved" are separate. Opening the bell marks items as seen, which
  turns the filled count into an outlined one. An item leaves "To fix" only when its problem is fixed; there is no
  way to dismiss an open problem.
*/
import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { BellIcon, BellSimpleSlashIcon, CheckCircleIcon, FileXIcon, UploadSimpleIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { FILING_ANCHOR, markAllSeen, useAlerts } from "@/lib/uploads";
import { EmptyState, ErrorState, LoadingLabel, Skeleton, type DataState } from "@/components/datags/states";
import { UploadState } from "@/components/datags/company/documents";

type AlertItem = ReturnType<typeof useAlerts>[number];

/** The panel's body. The States page also shows it loading and failed. */
export function NotificationsPanel({
  items,
  fresh,
  state = "ready",
  onPick,
  onRetry,
}: {
  items: AlertItem[];
  fresh: string[];
  state?: DataState;
  onPick?: () => void;
  onRetry?: () => void;
}) {
  if (state === "loading")
    return (
      <div aria-busy className="flex flex-col gap-3 px-3 py-2.5">
        <LoadingLabel>Loading notifications</LoadingLabel>
        {[0, 1].map((i) => (
          <div key={i} className="flex gap-3">
            <Skeleton className="size-7 shrink-0 rounded-lg" />
            <div className="flex flex-1 flex-col gap-1.5">
              <Skeleton className="h-3 w-4/5" />
              <Skeleton className="h-3 w-3/5" />
            </div>
          </div>
        ))}
      </div>
    );
  if (state === "error")
    return <ErrorState compact title="Couldn’t load notifications" body="We’ll keep trying in the background." onRetry={onRetry} />;
  const open = items.filter((a) => !a.resolved);
  const done = items.filter((a) => a.resolved);
  return (
    <>
      <h2 className="px-3 pb-1 pt-2 text-xs font-medium text-ink-2">To fix</h2>
      {open.length ? (
        <ul className="flex flex-col gap-0.5">
          {open.map((a) => (
            <li key={a.id} className="flex gap-3 px-3 py-2.5">
              <span aria-hidden className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-tint-peach text-warn">
                <FileXIcon className="size-3.5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium leading-snug text-ink">
                  {a.title}
                  {fresh.includes(a.id) ? <span className="ml-2 text-xs font-medium text-action">New</span> : null}
                </p>
                {a.upload ? (
                  <div className="mt-1.5">
                    <UploadState upload={a.upload} />
                  </div>
                ) : (
                  <p className="mt-0.5 text-xs leading-normal text-ink-2">Left out of your score until you upload a clearer copy.</p>
                )}
                <Link
                  to={`/company#${FILING_ANCHOR}`}
                  onClick={onPick}
                  className="btn-ink mt-2.5 inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-xs font-medium"
                >
                  <UploadSimpleIcon aria-hidden className="size-3.5" />
                  {a.upload ? "Open the file" : a.action}
                </Link>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState compact icon={<BellSimpleSlashIcon />} title="Nothing to fix" body="Filing problems and score changes will show up here." />
      )}
      {done.length ? (
        <div className="mt-1 border-t border-line pt-1">
          <h2 className="px-3 pb-1 pt-2 text-xs font-medium text-ink-2">Resolved</h2>
          <ul>
            {done.map((a) => (
              <li key={a.id} className="flex gap-3 px-3 py-2.5">
                <CheckCircleIcon aria-hidden weight="fill" className="mt-0.5 size-5 shrink-0 text-pos" />
                <div className="min-w-0">
                  <p className="text-[13px] leading-snug text-ink">{a.title}</p>
                  <p className="mt-0.5 text-xs text-ink-2">Resolved. The new copy is used in your score.</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </>
  );
}

export function NotificationsMenu() {
  const items = useAlerts();
  const [open, setOpen] = useState(false);
  const [fresh, setFresh] = useState<string[]>([]);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const toFix = items.filter((a) => !a.resolved).length;
  const unseen = items.filter((a) => !a.seen && !a.resolved);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const label = ["Notifications", unseen.length ? `${unseen.length} new` : "", toFix ? `${toFix} to fix` : ""].filter(Boolean).join(", ");

  return (
    <div ref={wrap} className="relative">
      <button
        ref={button}
        type="button"
        onClick={() => {
          if (!open) {
            setFresh(unseen.map((a) => a.id));
            markAllSeen();
          }
          setOpen(!open);
        }}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={label}
        title="Notifications"
        className={cn("glass-control relative grid size-10 place-items-center rounded-full text-ink transition hover:border-ink/20", open && "border-ink/30")}
      >
        <BellIcon className="block size-4" aria-hidden />
        {toFix ? (
          <span
            aria-hidden
            className={cn(
              "absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full px-1 text-[11px] font-medium leading-none",
              unseen.length ? "bg-warn text-on-action ring-2 ring-raise" : "bg-raise text-warn ring-[1.5px] ring-warn",
            )}
          >
            {toFix}
          </span>
        ) : null}
      </button>
      {open ? (
        <div
          id={panelId}
          role="region"
          aria-label="Notifications"
          className="absolute right-0 top-[calc(100%+8px)] z-40 w-[min(340px,calc(100vw-32px))] rounded-2xl border border-line bg-raise p-1.5 shadow-float"
        >
          <NotificationsPanel items={items} fresh={fresh} onPick={() => setOpen(false)} />
        </div>
      ) : null}
    </div>
  );
}
