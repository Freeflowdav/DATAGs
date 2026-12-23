/*
  One required document (pitch deck or MIS) as a row: drop a file on it or choose one.

    empty       dashed row: name, "Required", accepted formats, Choose file
    dragging    violet row: "Drop to add"
    uploading   file name and a progress bar, with cancel (simulated: no backend, the file never leaves the browser)
    added       tick, file name (truncated, full name on hover), format and size, Replace and remove
    rejected    the reason (wrong format, too big) under the formats, with the row still ready for another file
*/
import { useEffect, useRef, useState, type ComponentType } from "react";
import { useReducedMotion } from "motion/react";
import { CheckCircleIcon, XIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { FOCUS, QuietButton, TextButton } from "./fields";
import type { DocMeta } from "./flow";

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

type Status = { kind: "idle" } | { kind: "uploading"; name: string; progress: number } | { kind: "rejected"; message: string };

export function UploadSlot({
  label,
  icon: Icon,
  kinds,
  maxMb,
  formats,
  value,
  onChange,
}: {
  label: string;
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  /** Accepted extensions, upper case. */
  kinds: string[];
  maxMb: number;
  formats: string;
  value: DocMeta | null;
  onChange: (v: DocMeta | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const frame = useRef(0);
  const [drag, setDrag] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const reduce = useReducedMotion();

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const take = (file: File | undefined) => {
    if (!file) return;
    const ext = file.name.includes(".") ? file.name.split(".").pop()!.toUpperCase() : "";
    if (!kinds.includes(ext)) {
      setStatus({ kind: "rejected", message: `We can’t read ${ext ? `${ext} files` : "this file"}. Use ${formats.split(" · ")[0]}.` });
      return;
    }
    if (file.size > maxMb * 1024 * 1024) {
      setStatus({ kind: "rejected", message: `That file is ${formatSize(file.size)}. The limit is ${maxMb} MB.` });
      return;
    }
    const started = performance.now();
    const duration = reduce ? 0 : 1200;
    const tick = (now: number) => {
      const progress = duration ? Math.min(1, (now - started) / duration) : 1;
      if (progress < 1) {
        setStatus({ kind: "uploading", name: file.name, progress });
        frame.current = requestAnimationFrame(tick);
      } else {
        setStatus({ kind: "idle" });
        onChange({ name: file.name, size: file.size, kind: ext });
      }
    };
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(tick);
  };

  const pick = () => inputRef.current?.click();
  const uploading = status.kind === "uploading" ? status : null;
  const rejected = status.kind === "rejected" ? status.message : null;
  const empty = !value && !uploading;

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDrag(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDrag(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        take(e.dataTransfer.files[0]);
      }}
      className={cn(
        // Phones: icon and text on the first row, actions under the text. Wider: one row.
        "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3.5 gap-y-2.5 rounded-[14px] border px-3.5 py-3 transition-[border-color,background-color] duration-150 @sm:flex @sm:px-4",
        drag ? "border-action bg-action-50" : empty ? cn("border-dashed bg-white/60", rejected ? "border-neg/50" : "border-line-2") : "border-line bg-white",
      )}
    >
      <span aria-hidden className={cn("grid size-9 shrink-0 place-items-center rounded-[10px]", drag ? "bg-white text-action" : "bg-sunk text-ink-2")}>
        <Icon className="size-[18px]" aria-hidden />
      </span>

      <div className="min-w-0 flex-1">
        {drag ? (
          <p className="text-[14px] font-medium text-action">Drop to add your {label === "MIS" ? "MIS" : label.toLowerCase()}</p>
        ) : value ? (
          <>
            <p className="flex items-center gap-1.5 text-[12px] text-ink-3">
              {label}
              <CheckCircleIcon weight="fill" className="size-3.5 text-pos" aria-hidden />
              <span className="sr-only">added</span>
            </p>
            <p className="truncate text-[14px] font-medium text-ink" title={value.name}>
              {value.name}
            </p>
            <p className="text-[12px] tabular-nums text-ink-3">
              {value.kind} · {formatSize(value.size)}
            </p>
          </>
        ) : uploading ? (
          <>
            <p className="text-[12px] text-ink-3">{label}</p>
            <p className="truncate text-[14px] font-medium text-ink" title={uploading.name}>
              {uploading.name}
            </p>
            <div
              role="progressbar"
              aria-label={`Adding ${label}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(uploading.progress * 100)}
              className="mt-2 h-1 overflow-hidden rounded-full bg-sunk"
            >
              <div className="h-full rounded-full bg-action" style={{ width: `${uploading.progress * 100}%` }} />
            </div>
          </>
        ) : (
          <>
            <p className="text-[14px] font-medium text-ink">
              {label} <span className="ml-1 text-[12px] font-normal text-ink-3">Required</span>
            </p>
            <p className="text-[12px] text-ink-3">{formats}</p>
            {rejected ? (
              <p role="alert" className="mt-1 text-[12px] leading-snug text-neg">
                {rejected}
              </p>
            ) : null}
          </>
        )}
      </div>

      <div className={cn("col-start-2 flex shrink-0 items-center gap-1 justify-self-start @sm:col-auto", value && "-ml-2 @sm:ml-0", drag && "hidden")}>
        {drag ? null : value ? (
          <>
            <TextButton tone="accent" onClick={pick} aria-label={`Replace ${label}`} className="px-2 text-[13px]">
              Replace
            </TextButton>
            <button
              type="button"
              onClick={() => onChange(null)}
              aria-label={`Remove ${label}`}
              className={cn("grid size-8 place-items-center rounded-full text-ink-3 transition-colors hover:bg-sunk hover:text-ink", FOCUS)}
            >
              <XIcon className="size-4" aria-hidden />
            </button>
          </>
        ) : uploading ? (
          <button
            type="button"
            onClick={() => {
              cancelAnimationFrame(frame.current);
              setStatus({ kind: "idle" });
            }}
            aria-label={`Cancel adding ${label}`}
            className={cn("grid size-8 place-items-center rounded-full text-ink-3 transition-colors hover:bg-sunk hover:text-ink", FOCUS)}
          >
            <XIcon className="size-4" aria-hidden />
          </button>
        ) : (
          <QuietButton onClick={pick} aria-label={`Choose ${label} file`} className="h-9 px-3.5 text-[13px]">
            Choose file
          </QuietButton>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={kinds.map((k) => `.${k.toLowerCase()}`).join(",")}
        tabIndex={-1}
        aria-hidden
        className="sr-only"
        onChange={(e) => {
          take(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
}
