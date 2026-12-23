/*
  Review switch (v2), 4.10 and 4.11: files the founder uploads, what is happening to each one, and which
  notifications they resolve. One store, so the Company page and the bell always agree.

    uploading   on its way, with a percentage; can be cancelled
    reading     arrived, being read
    used        read, and counted in the score
    failed      couldn't be read: why, and what to do next

  Mock: nothing leaves the browser and it lasts until the page reloads. The checks in `inspect` are real, though:
  they look inside the chosen file. A file with "unreadable" in its name always fails, to show that state.
*/
import { useSyncExternalStore } from "react";
import { alerts } from "@/data/overview";
import { COMPANY_DOCUMENTS } from "@/data/kpi-pages";

export type UploadStatus = "uploading" | "reading" | "used" | "failed";
export interface Upload {
  name: string;
  size: string;
  added: string;
  fresh?: boolean;
  status: UploadStatus;
  /** 0 to 100 while uploading. */
  progress?: number;
  reason?: string;
  next?: string;
}

/** The FY 2021-22 filing's slot. The notification about it resolves when its file is used. */
export const FILING_KEY = "FY 2021-22:filing";
export const FILING_ANCHOR = "filing-fy2122";
export const slotKey = (fy: string, kind: string) => `${fy}:${kind}`;

/** What went wrong with the copy we got from MCA. */
export const UNREADABLE_FILING = {
  reason: "The copy we got from MCA has pages we can’t read.",
  next: "Download a fresh PDF from the MCA site, or ask your accountant for the signed copy.",
};

type Uploads = Record<string, Upload | undefined>;
let uploads: Uploads = Object.fromEntries(
  COMPANY_DOCUMENTS.flatMap((y) =>
    y.slots.map((s) => [slotKey(y.fy, s.kind), s.file ? { ...s.file, status: "used" as const } : undefined]),
  ),
);
const listeners = new Set<() => void>();
const runs = new Map<string, number>();
/** What a slot held before a replacement started, so Cancel can put it back. */
const before = new Map<string, Upload | undefined>();

function patch(key: string, next: Upload | undefined) {
  uploads = { ...uploads, [key]: next };
  listeners.forEach((l) => l());
}
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const text = async (b: Blob) => new TextDecoder("latin1").decode(await b.arrayBuffer());

/** Looks inside the file. Returns why it can't be read and what to do, or null. */
async function inspect(file: File): Promise<{ reason: string; next: string } | null> {
  if (!file.size) return { reason: "The file is empty.", next: "Export it again, then upload the new copy." };
  if (/unreadable/i.test(file.name)) {
    return { reason: "The pages are too faint to read.", next: "Upload the original PDF instead of a scan or a photo." };
  }
  const ext = file.name.split(".").pop()?.toLowerCase();
  const head = await text(file.slice(0, 1024));
  if (ext === "pdf") {
    if (!head.includes("%PDF")) return { reason: "This isn’t a working PDF. It may be damaged.", next: "Save it as a PDF again, then upload the new copy." };
    const tail = await text(file.slice(Math.max(0, file.size - 4096)));
    if (/\/Encrypt\b/.test(tail)) return { reason: "The PDF is locked with a password.", next: "Save a copy without the password, then upload that." };
  }
  if ((ext === "xlsx" || ext === "pptx") && !head.startsWith("PK")) {
    return { reason: "The file is damaged or locked with a password.", next: "Save a new copy without a password, then upload that." };
  }
  return null;
}

export async function startUpload(key: string, file: File, meta: { size: string; added: string }) {
  const run = (runs.get(key) ?? 0) + 1;
  runs.set(key, run);
  const live = () => runs.get(key) === run;
  const prior = uploads[key];
  if (prior?.status !== "uploading" && prior?.status !== "reading") before.set(key, prior);
  const base = { name: file.name, ...meta, fresh: true };
  for (let progress = 0; progress <= 100; progress += 20) {
    patch(key, { ...base, status: "uploading", progress });
    await wait(260);
    if (!live()) return;
  }
  patch(key, { ...base, status: "reading" });
  const [problem] = await Promise.all([
    inspect(file).catch(() => ({ reason: "The file couldn’t be opened.", next: "Check it opens on your computer, then upload it again." })),
    wait(1600),
  ]);
  if (!live()) return;
  patch(key, problem ? { ...base, status: "failed", ...problem } : { ...base, status: "used" });
}

/** Stops an upload and puts back what the slot held before it. */
export function cancelUpload(key: string) {
  runs.set(key, (runs.get(key) ?? 0) + 1);
  patch(key, before.get(key));
}

export function removeUpload(key: string) {
  runs.set(key, (runs.get(key) ?? 0) + 1);
  patch(key, undefined);
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export function useUploads() {
  return useSyncExternalStore(subscribe, () => uploads, () => uploads);
}

/* ---------- Notifications ---------- */

const SEEN_KEY = "datags.notifications.seen";
function readSeen(): string[] {
  try {
    return JSON.parse(window.sessionStorage.getItem(SEEN_KEY) ?? "[]") as string[];
  } catch {
    return [];
  }
}
let seen = readSeen();

/** Opening the bell marks everything in it as seen. It never resolves anything. */
export function markAllSeen() {
  seen = alerts.map((a) => a.id);
  try {
    window.sessionStorage.setItem(SEEN_KEY, JSON.stringify(seen));
  } catch {
    /* storage blocked: kept for this visit */
  }
  listeners.forEach((l) => l());
}

/** Each alert with its two separate facts: has it been seen, and is the problem fixed. */
export function useAlerts() {
  const files = useUploads();
  const seenNow = useSyncExternalStore(subscribe, () => seen, () => seen);
  return alerts.map((a) => ({
    ...a,
    seen: seenNow.includes(a.id),
    upload: files[FILING_KEY],
    resolved: files[FILING_KEY]?.status === "used",
  }));
}
