/*
  The first assessment, started at the end of registration. No backend: the record lives in sessionStorage and its
  stage is worked out from the time it started, so a reload keeps the same progress.

    0 Fetching filings   1 Analysing   2 Ready
*/
import { useCallback, useEffect, useState } from "react";

export interface FirstAssessment {
  company: string;
  cin: string;
  email: string;
  startedAt: number;
}

const KEY = "datags-first-assessment";
/** Sent when the stored record changes, so a page already open picks it up. */
const EVENT = "datags:first-assessment";
/** How long each stage lasts in the prototype. */
export const STAGE_MS = 6000;

export function startFirstAssessment(r: Omit<FirstAssessment, "startedAt">) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ ...r, startedAt: Date.now() }));
  } catch {
    /* private mode: Ask me opens as usual */
  }
  window.dispatchEvent(new Event(EVENT));
}

/** Review switch (v2): plays the assessment again from the start, for the company on this page. */
export function replayFirstAssessment(fallback: Omit<FirstAssessment, "startedAt">) {
  const prev = read();
  startFirstAssessment(prev ? { company: prev.company, cin: prev.cin, email: prev.email } : fallback);
}

function read(): FirstAssessment | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as FirstAssessment) : null;
  } catch {
    return null;
  }
}

export function stageOf(startedAt: number, now = Date.now()): 0 | 1 | 2 {
  const t = now - startedAt;
  return t < STAGE_MS ? 0 : t < STAGE_MS * 2 ? 1 : 2;
}

/** The pending first assessment, its stage (ticking), and a way to clear it once the founder opens the result. */
export function useFirstAssessment() {
  const [record, setRecord] = useState<FirstAssessment | null>(read);
  const [stage, setStage] = useState<0 | 1 | 2>(() => (record ? stageOf(record.startedAt) : 2));

  useEffect(() => {
    const sync = () => {
      const next = read();
      setRecord(next);
      setStage(next ? stageOf(next.startedAt) : 2);
    };
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);

  useEffect(() => {
    if (!record || stage === 2) return;
    const id = setInterval(() => setStage(stageOf(record.startedAt)), 400);
    return () => clearInterval(id);
  }, [record, stage]);

  const finish = useCallback(() => {
    try {
      sessionStorage.removeItem(KEY);
    } catch {
      /* nothing to clear */
    }
    setRecord(null);
    setStage(2);
  }, []);

  return { record, stage, finish };
}
