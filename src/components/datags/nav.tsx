import { useEffect, useRef, useState, type FocusEvent, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import {
  ChevronDown,
  CircleHelp,
  CloudUpload,
  Layers,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { company } from "@/data/overview";
import { KPIS, kpiPath, type Kpi } from "@/config/kpis";

import speedometer from "@/assets/figma/speedometer.png";
import angle from "@/assets/figma/angle.svg";
import clockClockwise from "@/assets/figma/clock-clockwise.svg";
import buildings from "@/assets/figma/buildings.svg";
import fileText from "@/assets/figma/file-text.svg";
import datagsLogo from "@/assets/datags-logo.png";

/* ---------- Structure ---------- */

type IconSpec = { mask: string } | { lucide: LucideIcon };

interface LinkEntry {
  kind: "link";
  key: string;
  label: string;
  to: string;
  icon: IconSpec;
}
type NavEntry = LinkEntry | { kind: "kpis" };

/** Sidebar order. "kpis" is the collapsible KPI group, built from the KPI registry. */
const NAV: NavEntry[] = [
  { kind: "link", key: "overview", label: "Overview", to: "/overview", icon: { mask: speedometer } },
  { kind: "kpis" },
  { kind: "link", key: "metrics", label: "Metrics", to: "/metrics", icon: { mask: angle } },
  { kind: "link", key: "assessments", label: "Assessments", to: "/assessments", icon: { mask: clockClockwise } },
  { kind: "link", key: "company", label: "Company", to: "/company", icon: { mask: buildings } },
  { kind: "link", key: "report", label: "Report", to: "/report", icon: { mask: fileText } },
  { kind: "link", key: "documents", label: "Documents", to: "/documents", icon: { lucide: CloudUpload } },
];

const KPIS_ICON: IconSpec = { lucide: Layers };

const COLLAPSED = 72;
const EXPANDED = 256;
/** Hover must rest this long before a collapsed rail opens, so quick passes only show tooltips. */
const OPEN_DELAY_MS = 450;
const PIN_KEY = "datags.sidebar.expanded";
const SPRING = { type: "spring", stiffness: 420, damping: 38, mass: 0.9 } as const;
const DISCLOSE = { duration: 0.22, ease: [0.16, 1, 0.3, 1] } as const;

/* Active: a glossy violet pill (white icon + label) with a light accent bar. Parent of the active
   page: a frosted white tint. Hover: a lighter frost. Matches the glass rail around them. */
const ACTIVE_BG =
  "bg-[radial-gradient(120%_140%_at_0%_0%,#8f80ff_0%,#6a5cf0_45%,#4f41d8_100%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.35),inset_0_-1px_0_rgb(30_10_120/0.25),0_10px_22px_-10px_rgb(85_70_224/0.7)]";
const PARENT_ACTIVE_BG = "bg-white/75 shadow-[inset_0_1px_0_#fff,0_1px_2px_rgb(40_30_90/0.06)]";
const HOVER_BG = "hover:bg-white/65";

const isActiveLink = (entry: LinkEntry, pathname: string) =>
  pathname === entry.to || pathname.startsWith(`${entry.to}/`);

/* ---------- Icons and logo ---------- */

/** Figma icons drawn through a CSS mask, so their colour follows `currentColor`. */
function MaskIcon({ src, className }: { src: string; className?: string }) {
  // Vite inlines small SVGs as data: URLs with spaces and quotes, so the url() must be quoted.
  const url = `url(${JSON.stringify(src)})`;
  return (
    <span
      aria-hidden
      className={cn("block size-5 shrink-0 bg-current", className)}
      style={{
        maskImage: url,
        WebkitMaskImage: url,
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskPosition: "center",
        WebkitMaskPosition: "center",
        maskSize: "contain",
        WebkitMaskSize: "contain",
      }}
    />
  );
}

function NavIcon({ spec }: { spec: IconSpec }) {
  if ("mask" in spec) return <MaskIcon src={spec.mask} />;
  const Icon = spec.lucide;
  return <Icon className="size-5 shrink-0" strokeWidth={1.6} aria-hidden />;
}

/* The supplied DATAGs logo (1234×338, transparent). The mark occupies x 0–336, the wordmark x 380 onward. */
const LOGO_RATIO = 1234 / 338;
const MARK_RATIO = 336 / 338;

/**
 * The logo exactly as supplied, on no background. `full={false}` shows only the mark by
 * clipping the same image (never redrawn or recoloured); the width animates between the two.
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
        className="block max-w-none select-none"
        style={{ height, width: height * LOGO_RATIO }}
      />
    </motion.span>
  );
}

/* ---------- Building blocks ---------- */

function Tooltip({ label, show }: { label: string; show: boolean }) {
  return (
    <span
      role="tooltip"
      className={cn(
        "pointer-events-none absolute left-[calc(100%+12px)] top-1/2 z-50 -translate-y-1/2 whitespace-nowrap rounded-full bg-[#161616] px-3 py-1.5 text-xs font-medium text-white shadow-float",
        "opacity-0 -translate-x-1 transition-[opacity,translate] duration-150 ease-out",
        show && "group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100",
      )}
    >
      {label}
      <span aria-hidden className="absolute -left-1 top-1/2 size-2 -translate-y-1/2 rotate-45 rounded-[1px] bg-[#161616]" />
    </span>
  );
}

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

function AccentBar({ light = false }: { light?: boolean }) {
  return <span aria-hidden className={cn("absolute inset-y-2.5 left-0 w-[3px] rounded-r-full", light ? "bg-white/85" : "bg-data")} />;
}

export function SoonPill() {
  return (
    <span className="ml-auto shrink-0 rounded-full border border-dashed border-line-2 px-2 py-px text-[10px] font-medium tracking-[0.02em] text-ink-3">
      Soon<span className="sr-only">, coming soon</span>
    </span>
  );
}

const ROW = "group relative flex h-11 w-full shrink-0 items-center gap-3 rounded-xl px-[14px] text-left outline-offset-2 transition-colors duration-150";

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
      className={cn(ROW, active ? "font-medium text-white" : cn("text-ink-2 hover:text-ink", HOVER_BG))}
    >
      {active ? <motion.span layoutId={`${layoutScope}-active`} transition={SPRING} aria-hidden className={cn("absolute inset-0 rounded-xl", ACTIVE_BG)} /> : null}
      {active ? <AccentBar light /> : null}
      <span className="relative flex min-w-0 flex-1 items-center gap-3">
        <NavIcon spec={entry.icon} />
        <Label show={expanded}>{entry.label}</Label>
      </span>
      {!expanded ? <Tooltip label={entry.label} show /> : null}
    </NavLink>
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
        className={cn(ROW, parentActive ? cn("font-medium text-data", PARENT_ACTIVE_BG) : cn("text-ink-2 hover:text-ink", HOVER_BG))}
      >
        {parentActive ? <AccentBar /> : null}
        <span className="relative flex min-w-0 flex-1 items-center gap-3">
          <NavIcon spec={KPIS_ICON} />
          <Label show={expanded}>KPIs</Label>
        </span>
        <motion.span
          initial={false}
          animate={{ rotate: showList ? 180 : 0, opacity: expanded ? 1 : 0 }}
          transition={DISCLOSE}
          className="relative grid shrink-0 place-items-center text-ink-3"
        >
          <ChevronDown className="size-4" aria-hidden />
        </motion.span>
        {!expanded ? <Tooltip label={"KPIs"} show /> : null}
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
            <ul className="ml-[23px] flex flex-col gap-0.5 border-l border-data-200/70 py-1 pl-2">
              {KPIS.map((kpi) => {
                if (!kpi.enabled) {
                  return (
                    <li key={kpi.id}>
                      <span
                        aria-disabled="true"
                        className="flex min-h-9 w-full cursor-not-allowed items-center gap-2 rounded-lg px-3 py-1.5 text-[13px] text-ink-3"
                      >
                        <span className="truncate">{kpi.name}</span>
                        <SoonPill />
                      </span>
                    </li>
                  );
                }
                const active = childActive(kpi);
                return (
                  <li key={kpi.id}>
                    <NavLink
                      to={kpiPath(kpi)}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative flex min-h-9 w-full items-center gap-2 rounded-lg px-3 py-1.5 text-[13px] outline-offset-1 transition-colors",
                        active ? "bg-white/85 font-medium text-data shadow-[inset_0_1px_0_#fff,0_1px_2px_rgb(40_30_90/0.06)]" : "text-ink-2 hover:bg-white/60 hover:text-ink",
                      )}
                    >
                      {active ? <span aria-hidden className="absolute inset-y-1.5 left-0 w-[3px] rounded-r-full bg-data" /> : null}
                      <span className="truncate">{kpi.name}</span>
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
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
  const [kpisOpen, setKpisOpen] = useState(true);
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
      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain px-2 [scrollbar-width:thin]">
        <ul className="flex flex-col gap-1">
          {NAV.map((entry) => (
            <li key={entry.kind === "kpis" ? "kpis" : entry.key}>
              {entry.kind === "kpis" ? (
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
                  entry={entry}
                  active={isActiveLink(entry, pathname)}
                  layoutScope={idPrefix}
                  onNavigate={onNavigate}
                />
              )}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex shrink-0 flex-col gap-1 border-t border-white/80 px-2 pt-2">
        <TopItem
          expanded={expanded}
          entry={{ kind: "link", key: "help", label: "Help", to: "/help", icon: { lucide: CircleHelp } }}
          active={pathname.startsWith("/help")}
          layoutScope={idPrefix}
          onNavigate={onNavigate}
        />
        <button
          type="button"
          onClick={() => undefined /* hook up to sign-out */}
          aria-label={expanded ? undefined : "Log out"}
          className={cn(ROW, "text-ink-3 hover:text-ink", HOVER_BG)}
        >
          <span className="relative flex min-w-0 flex-1 items-center gap-3">
            <LogOut className="size-5 shrink-0" strokeWidth={1.6} aria-hidden />
            <Label show={expanded}>Log out</Label>
          </span>
          {!expanded ? <Tooltip label={"Log out"} show /> : null}
        </button>
        {footer}
      </div>
    </>
  );
}

function Brand({ expanded, onNavigate }: { expanded: boolean; onNavigate?: () => void }) {
  return (
    <Link
      to="/overview"
      onClick={onNavigate}
      aria-label="DATAGs overview"
      className="relative mx-2 flex h-16 shrink-0 items-center rounded-xl pl-[17px] outline-offset-2"
    >
      <Logo height={32} full={expanded} />
      <span className="absolute left-[17px] top-[50px] max-w-[200px]">
        <Label show={expanded} className="text-[11px] font-medium tracking-[0.01em] text-ink-3">
          {company.name}
        </Label>
      </span>
    </Link>
  );
}

function readPinned() {
  try {
    return window.localStorage.getItem(PIN_KEY) !== "false";
  } catch {
    return true;
  }
}

/* ---------- Desktop ---------- */

/**
 * Desktop sidebar. Expanded by default; "Collapse" turns it into an icon rail that
 * shows tooltips and opens over the page when hovered or focused from the keyboard.
 */
export function Sidebar() {
  const { pathname } = useLocation();
  const [pinned, setPinned] = useState(readPinned);
  const [hoverOpen, setHoverOpen] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const expanded = pinned || hoverOpen;

  const setPinnedPersist = (v: boolean) => {
    setPinned(v);
    setHoverOpen(false);
    try {
      window.localStorage.setItem(PIN_KEY, String(v));
    } catch {
      /* storage blocked: the choice lasts for this visit */
    }
  };
  const enter = () => {
    if (pinned) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setHoverOpen(true), OPEN_DELAY_MS);
  };
  const leave = () => {
    window.clearTimeout(timer.current);
    setHoverOpen(false);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    window.clearTimeout(timer.current);
    setHoverOpen(false);
  }, [pathname]);

  const onFocus = (e: FocusEvent<HTMLElement>) => {
    if (!pinned && (e.target as HTMLElement).matches?.(":focus-visible")) {
      window.clearTimeout(timer.current);
      setHoverOpen(true);
    }
  };
  const onBlur = (e: FocusEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) leave();
  };

  const floating = !pinned && hoverOpen;

  return (
    <MotionConfig reducedMotion="user">
      {/* Reserves the sidebar's width; a hover-opened rail floats over the page instead of pushing it. */}
      <motion.div
        initial={false}
        animate={{ width: pinned ? EXPANDED : COLLAPSED }}
        transition={SPRING}
        className="relative z-40 hidden shrink-0 lg:block"
      >
        <motion.nav
          aria-label="Main"
          onMouseEnter={enter}
          onMouseLeave={leave}
          onFocus={onFocus}
          onBlur={onBlur}
          onKeyDown={(e) => e.key === "Escape" && leave()}
          initial={false}
          animate={{ width: expanded ? EXPANDED : COLLAPSED }}
          transition={SPRING}
          className={cn(
            "glass sticky top-3 flex h-[calc(100dvh-24px)] flex-col gap-2 rounded-[28px] pb-2 transition-shadow duration-200",
            floating && "shadow-[0_28px_56px_-18px_rgb(60_40_150/0.4),0_2px_6px_rgb(40_30_90/0.08)]",
          )}
        >
          <Brand expanded={expanded} />
          <NavContent
            expanded={expanded}
            idPrefix="sidebar"
            onExpandRequest={() => setHoverOpen(true)}
            footer={
              <button
                type="button"
                onClick={() => setPinnedPersist(!pinned)}
                aria-label={expanded ? undefined : "Expand sidebar"}
                aria-pressed={pinned}
                className={cn(ROW, "text-ink-3 hover:text-ink", HOVER_BG)}
              >
                <span className="relative flex min-w-0 flex-1 items-center gap-3">
                  {pinned ? (
                    <PanelLeftClose className="size-5 shrink-0" strokeWidth={1.6} aria-hidden />
                  ) : (
                    <PanelLeftOpen className="size-5 shrink-0" strokeWidth={1.6} aria-hidden />
                  )}
                  <Label show={expanded}>{pinned ? "Collapse" : "Keep expanded"}</Label>
                </span>
                {!expanded ? <Tooltip label={"Expand sidebar"} show /> : null}
              </button>
            }
          />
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
              className="glass absolute inset-y-0 left-0 flex w-[min(300px,86vw)] flex-col gap-2 rounded-r-[28px] pb-3"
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
                  <X className="size-5" aria-hidden />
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
