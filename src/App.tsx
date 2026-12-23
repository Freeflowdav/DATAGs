import { useCallback, useState } from "react";
import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom";
import { LayoutGroup, MotionConfig } from "motion/react";
import { MobileNavDrawer, Sidebar } from "@/components/datags/nav";
import { PageHeader } from "@/components/datags/overview-sections";
import AskMePage from "@/pages/AskMePage";
import KpiPage from "@/pages/KpiPage";
import MetricsLibrary from "@/pages/MetricsLibrary";
import MetricView from "@/pages/MetricView";
import Report from "@/pages/Report";
import { AssessmentsPage } from "@/pages/KpiPages";
import { CompanyPage } from "@/pages/CompanyPage";
import NotBuilt from "@/pages/NotBuilt";
import StatesPage from "./pages/StatesPage";
import RegisterPage from "@/pages/RegisterPage";
import { isSignedOut, useSignedOutRedirect } from "@/lib/session";
import { V2Switch } from "@/components/datags/v2/v2-switch";
import HelpPage from "@/pages/HelpPage";
import { useV2 } from "@/lib/v2";

/** Help exists only in the review version; the current version keeps the not-found page. */
function HelpRoute() {
  return useV2() ? <HelpPage /> : <NotBuilt />;
}

/** v2: the first focusable item on every portal page. Hidden until it has keyboard focus. */
function SkipLink() {
  if (!useV2()) return null;
  return (
    <a
      href="#main-content"
      onClick={(e) => {
        e.preventDefault();
        const target = document.getElementById("main-content");
        target?.focus({ preventScroll: true });
        target?.scrollIntoView({ block: "start" });
      }}
      className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[90] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2.5 focus:text-sm focus:font-medium focus:text-surface focus:shadow-float"
    >
      Skip to main content
    </a>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  const v2 = useV2();
  useSignedOutRedirect();
  // Logged out: every portal page goes back to registration until the person signs in again.
  if (isSignedOut()) return <Navigate to="/register" replace />;
  return (
    // v2 (2.11): every motion component follows the reduced-motion setting. "never" is motion's own default.
    <MotionConfig reducedMotion={v2 ? "user" : "never"}>
    <div className="min-h-dvh bg-canvas lg:flex lg:gap-3 lg:p-3">
      <SkipLink />
      <LayoutGroup>
        <Sidebar />
        <div className="relative min-h-dvh min-w-0 flex-1 bg-surface/45 lg:min-h-[calc(100dvh-24px)] lg:rounded-[12px] lg:border lg:border-raise/80 lg:shadow-[inset_0_1px_0_var(--color-raise)]">
          <PageHeader onOpenMenu={() => setDrawerOpen(true)} />
          {/* v2: the skip link's target. Focusable from script only, no outline of its own. */}
          <div id="main-content" tabIndex={-1} className="outline-none">
            {children}
          </div>
        </div>
      </LayoutGroup>
      <MobileNavDrawer open={drawerOpen} onClose={closeDrawer} />
      <V2Switch />
    </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Outside the portal shell: no side rail or top bar */}
        <Route path="/register" element={<RegisterPage />} />
        <Route
          element={
            <Shell>
              <Outlet />
            </Shell>
          }
        >
          <Route path="/" element={<Navigate to="/ask-me" replace />} />
          <Route path="/ask-me" element={<AskMePage />} />
          {/* Overview will summarise the company's health; until it exists, old links land on Ask me. */}
          <Route path="/overview" element={<Navigate to="/ask-me" replace />} />
          {/* KPIs */}
          <Route path="/kpi/:kpiId" element={<KpiPage />} />
          <Route path="/kpi/:kpiId/metrics/:metricId" element={<MetricView />} />
          {/* Library and per-KPI pages */}
          <Route path="/metrics" element={<MetricsLibrary />} />
          <Route path="/assessments" element={<AssessmentsPage />} />
          <Route path="/company" element={<CompanyPage />} />
          <Route path="/report" element={<Report />} />
          {/* Documents live on the Company page now */}
          <Route path="/documents" element={<Navigate to="/company#documents" replace />} />
          <Route path="/states" element={<StatesPage />} />
          <Route path="/help" element={<HelpRoute />} />
          {/* Old paths */}
          <Route path="/history" element={<Navigate to="/assessments" replace />} />
          <Route path="*" element={<NotBuilt />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
