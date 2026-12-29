import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { signOut } from "@/lib/session";
import { useThemeChoice, type ThemeChoice } from "@/lib/theme";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { AngleIcon, BuildingsIcon, CaretDownIcon, CircleHalfIcon, ClockClockwiseIcon, DesktopIcon, FileTextIcon, MoonIcon, PlayCircleIcon, QuestionIcon, SidebarSimpleIcon, SignOutIcon, SparkleIcon, StackIcon, SunIcon, XIcon, type Icon as PhosphorIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { company } from "@/data/overview";
import { COMING_SOON_KPIS, KPIS, kpiPath, type Kpi } from "@/config/kpis";
import { FOUNDERS } from "@/data/mock/talent";
import { CompanyMonogram } from "./company/monogram";
import { startTour } from "@/lib/tour";
import { useNewLook } from "@/lib/new-look";
import { getKpiDetail } from "@/data/mock/kpi-api";
import { KpiBranches } from "@/components/new-look/kpi-branches";

import datagsLogo from "@/assets/datags-logo.png";
import datagsLogoDark from "@/assets/datags-logo-dark.png";

/* ---------- Structure ---------- */

type IconSpec = PhosphorIcon;

interface LinkEntry {
  /** "ask" is the chatbot, drawn as the violet-to-rose pill; every other page is a plain "link" row. */
  kind: "link" | "ask";
  key: string;
  label: string;
  to: string;
  icon: IconSpec;
}
type NavEntry = LinkEntry | { kind: "kpis" };

/** Sidebar order. "kpis" is the collapsible KPI group, built from the KPI registry. */
const NAV: NavEntry[] = [
  { kind: "ask", key: "ask-me", label: "Ask me", to: "/ask-me", icon: SparkleIcon },
  { kind: "kpis" },
  { kind: "link", key: "metrics", label: "Metrics", to: "/metrics", icon: AngleIcon },
  { kind: "link", key: "assessments", label: "Assessments", to: "/assessments", icon: ClockClockwiseIcon },
  { kind: "link", key: "company", label: "Company", to: "/company", icon: BuildingsIcon },
  { kind: "link", key: "report", label: "Report", to: "/report", icon: FileTextIcon },
];

const KPIS_ICON: IconSpec = StackIcon;

const COLLAPSED = 72;
const EXPANDED = 256;
const SPRING = { type: "spring", stiffness: 420, damping: 38, mass: 0.9 } as const;
const DISCLOSE = { duration: 0.22, ease: [0.16, 1, 0.3, 1] } as const;

/* States, quiet on the glass rail:
   default — ink-2 icon and label, no surface
   hover   — a light frost behind the row, ink text
   active  — a solid white surface with a hairline edge and soft shadow, a violet bar at the left,
             the icon in violet (outlined, like every other state) and the label in ink, medium weight
   parent of the active page (KPIs while its list is open) — label in ink, icon in violet, no surface */
const ACTIVE_BG =
  "bg-raise shadow-[inset_0_0_0_1px_rgb(18_17_24/0.06),0_1px_2px_rgb(18_17_24/0.05),0_4px_12px_-6px_rgb(18_17_24/0.07)] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.07),0_1px_2px_rgb(0_0_0/0.3)]";
const HOVER_BG = "hover:bg-raise/55";

const isActiveLink = (entry: LinkEntry, pathname: string) =>
  pathname === entry.to || pathname.startsWith(`${entry.to}/`);

/* ---------- Icons and logo ---------- */

function NavIcon({ icon: Icon, active = false }: { icon: PhosphorIcon; active?: boolean }) {
  return <Icon className={cn("size-5 shrink-0", active && "text-action")} weight="regular" aria-hidden />;
}

/* The supplied DATAGs logo with its empty margin trimmed (1428×386, transparent), so `height` is the height you see.
   The mark occupies x 0–462, the wordmark x 564 onward. */
const LOGO_RATIO = 1428 / 386;
const MARK_RATIO = 462 / 386;

/**
 * The logo exactly as supplied, on no background. `full={false}` shows only the mark by
 * clipping the same image (never redrawn or recoloured); the width animates between the two.
 * The dark theme swaps in datags-logo-dark.png: the same pixels with the navy wordmark turned to the dark ink
 * (#f1f0f6), since navy would vanish on the dark rail.
 */
export function Logo({ height = 34, full = true, className }: { height?: number; full?: boolean; className?: string }) {
  return (
    <motion.span
      initial={false}
      animate={{ width: height * (full ? LOGO_RATIO : MARK_RATIO) }}
      transition={SPRING}
      className={cn("block shrink-0 overflow-hidden", className)}
      style={{ height }}
    >
      <img
        src={datagsLogo}
        alt="DATAGs"
        draggable={false}
        className="block max-w-none select-none dark:hidden"
        style={{ height, width: height * LOGO_RATIO }}
      />
      <img
        src={datagsLogoDark}
        alt="DATAGs"
        draggable={false}
        className="hidden max-w-none select-none dark:block"
        style={{ height, width: height * LOGO_RATIO }}
      />
    </motion.span>
  );
}

/* ---------- Building blocks ---------- */

function Label({ show, children, className }: { show: boolean; children: ReactNode; className?: string }) {
  return (
    <motion.span
      initial={false}
      animate={{ opacity: show ? 1 : 0, x: show ? 0 : -6 }}
      transition={{ duration: show ? 0.22 : 0.12, delay: show ? 0.06 : 0, ease: [0.16, 1, 0.3, 1] }}
      className={cn("min-w-0 truncate whitespace-nowrap text-sm", !show && "pointer-events-none", className)}
      aria-hidden={!show}
    >
      {children}
    </motion.span>
  );
}

function AccentBar() {
  return <span aria-hidden className="absolute inset-y-2.5 left-0 w-[3px] rounded-r-full bg-action" />;
}

export function SoonPill() {
  return (
    <span className="ml-auto shrink-0 rounded-full border border-dashed border-line-2 px-2 py-px text-[11px] font-medium tracking-[0.02em] text-ink-3">
      Soon<span className="sr-only">, coming soon</span>
    </span>
  );
}

/** One line for every KPI that isn't live yet, instead of a row each. */
export function MoreComing({ className }: { className?: string }) {
  const n = COMING_SOON_KPIS.length;
  if (!n) return null;
  return <p className={cn("text-[13px] text-ink-3", className)}>{n} more coming</p>;
}

/**
 * Every top-level row: 44px tall with 12px around the 20px icon, so in the collapsed 72px rail each row is a
 * 44 × 44 square (1 border + 13 + 44 + 13 + 1). Expanded, the row widens to the right and the icon stays put.
 */
const ROW = "group relative flex h-11 w-full shrink-0 items-center gap-3 rounded-[12px] px-3 text-left outline-offset-2 transition-colors duration-150";

/** Top-level row: icon, label, tooltip while collapsed, highlighted background + accent bar when active. */
function TopItem({
  expanded,
  entry,
  active,
  layoutScope,
  onNavigate,
}: {
  expanded: boolean;
  entry: LinkEntry;
  active: boolean;
  layoutScope: string;
  onNavigate?: () => void;
}) {
  return (
    <NavLink
      to={entry.to}
      end={false}
      onClick={onNavigate}
      aria-label={expanded ? undefined : entry.label}
      aria-current={active ? "page" : undefined}
      className={cn(ROW, active ? "font-medium text-ink" : cn("text-ink-2 hover:text-ink", HOVER_BG))}
    >
      {active ? <motion.span layoutId={`${layoutScope}-active`} transition={SPRING} aria-hidden className={cn("absolute inset-0 rounded-[12px]", ACTIVE_BG)} /> : null}
      {active ? <AccentBar /> : null}
      <span className="relative flex min-w-0 flex-1 items-center gap-3">
        <NavIcon icon={entry.icon} active={active} />
        <Label show={expanded}>{entry.label}</Label>
      </span>
    </NavLink>
  );
}

/**
 * "Ask me", the chatbot, after the "ask ai" reference: a violet-to-rose pill (the ask-pill utility, all from the colour tokens) with a white sparkle, a glossy top edge and a soft
 * glow under it, so the assistant reads as something you talk to rather than one more page. Collapsed, the same pill
 * is a 44px circle. Selected, a pale violet halo (data-100) rings it in place of the white surface and violet bar of other rows.
 */
function AskItem({
  expanded,
  entry,
  active,
  onNavigate,
}: {
  expanded: boolean;
  entry: LinkEntry;
  active: boolean;
  onNavigate?: () => void;
}) {
  return (
    <NavLink
      to={entry.to}
      onClick={onNavigate}
      aria-label={expanded ? undefined : entry.label}
      aria-current={active ? "page" : undefined}
      className={cn(ROW, "rounded-full font-medium text-white transition-transform active:scale-[0.98]")}
    >
      {active ? <span aria-hidden className="absolute -inset-[3px] rounded-full bg-action-100" /> : null}
      <span aria-hidden className="ask-pill absolute inset-0 rounded-full transition-[filter] duration-150 group-hover:brightness-[1.07]" />
      <span className="relative flex min-w-0 flex-1 items-center gap-3">
        <entry.icon weight="fill" className="size-5 shrink-0 drop-shadow-xs drop-shadow-data-800/40" aria-hidden />
        <Label show={expanded}>{entry.label}</Label>
      </span>
    </NavLink>
  );
}

/** One KPI under the KPIs row. */
function KpiLink({ to, name, active, onNavigate }: { to: string; name: string; active: boolean; onNavigate?: () => void }) {
  return (
    <li>
      <NavLink
        to={to}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={cn(
          "relative flex min-h-9 w-full items-center gap-2 rounded-[10px] px-3 py-1.5 text-[13px] outline-offset-1 transition-colors",
          active ? cn("font-medium text-ink", ACTIVE_BG) : cn("text-ink-2 hover:text-ink", HOVER_BG),
        )}
      >
        {active ? <span aria-hidden className="absolute inset-y-1.5 left-0 w-[3px] rounded-r-full bg-action" /> : null}
        <span className="truncate">{name}</span>
      </NavLink>
    </li>
  );
}

/** The collapsible KPIs group. Expanded by default; shown as active when one of its KPIs is. */
function KpiGroup({
  expanded,
  pathname,
  groupOpen,
  onToggle,
  idPrefix,
  onNavigate,
}: {
  expanded: boolean;
  pathname: string;
  groupOpen: boolean;
  onToggle: () => void;
  idPrefix: string;
  onNavigate?: () => void;
}) {
  const listId = `${idPrefix}-kpis`;
  const newLook = useNewLook();
  const childActive = (kpi: Kpi) => pathname === kpiPath(kpi) || pathname.startsWith(`${kpiPath(kpi)}/`);
  const parentActive = KPIS.some((k) => k.enabled && childActive(k));
  const showList = expanded && groupOpen;
  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={showList}
        aria-controls={listId}
        aria-label={expanded ? undefined : "KPIs"}
        className={cn(ROW, parentActive ? "font-medium text-ink" : "text-ink-2 hover:text-ink", !(parentActive && !showList) && HOVER_BG)}
      >
        {/* With its list closed (or the rail collapsed) the KPIs row is the only marker, so it takes the full active state. */}
        {parentActive && !showList ? <span aria-hidden className={cn("absolute inset-0 rounded-[12px]", ACTIVE_BG)} /> : null}
        {parentActive && !showList ? <AccentBar /> : null}
        <span className="relative flex min-w-0 flex-1 items-center gap-3">
          <NavIcon icon={KPIS_ICON} active={parentActive} />
          <Label show={expanded}>KPIs</Label>
        </span>
        <motion.span
          initial={false}
          animate={{ rotate: showList ? 180 : 0, opacity: expanded ? 1 : 0 }}
          transition={DISCLOSE}
          className="relative grid shrink-0 place-items-center text-ink-3"
        >
          <CaretDownIcon className="size-4" aria-hidden />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {showList ? (
          <motion.div
            id={listId}
            key={listId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={DISCLOSE}
            className="overflow-hidden"
          >
            {newLook ? (
              <>
                <KpiBranches
                  kpis={KPIS.filter((k) => k.enabled).map((k) => {
                    const headline = getKpiDetail(k.id)?.data.headline;
                    return { id: k.id, name: k.name, to: kpiPath(k), active: childActive(k), score: headline?.value.display, change: headline?.change };
                  })}
                  onNavigate={onNavigate}
                />
                <MoreComing className="ml-9 px-2 py-1.5" />
              </>
            ) : (
            <ul className="ml-[21px] flex flex-col gap-1 border-l border-ink/[0.08] py-1 pl-2">
              {(KPIS.filter((k) => k.enabled)).map((kpi) => {
                if (!kpi.enabled) {
                  return (
                    <li key={kpi.id}>
                      <span
                        aria-disabled="true"
                        className="flex min-h-9 w-full cursor-not-allowed items-center gap-2 rounded-[10px] px-3 py-1.5 text-[13px] text-ink-3"
                      >
                        <span className="truncate">{kpi.name}</span>
                        <SoonPill />
                      </span>
                    </li>
                  );
                }
                return <KpiLink key={kpi.id} to={kpiPath(kpi)} name={kpi.name} active={childActive(kpi)} onNavigate={onNavigate} />;
              })}
              <li>
                  <MoreComing className="px-3 py-1.5" />
                </li>
            </ul>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

const THEMES: { value: ThemeChoice; label: string; icon: PhosphorIcon }[] = [
  { value: "light", label: "Light", icon: SunIcon },
  { value: "dark", label: "Dark", icon: MoonIcon },
  { value: "system", label: "Match system", icon: DesktopIcon },
];

/**
 * The colour theme, in the nav footer. Expanded, the row holds a three-way switch (Light, Dark, Match system) built
 * from native radios, so arrow keys move the choice. Collapsed, the row is one 44px icon that opens the rail, the
 * same way the KPIs row does, rather than a menu that would hang off a 72px rail.
 */
function ThemeItem({ expanded, idPrefix, onExpandRequest }: { expanded: boolean; idPrefix: string; onExpandRequest?: () => void }) {
  const [choice, setChoice] = useThemeChoice();
  const labelId = `${idPrefix}-theme-label`;
  if (!expanded) {
    return (
      <button type="button" onClick={onExpandRequest} aria-label="Theme" className={cn(ROW, "text-ink-2 hover:text-ink", HOVER_BG)}>
        <span className="relative flex min-w-0 flex-1 items-center gap-3">
          <CircleHalfIcon className="size-5 shrink-0" aria-hidden />
        </span>
      </button>
    );
  }
  return (
    <div className={cn(ROW, "text-ink-2")}>
      <span className="relative flex min-w-0 flex-1 items-center gap-3">
        <CircleHalfIcon className="size-5 shrink-0" aria-hidden />
        <Label show>
          <span id={labelId}>Theme</span>
        </Label>
      </span>
      <motion.div
        role="radiogroup"
        aria-labelledby={labelId}
        initial={{ opacity: 0, x: -6 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.22, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
        className="flex shrink-0 items-center gap-0.5 rounded-full bg-ink/[0.05] p-0.5"
      >
        {THEMES.map(({ value, label, icon: Icon }) => {
          const checked = choice === value;
          return (
            <label
              key={value}
              title={label}
              className={cn(
                "relative grid size-7 cursor-pointer place-items-center rounded-full transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-action",
                checked ? "text-ink" : "text-ink-3 hover:text-ink",
              )}
            >
              <input
                type="radio"
                name={`${idPrefix}-theme`}
                value={value}
                checked={checked}
                onChange={() => setChoice(value)}
                aria-label={label}
                className="sr-only"
              />
              {checked ? (
                <motion.span
                  layoutId={`${idPrefix}-theme-thumb`}
                  transition={SPRING}
                  aria-hidden
                  className="absolute inset-0 rounded-full bg-raise shadow-[0_1px_2px_rgb(18_17_24/0.08)] dark:bg-ink/[0.14] dark:shadow-none"
                />
              ) : null}
              <Icon className="relative size-4" aria-hidden />
            </label>
          );
        })}
      </motion.div>
    </div>
  );
}

/** Everything inside the sidebar; shared by the desktop rail and the mobile drawer. */
function NavContent({
  expanded,
  idPrefix,
  onNavigate,
  onExpandRequest,
  footer,
}: {
  expanded: boolean;
  idPrefix: string;
  onNavigate?: () => void;
  /** Called when a collapsed rail needs to open (e.g. the KPIs group is clicked). */
  onExpandRequest?: () => void;
  footer?: ReactNode;
}) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [kpisOpen, setKpisOpen] = useState(true);
  // No auth yet: logging out clears this browser's session and returns to registration. Replace, so
  // Back doesn't reopen the portal; the Shell also sends any portal page to /register until sign-in.
  const logOut = () => {
    onNavigate?.();
    signOut();
    navigate("/register", { replace: true });
  };
  const toggleKpis = () => {
    if (!expanded) {
      onExpandRequest?.();
      setKpisOpen(true);
    } else {
      setKpisOpen((v) => !v);
    }
  };
  return (
    <>
      {/* pt-1 leaves room above the Ask me pill for its selected halo, which this scrolling box would otherwise clip. */}
      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain px-3 pt-1 [scrollbar-width:thin]">
        <ul className="flex flex-col gap-1">
          {NAV.map((entry) => (
            <li key={entry.kind === "kpis" ? "kpis" : entry.key} className={entry.kind === "ask" ? "mb-1" : undefined}>
              {entry.kind === "ask" ? (
                <AskItem expanded={expanded} entry={entry} active={isActiveLink(entry, pathname)} onNavigate={onNavigate} />
              ) : entry.kind === "kpis" ? (
                <KpiGroup
                  expanded={expanded}
                  pathname={pathname}
                  groupOpen={kpisOpen}
                  onToggle={toggleKpis}
                  idPrefix={idPrefix}
                  onNavigate={onNavigate}
                />
              ) : (
                <TopItem
                  expanded={expanded}
                  entry={(entry.key === "assessments") ? { ...entry, label: "Assessment history" } : entry}
                  active={isActiveLink(entry, pathname)}
                  layoutScope={idPrefix}
                  onNavigate={onNavigate}
                />
              )}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex shrink-0 flex-col gap-1 px-3">
        <div aria-hidden className="mx-1 mb-1 h-px bg-ink/[0.07]" />
        <TopItem
          expanded={expanded}
          entry={{ kind: "link", key: "help", label: "Help", to: "/help", icon: QuestionIcon }}
          active={pathname.startsWith("/help")}
          layoutScope={idPrefix}
          onNavigate={onNavigate}
        />
        {/* The theme moves into the profile menu, with the other settings. */}
        
        <ProfileMenu expanded={expanded} onNavigate={onNavigate} onExpandRequest={onExpandRequest} onLogOut={logOut} />
        {footer}
      </div>
    </>
  );
}

/** The signed-in person, their initials and role, with a menu for the page's settings and log out. */
const ME = FOUNDERS.find((f) => f.id === "ak") ?? { name: company.user, role: "" };

function ProfileMenu({
  expanded,
  onNavigate,
  onExpandRequest,
  onLogOut,
}: {
  expanded: boolean;
  onNavigate?: () => void;
  onExpandRequest?: () => void;
  onLogOut: () => void;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const avatar = <CompanyMonogram className="size-8 shrink-0 rounded-[9px]" letterClassName="text-[13px]" />;
  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="profile-menu"
        aria-label={expanded ? undefined : `${ME.name}, ${ME.role}`}
        onClick={() => {
          if (!expanded) onExpandRequest?.();
          setOpen((v) => !v);
        }}
        className={cn(ROW, "text-ink-2 hover:text-ink", HOVER_BG)}
      >
        <span className={cn("relative flex min-w-0 flex-1 items-center", expanded ? "gap-3" : "justify-center")}>
          {avatar}
          <Label show={expanded}>
            <span className="block truncate text-sm font-medium text-ink">{ME.name}</span>
            <span className="block truncate text-xs text-ink-3">{ME.role}</span>
          </Label>
        </span>
      </button>
      {open ? (
        <div
          id="profile-menu"
          role="dialog"
          aria-label="Account and settings"
          className={cn(
            "nav-floating absolute z-50 w-60 rounded-[14px] border border-line bg-raise p-2 shadow-float",
            expanded ? "bottom-full left-0 mb-2" : "bottom-0 left-full ml-2",
          )}
        >
          <div className="px-2 pb-2 pt-1">
            <p className="text-sm font-medium text-ink">{ME.name}</p>
            <p className="text-xs text-ink-2">
              {ME.role} · {company.name.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase())}
            </p>
          </div>
          <div aria-hidden className="mx-1 mb-1 h-px bg-ink/[0.07]" />
          <p className="px-2 pb-1 pt-2 text-xs text-ink-3">Settings</p>
          <ThemeItem expanded idPrefix="profile" />
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onNavigate?.();
              startTour();
            }}
            className={cn(ROW, "text-ink-2 hover:text-ink", HOVER_BG)}
          >
            <span className="relative flex min-w-0 flex-1 items-center gap-3">
              <PlayCircleIcon className="size-5 shrink-0" aria-hidden />
              <span className="text-sm">Take the tour</span>
            </span>
          </button>
          <NavLink
            to="/help"
            onClick={() => {
              setOpen(false);
              onNavigate?.();
            }}
            className={cn(ROW, "text-ink-2 hover:text-ink", HOVER_BG)}
          >
            <span className="relative flex min-w-0 flex-1 items-center gap-3">
              <QuestionIcon className="size-5 shrink-0" aria-hidden />
              <span className="text-sm">Help</span>
            </span>
          </NavLink>
          <div aria-hidden className="mx-1 my-1 h-px bg-ink/[0.07]" />
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onLogOut();
            }}
            className={cn(ROW, "text-ink-2 hover:text-ink", HOVER_BG)}
          >
            <span className="relative flex min-w-0 flex-1 items-center gap-3">
              <SignOutIcon className="size-5 shrink-0" aria-hidden />
              <span className="text-sm">Log out</span>
            </span>
          </button>
        </div>
      ) : null}
    </div>
  );
}

function Brand({ expanded, onNavigate, className }: { expanded: boolean; onNavigate?: () => void; className?: string }) {
  return (
    <Link
      to="/ask-me"
      onClick={onNavigate}
      aria-label="DATAGs home"
      className={cn("relative mx-2 mb-2 mt-2 flex h-14 shrink-0 items-center rounded-[12px] pl-1 outline-offset-2", className)}
    >
      <Logo height={40} full={expanded} />
      <span className="absolute left-[11px] top-[50px] max-w-[200px]">
        <Label show={expanded} className="text-[11px] font-medium tracking-[0.01em] text-ink-3">
          {company.name}
        </Label>
      </span>
    </Link>
  );
}

/* ---------- Desktop ---------- */

const V2_KEY = "datags.sidebar.open";
/** From this width the open sidebar sits beside the page; narrower, it opens over it. */
const WIDE = "(min-width: 1280px)";
/** With no saved choice, the sidebar starts open from this width. */
const DEFAULT_OPEN_WIDTH = 1440;

function useWide() {
  const [wide, setWide] = useState(() => window.matchMedia(WIDE).matches);
  useEffect(() => {
    const mq = window.matchMedia(WIDE);
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return wide;
}

function readOpenChoice() {
  try {
    const v = window.localStorage.getItem(V2_KEY);
    if (v) return v === "true";
  } catch {
    /* storage blocked: use the default */
  }
  return window.innerWidth >= DEFAULT_OPEN_WIDTH;
}

/**
 * The control at the top pins the sidebar open or shut, and the choice is remembered. Hovering a collapsed rail
 * opens it over the page until the pointer leaves. On narrower screens the rail opens over the page on click, and
 * Escape, a click outside or choosing a page closes it. A collapsed row that needs room (KPIs) opens it over the
 * page without changing the choice.
 */
export function Sidebar() {
  const { pathname } = useLocation();
  const wide = useWide();
  const [choice, setChoice] = useState(readOpenChoice);
  const [over, setOver] = useState(false);
  const [hover, setHover] = useState(false);
  const root = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const pinned = wide && choice;
  const floatingOpen = over || hover;
  const expanded = pinned || floatingOpen;

  useEffect(() => {
    setOver(false);
    setHover(false);
  }, [pathname, wide]);
  useEffect(() => {
    if (!over) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOver(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOver(false);
      toggle.current?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [over]);

  const onToggle = () => {
    if (!wide) {
      setOver((v) => !v);
      return;
    }
    const next = !expanded;
    setChoice(next);
    setOver(false);
    try {
      window.localStorage.setItem(V2_KEY, String(next));
    } catch {
      /* storage blocked: the choice lasts for this visit */
    }
  };

  // The collapsed Theme icon is replaced by the switch, so focus moves to the switch instead of being lost.
  const openOver = () => {
    const from = document.activeElement?.getAttribute("aria-label");
    setOver(true);
    if (from === "Theme") {
      requestAnimationFrame(() => root.current?.querySelector<HTMLInputElement>('input[name="sidebar-theme"]:checked')?.focus());
    }
  };

  const label = expanded ? "Collapse sidebar" : "Open sidebar";
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={false}
        animate={{ width: pinned ? EXPANDED : COLLAPSED }}
        transition={SPRING}
        className="relative z-40 hidden shrink-0 lg:block"
      >
        <motion.nav
          ref={root}
          id="sidebar"
          aria-label="Main"
          onMouseEnter={() => !pinned && setHover(true)}
          onMouseLeave={() => setHover(false)}
          initial={false}
          animate={{ width: expanded ? EXPANDED : COLLAPSED }}
          transition={SPRING}
          className={cn(
            "glass nav-solid sticky top-3 flex h-[calc(100dvh-24px)] flex-col gap-2 rounded-[12px] pb-3 transition-shadow duration-200",
            floatingOpen && !pinned && "nav-floating",
          )}
        >
          {/* The control sits beside the logo when open, under it when the rail is narrow, so it is always in view. */}
          <div className={cn("flex shrink-0 gap-1 pr-2", expanded ? "items-center pb-2" : "flex-col items-center pr-0")}>
            <Brand expanded={expanded} className={expanded ? "min-w-0 flex-1" : "w-full justify-center pl-0"} />
            <button
              ref={toggle}
              type="button"
              onClick={onToggle}
              aria-label={label}
              aria-expanded={expanded}
              aria-controls="sidebar"
              className="grid size-10 shrink-0 place-items-center rounded-[10px] text-ink-2 transition-colors duration-150 hover:bg-raise/70 hover:text-ink"
            >
              <SidebarSimpleIcon className="size-5" aria-hidden />
            </button>
          </div>
          <NavContent expanded={expanded} idPrefix="sidebar" onExpandRequest={openOver} />
        </motion.nav>
      </motion.div>
    </MotionConfig>
  );
}

/* ---------- Mobile ---------- */

/** Mobile: the sidebar becomes a drawer. Closes on Escape, backdrop click or navigation. */
export function MobileNavDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { pathname } = useLocation();
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Close when the route changes (a link was followed).
  const lastPath = useRef(pathname);
  useEffect(() => {
    if (lastPath.current !== pathname && open) onClose();
    lastPath.current = pathname;
  }, [pathname, open, onClose]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      // Keep Tab inside the drawer while it is open.
      if (e.key === "Tab" && panelRef.current) {
        const items = panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open ? (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              key="backdrop"
              className="absolute inset-0 bg-[#1b1640]/30 backdrop-blur-[3px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              aria-hidden
            />
            <motion.div
              key="panel"
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-label="Main navigation"
              className="glass nav-solid nav-floating absolute inset-y-0 left-0 flex w-[min(300px,86vw)] flex-col gap-2 rounded-r-[28px] pb-3"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 420, damping: 42 }}
            >
              <div className="flex items-center justify-between pr-3">
                <Brand expanded />
                <button
                  ref={closeRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close navigation"
                  className="grid size-10 place-items-center rounded-full text-ink-2 hover:bg-sunk hover:text-ink"
                >
                  <XIcon className="size-5" aria-hidden />
                </button>
              </div>
              <nav aria-label="Main" className="flex min-h-0 flex-1 flex-col gap-2">
                <NavContent expanded idPrefix="drawer" onNavigate={onClose} />
              </nav>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
    </MotionConfig>
  );
}
