// Which components each page of the app uses, roughly top to bottom. Ids are component ids; the build
// fails on one that doesn't exist. Update a page's list when its file in src/pages, or a part it renders, changes.
const list = (s) => s.trim().split(/\s+/);

const KPI_TOP = "kpi-header toc score-dial gauge band-legend band-meter side-panel score card";
const KPI_END = "kpi-card kpi-section status-pill change button link skeleton empty-state error-state thinking";

export default [
  {
    id: "shell", name: "Every page", path: "The frame around every page except Register",
    components: list("page-shell side-nav page-header notifications filing-result sample-label copy-chip theme-switch dot dot-welcome floating-switch button icon-button tag tooltip change skeleton empty-state error-state"),
  },
  {
    id: "register", name: "Register and log in", path: "/register",
    components: list("login-story stepper field select checkbox otp-input upload-slot progress notice note button text-button link"),
  },
  {
    id: "ask-me", name: "Ask me", path: "/ask-me",
    components: list("first-assessment analysis-animation analysis-background dot floating-switch ask-card kpi-tile change suggestion-chip composer menu chat thinking inline-error skeleton"),
  },
  {
    id: "rfh", name: "Revenue & Financial Health", path: "/kpi/rfh",
    components: list(`${KPI_TOP} kpi-revenue-financial-health bar-chart line-chart area-chart reference-area ring-chart chart-legend source-tag ${KPI_END}`),
  },
  {
    id: "talent", name: "Talent Pool", path: "/kpi/talent-pool",
    components: list(`${KPI_TOP} kpi-talent-pool bar-chart list-panel chart-legend ${KPI_END}`),
  },
  {
    id: "compliance", name: "Compliance", path: "/kpi/compliance",
    components: list(`${KPI_TOP} kpi-compliance measure-card records-window filing-status delay-graph segmented-switch board-meetings attendance status-pill change button`),
  },
  {
    id: "metric", name: "Metric", path: "/kpi/rfh/metrics/…",
    components: list("page-title card score status-pill peer-bar link button empty-state"),
  },
  {
    id: "metrics", name: "Metrics", path: "/metrics",
    components: list("page-title search tabs tag metric-card hue-tile sparkline mini-bars score-bar bar-chart line-chart area-chart reference-area ring-chart chart-legend list-panel filing-status delay-graph segmented-switch board-meetings attendance status-pill change source-tag link card skeleton empty-state error-state"),
  },
  {
    id: "assessments", name: "Assessment history", path: "/assessments",
    components: list("page-title open-measures filter-menu menu run-row failure-note score status-pill change card button tag empty-state"),
  },
  {
    id: "report", name: "Report", path: "/report",
    components: list("page-title report-index stat-row highlight cushion break-even cost-waterfall pictogram plan-vs-record peer-strips report-block action-card completeness market-size claim-check source-tag score status-pill card button"),
  },
  {
    id: "company", name: "Company", path: "/company",
    components: list("company-profile founders documents card status-pill button"),
  },
  { id: "help", name: "Help", path: "/help", components: list("page-title card link") },
  { id: "not-found", name: "Page not found", path: "Any address that doesn't exist", components: list("card empty-state") },
  {
    id: "states", name: "States", path: "/states",
    components: list("page-title search card kpi-header score-dial gauge kpi-section bar-chart line-chart area-chart reference-area ring-chart chart-legend list-panel ask-card chat thinking inline-error notifications filing-result run-row failure-note source-tag status-pill change skeleton empty-state error-state"),
  },
];
