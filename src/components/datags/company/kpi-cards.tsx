/*
  Company page, per-KPI half (RFH today):

    ClassificationCard  industry, business model and business type, each with where it came from.
    ComparisonCard      the comparison group as a ranked strip: one tick per company, lower scores in pale violet,
                        higher in grey, this company in solid violet. Built only from the group size and the share
                        of companies this one is ahead of (no peer scores are shown or implied).
    FilingsCard         revenue from each AOC-4 filing as bars (latest year solid, earlier years ghost), with the
                        year that couldn't be read and the year not yet filed shown as gaps that say what to do;
                        beside it the latest year's figures and the RFH score trend.
*/
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRightIcon,
  BuildingsIcon,
  ClockIcon,
  FileTextIcon,
  HandshakeIcon,
  LockIcon,
  SealCheckIcon,
  StudentIcon,
  WarningCircleIcon,
  type Icon as PhosphorIcon,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { HUES, type Hue } from "@/config/group-accents";
import type { ClassificationField, ClassificationSource, FilingYear } from "@/data/kpi-pages";
import { FINANCIAL_SNAPSHOT } from "@/data/kpi-pages";
import { bandLabel, health } from "@/data/overview";
import { Card, CardTitle, ScoreNumber } from "../primitives";
import { HealthBadge } from "../kpi/change";
import { HueTile, Sparkline } from "../metrics/graphics";

const EASE = [0.16, 1, 0.3, 1] as const;
const LINK = "inline-flex items-center gap-1 whitespace-nowrap font-medium text-ink underline decoration-line-2 underline-offset-[5px] transition-colors hover:decoration-ink";

/* ---------- classification ---------- */

const FIELD_ICON: Record<ClassificationField["id"], PhosphorIcon> = { industry: StudentIcon, model: HandshakeIcon, type: BuildingsIcon };
const FIELD_HUE: Record<ClassificationField["id"], Hue> = { industry: HUES.violet, model: HUES.sky, type: HUES.peach };
const SOURCE_ICON: Record<ClassificationSource, PhosphorIcon> = { mca: SealCheckIcon, filings: FileTextIcon, locked: LockIcon };

export function ClassificationCard({ code, fields }: { code: string; fields: ClassificationField[] }) {
  return (
    <Card className="flex flex-col p-6 sm:p-7">
      <CardTitle title={`How ${code} classifies you`} sub="These decide which companies you’re compared with." />
      <dl className="mt-5 flex-1 divide-y divide-line border-t border-line">
        {fields.map((f) => {
          const [source, hint] = f.note.split(" · ");
          const SourceIcon = SOURCE_ICON[f.source];
          return (
            <div key={f.id} className="flex items-center gap-3.5 py-4 last:pb-0">
              <HueTile hue={FIELD_HUE[f.id]} icon={FIELD_ICON[f.id]} />
              <div className="min-w-0 flex-1">
                <dt className="text-xs text-ink-3">{f.label}</dt>
                <dd className="mt-0.5 text-[17px] font-medium tracking-[-0.01em] text-ink">{f.value}</dd>
                {hint ? <dd className="mt-0.5 text-xs text-ink-3">{hint[0].toUpperCase() + hint.slice(1)} through support</dd> : null}
              </div>
              <dd className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-panel px-2.5 py-1 text-xs text-ink-2 ring-1 ring-line">
                <SourceIcon weight={f.source === "mca" ? "fill" : "regular"} className={cn("size-3.5", f.source === "mca" ? "text-data" : "text-ink-3")} aria-hidden />
                {source}
              </dd>
            </div>
          );
        })}
      </dl>
    </Card>
  );
}

/* ---------- comparison group ---------- */

export function ComparisonCard({
  group,
  score,
}: {
  group: { size: number; aheadShare: number; updated: string; description: string };
  score: number;
}) {
  const reduce = useReducedMotion();
  const below = Math.round(group.aheadShare * group.size);
  const above = group.size - below;
  const total = group.size + 1;
  const youAt = ((below + 0.5) / total) * 100;
  const pct = Math.round(group.aheadShare * 100);
  return (
    <Card className="relative isolate flex flex-col overflow-hidden p-6 sm:p-7">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(70%_80%_at_100%_0%,color-mix(in_oklab,var(--color-aura-violet)_45%,transparent),transparent_70%)]" />
      <CardTitle title="Your comparison group" sub={group.description} action={<span className="whitespace-nowrap text-xs text-ink-3 max-sm:hidden">Updated {group.updated}</span>} />
      <div className="mt-6 flex flex-wrap items-end gap-x-5 gap-y-1">
        <p className="flex items-baseline gap-2">
          <span className="text-[13px] text-ink-3">Ahead of</span>
          <span className="tabular text-[44px] leading-none tracking-[-0.04em] text-ink">{pct}%</span>
        </p>
        <p className="pb-1 text-[13px] text-ink-2">
          of {group.size} similar companies · about {below} have a lower score
        </p>
      </div>

      <figure className="mt-auto pt-10">
        <div aria-hidden className="relative">
          <span
            className="absolute -top-8 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#161616] px-2.5 py-1 text-[11px] font-medium text-white shadow-ink"
            style={{ left: `${youAt}%` }}
          >
            You · {score}
          </span>
          <div className="flex h-16 items-end gap-[2px] sm:gap-[3px]">
            {Array.from({ length: total }, (_, i) => {
              const you = i === below;
              const lower = i < below;
              return (
                <motion.span
                  key={i}
                  className={cn("min-w-px flex-1 origin-bottom rounded-full", you ? "h-16 bg-data" : lower ? "h-7 bg-data-200" : "h-7 bg-ink/10")}
                  initial={reduce ? false : { scaleY: 0, opacity: 0 }}
                  whileInView={{ scaleY: 1, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, ease: EASE, delay: reduce ? 0 : 0.1 + i * 0.006 }}
                />
              );
            })}
          </div>
          <div className="mt-2.5 flex justify-between text-[11px] text-ink-3">
            <span>Lower score</span>
            <span>Higher score</span>
          </div>
        </div>
        <figcaption className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-2">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="h-3 w-1.5 rounded-full bg-data-200" />
            {below} score lower
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="h-3 w-1.5 rounded-full bg-ink/10" />
            {above} score higher
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="h-3 w-1.5 rounded-full bg-data" />
            You
          </span>
        </figcaption>
      </figure>
      <p className="mt-4 border-t border-line pt-4 text-xs text-ink-3">
        Your position can move as companies join the group, even when your filings don’t change.
        <span className="sm:hidden"> Updated {group.updated}.</span>
      </p>
    </Card>
  );
}

/* ---------- filings and revenue ---------- */

function lakh(v: number) {
  return `₹${Number(v.toFixed(2))} L`;
}

/** +68.3% for normal growth; 29.5× when the jump is too big for a percentage to read well. */
function growth(cur: number, prev: number) {
  const ratio = cur / prev;
  return ratio >= 5 ? `${ratio.toFixed(1)}×` : `${ratio >= 1 ? "+" : "−"}${Math.abs((ratio - 1) * 100).toFixed(1)}%`;
}

export function FilingsCard({ filings }: { filings: FilingYear[] }) {
  const reduce = useReducedMotion();
  const read = filings.filter((f) => f.status === "read" && f.revenueLakh !== undefined);
  const max = Math.ceil(Math.max(...read.map((f) => f.revenueLakh ?? 0)) / 2.5) * 2.5;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  const latest = read[read.length - 1];
  const S = FINANCIAL_SNAPSHOT;
  const scoreSeries = read.filter((f) => f.score !== undefined).map((f) => ({ period: f.short, date: f.fy, value: f.score as number }));

  return (
    <Card className="p-6 sm:p-7">
      <CardTitle
        title="Filings and revenue"
        sub="Revenue from operations in each AOC-4 filing on MCA, in ₹ lakh."
        action={
          <Link to="/documents" className={cn(LINK, "text-[13px] max-sm:hidden")}>
            Manage documents
            <ArrowUpRightIcon className="size-3.5" aria-hidden />
          </Link>
        }
      />
      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_272px]">
        <figure className="min-w-0">
          <div className="chart-ground rounded-[20px] px-3 pb-0 pt-8 sm:px-6">
            <div className="relative h-[220px]">
              {ticks.map((t) => (
                <div key={t} aria-hidden className="absolute inset-x-0 flex items-center gap-2" style={{ bottom: `${(t / max) * 100}%` }}>
                  <span className="tabular w-7 shrink-0 translate-y-1/2 text-right text-[10px] text-ink-3 sm:w-9">{t === 0 ? "0" : `₹${t}L`}</span>
                  <span className={cn("h-px flex-1", t === 0 ? "bg-ink/15" : "border-t border-dashed border-ink/[0.08]")} />
                </div>
              ))}
              <ol aria-hidden className="relative grid h-full grid-cols-5 items-end gap-2 pl-9 sm:gap-5 sm:pl-11">
                {filings.map((f, i) => {
                  const isLatest = f === latest;
                  return (
                    <li key={f.fy} className="flex h-full flex-col items-center justify-end">
                      {f.status === "read" && f.revenueLakh !== undefined ? (
                        <>
                          <span className={cn("tabular mb-1.5 whitespace-nowrap text-[11px] font-medium sm:text-[13px]", isLatest ? "text-data" : "text-ink-2")}>
                            {lakh(f.revenueLakh)}
                          </span>
                          <motion.div
                            className={cn("w-full max-w-[72px] origin-bottom rounded-t-[12px]", isLatest ? "bar-glow glow-shadow" : "bar-ghost")}
                            style={{ height: `${Math.max(3, (f.revenueLakh / max) * 100)}%` }}
                            initial={reduce ? false : { scaleY: 0 }}
                            whileInView={{ scaleY: 1 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.7, ease: EASE, delay: reduce ? 0 : 0.1 + i * 0.08 }}
                          />
                        </>
                      ) : f.status === "unreadable" ? (
                        <div className="hatch-coral grid h-[34%] w-full max-w-[72px] place-items-center rounded-t-[12px] ring-1 ring-inset ring-data-2/40">
                          <WarningCircleIcon className="size-5 text-data-2-ink" />
                        </div>
                      ) : (
                        <div className="grid h-[34%] w-full max-w-[72px] place-items-center rounded-t-[12px] border-[1.5px] border-b-0 border-dashed border-line-2 bg-white/60">
                          <ClockIcon className="size-5 text-ink-3" />
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
          <ol className="mt-3 grid grid-cols-5 gap-2 pl-12 pr-3 sm:gap-5 sm:pl-[68px] sm:pr-6">
            {filings.map((f, i) => {
              const prev = filings[i - 1];
              const hasPrev = prev && prev.status === "read" && prev.revenueLakh !== undefined;
              return (
                <li key={f.fy} className="flex min-w-0 flex-col items-center gap-1 text-center">
                  <span className="text-[12px] font-medium text-ink sm:text-[13px]">
                    <span className="lg:hidden">{f.short}</span>
                    <span className="max-lg:hidden">{f.fy}</span>
                  </span>
                  {f.status === "read" ? (
                    <>
                      <span className={cn("tabular whitespace-nowrap text-[11px]", hasPrev ? "text-pos" : "text-ink-3")}>
                        {hasPrev && f.revenueLakh !== undefined && prev.revenueLakh ? (
                          `▲ ${growth(f.revenueLakh, prev.revenueLakh)}`
                        ) : (
                          <>
                            <span className="sm:hidden">First</span>
                            <span className="max-sm:hidden">First on record</span>
                          </>
                        )}
                      </span>
                      {f.score !== undefined ? <span className="tabular text-[11px] text-ink-3 max-sm:hidden">Score {f.score}</span> : null}
                    </>
                  ) : (
                    <>
                      <span className={cn("whitespace-nowrap text-[11px]", f.status === "unreadable" ? "text-data-2-ink" : "text-ink-3")}>
                        {f.status === "unreadable" ? (
                          <>
                            <span className="sm:hidden">Unread</span>
                            <span className="max-sm:hidden">Couldn’t read</span>
                          </>
                        ) : (
                          <>
                            <span className="sm:hidden">Not filed</span>
                            <span className="max-sm:hidden">Not on record</span>
                          </>
                        )}
                      </span>
                      {f.action ? (
                        <Link to={f.action.to} className={cn(LINK, "text-[11px]")}>
                          <span className="sm:hidden">{f.action.label.split(" ")[0]}</span>
                          <span className="max-sm:hidden">{f.action.label}</span>
                        </Link>
                      ) : null}
                    </>
                  )}
                </li>
              );
            })}
          </ol>
          <figcaption className="sr-only">
            <table>
              <caption>Revenue by financial year, from AOC-4 filings</caption>
              <thead>
                <tr>
                  <th scope="col">Year</th>
                  <th scope="col">Filing</th>
                  <th scope="col">Revenue</th>
                  <th scope="col">RFH score</th>
                </tr>
              </thead>
              <tbody>
                {filings.map((f) => (
                  <tr key={f.fy}>
                    <th scope="row">{f.fy}</th>
                    <td>{f.status === "read" ? "On record" : f.status === "unreadable" ? "Couldn’t be read" : "Not on record yet"}</td>
                    <td>{f.revenueLakh !== undefined ? `₹${f.revenueLakh} lakh` : "—"}</td>
                    <td>{f.score ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </figcaption>
        </figure>

        <div className="flex flex-col self-start rounded-[20px] ring-1 ring-line">
          <p className="border-b border-line px-5 py-3 text-xs text-ink-3">Latest filing · {S.fy}</p>
          <dl className="divide-y divide-line">
            <div className="px-5 py-4">
              <dt className="text-xs text-ink-3">Revenue</dt>
              <dd className="mt-1 flex flex-wrap items-baseline gap-x-2">
                <span className="tabular text-[24px] font-medium tracking-[-0.03em] text-ink">{S.revenue.display}</span>
                <span className="tabular text-xs font-medium text-pos">▲ {S.revenue.change}</span>
              </dd>
              <dd className="mt-0.5 text-xs text-ink-3">vs {S.revenue.comparedTo}</dd>
            </div>
            <div className="px-5 py-4">
              <dt className="text-xs text-ink-3">Operating profit</dt>
              <dd className="tabular mt-1 text-[24px] font-medium tracking-[-0.03em] text-ink">{S.operatingProfit.display}</dd>
              <dd className="mt-0.5 text-xs text-ink-3">{S.operatingProfit.note}</dd>
            </div>
            <div className="px-5 py-4">
              <dt className="text-xs text-ink-3">Gross margin</dt>
              <dd className="tabular mt-1 text-[24px] font-medium tracking-[-0.03em] text-ink">{S.grossMargin.display}</dd>
              <dd className="mt-0.5 text-xs text-ink-3">{S.grossMargin.note}</dd>
            </div>
            {latest?.score !== undefined ? (
              <div className="px-5 py-4">
                <dt className="text-xs text-ink-3">RFH score</dt>
                <dd className="mt-1 flex items-center justify-between gap-3">
                  <span className="flex flex-col gap-1.5">
                    <ScoreNumber value={latest.score} size="sm" />
                    <HealthBadge tone={health.band} label={bandLabel(health.band)} />
                  </span>
                  {scoreSeries.length > 1 ? (
                    <span className="flex flex-col items-end gap-1" title={`${scoreSeries[0].period} – ${scoreSeries[scoreSeries.length - 1].period}`}>
                      <Sparkline series={scoreSeries} className="w-[96px]" />
                      <span className="tabular text-[10px] leading-none text-ink-3">
                        {scoreSeries.map((p) => p.value).join(" → ")}
                      </span>
                    </span>
                  ) : null}
                </dd>
              </div>
            ) : null}
          </dl>
          <p className="flex items-center gap-1.5 border-t border-line px-5 py-3 text-xs text-ink-3">
            <FileTextIcon className="size-3.5" aria-hidden />
            Source: {S.fy} AOC-4 on MCA
          </p>
        </div>
      </div>
    </Card>
  );
}
