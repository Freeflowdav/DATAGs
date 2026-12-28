/*
  What stands behind the Compliance measures.

    MeasureCard        a measure's score, change and findings, then a tile for each metric inside it
    RecordsDialog      opened from a tile: the records, with a tab for each metric. Fixed height, the list scrolls
    ComplianceRecords  one metric's records: filings by status, filings by deadline, board meetings
                       (as dates or a heat map), or attendance

  A form is named once, with its years under it: AOC-4 and MGT-7A are filed every year, so they have several entries.

  Scores are shown; how they're calculated never is. A filing that doesn't apply, isn't due or couldn't be checked is
  grey and says which, so it can't be read as filed.
*/
import { useId, useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Tabs } from "@base-ui/react/tabs";
import {
  ArrowRightIcon,
  CalendarBlankIcon,
  CheckCircleIcon,
  ClockIcon,
  MinusCircleIcon,
  QuestionIcon,
  WarningCircleIcon,
  XIcon,
  type Icon as PhosphorIcon,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { days, fmtDay } from "@/lib/day";
import { addDays, daysBetween, type AssessedFiling, type AssessedMeeting, type BoardYear, type FilingStatus } from "@/lib/compliance";
import { metricAnchor } from "@/config/kpis";
import type { ComplianceRecordsDTO, FindingDTO, MeasureDTO, MetricDTO } from "@/data/mock/kpi-api";
import { Card } from "../primitives";
import { ChangeIndicator, HealthBadge } from "./change";

const FINDING: Record<FindingDTO["tone"], { icon: PhosphorIcon; tone: string; word: string }> = {
  serious: { icon: WarningCircleIcon, tone: "text-neg", word: "Serious" },
  attention: { icon: ClockIcon, tone: "text-warn", word: "Needs attention" },
  good: { icon: CheckCircleIcon, tone: "text-pos", word: "In order" },
  missing: { icon: QuestionIcon, tone: "text-ink-3", word: "Missing data" },
};

export function MeasureCard({ name, measure, metrics = [], wash }: { name: string; measure: MeasureDTO; metrics?: MetricDTO[]; wash?: string }) {
  // Which metric's tab the dialog shows. Kept while it closes, so its content doesn't change on the way out.
  const [tab, setTab] = useState(metrics[0]?.id);
  const [open, setOpen] = useState(false);
  return (
    <Card
      aria-label={`${name} score`}
      className={cn("grid gap-x-10 gap-y-6 p-6 sm:p-8 md:grid-cols-[200px_minmax(0,1fr)]", wash && "corner-wash")}
      style={wash ? ({ "--wash": wash } as React.CSSProperties) : undefined}
    >
      <div>
        <p className="text-sm text-ink-2">Score</p>
        {measure.score === null ? (
          <p className="mt-2 text-[32px] leading-10 tracking-[-0.03em] text-ink-3">—</p>
        ) : (
          <p className="tabular mt-2 text-[44px] leading-none tracking-[-0.03em] text-ink">
            {measure.score}
            <span className="text-sm tracking-normal text-ink-3"> /100</span>
          </p>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
          <HealthBadge tone={measure.health.tone} label={measure.health.label} />
          {measure.change ? <ChangeIndicator change={measure.change} /> : null}
        </div>
      </div>
      <div className="min-w-0">
        <p className="text-sm text-ink-2">What’s behind it</p>
        <ul className="mt-3 flex flex-col gap-3">
          {measure.findings.map((f) => {
            const { icon: Icon, tone, word } = FINDING[f.tone];
            return (
              <li key={f.id} className="flex gap-3 text-[15px] leading-6 text-ink">
                <Icon aria-hidden className={cn("mt-[3px] size-[18px] shrink-0", tone)} />
                <span className="min-w-0 max-w-[64ch]">
                  <span className="sr-only">{word}: </span>
                  {f.text}
                </span>
              </li>
            );
          })}
        </ul>
        {measure.unscored ? <p className="mt-3 max-w-[64ch] text-sm leading-6 text-ink-2">{measure.unscored.next}</p> : null}
        {measure.assumption ? <p className="mt-5 max-w-[72ch] border-t border-line pt-4 text-sm leading-[1.55] text-ink-2">{measure.assumption}</p> : null}
      </div>
      {metrics.length ? (
        <>
          <ul className="grid gap-4 sm:grid-cols-2 md:col-span-2">
            {metrics.map((m) => (
              <li key={m.id} id={metricAnchor(m)} tabIndex={-1} className="scroll-mt-[156px] rounded-[16px] outline-none focus-visible:ring-2 focus-visible:ring-action/40 xl:scroll-mt-[104px]">
                <button
                  type="button"
                  aria-haspopup="dialog"
                  onClick={() => {
                    setTab(m.id);
                    setOpen(true);
                  }}
                  className="group flex h-40 w-full flex-col rounded-[16px] border border-line-2 bg-surface p-5 text-left transition-colors duration-150 hover:border-ink/30"
                >
                  <span className="text-[15px] font-medium leading-5 text-ink">{m.name}</span>
                  <span className="tabular mt-3 text-[28px] leading-8 tracking-[-0.03em] text-ink">{m.value.display}</span>
                  <span className="text-sm leading-5 text-ink-2">{m.value.raw === null ? "No data yet" : m.value.note}</span>
                  <span className="mt-auto inline-flex items-center gap-1 text-sm font-medium leading-5 text-ink underline decoration-line-2 underline-offset-[5px] group-hover:decoration-ink">
                    View details
                    <ArrowRightIcon aria-hidden className="size-3.5" />
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <RecordsDialog name={name} metrics={metrics} tab={tab} onTab={setTab} open={open} onOpenChange={setOpen} />
        </>
      ) : null}
    </Card>
  );
}

function RecordsDialog({ name, metrics, tab, onTab, open, onOpenChange }: { name: string; metrics: MetricDTO[]; tab?: string; onTab: (id: string) => void; open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[80] bg-[#121118]/30 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-[80] flex h-[min(640px,calc(100dvh-32px))] w-[min(760px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[20px] border border-line bg-surface shadow-float outline-none transition-opacity duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none">
          <Tabs.Root value={tab} onValueChange={(v) => onTab(String(v))} className="flex min-h-0 flex-1 flex-col">
            <div className="flex items-center justify-between gap-4 px-5 pt-4 sm:px-6">
              <Dialog.Title className="text-xl font-medium leading-7 text-ink">{name}</Dialog.Title>
              <Dialog.Close aria-label="Close" className="-mr-2 grid size-10 shrink-0 place-items-center rounded-[10px] text-ink-2 transition-colors duration-150 hover:bg-ink/[0.05] hover:text-ink">
                <XIcon aria-hidden className="size-5" />
              </Dialog.Close>
            </div>
            <Tabs.List className="mt-1 flex shrink-0 gap-6 border-b border-line px-5 sm:px-6">
              {metrics.map((m) => (
                <Tabs.Tab
                  key={m.id}
                  value={m.id}
                  className="-mb-px h-11 border-b-2 border-transparent text-sm font-medium text-ink-2 transition-colors duration-150 hover:text-ink data-active:border-action data-active:text-ink"
                >
                  {m.name}
                </Tabs.Tab>
              ))}
            </Tabs.List>
            {metrics.map((m) => (
              <Tabs.Panel key={m.id} value={m.id} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-6 pt-5 focus-visible:-outline-offset-2 sm:px-6">
                {/* The answer first, then what it counts, then the records. */}
                {m.value.raw === null ? null : (
                  <p className="tabular flex flex-wrap items-baseline gap-x-2">
                    <span className="text-[28px] leading-8 tracking-[-0.02em] text-ink">{m.value.display}</span>
                    <span className="text-[15px] leading-5 text-ink">{m.value.note}</span>
                  </p>
                )}
                <p className="mb-8 mt-1 max-w-[68ch] text-[13px] leading-5 text-ink-2">{m.definition}</p>
                {m.unavailableReason ? <p className="mb-5 max-w-[68ch] text-sm leading-[1.55] text-ink">{m.unavailableReason}</p> : null}
                {m.records ? <ComplianceRecords records={m.records} /> : null}
              </Tabs.Panel>
            ))}
          </Tabs.Root>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/*
  Type in the records, largest to smallest: 15px medium for what a block is about, 14px for a line in it and its
  status, 13px for section labels, form codes and dates. Only something late, missing or failed colours its words;
  when all is well just the icon is green.
*/
const ROW = "grid grid-cols-1 gap-x-6 gap-y-2 py-3 sm:grid-cols-[minmax(0,1fr)_280px]";
const META = "tabular text-[13px] leading-5 text-ink-2";
/** Lines text up with a status label: past its 18px icon and 8px gap. */
const UNDER_STATUS = "pl-[26px]";

const STATUS: Record<FilingStatus, { icon: PhosphorIcon; iconTone: string; tone: string; label: (f: AssessedFiling) => string }> = {
  overdue: { icon: WarningCircleIcon, iconTone: "text-neg", tone: "font-medium text-neg", label: (f) => `Not filed, ${days(f.daysLate!)} overdue` },
  late: { icon: ClockIcon, iconTone: "text-warn", tone: "text-warn", label: (f) => `Filed ${days(f.daysLate!)} late` },
  on_time: { icon: CheckCircleIcon, iconTone: "text-pos", tone: "text-ink", label: () => "Filed on time" },
  not_due: { icon: CalendarBlankIcon, iconTone: "text-ink-3", tone: "text-ink-2", label: () => "Not due yet" },
  not_applicable: { icon: MinusCircleIcon, iconTone: "text-ink-3", tone: "text-ink-2", label: () => "Doesn’t apply" },
  unconfirmed: { icon: QuestionIcon, iconTone: "text-ink-3", tone: "text-ink-2", label: () => "Not assessed yet" },
  unavailable: { icon: QuestionIcon, iconTone: "text-ink-3", tone: "text-ink-2", label: () => "Couldn’t be checked" },
};

function StatusLine({ icon: Icon, iconTone, tone, children }: { icon: PhosphorIcon; iconTone: string; tone: string; children: React.ReactNode }) {
  return (
    <p className={cn("tabular flex items-start gap-2 text-sm leading-5", tone)}>
      <Icon aria-hidden className={cn("mt-px size-[18px] shrink-0", iconTone)} />
      <span>{children}</span>
    </p>
  );
}

function filingDates(f: AssessedFiling) {
  if (!f.dueOn) return f.reason ?? "Deadline not known";
  // Each date stays whole when the line has to wrap.
  return (
    <>
      <span className="whitespace-nowrap">Due {fmtDay(f.dueOn)}{f.filedOn ? "," : null}</span>
      {f.filedOn ? " " : null}
      {f.filedOn ? <span className="whitespace-nowrap">filed {fmtDay(f.filedOn)}</span> : null}
    </>
  );
}

/** A filing's status with its dates under it. `early` says how many days ahead of the deadline it was filed. */
function FilingStatusCell({ filing: f, early }: { filing: AssessedFiling; early?: number }) {
  const { label, ...look } = STATUS[f.status];
  return (
    <div className="min-w-0">
      <StatusLine {...look}>{early ? `Filed ${days(early)} early` : label(f)}</StatusLine>
      <p className={cn(META, UNDER_STATUS)}>{filingDates(f)}</p>
    </div>
  );
}

/** Filings under their form, so each form is named once. Forms and years keep the order they come in. */
function byForm(filings: AssessedFiling[]) {
  const groups = new Map<string, AssessedFiling[]>();
  for (const f of filings) groups.set(f.kind, [...(groups.get(f.kind) ?? []), f]);
  return [...groups.values()];
}

/** Where a form stands, most pressing first. Statuses within a section are in order too. */
const SECTIONS: { label: string; statuses: FilingStatus[] }[] = [
  { label: "Needs attention", statuses: ["overdue", "unavailable"] },
  { label: "Filed", statuses: ["late", "on_time"] },
  { label: "Not counted", statuses: ["not_due", "unconfirmed", "not_applicable"] },
];
const ORDER = SECTIONS.flatMap((x) => x.statuses);

/** One row per form, in the section its most pressing filing belongs to. A year still to come is a line under it. */
function FormStatusList({ filings }: { filings: AssessedFiling[] }) {
  const forms = byForm([...filings].sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status)));
  return (
    <div className="flex flex-col gap-8">
      {SECTIONS.map(({ label, statuses }) => {
        const rows = forms.filter((g) => statuses.includes(g[0]!.status));
        if (!rows.length) return null;
        return (
          <section key={label}>
            <h3 className="border-b border-line pb-2 text-[13px] font-normal leading-5 text-ink-2">{label}</h3>
            <ul className="divide-y divide-line">
              {rows.map(([f, ...others]) => (
                <li key={f!.kind} data-filing={f!.status} className={ROW}>
                  <div className="min-w-0">
                    <h4 className="text-[15px] font-medium leading-5 text-ink">{f!.name}</h4>
                    <p className={META}>{[f!.form, f!.about].filter(Boolean).join(" · ")}</p>
                  </div>
                  <div className="min-w-0">
                    <FilingStatusCell filing={f!} />
                    {others.map((o) => (
                      <p key={o.id} data-filing={o.status} className={cn(META, UNDER_STATUS)}>
                        {o.status === "not_due" ? `Next: ${o.about}, due ${fmtDay(o.dueOn!)}` : `${o.about}: ${STATUS[o.status].label(o)}`}
                      </p>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

/** A block of dated lines under one title: a form's years, or a year's meetings. */
function Block({ title, meta, aside, children }: { title: string; meta?: string; aside?: React.ReactNode; children: React.ReactNode }) {
  return (
    <li>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line pb-2">
        <h4 className="tabular text-[15px] font-medium leading-5 text-ink">
          {title}
          {meta ? <span className="ml-2 text-[13px] font-normal text-ink-2">{meta}</span> : null}
        </h4>
        {aside ? <div className={META}>{aside}</div> : null}
      </div>
      {children}
    </li>
  );
}

/** Days from the deadline to the filing, or to the assessment when it's still not filed. Negative is early. */
const offset = (f: AssessedFiling) => (f.filedOn && f.dueOn ? daysBetween(f.dueOn, f.filedOn) : (f.daysLate ?? 0));

const HISTORY = "sm:grid-cols-[120px_minmax(0,1fr)_272px] sm:gap-x-5";
const MARK: Partial<Record<FilingStatus, { stem: string; dot: string }>> = {
  overdue: { stem: "border-dashed border-neg", dot: "border-2 border-neg bg-surface" },
  late: { stem: "border-warn", dot: "bg-warn" },
};
const ON_TIME = { stem: "border-line-2", dot: "bg-pos" };

/**
 * One filing on the delay graph: a line from the deadline to the day it was filed, early to the left and late to the
 * right. Still not filed is a dashed line to an open dot. The row's own text says the same, so this is hidden from
 * screen readers.
 */
function DelayMark({ filing, reach }: { filing: AssessedFiling; reach: number }) {
  const at = offset(filing);
  const x = 50 + (at / reach) * 50;
  const { stem, dot } = MARK[filing.status] ?? ON_TIME;
  return (
    <div aria-hidden data-delay={at} className="relative order-last mx-1.5 h-8 sm:order-none sm:h-auto">
      <span className="absolute inset-y-0 left-1/2 right-0 bg-ink/[0.03]" />
      {[0, 25, 75, 100].map((g) => (
        <span key={g} className="absolute inset-y-0 w-px bg-line" style={{ left: `${g}%` }} />
      ))}
      <span className="absolute inset-y-0 left-1/2 w-px bg-ink-3" />
      <span className={cn("absolute top-1/2 -mt-px border-t-2", stem)} style={{ left: `${Math.min(50, x)}%`, width: `${Math.abs(x - 50)}%` }} />
      <span className={cn("absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-surface", dot)} style={{ left: `${x}%` }} />
    </div>
  );
}

/** Every filing that has fallen due, under its form, each form with its own delay graph. All share one scale. */
function FilingHistory({ filings }: { filings: AssessedFiling[] }) {
  // The furthest filing from its deadline, up to the next ten days.
  const reach = Math.max(10, Math.ceil(Math.max(...filings.map((f) => Math.abs(offset(f)))) / 10) * 10);
  return (
    <ul className="flex flex-col gap-8">
      {byForm(filings).map((group) => (
        <Block
          key={group[0]!.kind}
          title={group[0]!.name}
          meta={group[0]!.form ?? undefined}
          aside={group.length > 1 ? `${group.filter((f) => f.status === "on_time").length} of ${group.length} on time` : undefined}
        >
          <ul>
            {group.map((f) => (
              <li key={f.id} data-filing={f.status} className={cn("grid grid-cols-1 gap-y-2 border-b border-line py-3 sm:border-0 sm:py-0", HISTORY)}>
                <p className="tabular text-sm leading-5 text-ink sm:py-3">{f.about}</p>
                <DelayMark filing={f} reach={reach} />
                <div className="sm:py-3">
                  <FilingStatusCell filing={f} early={f.status === "on_time" ? -offset(f) : undefined} />
                </div>
              </li>
            ))}
          </ul>
          <div aria-hidden className={cn("grid", HISTORY)}>
            <p className="tabular mx-1.5 flex justify-between border-t border-line pt-1 text-xs leading-4 text-ink-2 sm:col-start-2">
              <span className="flex-1">{reach} days early</span>
              <span>Deadline</span>
              <span className="flex-1 text-right">{reach} days late</span>
            </p>
          </div>
        </Block>
      ))}
    </ul>
  );
}

function Check({ ok, minor, children }: { ok: boolean; /** Amber rather than red when it isn’t met. */ minor?: boolean; children: React.ReactNode }) {
  if (ok) return <StatusLine icon={CheckCircleIcon} iconTone="text-pos" tone="text-ink">{children}</StatusLine>;
  if (minor) return <StatusLine icon={ClockIcon} iconTone="text-warn" tone="text-warn">{children}</StatusLine>;
  return <StatusLine icon={WarningCircleIcon} iconTone="text-neg" tone="font-medium text-neg">{children}</StatusLine>;
}

const iso = (year: number, month: number, day: number) => new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Heat map shades, one hue: darkest when every director came, lighter when some didn't, faint for the days between. */
const HEAT = { full: "bg-action", partial: "bg-action/55", between: "bg-action/15 dark:bg-action/30", none: "bg-ink/[0.05]" };

/** The quarters of a calendar year, which is what the board meeting check runs on, not the April to March fiscal year. */
const QUARTERS = [0, 1, 2, 3].map((q) => ({ name: `Q${q + 1}`, months: `${MONTHS[q * 3]} to ${MONTHS[q * 3 + 2]}` }));
const quarterOf = (date: string) => Math.floor((Number(date.slice(5, 7)) - 1) / 3);

/**
 * Half a year as a calendar heat map: a column for each week, Monday at the top, a square for each day, with its two
 * quarters named over the months. The dates and attendance are in the text around it, so it's hidden from screen readers.
 */
function HalfYearHeatMap({ year, half }: { year: BoardYear; half: 1 | 2 }) {
  const from = half === 1 ? 0 : 6;
  const first = new Date(Date.UTC(year.year, from, 1));
  const lead = (first.getUTCDay() + 6) % 7;
  const total = Math.round((Date.UTC(year.year, from + 6, 1) - first.getTime()) / 86_400_000);
  const week = (i: number) => Math.floor((i + lead) / 7) + 1;
  const columns = { gridTemplateColumns: `repeat(${week(total - 1)}, minmax(0, 1fr))` };
  // The same two meetings the time between is counted from: the first of one half and the last of the other.
  const start = year.meetings.filter((m) => m.half === 1).map((m) => m.date).sort()[0];
  const end = year.meetings.filter((m) => m.half === 2).map((m) => m.date).sort().at(-1);
  return (
    <div aria-hidden className="mt-3">
      <div className="mb-1 grid gap-0.5 text-xs leading-4 text-ink" style={columns}>
        {[0, 3].map((m) => {
          const i = Math.round((Date.UTC(year.year, from + m, 1) - first.getTime()) / 86_400_000);
          return (
            <span key={m} className={cn("border-b border-line-2 pb-1", !m && "mr-1")} style={{ gridColumn: m ? `${week(i)} / -1` : `1 / ${week(Math.round((Date.UTC(year.year, from + 3, 1) - first.getTime()) / 86_400_000))}` }}>
              {QUARTERS[(from + m) / 3]!.name}
            </span>
          );
        })}
      </div>
      <div className="grid gap-0.5 text-xs leading-4 text-ink-2" style={columns}>
        {MONTHS.slice(from, from + 6).map((name, m) => {
          const i = Math.round((Date.UTC(year.year, from + m, 1) - first.getTime()) / 86_400_000);
          return <span key={name} style={{ gridColumn: `${week(i)} / span 4`, gridRow: 1 }}>{name}</span>;
        })}
      </div>
      <div className="mt-1 grid gap-0.5" style={columns}>
        {Array.from({ length: total }, (_, i) => {
          const date = iso(year.year, from, i + 1);
          const met = year.meetings.find((m) => m.date === date);
          const heat = met ? (met.absent.length ? "partial" : "full") : start && end && date > start && date < end ? "between" : "none";
          return (
            <span
              key={date}
              data-heat={heat}
              title={met ? `${fmtDay(date)}: ${met.present.length} of ${met.directors.length} directors attended` : undefined}
              className={cn("aspect-square rounded-[2px]", HEAT[heat])}
              style={{ gridColumn: week(i), gridRow: ((i + lead) % 7) + 1 }}
            />
          );
        })}
      </div>
    </div>
  );
}

const MEETING_VIEWS = [
  { value: "dates", label: "Dates" },
  { value: "heat", label: "Heat map" },
] as const;
type MeetingView = (typeof MEETING_VIEWS)[number]["value"];
/** The view last chosen, kept while the app is open so closing the window doesn't undo it. */
let lastView: MeetingView = "dates";

/** Native radios, so arrow keys move the choice. */
function ViewSwitch({ view, onView }: { view: MeetingView; onView: (view: MeetingView) => void }) {
  const name = useId();
  return (
    <div role="radiogroup" aria-label="Show board meetings as" className="flex shrink-0 gap-0.5 rounded-[10px] bg-ink/[0.05] p-0.5">
      {MEETING_VIEWS.map(({ value, label }) => (
        <label
          key={value}
          className={cn(
            "grid h-9 cursor-pointer place-items-center rounded-lg px-3 text-[13px] font-medium transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-action",
            view === value ? "bg-surface text-ink shadow-[0_1px_2px_rgb(18_17_24/0.08)] dark:bg-ink/[0.14] dark:shadow-none" : "text-ink-2 hover:text-ink",
          )}
        >
          <input type="radio" name={name} value={value} checked={view === value} onChange={() => onView(value)} className="sr-only" />
          {label}
        </label>
      ))}
    </div>
  );
}

/** A meeting in the Dates view: its day, then how many directors came. */
function MeetingDate({ meeting: m }: { meeting: AssessedMeeting }) {
  return (
    <div data-meeting={m.date} className="mt-1">
      <p className="tabular text-[15px] font-medium leading-6 text-ink">{fmtDay(m.date)}</p>
      <p className={cn("tabular text-[13px] leading-5", m.quorate ? "text-ink-2" : "font-medium text-neg")}>
        {m.present.length} of {m.directors.length} directors
      </p>
    </div>
  );
}

/** Half a year as its two quarters, each with the meetings held in it. The line over a quarter with one is filled. */
function HalfYearDates({ year, half }: { year: BoardYear; half: 1 | 2 }) {
  return (
    <ul className="grid grid-cols-2 gap-3">
      {QUARTERS.slice((half - 1) * 2, half * 2).map((q, i) => {
        const held = year.meetings.filter((m) => quarterOf(m.date) === (half - 1) * 2 + i);
        return (
          <li key={q.name} data-quarter={q.name} className={cn("border-t-2 pt-2", held.length ? "border-action" : "border-line-2")}>
            <p className={META}>
              <span className="font-medium text-ink">{q.name}</span> {q.months}
            </p>
            {held.length ? held.map((m) => <MeetingDate key={m.id} meeting={m} />) : <p className="mt-1 text-sm leading-6 text-ink-2">No meeting</p>}
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Board meetings by year, in one of two views. Dates answers "did we meet, and who came"; Heat map shows how the
 * meetings were spread. Both keep the year's result at the top, and a year that fell short says what would have met it.
 */
export function MeetingYears({ years, minGapDays, start = lastView }: { years: BoardYear[]; minGapDays: number; start?: MeetingView }) {
  const [view, setView] = useState<MeetingView>(start);
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        {view === "dates" ? (
          <p className={META}>Quarters follow the calendar year</p>
        ) : (
          <ul className={cn(META, "flex flex-wrap gap-x-5 gap-y-1")}>
            {([["full", "Every director came"], ["partial", "Someone was absent"], ["between", "Days between meetings"]] as const).map(([heat, label]) => (
              <li key={heat} className="flex items-center gap-2">
                <span aria-hidden className={cn("size-3 rounded-[2px]", HEAT[heat])} />
                {label}
              </li>
            ))}
          </ul>
        )}
        <ViewSwitch
          view={view}
          onView={(v) => {
            lastView = v;
            setView(v);
          }}
        />
      </div>
      <ul className="flex flex-col gap-8">
        {years.map((y) => {
          const first = y.meetings.find((m) => m.half === 1);
          return (
            <Block
              key={y.year}
              title={String(y.year)}
              meta={`${y.meetings.length} ${y.meetings.length === 1 ? "meeting" : "meetings"}`}
              aside={y.gapDays === null ? <Check ok={false}>Needs a meeting in each half</Check> : <Check ok={y.spacedOut} minor>{days(y.gapDays)} apart{y.spacedOut ? null : `, at least ${minGapDays} expected`}</Check>}
            >
              <div className="grid gap-x-3 gap-y-5 pt-3 sm:grid-cols-2">
                {(["January to June", "July to December"] as const).map((label, i) => {
                  const half = i === 0 ? 1 : 2;
                  const held = y.meetings.filter((m) => m.half === half);
                  return (
                    <div key={label} className={cn("min-w-0", view === "heat" && (half === 1 ? "sm:pr-1.5" : "sm:pl-1.5"))}>
                      {view === "dates" ? (
                        <>
                          <p className="sr-only">{label}</p>
                          <HalfYearDates year={y} half={half} />
                        </>
                      ) : (
                        <>
                          <p className={META}>{label}</p>
                          <div className="mt-1">{held.length ? held.map((m) => <Check key={m.id} ok>{fmtDay(m.date)}</Check>) : <Check ok={false}>No meeting</Check>}</div>
                          <HalfYearHeatMap year={y} half={half} />
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
              {y.gapDays !== null && !y.spacedOut && first ? (
                <p className="mt-4 text-sm leading-5 text-ink">
                  A second meeting on or after <span className="tabular whitespace-nowrap">{fmtDay(addDays(first.date, minGapDays))}</span> would have been far enough apart
                </p>
              ) : null}
            </Block>
          );
        })}
      </ul>
    </>
  );
}

function Attendance({ years, minDirectors }: { years: BoardYear[]; minDirectors: number }) {
  return (
    <ul className="flex flex-col gap-8">
      {years.map((y) => (
        <Block key={y.year} title={String(y.year)}>
          <ul className="divide-y divide-line">
            {y.meetings.length ? null : <li className="py-3 text-sm leading-5 text-ink-2">No board meeting recorded</li>}
            {y.meetings.map((m) => (
              <li key={m.id} className={ROW}>
                <div className="min-w-0">
                  <p className="tabular text-sm leading-5 text-ink">{fmtDay(m.date)}</p>
                  {m.present.length ? <p className={META}>Attended: {m.present.join(", ")}</p> : null}
                  {m.absent.length ? <p className={cn(META, "text-ink")}>Absent: {m.absent.join(", ")}</p> : null}
                </div>
                <div className="min-w-0">
                  <Check ok={m.quorate}>
                    {m.present.length} of {m.directors.length} attended
                  </Check>
                  {m.quorate ? null : <p className={cn(META, UNDER_STATUS)}>At least {minDirectors} needed</p>}
                </div>
              </li>
            ))}
          </ul>
        </Block>
      ))}
    </ul>
  );
}

export function ComplianceRecords({ records }: { records: ComplianceRecordsDTO }) {
  if (records.view === "status") return <FormStatusList filings={records.filings} />;
  if (records.view === "timing") return <FilingHistory filings={records.filings} />;
  if (!records.years.length) return null;
  if (records.view === "meetings") return <MeetingYears years={records.years} minGapDays={records.minGapDays} />;
  return <Attendance years={records.years} minDirectors={records.minDirectors} />;
}
