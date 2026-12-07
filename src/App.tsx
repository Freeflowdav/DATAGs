import { useCallback, useState } from "react";
import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom";
import { LayoutGroup } from "motion/react";
import { MobileNavDrawer, Sidebar } from "@/components/datags/nav";
import { PageHeader } from "@/components/datags/overview-sections";
import OverviewPage from "@/pages/OverviewPage";
import KpiPage from "@/pages/KpiPage";
import MetricsLibrary from "@/pages/MetricsLibrary";
import MetricView from "@/pages/MetricView";
import Report from "@/pages/Report";
import { AssessmentsPage, DocumentsPage } from "@/pages/KpiPages";
import { CompanyPage } from "@/pages/CompanyPage";
import NotBuilt from "@/pages/NotBuilt";
import StatesPage from "./pages/StatesPage";
import RegisterPage from "@/pages/RegisterPage";

function Shell({ children }: { children: React.ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  return (
    <div className="min-h-dvh bg-canvas lg:flex lg:gap-3 lg:p-3">
      <LayoutGroup>
        <Sidebar />
        <div className="relative min-h-dvh min-w-0 flex-1 bg-white/45 lg:min-h-[calc(100dvh-24px)] lg:rounded-[32px] lg:border lg:border-white/80 lg:shadow-[inset_0_1px_0_#fff]">
          <PageHeader onOpenMenu={() => setDrawerOpen(true)} />
          {children}
        </div>
      </LayoutGroup>
      <MobileNavDrawer open={drawerOpen} onClose={closeDrawer} />
    </div>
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
          <Route path="/" element={<Navigate to="/overview" replace />} />
          <Route path="/overview" element={<OverviewPage />} />
          {/* KPIs */}
          <Route path="/kpi/:kpiId" element={<KpiPage />} />
          <Route path="/kpi/:kpiId/metrics/:metricId" element={<MetricView />} />
          {/* Library and per-KPI pages */}
          <Route path="/metrics" element={<MetricsLibrary />} />
          <Route path="/assessments" element={<AssessmentsPage />} />
          <Route path="/company" element={<CompanyPage />} />
          <Route path="/report" element={<Report />} />
          <Route path="/documents" element={<DocumentsPage />} />
          <Route path="/states" element={<StatesPage />} />
          {/* Old paths */}
          <Route path="/history" element={<Navigate to="/assessments" replace />} />
          <Route path="*" element={<NotBuilt />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
