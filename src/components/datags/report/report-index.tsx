/*
  "In this report": the report's vertical index, the same pattern as the KPI page's "On this page".

  Why an index and not tabs: the report is one long read, top to bottom. A sticky index shows where you are and
  what's next without hiding anything, keeps deep links (#rfh-gap-…) working, and lets sections that aren't built
  yet sit in their place in the order, greyed, instead of being tabs that lead nowhere.

    ready  → a numbered link, highlighted by the scroll-spy while you read it; may nest its blocks, which a caret
             collapses. The KPI heading collapses the whole group.
    coming → greyed, not a link, with a clock icon and "Coming soon" written out (never colour alone)

  Desktop (xl): a sticky column left of the report. Narrower: a sticky dropdown, upcoming items disabled.
*/
import { CaretDownIcon, ClockIcon } from "@phosphor-icons/react";
import { useId, useState } from "react";
import { cn } from "@/lib/utils";

export interface ReportIndexItem {
  id: string;
  title: string;
  status: "ready" | "coming";
  children?: { id: string; title: string }[];
}

export interface ReportIndexGroup {
  id: string;
  /** e.g. "KPI RFH" */
  label: string;
  title: string;
  items: ReportIndexItem[];
}

interface Props {
  groups: ReportIndexGroup[];
  activeId: string | undefined;
  onSelect: (id: string) => void;
}

const num = (n: number) => String(n).padStart(2, "0");

export function ReportIndex({ groups, activeId, onSelect }: Props) {
  return (
    <nav aria-labelledby="report-index-title" className="text-sm">
      <p id="report-index-title" className="mb-3 px-3 text-xs font-medium text-ink-3">In this report</p>
      <div className="flex flex-col gap-6">
        {groups.map((g) => (
          <IndexGroup key={g.id} group={g} activeId={activeId} onSelect={onSelect} />
        ))}
      </div>
    </nav>
  );
}

/** One KPI's part of the index. The KPI heading collapses the whole list; a section's caret collapses its blocks. */
function IndexGroup({ group: g, activeId, onSelect }: { group: ReportIndexGroup; activeId: string | undefined; onSelect: (id: string) => void }) {
  const [open, setOpen] = useState(true);
  const [closedItems, setClosedItems] = useState<Set<string>>(() => new Set());
  const listId = useId();
  const toggleItem = (id: string) =>
    setClosedItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  let n = 0;
  return (
    <section aria-label={`${g.label} ${g.title}`}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((v) => !v)}
        className="group/head flex w-full items-start gap-2 rounded-lg px-3 py-1 text-left outline-offset-1 transition-colors hover:bg-ink/[0.03]"
      >
        <span className="min-w-0 flex-1">
          <span className="block text-xs text-ink-3">{g.label}</span>
          <span className="block text-[13px] font-medium text-ink">{g.title}</span>
        </span>
        <CaretDownIcon aria-hidden className={cn("mt-2.5 size-3.5 shrink-0 text-ink-3 transition-transform group-hover/head:text-ink", !open && "-rotate-90")} />
        <span className="sr-only">{open ? "Collapse" : "Expand"}</span>
      </button>
      <ol id={listId} hidden={!open} className="mt-2 flex flex-col gap-0.5 border-l border-line">
        {g.items.map((item) => {
          n += 1;
          if (item.status === "coming") {
            return (
              <li key={item.id} className="flex items-start gap-2.5 py-1.5 pl-3 pr-2 text-[13px] leading-snug text-ink-3">
                <span aria-hidden className="tabular w-5 shrink-0">{num(n)}</span>
                <span className="min-w-0 flex-1">
                  {item.title}
                  <span className="mt-0.5 flex items-center gap-1 text-xs">
                    <ClockIcon aria-hidden className="size-3" />
                    Coming soon
                  </span>
                </span>
              </li>
            );
          }
          const childActive = item.children?.some((c) => c.id === activeId) ?? false;
          const active = activeId === item.id;
          const hasChildren = Boolean(item.children?.length);
          const childrenOpen = !closedItems.has(item.id);
          const childListId = `${listId}-${item.id}`;
          return (
            <li key={item.id} className="relative">
              <IndexLink id={item.id} active={active} parentActive={childActive} onSelect={onSelect} trailingSpace={hasChildren}>
                <span aria-hidden className={cn("tabular w-5 shrink-0", active || childActive ? "text-data" : "text-ink-3")}>{num(n)}</span>
                <span className="min-w-0 flex-1">{item.title}</span>
              </IndexLink>
              {hasChildren ? (
                <>
                  <button
                    type="button"
                    aria-expanded={childrenOpen}
                    aria-controls={childListId}
                    aria-label={`${childrenOpen ? "Collapse" : "Expand"} ${item.title}`}
                    onClick={() => toggleItem(item.id)}
                    className="absolute right-1 top-1 grid size-7 place-items-center rounded-md text-ink-3 outline-offset-1 transition-colors hover:bg-ink/[0.05] hover:text-ink"
                  >
                    <CaretDownIcon aria-hidden className={cn("size-3.5 transition-transform", !childrenOpen && "-rotate-90")} />
                  </button>
                  <ol id={childListId} hidden={!childrenOpen} className="mb-1 mt-0.5 flex flex-col gap-0.5">
                    {item.children!.map((c) => (
                      <li key={c.id}>
                        <IndexLink id={c.id} active={activeId === c.id} level={2} onSelect={onSelect}>
                          {c.title}
                        </IndexLink>
                      </li>
                    ))}
                  </ol>
                </>
              ) : null}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function IndexLink({
  id,
  active,
  parentActive = false,
  level = 1,
  trailingSpace = false,
  onSelect,
  children,
}: {
  id: string;
  active: boolean;
  parentActive?: boolean;
  level?: 1 | 2;
  /** Leave room on the right for a collapse button. */
  trailingSpace?: boolean;
  onSelect: (id: string) => void;
  children: React.ReactNode;
}) {
  return (
    <a
      href={`#${id}`}
      onClick={(e) => {
        e.preventDefault();
        onSelect(id);
      }}
      aria-current={active ? "location" : undefined}
      className={cn(
        "relative flex items-start gap-2.5 rounded-lg py-1.5 text-[13px] leading-snug outline-offset-1 transition-colors",
        trailingSpace ? "pr-9" : "pr-2",
        level === 1 ? "pl-3" : "pl-[42px]",
        active
          ? "bg-data-50 font-medium text-data"
          : parentActive
            ? "font-medium text-ink"
            : level === 1
              ? "font-medium text-ink-2 hover:text-ink"
              : "text-ink-3 hover:text-ink",
      )}
    >
      {active ? <span aria-hidden className="absolute inset-y-1.5 left-0 w-[3px] rounded-r-full bg-data" /> : null}
      {children}
    </a>
  );
}

/** Narrow screens: the same index as a sticky dropdown. Upcoming sections are listed but disabled. */
export function ReportIndexSelect({ groups, activeId, onSelect, className }: Props & { className?: string }) {
  const ready = groups.flatMap((g) => g.items.flatMap((i) => (i.status === "ready" ? [i.id, ...(i.children?.map((c) => c.id) ?? [])] : [])));
  const value = activeId && ready.includes(activeId) ? activeId : ready[0];
  return (
    <div className={cn("flex items-center gap-3 rounded-full border border-line bg-white/90 py-1 pl-4 pr-1 shadow-card backdrop-blur", className)}>
      <label htmlFor="report-index-select" className="shrink-0 text-xs text-ink-3">
        In this report
      </label>
      <div className="relative min-w-0 flex-1">
        <select
          id="report-index-select"
          value={value}
          onChange={(e) => onSelect(e.target.value)}
          className="h-10 w-full cursor-pointer appearance-none truncate rounded-full bg-transparent pl-2 pr-9 text-sm font-medium text-ink outline-offset-1"
        >
          {groups.map((g) => {
            let n = 0;
            return (
              <optgroup key={g.id} label={`${g.label} · ${g.title}`}>
                {g.items.flatMap((item) => {
                  n += 1;
                  if (item.status === "coming") {
                    return [
                      <option key={item.id} value={item.id} disabled>
                        {num(n)} {item.title} (coming soon)
                      </option>,
                    ];
                  }
                  return [
                    <option key={item.id} value={item.id}>
                      {num(n)} {item.title}
                    </option>,
                    ...(item.children ?? []).map((c) => (
                      <option key={c.id} value={c.id}>
                        {" "}
                        {c.title}
                      </option>
                    )),
                  ];
                })}
              </optgroup>
            );
          })}
        </select>
        <CaretDownIcon className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ink-3" aria-hidden />
      </div>
    </div>
  );
}
