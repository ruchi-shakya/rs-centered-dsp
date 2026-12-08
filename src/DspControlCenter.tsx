import {
  Bar,
  BarChart,
  CartesianGrid,
  Area,
  AreaChart,
  Line,
  LineChart,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowUpDown,
  AppWindow,
  BarChart3,
  Bell,
  Building2,
  CalendarRange,
  CircleAlert,
  CircleDollarSign,
  Clapperboard,
  FileStack,
  Filter,
  Gauge,
  Globe,
  Download,
  Eye,
  KeyRound,
  LayoutGrid,
  LineChart as LineChartIcon,
  ListFilter,
  Megaphone,
  Mic2,
  Monitor,
  Network,
  PlugZap,
  PanelsTopLeft,
  Pencil,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Ruler,
  Search,
  Settings2,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Target,
  Tags,
  Trophy,
  Trash2,
  TrendingUp,
  Upload,
  Users,
  Wallet,
  Wifi,
  X,
  Film,
  Folder,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { createPortal } from "react-dom";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  SearchableSelect,
  type SearchableSelectOption,
} from "./components/ui/primitives";
import CampaignBuilder, { type CampaignBuilderSnapshot } from "./CampaignBuilder";
import { moduleLabels, type ModuleKey } from "./app/routes";
import DashboardLayout from "./layouts/DashboardLayout";
import type { LoginAccessRole } from "./modules/auth/auth.types";
import SortHeaderButton from "./shared/components/SortHeaderButton";
import AdvertisersPage from "./modules/advertisers/AdvertisersPage";
import { advertiserAccountRows, advertiserSummaryRows as advertiserRows } from "./modules/advertisers/advertisers.data";
import type {
  AdvertiserAccountRow,
  AdvertiserActionIntent,
  AdvertiserFormErrors,
  AdvertiserFormState as AdvertiserForm,
  AdvertiserSortDirection,
  AdvertiserSortKey,
  AdvertiserStatus,
  AdvertiserSummaryRow as AdvertiserRow,
} from "./modules/advertisers/advertisers.types";
import {
  createAdvertiserFormFromRow,
  createEmptyAdvertiserForm,
  updateAdvertiserFormField,
  validateAdvertiserFormValues,
} from "./modules/advertisers/advertisers.utils";
import {
  campaignListingRows,
  campaignMetricsColumnOptions,
  defaultCampaignMetricsColumns,
  seededCampaignSupplyPartnerMap,
} from "./modules/campaigns/campaigns.data";
import CampaignsPage from "./modules/campaigns/CampaignsPage";
import CampaignTableCell from "./modules/campaigns/CampaignTableCell";
import type {
  CampaignActionIntent,
  CampaignListRow,
  CampaignListStatus,
  CampaignMetricsColumnKey,
  CampaignPacingState,
  CampaignSortDirection,
  CampaignSortKey,
} from "./modules/campaigns/campaigns.types";
import CreativeTableCell from "./modules/creatives/CreativeTableCell";
import CreativeBuilderReplica from "./modules/creatives/CreativeBuilderReplica";
import type {
  CreativeBuilderForm,
  CreativeBuilderStep,
  CreativeBuilderType,
  CreativeColumnKey,
  CreativeListRow,
  CreativeListStatus,
  CreativeSortDirection,
  CreativeSortKey,
} from "./modules/creatives/creatives.types";
import {
  createCreativeBuilderFormFromRow,
  createDefaultCreativeBuilderForm,
  createEmptyCreativeBuilderForm,
  createSavedCreativeFromBuilder,
  mergeCreativeRowWithBuilderRow,
  patchCreativeBuilderFile,
  validateCreativeBuilderForm,
} from "./modules/creatives/creatives.utils";
import ReportsDetailView from "./modules/reports/ReportsDetailView";
import ReportsLandingView from "./modules/reports/ReportsLandingView";
import ReportSpendOsTab from "./modules/reports/ReportSpendOsTab";
import ReportSpendDateTab from "./modules/reports/ReportSpendDateTab";
import ReportSpendMonthTab from "./modules/reports/ReportSpendMonthTab";
import ReportSpendMediumTab from "./modules/reports/ReportSpendMediumTab";
import ReportSpendExchangeTab from "./modules/reports/ReportSpendExchangeTab";
import ReportSpendPlatformTab from "./modules/reports/ReportSpendPlatformTab";
import ReportCreativeAudioTab from "./modules/reports/ReportCreativeAudioTab";
import ReportCreativeCardsTab from "./modules/reports/ReportCreativeCardsTab";
import ReportCreativeCategoryTab from "./modules/reports/ReportCreativeCategoryTab";
import ReportCreativeDimensionTab from "./modules/reports/ReportCreativeDimensionTab";
import ReportCreativeOverviewTab from "./modules/reports/ReportCreativeOverviewTab";
import ReportCreativeVideoTab from "./modules/reports/ReportCreativeVideoTab";
import ReportPerformanceDateTab from "./modules/reports/ReportPerformanceDateTab";
import ReportSegmentTab from "./modules/reports/ReportSegmentTab";
import UnifiedReportTable from "./modules/reports/UnifiedReportTable";
import { reportTypeSections, unifiedReportTabs } from "./modules/reports/reports.data";
import type { ReportTabKey, ReportTypeKey } from "./modules/reports/reports.types";
import NewReportsPage, { type NewReportsEntryContext } from "./modules/new-reports/NewReportsPage";
import CreateCustomReportPage from "./modules/custom-reports/CreateCustomReportPage";
import { insertionOrderRows } from "./modules/insertion-orders/insertionOrders.data";
import InsertionOrdersPage from "./modules/insertion-orders/InsertionOrdersPage";
import type {
  CreateIoForm,
  InsertionOrderRow,
  InsertionOrderStatus,
  IoActionIntent,
  IoFormErrors,
  IoSortDirection,
  IoSortKey,
} from "./modules/insertion-orders/insertionOrders.types";
import {
  createEmptyIoForm,
  createIoFormFromRow,
  resolveScopedIoAdvertiser,
  updateIoFormField,
  validateIoFormValues,
} from "./modules/insertion-orders/insertionOrders.utils";
import { inventoryPartnerRows } from "./modules/supply-partners/supplyPartners.data";
import InventoryPartnerTableCell from "./modules/supply-partners/InventoryPartnerTableCell";
import SupplyPartnersPage from "./modules/supply-partners/SupplyPartnersPage";
import type {
  InventoryPartnerActionIntent,
  InventoryPartnerRow,
} from "./modules/supply-partners/supplyPartners.types";
import { createInventoryPartnerEditorState } from "./modules/supply-partners/supplyPartners.utils";
import {
  createBlankRolePermissionMatrix,
  createRolePermissionMatrix,
  permissionColumns,
  userAccountRows,
  userRoles,
  usersPermissionModules,
} from "./modules/users-rbac/users.data";
import UsersPage from "./modules/users-rbac/UsersPage";
import UserPhase1Page from "./modules/users-phase1/UserPhase1Page";
import ReportingPhase1Page from "./modules/reporting-phase1/ReportingPhase1Page";
import type {
  AccessToggleKey,
  PermissionColumnKey,
  RolePermissionMatrix,
  UserAccountRow,
  UserFormState,
  UserPermissionModule,
  UserPermissionSet,
  UserRole,
  UserStatus,
} from "./modules/users-rbac/users.types";
import {
  applyRolePresetToUserForm,
  createSavedUserAccount,
  createEmptyUserForm,
  createUserFormFromAccount,
  mergeUserAccountWithForm,
  toggleUserAssignmentValue,
  updateUserFormPermission,
  updateRoleMatrixForUser,
} from "./modules/users-rbac/users.utils";
import AccountingPhase1Page from "./modules/accounting/AccountingPhase1Page";
import { findUserPhase1ByEmail } from "./modules/users-phase1/userPhase1.data";
import {
  navigateToCampaignsForAdvertiser,
  navigateToCampaignsForSupplyPartner,
  resetCampaignListingScope,
} from "./shared/utils/campaignNavigation";
import { buildNamedActionIntent } from "./shared/utils/actionIntents";
import {
  openReportDetailView,
  openReportTypeCard,
  syncReportAdvertiserScope,
  toggleCustomReportDatePicker,
  updateReportAdvertiserSelection,
  updateReportCampaignSelection,
} from "./shared/utils/reportNavigation";
import {
  applyDraftReportDateRange,
  selectReportCalendarDate,
  selectReportDatePreset,
  syncDraftReportDateState,
} from "./shared/utils/reportDateControls";
import {
  buildReportAggregateMetrics,
  buildReportProgressState,
  buildReportSummaryText,
} from "./shared/utils/reportSummary";
import {
  applyDraftDateRange,
  selectCalendarDateRange,
  selectDateRangePreset,
  syncDraftDateRange,
} from "./shared/utils/dateRangeControls";
import { removeRowsByIds, updateRowsStatusByIds } from "./shared/utils/statusActions";
import {
  toggleAppendVisibleColumn,
  toggleOrderedVisibleColumn,
  toggleSelectAllPageItems,
  toggleSelectionValue,
  toggleTrailingColumnsWithLimit,
} from "./shared/utils/tableControls";

const REPORTING_PHASE1_DATA_STORAGE_KEY = "dsp_reporting_phase1_source_data_v1";

type DashboardViewKey = "performance" | "inventory" | "partners";
type ChartMode = "spend" | "ecpm";
type SmartCpmMode = "bid" | "win" | "saving";
type DateRangeKey = "today" | "yesterday" | "7" | "month" | "custom";
type KpiMetricKey =
  | "totalSpend"
  | "impressions"
  | "clicks"
  | "conversions"
  | "ctr"
  | "cvr"
  | "ecpm"
  | "cpc"
  | "cpa"
  | "winRate"
  | "bidRequests"
  | "bidResponses"
  | "activeCampaigns"
  | "publisherRevenue"
  | "publisherEcpm"
  | "adRequests"
  | "bidRate"
  | "noBidCount"
  | "noBidRate"
  | "wins"
  | "publisherFillRate"
  | "averageBidCpm"
  | "averageClearingCpm"
  | "videoStarts";
type DashboardStudioModuleKey = "campaignPerformance" | "biddingAuction" | "budgetPacing" | "supplyExchange" | "creativePerformance" | "targetingInsights" | "fraudQuality" | "realtimeHealth" | "smartCpm";
type DefaultDashboardSectionKey = "performance" | "topCampaigns" | "smartCpm" | "topSites" | "topAdvertisers" | "demandPartners" | "topCreatives" | "topGeos" | "devices";
type DashboardStudioView = "stats" | "graph";
type DashboardStudioGraphType = "line" | "area" | "bar" | "horizontal" | "funnel";
type DashboardStudioModuleConfig = { enabled: boolean; view: DashboardStudioView; graphType: DashboardStudioGraphType; selectedMetrics: string[]; order: number };
type DashboardStudioConfig = Record<DashboardStudioModuleKey, DashboardStudioModuleConfig>;
type Status = "Healthy" | "Watch" | "Critical";
type ReportBreadcrumbSourceModule = "campaigns" | "creatives" | "advertisers" | "insertionOrders" | "supplyPartners" | null;
type PersistedShellViewState = {
  selectedModule: ModuleKey;
  campaignBuilderMode?: "list" | "builder";
  editingCampaignId?: string | null;
  campaignViewSourceModule?: "advertisers" | "insertionOrders" | "supplyPartners" | null;
  campaignIoScopedIds?: string[] | null;
  creativeBuilderMode?: CreativeBuilderMode;
  creativeBuilderStep?: CreativeBuilderStep;
  editingCreativeId?: string | null;
  createIoOpen?: boolean;
  ioModalMode?: "create" | "edit";
  editingIoId?: string | null;
  advertiserModalOpen?: boolean;
  advertiserModalMode?: "create" | "edit";
  editingAdvertiserId?: string | null;
  userModalOpen?: boolean;
  editingUserId?: string | null;
  reportsMode?: ReportsMode;
  newReportsEntryContext?: NewReportsEntryContext | null;
  selectedReportType?: ReportTypeKey | null;
  activeReportTab?: ReportTabKey;
  selectedReportCampaignId?: string | null;
  reportBreadcrumbSourceModule?: ReportBreadcrumbSourceModule;
  inventoryPartnerModalOpen?: boolean;
  inventoryPartnerEditingId?: string | null;
};

const DEFAULT_KPI_KEYS: KpiMetricKey[] = [
  "impressions",
  "clicks",
  "ctr",
  "conversions",
  "cvr",
  "ecpm",
  "cpc",
  "cpa",
  "winRate",
  "activeCampaigns",
  "totalSpend",
];

const PUBLISHER_DEFAULT_KPI_KEYS: KpiMetricKey[] = [
  "publisherRevenue",
  "bidRequests",
  "bidResponses",
  "impressions",
  "clicks",
  "publisherFillRate",
  "publisherEcpm",
];

const ALL_KPI_KEYS: KpiMetricKey[] = [
  "totalSpend",
  "impressions",
  "clicks",
  "conversions",
  "ctr",
  "cvr",
  "ecpm",
  "cpc",
  "cpa",
  "winRate",
  "bidRequests",
  "bidResponses",
  "activeCampaigns",
  "publisherRevenue",
  "publisherEcpm",
  "adRequests",
  "bidRate",
  "noBidCount",
  "noBidRate",
  "wins",
  "publisherFillRate",
  "averageBidCpm",
  "averageClearingCpm",
  "videoStarts",
];

const advertiserSmartCpmLabels = ["Apr 7", "Apr 9", "Apr 11", "Apr 13", "Apr 15", "Apr 17", "Apr 19", "Apr 21", "Apr 23", "Apr 25", "Apr 27", "Apr 29", "May 1", "May 4"];
const advertiserSmartCpmSpendData = [620, 655, 690, 705, 730, 760, 790, 830, 870, 890, 910, 930, 945, 965];
const advertiserSmartCpmWinRateData = [39.0, 39.4, 39.9, 40.1, 40.5, 40.9, 41.3, 42.0, 41.8, 41.9, 41.6, 41.7, 41.9, 42.0];
const advertiserSmartCpmSavingsData = [6.1, 6.4, 6.8, 7.0, 7.3, 7.6, 8.0, 8.6, 9.0, 9.7, 9.5, 9.6, 9.8, 9.9];

function scaleAdvertiserSmartCpmY(value: number, min: number, max: number, padTop: number, plotHeight: number) {
  return padTop + plotHeight - ((value - min) / (max - min)) * plotHeight;
}

function buildAdvertiserSmartCpmPath(points: Array<[number, number]>) {
  if (points.length < 2) return "";
  let path = `M ${points[0][0]} ${points[0][1]}`;
  for (let index = 0; index < points.length - 1; index += 1) {
    const [x0, y0] = points[index];
    const [x1, y1] = points[index + 1];
    const controlX = (x0 + x1) / 2;
    path += ` C ${controlX} ${y0}, ${controlX} ${y1}, ${x1} ${y1}`;
  }
  return path;
}

function AdvertiserSmartCpmWidget({ mode, onModeChange }: { mode: SmartCpmMode; onModeChange: (mode: SmartCpmMode) => void }) {
  const chartWrapRef = useRef<HTMLDivElement | null>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [tooltipStyle, setTooltipStyle] = useState<{ left: number; top: number } | null>(null);

  const chartConfig = useMemo(() => {
    if (mode === "win") {
      return {
        series: [{ data: advertiserSmartCpmWinRateData, color: "#00c896", axis: "left" as const, fmt: (value: number) => `${value.toFixed(1)}%`, name: "Win Rate" }],
        leftTitle: "Win Rate (%)",
        rightTitle: null as string | null,
      };
    }
    if (mode === "saving") {
      return {
        series: [{ data: advertiserSmartCpmSavingsData, color: "#013db9", axis: "left" as const, fmt: (value: number) => `${value.toFixed(1)}%`, name: "Savings" }],
        leftTitle: "Savings (%)",
        rightTitle: null as string | null,
      };
    }
    return {
      series: [
        { data: advertiserSmartCpmSpendData, color: "#013db9", axis: "left" as const, fmt: (value: number) => `$${Math.round(value).toLocaleString()}`, name: "Spend" },
        { data: advertiserSmartCpmWinRateData, color: "#00c896", axis: "right" as const, fmt: (value: number) => `${value.toFixed(1)}%`, name: "Win Rate" },
      ],
      leftTitle: "Spend ($)",
      rightTitle: "Win Rate (%)",
    };
  }, [mode]);

  const chartMetrics = useMemo(() => {
    const seriesMinMax = chartConfig.series.map((series) => {
      const min = Math.min(...series.data);
      const max = Math.max(...series.data);
      const pad = (max - min) * 0.15 + 0.01;
      return { min: min - pad, max: max + pad };
    });
    const n = advertiserSmartCpmLabels.length;
    const W = 1000;
    const H = 232;
    const padL = 46;
    const padR = 46;
    const padT = 10;
    const padB = 22;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const xStep = plotW / (n - 1);
    const xAt = (index: number) => padL + index * xStep;
    const seriesPoints = chartConfig.series.map((series, seriesIndex) => {
      const { min, max } = seriesMinMax[seriesIndex];
      return {
        ...series,
        points: series.data.map((value, index) => [xAt(index), scaleAdvertiserSmartCpmY(value, min, max, padT, plotH)] as [number, number]),
      };
    });
    return { W, H, padL, padR, padT, padB, plotH, xStep, xAt, seriesPoints };
  }, [chartConfig]);

  const activeIndex = hoverIndex ?? advertiserSmartCpmLabels.length - 1;
  const activeX = chartMetrics.xAt(activeIndex);
  const tooltipRows = chartConfig.series.map((series) => ({
    color: series.color,
    name: series.name,
    value: series.fmt(series.data[activeIndex]),
  }));

  return (
    <div className="widget mx-0 max-w-none border border-slate-200 bg-white px-7 py-7 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="head mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[18px] font-bold tracking-[-0.01em] text-slate-950">SmartCPM Optimization</h1>
          <p className="mt-1 text-[13.5px] text-slate-600">Compact view showing spend efficiency, win rate, and savings trend.</p>
        </div>
        <div className="toggle flex rounded-[10px] bg-slate-100 p-[3px]">
          <button type="button" className={["rounded-[8px] px-4 py-2 text-[13px] font-semibold transition", mode === "bid" ? "bg-blue-600 text-white shadow-[0_1px_2px_rgba(1,61,185,0.25)]" : "text-slate-600"].join(" ")} onClick={() => onModeChange("bid")}>Spend vs Win Rate</button>
          <button type="button" className={["rounded-[8px] px-4 py-2 text-[13px] font-semibold transition", mode === "win" ? "bg-blue-600 text-white shadow-[0_1px_2px_rgba(1,61,185,0.25)]" : "text-slate-600"].join(" ")} onClick={() => onModeChange("win")}>Win Rate</button>
          <button type="button" className={["rounded-[8px] px-4 py-2 text-[13px] font-semibold transition", mode === "saving" ? "bg-blue-600 text-white shadow-[0_1px_2px_rgba(1,61,185,0.25)]" : "text-slate-600"].join(" ")} onClick={() => onModeChange("saving")}>Savings</button>
        </div>
      </div>

      <div className="stats mb-6 grid gap-[14px] md:grid-cols-2 xl:grid-cols-4">
        <div className="stat rounded-[12px] border border-slate-200 p-[16px_18px]">
          <div className="label mb-2.5 text-[11px] font-bold uppercase tracking-[0.06em] text-slate-400">Total Spend</div>
          <div className="value mb-1.5 text-[24px] font-bold tracking-[-0.02em] text-slate-950">$12,480</div>
          <div className="sub gray text-[12.5px] font-medium text-slate-400">14-day total</div>
        </div>
        <div className="stat rounded-[12px] border border-slate-200 p-[16px_18px]">
          <div className="label mb-2.5 text-[11px] font-bold uppercase tracking-[0.06em] text-slate-400">Avg eCPM</div>
          <div className="value mb-1.5 text-[24px] font-bold tracking-[-0.02em] text-slate-950">$2.97</div>
          <div className="sub blue text-[12.5px] font-semibold text-blue-600">efficient delivery</div>
        </div>
        <div className="stat rounded-[12px] border border-slate-200 p-[16px_18px]">
          <div className="label mb-2.5 text-[11px] font-bold uppercase tracking-[0.06em] text-slate-400">Avg Win Rate</div>
          <div className="value mb-1.5 text-[24px] font-bold tracking-[-0.02em] text-slate-950">41.7%</div>
          <div className="sub teal text-[12.5px] font-semibold text-[#00997a]">healthy delivery</div>
        </div>
        <div className="stat rounded-[12px] border border-slate-200 p-[16px_18px]">
          <div className="label mb-2.5 text-[11px] font-bold uppercase tracking-[0.06em] text-slate-400">Est. Savings</div>
          <div className="value mb-1.5 text-[24px] font-bold tracking-[-0.02em] text-slate-950">9.7%</div>
          <div className="sub blue text-[12.5px] font-semibold text-blue-600">vs fixed CPM</div>
        </div>
      </div>

      <div className="legend-row mb-5 flex gap-5 text-[12.5px] font-semibold text-slate-600">
        {mode === "bid" ? (
          <>
            <span className="flex items-center gap-1.5"><i className="dot inline-block h-[9px] w-[9px] rounded-full" style={{ background: "#013db9" }} />Spend ($)</span>
            <span className="flex items-center gap-1.5"><i className="dot inline-block h-[9px] w-[9px] rounded-full" style={{ background: "#00c896" }} />Win Rate (%)</span>
          </>
        ) : mode === "win" ? (
          <span className="flex items-center gap-1.5"><i className="dot inline-block h-[9px] w-[9px] rounded-full" style={{ background: "#00c896" }} />Win Rate (%)</span>
        ) : (
          <span className="flex items-center gap-1.5"><i className="dot inline-block h-[9px] w-[9px] rounded-full" style={{ background: "#013db9" }} />Savings (%)</span>
        )}
      </div>

      <div ref={chartWrapRef} className="chart-wrap relative mb-2 h-[232px]">
        <svg
          viewBox={`0 0 ${chartMetrics.W} ${chartMetrics.H}`}
          preserveAspectRatio="none"
          className="h-full w-full overflow-visible"
          onMouseLeave={() => setHoverIndex(null)}
        >
          {Array.from({ length: 5 }).map((_, index) => {
            const y = chartMetrics.padT + (chartMetrics.plotH / 4) * index;
            return <line key={index} x1={chartMetrics.padL} x2={chartMetrics.W - chartMetrics.padR} y1={y} y2={y} stroke="#eef1f6" strokeWidth="1" />;
          })}

          {advertiserSmartCpmLabels.map((label, index) => {
            if (index % 2 !== 0 && index !== advertiserSmartCpmLabels.length - 1) return null;
            const x = chartMetrics.xAt(index);
            return (
              <text key={label} x={x} y={chartMetrics.H - 6} fill="#98a2b3" fontSize="11" fontFamily="inherit" textAnchor={index === 0 ? "start" : index === advertiserSmartCpmLabels.length - 1 ? "end" : "middle"}>
                {label}
              </text>
            );
          })}

          {chartMetrics.seriesPoints.map((series) => (
            <path key={series.name} d={buildAdvertiserSmartCpmPath(series.points)} fill="none" stroke={series.color} strokeWidth={series.name === "Win Rate" ? 3 : 2.5} strokeLinecap="round" strokeLinejoin="round" />
          ))}

          {chartConfig.rightTitle ? (
            <text x={4} y="14" fill="#667085" fontSize="11.5" fontWeight="600" fontFamily="inherit" textAnchor="start">{chartConfig.leftTitle}</text>
          ) : (
            <text x={4} y="14" fill="#667085" fontSize="11.5" fontWeight="600" fontFamily="inherit" textAnchor="start">{chartConfig.leftTitle}</text>
          )}
          {chartConfig.rightTitle ? (
            <text x={chartMetrics.W - 4} y="14" fill="#667085" fontSize="11.5" fontWeight="600" fontFamily="inherit" textAnchor="end">{chartConfig.rightTitle}</text>
          ) : null}

          {hoverIndex !== null ? (
            <>
              <line x1={activeX} x2={activeX} y1={chartMetrics.padT} y2={chartMetrics.H - chartMetrics.padB} stroke="#d0d5dd" strokeDasharray="3 3" />
              {chartMetrics.seriesPoints.map((series) => {
                const [x, y] = series.points[hoverIndex];
                return <circle key={`${series.name}-dot`} cx={x} cy={y} r="5" fill="#fff" stroke={series.color} strokeWidth="2.5" />;
              })}
            </>
          ) : null}

          {advertiserSmartCpmLabels.map((_, index) => {
            const x = chartMetrics.xAt(index) - chartMetrics.xStep / 2;
            return (
              <rect
                key={`hit-${index}`}
                x={x}
                y={chartMetrics.padT}
                width={chartMetrics.xStep}
                height={chartMetrics.plotH}
                fill="transparent"
                onMouseEnter={() => {
                  setHoverIndex(index);
                  if (!chartWrapRef.current) return;
                  const wrapRect = chartWrapRef.current.getBoundingClientRect();
                  const xPct = chartMetrics.xAt(index) / chartMetrics.W;
                  let left = xPct * wrapRect.width + 16;
                  if (left + 160 > wrapRect.width) left = xPct * wrapRect.width - 176;
                  setTooltipStyle({ left: Math.max(0, left), top: 10 });
                }}
              />
            );
          })}
        </svg>
        <div
          className="pointer-events-none absolute z-[5] rounded-[10px] border border-slate-200 bg-white px-[14px] py-[10px] text-[12.5px] opacity-0 shadow-[0_4px_12px_rgba(16,24,40,0.08)] transition-opacity"
          style={{
            opacity: hoverIndex === null ? 0 : 1,
            left: tooltipStyle?.left ?? 0,
            top: tooltipStyle?.top ?? 0,
          }}
        >
          <div className="mb-1 font-bold text-slate-950">{advertiserSmartCpmLabels[activeIndex]}</div>
          {tooltipRows.map((row) => (
            <div key={row.name} className="mt-[3px] flex items-center gap-1.5 font-semibold text-slate-600">
              <i className="inline-block h-[9px] w-[9px] rounded-full" style={{ background: row.color }} />
              {row.name}: {row.value}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-[14px] border border-slate-100 bg-slate-50 p-3">
          <div className="mb-1 flex items-center justify-between gap-2 text-[13px] font-black text-slate-950">Spend Efficiency <span className="rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-black text-emerald-700">good</span></div>
          <div className="text-[12px] font-semibold leading-5 text-slate-600">Spend is trending upward while win rate holds steady — delivery is scaling efficiently.</div>
        </div>
        <div className="rounded-[14px] border border-slate-100 bg-slate-50 p-3">
          <div className="mb-1 flex items-center justify-between gap-2 text-[13px] font-black text-slate-950">Win Rate Stability <span className="rounded-full bg-blue-100 px-2 py-1 text-[10px] font-black text-blue-700">stable</span></div>
          <div className="text-[12px] font-semibold leading-5 text-slate-600">Win rate has stayed consistent, indicating efficient bidding without overspend.</div>
        </div>
        <div className="rounded-[14px] border border-slate-100 bg-slate-50 p-3">
          <div className="mb-1 flex items-center justify-between gap-2 text-[13px] font-black text-slate-950">Pacing Impact <span className="rounded-full bg-blue-100 px-2 py-1 text-[10px] font-black text-blue-700">stable</span></div>
          <div className="text-[12px] font-semibold leading-5 text-slate-600">Current win-rate trend is not affecting daily pacing commitments.</div>
        </div>
        <div className="rounded-[14px] border border-slate-100 bg-slate-50 p-3">
          <div className="mb-1 flex items-center justify-between gap-2 text-[13px] font-black text-slate-950">Savings Outlook <span className="rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-black text-emerald-700">positive</span></div>
          <div className="text-[12px] font-semibold leading-5 text-slate-600">Current performance suggests continued savings against a fixed CPM strategy.</div>
        </div>
      </div>
    </div>
  );
}

const DASHBOARD_STUDIO_STORAGE_KEY = "dsp_dashboard_studio_v3";
const DEFAULT_DASHBOARD_STORAGE_KEY = "dsp_default_dashboard_v1";
const CAMPAIGN_BUILDER_SNAPSHOTS_STORAGE_KEY = "dsp_campaign_builder_snapshots_v1";
const CAMPAIGN_ROWS_STORAGE_KEY = "dsp_campaign_rows_v1";
const IO_ROWS_STORAGE_KEY = "dsp_io_rows_v1";
const CREATIVE_ROWS_STORAGE_KEY = "dsp_creative_rows_v1";
const INVENTORY_PARTNER_ROWS_STORAGE_KEY = "dsp_inventory_partner_rows_v1";
const CREATIVE_PREVIEW_STORAGE_KEY = "dsp_creative_preview_v1";
const SHELL_VIEW_STATE_STORAGE_KEY = "dsp_shell_view_state_v1";
const MAX_STORED_PREVIEW_LENGTH = 25000;

function readStoredGlobalAdvertiser() {
  if (typeof window === "undefined") return "TrendCart";
  return window.localStorage.getItem("dsp_global_advertiser_v1") ?? "TrendCart";
}

function readPersistedShellViewState(): PersistedShellViewState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(SHELL_VIEW_STATE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedShellViewState> | null;
    if (!parsed || typeof parsed !== "object") return null;
    if (typeof parsed.selectedModule !== "string" || !(parsed.selectedModule in moduleLabels)) return null;
    return {
      selectedModule: parsed.selectedModule as ModuleKey,
      campaignBuilderMode: parsed.campaignBuilderMode === "builder" || parsed.campaignBuilderMode === "list" ? parsed.campaignBuilderMode : undefined,
      editingCampaignId: typeof parsed.editingCampaignId === "string" ? parsed.editingCampaignId : null,
      campaignViewSourceModule:
        parsed.campaignViewSourceModule === "advertisers" || parsed.campaignViewSourceModule === "insertionOrders" || parsed.campaignViewSourceModule === "supplyPartners"
          ? parsed.campaignViewSourceModule
          : null,
      campaignIoScopedIds: Array.isArray(parsed.campaignIoScopedIds) ? parsed.campaignIoScopedIds.filter((value): value is string => typeof value === "string") : null,
      creativeBuilderMode: parsed.creativeBuilderMode === "builder" || parsed.creativeBuilderMode === "list" ? parsed.creativeBuilderMode : undefined,
      creativeBuilderStep: parsed.creativeBuilderStep === 1 || parsed.creativeBuilderStep === 2 || parsed.creativeBuilderStep === 3 ? parsed.creativeBuilderStep : undefined,
      editingCreativeId: typeof parsed.editingCreativeId === "string" ? parsed.editingCreativeId : null,
      createIoOpen: typeof parsed.createIoOpen === "boolean" ? parsed.createIoOpen : undefined,
      ioModalMode: parsed.ioModalMode === "create" || parsed.ioModalMode === "edit" ? parsed.ioModalMode : undefined,
      editingIoId: typeof parsed.editingIoId === "string" ? parsed.editingIoId : null,
      advertiserModalOpen: typeof parsed.advertiserModalOpen === "boolean" ? parsed.advertiserModalOpen : undefined,
      advertiserModalMode: parsed.advertiserModalMode === "create" || parsed.advertiserModalMode === "edit" ? parsed.advertiserModalMode : undefined,
      editingAdvertiserId: typeof parsed.editingAdvertiserId === "string" ? parsed.editingAdvertiserId : null,
      userModalOpen: typeof parsed.userModalOpen === "boolean" ? parsed.userModalOpen : undefined,
      editingUserId: typeof parsed.editingUserId === "string" ? parsed.editingUserId : null,
      reportsMode: parsed.reportsMode === "landing" || parsed.reportsMode === "detail" ? parsed.reportsMode : undefined,
      newReportsEntryContext: parsed.newReportsEntryContext && typeof parsed.newReportsEntryContext === "object" ? (parsed.newReportsEntryContext as NewReportsEntryContext) : null,
      selectedReportType: typeof parsed.selectedReportType === "string" ? (parsed.selectedReportType as ReportTypeKey) : null,
      activeReportTab: typeof parsed.activeReportTab === "string" ? (parsed.activeReportTab as ReportTabKey) : undefined,
      selectedReportCampaignId: typeof parsed.selectedReportCampaignId === "string" ? parsed.selectedReportCampaignId : null,
      reportBreadcrumbSourceModule:
        parsed.reportBreadcrumbSourceModule === "campaigns" ||
        parsed.reportBreadcrumbSourceModule === "creatives" ||
        parsed.reportBreadcrumbSourceModule === "advertisers" ||
        parsed.reportBreadcrumbSourceModule === "insertionOrders" ||
        parsed.reportBreadcrumbSourceModule === "supplyPartners"
          ? parsed.reportBreadcrumbSourceModule
          : null,
      inventoryPartnerModalOpen: typeof parsed.inventoryPartnerModalOpen === "boolean" ? parsed.inventoryPartnerModalOpen : undefined,
      inventoryPartnerEditingId: typeof parsed.inventoryPartnerEditingId === "string" ? parsed.inventoryPartnerEditingId : null,
    };
  } catch {
    return null;
  }
}

function readStoredCreativePreview(creativeId?: string | null, fileName?: string) {
  if (typeof window === "undefined") return "";
  try {
    if (creativeId) {
      const byId = window.localStorage.getItem(`${CREATIVE_PREVIEW_STORAGE_KEY}:id:${creativeId}`);
      if (byId) return byId;
    }
    if (fileName) {
      const byName = window.localStorage.getItem(`${CREATIVE_PREVIEW_STORAGE_KEY}:file:${fileName}`);
      if (byName) return byName;
    }
  } catch {
    return "";
  }
  return "";
}

function resolveStoredCreativePreview(creativeId: string | undefined, fileName: string | undefined, previewUrl?: string) {
  if (previewUrl && !previewUrl.startsWith("blob:")) return previewUrl;
  return readStoredCreativePreview(creativeId, fileName);
}

function storeCreativePreview(creativeId: string | null | undefined, fileName: string | undefined, previewUrl: string) {
  if (typeof window === "undefined" || !previewUrl) return;
  if (previewUrl.length > MAX_STORED_PREVIEW_LENGTH) return;
  try {
    if (creativeId) {
      window.localStorage.setItem(`${CREATIVE_PREVIEW_STORAGE_KEY}:id:${creativeId}`, previewUrl);
    }
    if (fileName) {
      window.localStorage.setItem(`${CREATIVE_PREVIEW_STORAGE_KEY}:file:${fileName}`, previewUrl);
    }
  } catch {
    // ignore storage issues
  }
}

function pruneOversizedCreativePreviews() {
  if (typeof window === "undefined") return;
  try {
    const keysToRemove: string[] = [];
    for (let index = 0; index < window.localStorage.length; index += 1) {
      const key = window.localStorage.key(index);
      if (!key || !key.startsWith(`${CREATIVE_PREVIEW_STORAGE_KEY}:`)) continue;
      const value = window.localStorage.getItem(key) ?? "";
      if (value.length > MAX_STORED_PREVIEW_LENGTH) keysToRemove.push(key);
    }
    keysToRemove.forEach((key) => window.localStorage.removeItem(key));
  } catch {
    // ignore storage cleanup issues
  }
}

function normalizeCampaignRow(row: Partial<CampaignListRow>): CampaignListRow {
  const seededMatch = campaignListingRows.find((candidate) => candidate.id === row.id);
  const budget = typeof row.budget === "number" ? row.budget : seededMatch?.budget ?? 0;
  const spend = typeof row.spend === "number" ? row.spend : seededMatch?.spend ?? 0;
  const fallbackImpressions = seededMatch?.impressions ?? Math.max(25000, Math.round(Math.max(budget, 1) * 42));
  const fallbackClicks = seededMatch?.clicks ?? Math.max(120, Math.round(fallbackImpressions * 0.008));

  return {
    id: row.id ?? seededMatch?.id ?? `CMP-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    ioId: row.ioId ?? seededMatch?.ioId,
    name: row.name ?? seededMatch?.name ?? "Untitled Campaign",
    advertiser: row.advertiser ?? seededMatch?.advertiser ?? "Unknown Advertiser",
    status: row.status ?? seededMatch?.status ?? "Draft",
    startDate: row.startDate ?? seededMatch?.startDate ?? formatDateInputValue(new Date()),
    endDate: row.endDate ?? seededMatch?.endDate ?? formatDateInputValue(new Date()),
    budget,
    spend,
    impressions: typeof row.impressions === "number" ? row.impressions : fallbackImpressions,
    clicks: typeof row.clicks === "number" ? row.clicks : fallbackClicks,
    ctr: typeof row.ctr === "number" ? row.ctr : seededMatch?.ctr ?? 0,
    winRate: typeof row.winRate === "number" ? row.winRate : seededMatch?.winRate ?? 0,
    pacing: row.pacing ?? seededMatch?.pacing ?? "On track",
    pacingPercent: typeof row.pacingPercent === "number" ? row.pacingPercent : seededMatch?.pacingPercent ?? 50,
    biddingStrategy: row.biddingStrategy ?? seededMatch?.biddingStrategy ?? "smartCPM",
  };
}

function normalizeCampaignRows(rows: unknown): CampaignListRow[] {
  if (!Array.isArray(rows) || !rows.length) return campaignListingRows;
  return rows.map((row) => normalizeCampaignRow((row ?? {}) as Partial<CampaignListRow>));
}

function normalizeCreativeRow(row: Partial<CreativeListRow>): CreativeListRow {
  const seededMatch = creativeListingRows.find((candidate) => candidate.id === row.id);
  const linkedCampaignIds = Array.isArray(row.linkedCampaignIds)
    ? row.linkedCampaignIds.filter((value): value is string => typeof value === "string" && Boolean(value))
    : seededMatch?.linkedCampaignIds ?? [];
  const linkedCampaignNames = Array.isArray(row.linkedCampaignNames)
    ? row.linkedCampaignNames.filter((value): value is string => typeof value === "string" && Boolean(value))
    : seededMatch?.linkedCampaignNames ?? [];
  const linkedCampaigns = typeof row.linkedCampaigns === "number" && Number.isFinite(row.linkedCampaigns)
    ? row.linkedCampaigns
    : Math.max(linkedCampaignIds.length, linkedCampaignNames.length, seededMatch?.linkedCampaigns ?? 0);
  const normalizedAssets = Array.isArray(row.assets)
    ? row.assets.map((asset) => ({
        ...asset,
        previewUrl: resolveStoredCreativePreview(row.id, asset.fileName, asset.previewUrl) || "",
        jsTag: (asset as any).jsTag ?? "",
      }))
    : seededMatch?.assets ?? [];
  const inferredBrandSafetyEnabled = typeof row.brandSafetyEnabled === "boolean"
    ? row.brandSafetyEnabled
    : Boolean(
      row.creativeTags
      || row.iabCategories?.length
      || normalizedAssets.some((asset) => asset.creativeTags || asset.iabCategories?.length || (asset as any).brandSafetyTags || (asset as any).brandSafetyIabCategories?.length)
    );
  const normalizedCompanionSize = (row as any).vidCompanionSize ?? (seededMatch as any)?.vidCompanionSize ?? "300×250";
  const normalizedCompanionMatch = String(normalizedCompanionSize).match(/^\s*(\d+)\s*[×x]\s*(\d+)\s*$/i);
  const inferredAudioSource = (row as any).audSource ?? (seededMatch as any)?.audSource ?? (
    (row as any).audFileName?.trim() || (seededMatch as any)?.audFileName?.trim() ? "file"
    : (row as any).audVastXml?.trim() || (seededMatch as any)?.audVastXml?.trim() ? "xml"
    : (row as any).audVastUrl?.trim() || (row as any).audMediaFileUrl?.trim() || (seededMatch as any)?.audVastUrl?.trim() || (seededMatch as any)?.audMediaFileUrl?.trim() ? "url"
    : ""
  );

  return {
    id: row.id ?? seededMatch?.id ?? `CRT-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    createdOrder: row.createdOrder ?? seededMatch?.createdOrder,
    name: row.name ?? seededMatch?.name ?? "Untitled Creative",
    advertiser: row.advertiser ?? seededMatch?.advertiser ?? "Unknown Advertiser",
    startDate: row.startDate ?? seededMatch?.startDate ?? formatDateInputValue(new Date()),
    endDate: row.endDate ?? seededMatch?.endDate ?? formatDateInputValue(new Date()),
    dimension: row.dimension ?? seededMatch?.dimension ?? "—",
    type: row.type ?? seededMatch?.type ?? "Image",
    linkedCampaigns,
    impressions: typeof row.impressions === "number" ? row.impressions : seededMatch?.impressions ?? 0,
    clicks: typeof row.clicks === "number" ? row.clicks : seededMatch?.clicks ?? 0,
    ctr: typeof row.ctr === "number" ? row.ctr : seededMatch?.ctr ?? 0,
    status: row.status ?? seededMatch?.status ?? "Draft",
    clickThroughUrl: row.clickThroughUrl ?? seededMatch?.clickThroughUrl,
    altText: row.altText ?? seededMatch?.altText,
    fileName: row.fileName ?? seededMatch?.fileName,
    fileType: row.fileType ?? seededMatch?.fileType,
    previewUrl: resolveStoredCreativePreview(row.id, row.fileName, row.previewUrl)
      || (seededMatch?.previewUrl && !seededMatch.previewUrl.startsWith("blob:") ? seededMatch.previewUrl : ""),
    jsTag: (row as any).jsTag ?? (seededMatch as any)?.jsTag,
    selectedDimension: row.selectedDimension ?? seededMatch?.selectedDimension,
    customWidth: row.customWidth ?? seededMatch?.customWidth,
    customHeight: row.customHeight ?? seededMatch?.customHeight,
    brandSafetyEnabled: inferredBrandSafetyEnabled,
    creativeTags: row.creativeTags ?? seededMatch?.creativeTags ?? "",
    iabCategories: row.iabCategories ?? seededMatch?.iabCategories ?? [],
    natTemplate: (row as any).natTemplate ?? (seededMatch as any)?.natTemplate ?? "In-feed Content",
    natPlacementType: (row as any).natPlacementType ?? (seededMatch as any)?.natPlacementType ?? "1 — In-feed / In-stream",
    natContextType: (row as any).natContextType ?? (seededMatch as any)?.natContextType ?? "1 — Content-centric (article, news, video)",
    natVersion: (row as any).natVersion ?? (seededMatch as any)?.natVersion ?? "1.2",
    natIabCategory: (row as any).natIabCategory ?? (seededMatch as any)?.natIabCategory ?? "IAB1 — Arts & Entertainment",
    natLanguage: (row as any).natLanguage ?? (seededMatch as any)?.natLanguage ?? "en — English",
    natUniversalAdId: (row as any).natUniversalAdId ?? (seededMatch as any)?.natUniversalAdId ?? "",
    natCreativeId: (row as any).natCreativeId ?? (seededMatch as any)?.natCreativeId ?? "",
    natCampaign: (row as any).natCampaign ?? (seededMatch as any)?.natCampaign ?? "",
    natStatus: (row as any).natStatus ?? (seededMatch as any)?.natStatus ?? "Draft",
    natTitle: (row as any).natTitle ?? (seededMatch as any)?.natTitle ?? "",
    natBrand: (row as any).natBrand ?? (seededMatch as any)?.natBrand ?? "",
    natDesc: (row as any).natDesc ?? (seededMatch as any)?.natDesc ?? "",
    natDesc2: (row as any).natDesc2 ?? (seededMatch as any)?.natDesc2 ?? "",
    natRating: (row as any).natRating ?? (seededMatch as any)?.natRating ?? "",
    natLikeCount: (row as any).natLikeCount ?? (seededMatch as any)?.natLikeCount ?? "",
    natDownloadCount: (row as any).natDownloadCount ?? (seededMatch as any)?.natDownloadCount ?? "",
    natPrice: (row as any).natPrice ?? (seededMatch as any)?.natPrice ?? "",
    natSalePrice: (row as any).natSalePrice ?? (seededMatch as any)?.natSalePrice ?? "",
    natDisplayUrl: (row as any).natDisplayUrl ?? (seededMatch as any)?.natDisplayUrl ?? "",
    natPhone: (row as any).natPhone ?? (seededMatch as any)?.natPhone ?? "",
    natAddress: (row as any).natAddress ?? (seededMatch as any)?.natAddress ?? "",
    natClickUrl: (row as any).natClickUrl ?? (seededMatch as any)?.natClickUrl ?? "",
    natMainImageName: (row as any).natMainImageName ?? (seededMatch as any)?.natMainImageName ?? "",
    natMainImagePreviewUrl: (resolveStoredCreativePreview(row.id, (row as any).natMainImageName ?? (seededMatch as any)?.natMainImageName, (row as any).natMainImagePreviewUrl)
      || (seededMatch as any)?.natMainImagePreviewUrl) ?? "",
    natIconImageName: (row as any).natIconImageName ?? (seededMatch as any)?.natIconImageName ?? "",
    natIconImagePreviewUrl: (resolveStoredCreativePreview(row.id, (row as any).natIconImageName ?? (seededMatch as any)?.natIconImageName, (row as any).natIconImagePreviewUrl)
      || (seededMatch as any)?.natIconImagePreviewUrl) ?? "",
    natLogoImageName: (row as any).natLogoImageName ?? (seededMatch as any)?.natLogoImageName ?? "",
    natLogoImagePreviewUrl: (resolveStoredCreativePreview(row.id, (row as any).natLogoImageName ?? (seededMatch as any)?.natLogoImageName, (row as any).natLogoImagePreviewUrl)
      || (seededMatch as any)?.natLogoImagePreviewUrl) ?? "",
    natMainImageUrl: (resolveStoredCreativePreview(row.id, (row as any).natMainImageName ?? (seededMatch as any)?.natMainImageName, (row as any).natMainImageUrl)
      || (seededMatch as any)?.natMainImageUrl) ?? "",
    natIconImageUrl: (resolveStoredCreativePreview(row.id, (row as any).natIconImageName ?? (seededMatch as any)?.natIconImageName, (row as any).natIconImageUrl)
      || (seededMatch as any)?.natIconImageUrl) ?? "",
    natLogoImageUrl: (resolveStoredCreativePreview(row.id, (row as any).natLogoImageName ?? (seededMatch as any)?.natLogoImageName, (row as any).natLogoImageUrl)
      || (seededMatch as any)?.natLogoImageUrl) ?? "",
    natVideoUrl: (resolveStoredCreativePreview(row.id, (row as any).natVideoFileName ?? (seededMatch as any)?.natVideoFileName, (row as any).natVideoUrl)
      || (seededMatch as any)?.natVideoUrl) ?? "",
    natVideoDuration: (row as any).natVideoDuration ?? (seededMatch as any)?.natVideoDuration ?? "",
    natVideoMinDuration: (row as any).natVideoMinDuration ?? (seededMatch as any)?.natVideoMinDuration ?? "",
    natVideoMaxDuration: (row as any).natVideoMaxDuration ?? (seededMatch as any)?.natVideoMaxDuration ?? "",
    natVideoProtocols: (row as any).natVideoProtocols ?? (seededMatch as any)?.natVideoProtocols ?? [],
    natVideoMimeTypes: (row as any).natVideoMimeTypes ?? (seededMatch as any)?.natVideoMimeTypes ?? [],
    natClickDeepLink: (row as any).natClickDeepLink ?? (seededMatch as any)?.natClickDeepLink ?? "",
    natFallbackUrl: (row as any).natFallbackUrl ?? (seededMatch as any)?.natFallbackUrl ?? "",
    natClickOverride: (row as any).natClickOverride ?? (seededMatch as any)?.natClickOverride ?? "No override — use link URL",
    natClickTrackers: (row as any).natClickTrackers ?? (seededMatch as any)?.natClickTrackers ?? "",
    natEventImpression: (row as any).natEventImpression ?? (seededMatch as any)?.natEventImpression ?? [""],
    natEventJsImpression: (row as any).natEventJsImpression ?? (seededMatch as any)?.natEventJsImpression ?? "",
    natEventView50: (row as any).natEventView50 ?? (seededMatch as any)?.natEventView50 ?? [""],
    natEventView100: (row as any).natEventView100 ?? (seededMatch as any)?.natEventView100 ?? [""],
    natEventViewVideo50: (row as any).natEventViewVideo50 ?? (seededMatch as any)?.natEventViewVideo50 ?? [""],
    natMeasurementVendor: (row as any).natMeasurementVendor ?? (seededMatch as any)?.natMeasurementVendor ?? "None",
    natMeasurementIntegration: (row as any).natMeasurementIntegration ?? (seededMatch as any)?.natMeasurementIntegration ?? "JS Tag (native friendly)",
    natMeasurementTagType: (row as any).natMeasurementTagType ?? (seededMatch as any)?.natMeasurementTagType ?? "JavaScript",
    natMeasurementTag: (row as any).natMeasurementTag ?? (seededMatch as any)?.natMeasurementTag ?? "",
    natPrivacyUrl: (row as any).natPrivacyUrl ?? (seededMatch as any)?.natPrivacyUrl ?? "",
    natPrivacyText: (row as any).natPrivacyText ?? (seededMatch as any)?.natPrivacyText ?? "",
    natGdprConsent: (row as any).natGdprConsent ?? (seededMatch as any)?.natGdprConsent ?? "Auto (detect from bid request regs.gdpr)",
    natUsPrivacy: (row as any).natUsPrivacy ?? (seededMatch as any)?.natUsPrivacy ?? "Auto (detect from regs.ext.us_privacy)",
    natCoppa: (row as any).natCoppa ?? (seededMatch as any)?.natCoppa ?? "No — not directed at children",
    natAdDisclosure: (row as any).natAdDisclosure ?? (seededMatch as any)?.natAdDisclosure ?? "Sponsored",
    vidSource: (row as any).vidSource ?? (seededMatch as any)?.vidSource ?? "",
    vidAdType: (row as any).vidAdType ?? (seededMatch as any)?.vidAdType ?? "Video — Linear",
    vidName: (row as any).vidName ?? (seededMatch as any)?.vidName ?? "",
    vidAssetType: (row as any).vidAssetType ?? (seededMatch as any)?.vidAssetType ?? "Video File",
    vidDuration: (row as any).vidDuration ?? (seededMatch as any)?.vidDuration ?? "",
    vidMimeType: (row as any).vidMimeType ?? (seededMatch as any)?.vidMimeType ?? "",
    vidResolution: (row as any).vidResolution ?? (seededMatch as any)?.vidResolution ?? "",
    vidAspectRatio: (row as any).vidAspectRatio ?? (seededMatch as any)?.vidAspectRatio ?? "",
    vidBitrate: (row as any).vidBitrate ?? (seededMatch as any)?.vidBitrate ?? "",
    vidFileSize: (row as any).vidFileSize ?? (seededMatch as any)?.vidFileSize ?? "",
    vidSkippable: (row as any).vidSkippable ?? (seededMatch as any)?.vidSkippable ?? "No",
    vidClickUrl: (row as any).vidClickUrl ?? (seededMatch as any)?.vidClickUrl ?? "",
    vidFileName: (row as any).vidFileName ?? (seededMatch as any)?.vidFileName ?? "",
    vidFileType: (row as any).vidFileType ?? (seededMatch as any)?.vidFileType ?? "",
    vidVastProtocols: (row as any).vidVastProtocols ?? (seededMatch as any)?.vidVastProtocols ?? "",
    vidApiFrameworks: (row as any).vidApiFrameworks ?? (seededMatch as any)?.vidApiFrameworks ?? "",
    vidStartDelay: (row as any).vidStartDelay ?? (seededMatch as any)?.vidStartDelay ?? "",
    vidStartDelaySeconds: (row as any).vidStartDelaySeconds ?? (seededMatch as any)?.vidStartDelaySeconds ?? "",
    vidLinearity: (row as any).vidLinearity ?? (seededMatch as any)?.vidLinearity ?? "1 — Linear (In-stream)",
    vidSkipAllowed: (row as any).vidSkipAllowed ?? (seededMatch as any)?.vidSkipAllowed ?? "0 — No, Non-skippable",
    vidSkipOffset: (row as any).vidSkipOffset ?? (seededMatch as any)?.vidSkipOffset ?? "",
    vidCompanionAttach: (row as any).vidCompanionAttach ?? (seededMatch as any)?.vidCompanionAttach ?? "No",
    vidCompanionSize: normalizedCompanionSize,
    vidCompanionWidth: (row as any).vidCompanionWidth ?? (seededMatch as any)?.vidCompanionWidth ?? (normalizedCompanionMatch?.[1] ?? ""),
    vidCompanionHeight: (row as any).vidCompanionHeight ?? (seededMatch as any)?.vidCompanionHeight ?? (normalizedCompanionMatch?.[2] ?? ""),
    vidCompanionImageName: (row as any).vidCompanionImageName ?? (seededMatch as any)?.vidCompanionImageName ?? "",
    vidCompanionClickUrl: (row as any).vidCompanionClickUrl ?? (seededMatch as any)?.vidCompanionClickUrl ?? "",
    audSource: inferredAudioSource,
    audAssetType: (row as any).audAssetType ?? (seededMatch as any)?.audAssetType ?? "",
    audName: (row as any).audName ?? (seededMatch as any)?.audName ?? "",
    audClickUrl: (row as any).audClickUrl ?? (seededMatch as any)?.audClickUrl ?? "",
    audProtocol: (row as any).audProtocol ?? (seededMatch as any)?.audProtocol ?? "",
    audApiFrameworks: (row as any).audApiFrameworks ?? (seededMatch as any)?.audApiFrameworks ?? "",
    audVastProtocols: (row as any).audVastProtocols ?? (seededMatch as any)?.audVastProtocols ?? "",
    audDuration: (row as any).audDuration ?? (seededMatch as any)?.audDuration ?? "",
    audMimeType: (row as any).audMimeType ?? (seededMatch as any)?.audMimeType ?? "",
    audBitrate: (row as any).audBitrate ?? (seededMatch as any)?.audBitrate ?? "",
    audSampleRate: (row as any).audSampleRate ?? (seededMatch as any)?.audSampleRate ?? "",
    audChannels: (row as any).audChannels ?? (seededMatch as any)?.audChannels ?? "",
    audSkippable: (row as any).audSkippable ?? (seededMatch as any)?.audSkippable ?? "",
    audSkipOffset: (row as any).audSkipOffset ?? (seededMatch as any)?.audSkipOffset ?? "",
    audFileName: (row as any).audFileName ?? (seededMatch as any)?.audFileName ?? "",
    audFileType: (row as any).audFileType ?? (seededMatch as any)?.audFileType ?? "",
    audFileSize: (row as any).audFileSize ?? (seededMatch as any)?.audFileSize ?? "",
    audResolution: (row as any).audResolution ?? (seededMatch as any)?.audResolution ?? "",
    audAspectRatio: (row as any).audAspectRatio ?? (seededMatch as any)?.audAspectRatio ?? "",
    audVastUrl: (row as any).audVastUrl ?? (seededMatch as any)?.audVastUrl ?? "",
    audVastXml: (row as any).audVastXml ?? (seededMatch as any)?.audVastXml ?? "",
    audVastVersion: (row as any).audVastVersion ?? (seededMatch as any)?.audVastVersion ?? "",
    audMediaFileUrl: (row as any).audMediaFileUrl ?? (seededMatch as any)?.audMediaFileUrl ?? "",
    audStartDelay: (row as any).audStartDelay ?? (seededMatch as any)?.audStartDelay ?? "",
    audStartDelaySeconds: (row as any).audStartDelaySeconds ?? (seededMatch as any)?.audStartDelaySeconds ?? "",
    audLinearity: (row as any).audLinearity ?? (seededMatch as any)?.audLinearity ?? "",
    audSkipAllowed: (row as any).audSkipAllowed ?? (seededMatch as any)?.audSkipAllowed ?? "",
    audCompanionAttach: (row as any).audCompanionAttach ?? (seededMatch as any)?.audCompanionAttach ?? "No",
    audCompanionSize: (row as any).audCompanionSize ?? (seededMatch as any)?.audCompanionSize ?? "",
    audCompanionWidth: (row as any).audCompanionWidth ?? (seededMatch as any)?.audCompanionWidth ?? "",
    audCompanionHeight: (row as any).audCompanionHeight ?? (seededMatch as any)?.audCompanionHeight ?? "",
    audCompanionImageName: (row as any).audCompanionImageName ?? (seededMatch as any)?.audCompanionImageName ?? "",
    audCompanionClickUrl: (row as any).audCompanionClickUrl ?? (seededMatch as any)?.audCompanionClickUrl ?? "",
    audiotrackerImpression: (row as any).audiotrackerImpression ?? (seededMatch as any)?.audiotrackerImpression ?? "",
    audiotrackerCreativeView: (row as any).audiotrackerCreativeView ?? (seededMatch as any)?.audiotrackerCreativeView ?? "",
    audiotrackerClick: (row as any).audiotrackerClick ?? (seededMatch as any)?.audiotrackerClick ?? "",
    audiotrackerStart: (row as any).audiotrackerStart ?? (seededMatch as any)?.audiotrackerStart ?? "",
    audiotrackerFirstQuartile: (row as any).audiotrackerFirstQuartile ?? (seededMatch as any)?.audiotrackerFirstQuartile ?? "",
    audiotrackerMidpoint: (row as any).audiotrackerMidpoint ?? (seededMatch as any)?.audiotrackerMidpoint ?? "",
    audiotrackerThirdQuartile: (row as any).audiotrackerThirdQuartile ?? (seededMatch as any)?.audiotrackerThirdQuartile ?? "",
    audiotrackerComplete: (row as any).audiotrackerComplete ?? (seededMatch as any)?.audiotrackerComplete ?? "",
    audiotrackerError: (row as any).audiotrackerError ?? (seededMatch as any)?.audiotrackerError ?? "",
    audiotrackerMute: (row as any).audiotrackerMute ?? (seededMatch as any)?.audiotrackerMute ?? "",
    audiotrackerUnmute: (row as any).audiotrackerUnmute ?? (seededMatch as any)?.audiotrackerUnmute ?? "",
    audiotrackerPause: (row as any).audiotrackerPause ?? (seededMatch as any)?.audiotrackerPause ?? "",
    audiotrackerResume: (row as any).audiotrackerResume ?? (seededMatch as any)?.audiotrackerResume ?? "",
    audiotrackerSkip: (row as any).audiotrackerSkip ?? (seededMatch as any)?.audiotrackerSkip ?? "",
    audiotrackerClose: (row as any).audiotrackerClose ?? (seededMatch as any)?.audiotrackerClose ?? "",
    vidVastUrl: (row as any).vidVastUrl ?? (seededMatch as any)?.vidVastUrl ?? "",
    vidMaxWrapperDepth: (row as any).vidMaxWrapperDepth ?? (seededMatch as any)?.vidMaxWrapperDepth ?? "3 — recommended ceiling",
    vidWrapperTimeout: (row as any).vidWrapperTimeout ?? (seededMatch as any)?.vidWrapperTimeout ?? "",
    vidVastVersion: (row as any).vidVastVersion ?? (seededMatch as any)?.vidVastVersion ?? "",
    vidAdSystem: (row as any).vidAdSystem ?? (seededMatch as any)?.vidAdSystem ?? "",
    vidUniversalAdId: (row as any).vidUniversalAdId ?? (seededMatch as any)?.vidUniversalAdId ?? "",
    vidMediaFileUrl: (row as any).vidMediaFileUrl ?? (seededMatch as any)?.vidMediaFileUrl ?? "",
    vidWrapperCount: (row as any).vidWrapperCount ?? (seededMatch as any)?.vidWrapperCount ?? "",
    vidContainsVpaid: (row as any).vidContainsVpaid ?? (seededMatch as any)?.vidContainsVpaid ?? "",
    vidVastXml: (row as any).vidVastXml ?? (seededMatch as any)?.vidVastXml ?? "",
    vidSchemaCheck: (row as any).vidSchemaCheck ?? (seededMatch as any)?.vidSchemaCheck ?? "",
    vidAdTitle: (row as any).vidAdTitle ?? (seededMatch as any)?.vidAdTitle ?? "",
    vidSequence: (row as any).vidSequence ?? (seededMatch as any)?.vidSequence ?? "",
    vidMezzanineFile: (row as any).vidMezzanineFile ?? (seededMatch as any)?.vidMezzanineFile ?? "",
    vidPlacement: (row as any).vidPlacement ?? (seededMatch as any)?.vidPlacement ?? "In-stream",
    vidSecureDelivery: (row as any).vidSecureDelivery ?? (seededMatch as any)?.vidSecureDelivery ?? "Required",
    vidInteractiveApiFramework: (row as any).vidInteractiveApiFramework ?? (seededMatch as any)?.vidInteractiveApiFramework ?? "None",
    vidAdPodPosition: (row as any).vidAdPodPosition ?? (seededMatch as any)?.vidAdPodPosition ?? "Standalone",
    vidConditionalAd: (row as any).vidConditionalAd ?? (seededMatch as any)?.vidConditionalAd ?? "No",
    vidClickOverride: (row as any).vidClickOverride ?? (seededMatch as any)?.vidClickOverride ?? "No Override",
    vidClickTrackingUrls: (row as any).vidClickTrackingUrls ?? (seededMatch as any)?.vidClickTrackingUrls ?? "",
    vidMeasurementVendor: (row as any).vidMeasurementVendor ?? (seededMatch as any)?.vidMeasurementVendor ?? "None",
    vidIntegrationMethod: (row as any).vidIntegrationMethod ?? (seededMatch as any)?.vidIntegrationMethod ?? "Open Measurement (OM SDK)",
    vidVerificationTag: (row as any).vidVerificationTag ?? (seededMatch as any)?.vidVerificationTag ?? "",
    vidMeasurementTags: (row as any).vidMeasurementTags ?? (seededMatch as any)?.vidMeasurementTags ?? [],
    vidAdDomain: (row as any).vidAdDomain ?? (seededMatch as any)?.vidAdDomain ?? "",
    vidLanguage: (row as any).vidLanguage ?? (seededMatch as any)?.vidLanguage ?? "en-US",
    vidCtvCertified: (row as any).vidCtvCertified ?? (seededMatch as any)?.vidCtvCertified ?? "No",
    vidLetterbox: (row as any).vidLetterbox ?? (seededMatch as any)?.vidLetterbox ?? "None — Full Frame",
    vidServerToServerTracking: (row as any).vidServerToServerTracking ?? (seededMatch as any)?.vidServerToServerTracking ?? "Yes",
    vidQrCodePresent: (row as any).vidQrCodePresent ?? (seededMatch as any)?.vidQrCodePresent ?? "No",
    vidMeasurementTrackingPerAsset: Boolean((row as any).vidMeasurementTrackingPerAsset ?? (seededMatch as any)?.vidMeasurementTrackingPerAsset),
    measurementVendor: (row as any).measurementVendor ?? (seededMatch as any)?.measurementVendor ?? (row as any).vidMeasurementVendor ?? (seededMatch as any)?.vidMeasurementVendor ?? "None",
    measurementTags: (row as any).measurementTags ?? (seededMatch as any)?.measurementTags ?? (row as any).vidMeasurementTags ?? (seededMatch as any)?.vidMeasurementTags ?? [],
    measurementVendors: (row as any).measurementVendors ?? (seededMatch as any)?.measurementVendors ?? ((row as any).measurementVendor && (row as any).measurementVendor !== "None" ? String((row as any).measurementVendor).split(", ").filter(Boolean) : (seededMatch as any)?.measurementVendor && (seededMatch as any).measurementVendor !== "None" ? String((seededMatch as any).measurementVendor).split(", ").filter(Boolean) : []),
    measurementTagsByVendor: (row as any).measurementTagsByVendor ?? (seededMatch as any)?.measurementTagsByVendor ?? ((row as any).measurementTrackers ? Object.fromEntries(Object.entries((row as any).measurementTrackers).map(([vendor, values]) => [vendor, (values as string[]).map((value: string, index: number) => ({ id: index + 1, value }))])) : ((seededMatch as any)?.measurementTrackers ? Object.fromEntries(Object.entries((seededMatch as any).measurementTrackers).map(([vendor, values]) => [vendor, (values as string[]).map((value: string, index: number) => ({ id: index + 1, value }))])) : {})),
    measurementTrackers: (row as any).measurementTrackers ?? (seededMatch as any)?.measurementTrackers,
    videotrackerImpression: (row as any).videotrackerImpression ?? (seededMatch as any)?.videotrackerImpression ?? "",
    videotrackerStart: (row as any).videotrackerStart ?? (seededMatch as any)?.videotrackerStart ?? "",
    videotrackerFirstQuartile: (row as any).videotrackerFirstQuartile ?? (seededMatch as any)?.videotrackerFirstQuartile ?? "",
    videotrackerMidpoint: (row as any).videotrackerMidpoint ?? (seededMatch as any)?.videotrackerMidpoint ?? "",
    videotrackerThirdQuartile: (row as any).videotrackerThirdQuartile ?? (seededMatch as any)?.videotrackerThirdQuartile ?? "",
    videotrackerComplete: (row as any).videotrackerComplete ?? (seededMatch as any)?.videotrackerComplete ?? "",
    videotrackerSkipClose: (row as any).videotrackerSkipClose ?? (seededMatch as any)?.videotrackerSkipClose ?? "",
    videotrackerMuteUnmute: (row as any).videotrackerMuteUnmute ?? (seededMatch as any)?.videotrackerMuteUnmute ?? "",
    videotrackerError: (row as any).videotrackerError ?? (seededMatch as any)?.videotrackerError ?? "",
    videotrackerMute: (row as any).videotrackerMute ?? (seededMatch as any)?.videotrackerMute ?? "",
    videotrackerUnmute: (row as any).videotrackerUnmute ?? (seededMatch as any)?.videotrackerUnmute ?? "",
    videotrackerPause: (row as any).videotrackerPause ?? (seededMatch as any)?.videotrackerPause ?? "",
    videotrackerResume: (row as any).videotrackerResume ?? (seededMatch as any)?.videotrackerResume ?? "",
    videotrackerSkip: (row as any).videotrackerSkip ?? (seededMatch as any)?.videotrackerSkip ?? "",
    videotrackerClose: (row as any).videotrackerClose ?? (seededMatch as any)?.videotrackerClose ?? "",
    linkedCampaignIds,
    linkedCampaignNames,
    assets: normalizedAssets,
    trackers: row.trackers ?? seededMatch?.trackers,
    validationStatus: row.validationStatus ?? seededMatch?.validationStatus,
  } as any;
}

function normalizeCreativeRows(rows: unknown): CreativeListRow[] {
  if (!Array.isArray(rows) || !rows.length) return creativeListingRows;
  return rows.map((row) => normalizeCreativeRow((row ?? {}) as Partial<CreativeListRow>));
}

function compactCreativeRowsForStorage(rows: CreativeListRow[]): CreativeListRow[] {
  const stripPreviewPayload = (value?: string) => {
    if (!value) return "";
    if (value.startsWith("blob:") || value.startsWith("data:") || value.length > MAX_STORED_PREVIEW_LENGTH) return "";
    return value;
  };
  return rows.map((row) => ({
    ...row,
    previewUrl: stripPreviewPayload(row.previewUrl),
    backupPreviewUrl: stripPreviewPayload(row.backupPreviewUrl),
    natMainImagePreviewUrl: stripPreviewPayload((row as any).natMainImagePreviewUrl),
    natIconImagePreviewUrl: stripPreviewPayload((row as any).natIconImagePreviewUrl),
    natLogoImagePreviewUrl: stripPreviewPayload((row as any).natLogoImagePreviewUrl),
    natMainImageUrl: stripPreviewPayload((row as any).natMainImageUrl),
    natIconImageUrl: stripPreviewPayload((row as any).natIconImageUrl),
    natLogoImageUrl: stripPreviewPayload((row as any).natLogoImageUrl),
    assets: row.assets?.map((asset) => ({
      ...asset,
      previewUrl: stripPreviewPayload(asset.previewUrl),
      backupPreviewUrl: stripPreviewPayload((asset as any).backupPreviewUrl),
    })),
  }));
}

function safeStorageSetItem(storage: Storage, key: string, value: unknown) {
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    if (error instanceof DOMException && error.name === "QuotaExceededError") {
      try {
        if (Array.isArray(value)) {
          storage.setItem(key, JSON.stringify(compactCreativeRowsForStorage(value as CreativeListRow[])));
          return true;
        }
      } catch (compactError) {
        console.warn(`Unable to persist compacted ${key}`, compactError);
        return false;
      }
    }
    console.warn(`Unable to persist ${key}`, error);
    return false;
  }
}

const DEFAULT_DASHBOARD_SECTIONS: Array<{ key: DefaultDashboardSectionKey; title: string }> = [
  { key: "performance", title: "Performance" },
  { key: "topCampaigns", title: "Top 5 Campaigns Performance" },
  { key: "smartCpm", title: "SmartCPM Optimization" },
  { key: "topSites", title: "Top Performing Sites / Apps" },
  { key: "topAdvertisers", title: "Top Advertisers" },
  { key: "demandPartners", title: "Demand Partners" },
  { key: "topCreatives", title: "Top Creatives / Formats" },
  { key: "topGeos", title: "Top Geos" },
  { key: "devices", title: "Devices" },
];

const DASHBOARD_METRIC_GROUPS = [
  {
    title: "Top Summary Cards",
    helper: "Selectable for KPI cards. Maximum 10 cards visible at a time.",
    items: ["Total Spend", "Impressions", "Clicks", "Conversions", "CTR", "CVR", "eCPM", "CPC", "CPA", "Win Rate", "Bid Requests", "Bid Responses", "Active Campaigns"],
  },
  {
    title: "Campaign Performance",
    items: ["Campaign Name", "Advertiser", "IO", "Budget", "Spend", "Impressions", "Clicks", "Conversions", "CTR", "CPA", "Status"],
  },
  {
    title: "Bidding & Auction Metrics",
    items: ["Total Bid Requests", "Eligible Bid Requests", "Bid Responses", "Bids Won", "Win Rate", "No-Bid Count", "Bid Price Avg", "Floor Price Avg", "Clearing Price Avg", "Bid Loss Reasons"],
  },
  {
    title: "Budget & Pacing",
    items: ["Total Budget", "Daily Budget", "Spend Today", "Remaining Budget", "Pacing %", "Expected Spend", "Overspend / Underspend Alert"],
  },
  {
    title: "Supply / Exchange Metrics",
    items: ["SSP / Exchange Name", "Requests", "Responses", "Wins", "Impressions", "Spend", "Win Rate", "Fill Rate", "Avg Floor Price", "Avg Clearing Price"],
  },
  {
    title: "Creative Performance",
    items: ["Creative Name", "Creative Type", "Impressions", "Clicks", "CTR", "Conversions", "CVR", "Spend", "CPA", "Rejection / Approval Status"],
  },
  {
    title: "Targeting Insights",
    items: ["Geo Performance", "Device Performance", "OS Performance", "Browser Performance", "App / Site Performance", "Ad Format Performance", "Audience Segment Performance"],
  },
  {
    title: "Fraud / Quality Metrics",
    items: ["Invalid Traffic %", "Viewability %", "Brand Safety Blocked", "Suspicious Clicks", "Duplicate Impressions", "Blocked IP / Device Count"],
  },
  {
    title: "Real-Time Health Metrics",
    items: ["QPS", "Bidder Latency", "Timeout Count", "Error Rate", "Server Health", "Queue Lag", "Endpoint Status"],
  },
] as const;

const DASHBOARD_STUDIO_MODULES: Array<{ key: DashboardStudioModuleKey; title: string; description: string; metrics: string[] }> = [
  { key: "campaignPerformance", title: "Campaign Performance", description: "Compare top campaigns with the exact efficiency metrics the user wants to watch.", metrics: ["Spend", "Impressions", "Clicks", "Conversions", "CTR", "CPA", "Budget"] },
  { key: "biddingAuction", title: "Bidding & Auction", description: "Watch auction flow, response depth, and price movement with metric-aware charts.", metrics: ["Bid Requests", "Eligible Requests", "Bid Responses", "Wins", "Impressions", "Clicks", "Conversions", "Win Rate", "Avg Floor Price", "Avg Clearing Price", "Bid Price Avg", "No-Bid Count"] },
  { key: "budgetPacing", title: "Budget & Pacing", description: "Track budget consumption, remaining runway, and pacing posture through the day.", metrics: ["Total Budget", "Daily Budget", "Spend Today", "Remaining Budget", "Pacing %", "Expected Spend", "Overspend / Underspend Alert"] },
  { key: "supplyExchange", title: "Supply / Exchange", description: "See exchange-side delivery, monetization, and price efficiency.", metrics: ["Requests", "Responses", "Wins", "Impressions", "Spend", "Win Rate", "Fill Rate", "Avg Floor Price", "Avg Clearing Price"] },
  { key: "creativePerformance", title: "Creative Performance", description: "Review creative-level delivery, efficiency, and approval health.", metrics: ["Impressions", "Clicks", "CTR", "Conversions", "CVR", "Spend", "CPA", "Rejection / Approval Status"] },
  { key: "targetingInsights", title: "Targeting Insights", description: "Must-have targeting section with geo, device, OS, browser, site/app, format, and audience lenses.", metrics: ["Geo Performance", "Device Performance", "OS Performance", "Browser Performance", "App / Site Performance", "Ad Format Performance", "Audience Segment Performance"] },
  { key: "fraudQuality", title: "Fraud / Quality", description: "Surface invalid traffic, viewability, safety, and duplicate delivery signals.", metrics: ["Invalid Traffic %", "Viewability %", "Brand Safety Blocked", "Suspicious Clicks", "Duplicate Impressions", "Blocked IP / Device Count"] },
  { key: "realtimeHealth", title: "Real-Time Health", description: "Monitor query rate, latency, timeouts, queue health, and endpoint posture.", metrics: ["QPS", "Bidder Latency", "Timeout Count", "Error Rate", "Server Health", "Queue Lag", "Endpoint Status"] },
  { key: "smartCpm", title: "SmartCPM Optimization", description: "Keep SmartCPM optimization visible with bidding, floor, and savings movement.", metrics: ["Bid Price Avg", "Avg Floor Price", "Avg Clearing Price", "Win Rate", "Savings %"] },
];

const DEFAULT_DASHBOARD_STUDIO_CONFIG: DashboardStudioConfig = {
  campaignPerformance: { enabled: false, view: "graph", graphType: "horizontal", selectedMetrics: ["Spend", "Impressions"], order: 0 },
  biddingAuction: { enabled: false, view: "graph", graphType: "funnel", selectedMetrics: ["Bid Requests", "Eligible Requests", "Bid Responses", "Wins", "Impressions", "Clicks", "Conversions"], order: 1 },
  budgetPacing: { enabled: false, view: "stats", graphType: "line", selectedMetrics: ["Spend Today", "Pacing %"], order: 2 },
  supplyExchange: { enabled: false, view: "graph", graphType: "horizontal", selectedMetrics: ["Requests", "Spend"], order: 3 },
  creativePerformance: { enabled: false, view: "graph", graphType: "bar", selectedMetrics: ["Impressions", "CTR"], order: 4 },
  targetingInsights: { enabled: false, view: "graph", graphType: "horizontal", selectedMetrics: ["Geo Performance", "Device Performance"], order: 5 },
  fraudQuality: { enabled: false, view: "stats", graphType: "area", selectedMetrics: ["Invalid Traffic %", "Viewability %"], order: 6 },
  realtimeHealth: { enabled: false, view: "graph", graphType: "line", selectedMetrics: ["QPS", "Error Rate"], order: 7 },
  smartCpm: { enabled: false, view: "graph", graphType: "area", selectedMetrics: ["Bid Price Avg", "Win Rate"], order: 8 },
};

const campaignDateRangeOptions = [
  "Today",
  "Yesterday",
  "Last 7 Days",
  "Last 7 Days & Today",
  "Last Week",
  "Last 30 Days",
  "This Month",
  "Last Month",
  "Last 2 months",
  "Last 3 months",
] as const;

type CampaignDateRangeOption = (typeof campaignDateRangeOptions)[number] | "Custom range";

type CreativeBuilderMode = "list" | "builder";
type ReportsMode = "landing" | "detail";
const creativeMetricsColumnOptions: {
  key: CreativeColumnKey;
  label: string;
  width: string;
  sortKey?: CreativeSortKey;
}[] = [
  { key: "id", label: "ID", width: "0.95fr", sortKey: "id" },
  { key: "name", label: "Creative Name", width: "1.8fr", sortKey: "name" },
  { key: "advertiser", label: "Advertiser", width: "1.35fr", sortKey: "advertiser" },
  { key: "campaigns", label: "Campaign", width: "0.9fr" },
  { key: "dates", label: "Start - End", width: "1.7fr" },
  { key: "dimension", label: "Dimension", width: "1fr", sortKey: "dimension" },
  { key: "type", label: "Type", width: "0.9fr", sortKey: "type" },
  { key: "impressions", label: "Impressions", width: "1fr", sortKey: "impressions" },
  { key: "clicks", label: "Click", width: "0.8fr", sortKey: "clicks" },
  { key: "ctr", label: "CTR", width: "0.7fr", sortKey: "ctr" },
  { key: "analytics", label: "Analytics", width: "0.8fr" },
  { key: "status", label: "Status", width: "0.95fr", sortKey: "status" },
  { key: "actions", label: "Action", width: "1.05fr" },
];

const defaultCreativeMetricsColumns: CreativeColumnKey[] = [
  "id",
  "name",
  "campaigns",
  "dimension",
  "type",
  "impressions",
  "clicks",
  "ctr",
  "analytics",
  "status",
  "actions",
];

const supportedCreativeTypes: CreativeBuilderType[] = ["Image", "Native", "HTML5", "JS Tag", "Video", "Audio", "Category based"];
const creativeDimensionOptions = ["300x250", "728x90", "160x600", "320x50", "300x600", "1920x1080", "1080x1920", "Custom"];

function normalizeDashboardStudioConfig(value: unknown): DashboardStudioConfig {
  if (!value || typeof value !== "object") return DEFAULT_DASHBOARD_STUDIO_CONFIG;

  const candidate = value as Partial<Record<DashboardStudioModuleKey, Partial<DashboardStudioModuleConfig> & { metric?: string }>>;

  return DASHBOARD_STUDIO_MODULES.reduce((acc, module) => {
    const fallback = DEFAULT_DASHBOARD_STUDIO_CONFIG[module.key];
    const entry = candidate[module.key];

    if (!entry || typeof entry !== "object") {
      acc[module.key] = fallback;
      return acc;
    }

    const graphType = entry.graphType === "line" || entry.graphType === "area" || entry.graphType === "bar" || entry.graphType === "horizontal" || entry.graphType === "funnel"
      ? entry.graphType
      : fallback.graphType;

    const selectedMetrics = Array.isArray(entry.selectedMetrics)
      ? entry.selectedMetrics.filter((metric): metric is string => typeof metric === "string" && module.metrics.includes(metric)).slice(0, graphType === "funnel" && module.key === "biddingAuction" ? 7 : 3)
      : typeof entry.metric === "string" && module.metrics.includes(entry.metric)
        ? [entry.metric]
        : fallback.selectedMetrics;

    acc[module.key] = {
      enabled: typeof entry.enabled === "boolean" ? entry.enabled : fallback.enabled,
      view: entry.view === "graph" || entry.view === "stats" ? entry.view : fallback.view,
      graphType,
      order: typeof entry.order === "number" ? entry.order : fallback.order,
      selectedMetrics: selectedMetrics.length ? selectedMetrics : fallback.selectedMetrics,
    };

    return acc;
  }, {} as DashboardStudioConfig);
}

type DailyMetric = {

  day: string;
  bidRequests: number;
  impressions: number;
  spend: number;
  ecpm: number;
  campaignCpm: number;
  smartCpm: number;
  floorCpm: number;
  winRate: number;
  savingsRate: number;
};

type CampaignRow = {
  id: string;
  name: string;
  advertiser: string;
  bidRequests: number;
  impressions: number;
  clicks: number;
  spend: number;
  revenue: number;
  status: "active" | "warning";
  fill: number;
};

type SitePerformanceRow = {
  name: string;
  impressions: number;
  score: number;
};

type DemandPartnerRow = {
  name: string;
  spend: number;
  share: number;
  fill: number;
  ecpm: number;
  status: "active" | "warning";
};


type CreativeActionIntent = {
  creativeIds: string[];
  creativeNames: string[];
  action: "activate" | "pause" | "delete";
};


type CreativeRow = {
  name: string;
  format: string;
  impressions: number;
  spend: number;
  ctr: number;
};

type GeoRow = {
  country: string;
  impressions: number;
  spend: number;
  winRate: number;
};

type DeviceRow = {
  name: string;
  impressions: number;
  spend: number;
  ctr: number;
};

type AlertItem = {
  title: string;
  detail: string;
  time: string;
  tone: "blue" | "amber" | "red";
};

const dailyMetrics: DailyMetric[] = [
  { day: "Apr 7", bidRequests: 12500000, impressions: 7250000, spend: 216400, ecpm: 2.99, campaignCpm: 3.18, smartCpm: 3.06, floorCpm: 2.72, winRate: 39.8, savingsRate: 8.4 },
  { day: "Apr 11", bidRequests: 13200000, impressions: 7480000, spend: 221900, ecpm: 3.05, campaignCpm: 3.2, smartCpm: 3.04, floorCpm: 2.78, winRate: 40.6, savingsRate: 8.9 },
  { day: "Apr 14", bidRequests: 13600000, impressions: 7810000, spend: 235600, ecpm: 3.02, campaignCpm: 3.24, smartCpm: 3.05, floorCpm: 2.8, winRate: 41.4, savingsRate: 9.1 },
  { day: "Apr 17", bidRequests: 14100000, impressions: 8040000, spend: 243700, ecpm: 3.08, campaignCpm: 3.22, smartCpm: 3.01, floorCpm: 2.83, winRate: 42.1, savingsRate: 9.8 },
  { day: "Apr 22", bidRequests: 14700000, impressions: 8460000, spend: 256900, ecpm: 3.14, campaignCpm: 3.28, smartCpm: 3.02, floorCpm: 2.89, winRate: 43.6, savingsRate: 10.7 },
  { day: "Apr 25", bidRequests: 14300000, impressions: 8210000, spend: 248100, ecpm: 3.02, campaignCpm: 3.19, smartCpm: 2.98, floorCpm: 2.85, winRate: 41.9, savingsRate: 10.1 },
  { day: "Apr 28", bidRequests: 14800000, impressions: 8540000, spend: 259100, ecpm: 3.03, campaignCpm: 3.22, smartCpm: 2.97, floorCpm: 2.87, winRate: 42.8, savingsRate: 10.6 },
  { day: "May 4", bidRequests: 15100000, impressions: 8790000, spend: 268500, ecpm: 3.05, campaignCpm: 3.26, smartCpm: 2.99, floorCpm: 2.91, winRate: 43.2, savingsRate: 11.3 },
];

const campaignRows: CampaignRow[] = [
  { id: "CMP-101", name: "Aurora Commerce Retargeting", advertiser: "Northstar Retail", bidRequests: 1780000, impressions: 1240000, clicks: 31200, spend: 45230, revenue: 91400, status: "active", fill: 98.2 },
  { id: "CMP-102", name: "Atlas Wealth Prospecting", advertiser: "Atlas Finance", bidRequests: 1635000, impressions: 1190000, clicks: 29810, spend: 38940, revenue: 100800, status: "active", fill: 96.8 },
  { id: "CMP-103", name: "Orbit Summer Escape", advertiser: "Orbit Travel", bidRequests: 1512000, impressions: 1110000, clicks: 26440, spend: 32150, revenue: 83920, status: "active", fill: 94.3 },
  { id: "CMP-104", name: "Nimbus EV Install Drive", advertiser: "Nimbus Mobility", bidRequests: 1398000, impressions: 1020000, clicks: 24990, spend: 28760, revenue: 75480, status: "active", fill: 92.1 },
  { id: "CMP-105", name: "Helio Premium CTV Reach", advertiser: "Helio Stream", bidRequests: 1189000, impressions: 976000, clicks: 19140, spend: 24890, revenue: 68480, status: "warning", fill: 89.7 },
  { id: "CMP-106", name: "Bloom Habit Builder", advertiser: "Bloom Health", bidRequests: 1084000, impressions: 911000, clicks: 17310, spend: 21000, revenue: 56280, status: "active", fill: 91.4 },
  { id: "CMP-107", name: "Vertex B2B Decision Engine", advertiser: "Vertex Cloud", bidRequests: 954000, impressions: 742000, clicks: 14420, spend: 17640, revenue: 46820, status: "active", fill: 88.1 },
  { id: "CMP-108", name: "PulseFit Membership Boost", advertiser: "PulseFit", bidRequests: 873000, impressions: 668000, clicks: 15980, spend: 14980, revenue: 38960, status: "warning", fill: 86.5 },
];

const creativeListingRows: CreativeListRow[] = [
  { createdOrder: 1, id: "CRT-3001", name: "Summer Escape Banner", advertiser: "WanderMiles", startDate: "2026-05-01", endDate: "2026-06-30", dimension: "300x250", selectedDimension: "300x250", type: "Image", impressions: 1820000, clicks: 24750, ctr: 1.36, status: "Active", clickThroughUrl: "https://wandermiles.travel/summer-escape", fileName: "summer-escape-banner.jpg", fileType: "image/jpeg", linkedCampaigns: 2, linkedCampaignIds: ["CMP-2002", "CMP-2005"], linkedCampaignNames: ["Retargeting Q2", "Video Pre-roll"] },
  { createdOrder: 2, id: "CRT-3002", name: "Travel CTV Spot 30s", advertiser: "WanderMiles", startDate: "2026-05-03", endDate: "2026-07-15", dimension: "1920x1080", selectedDimension: "1920x1080", type: "Video", impressions: 1480000, clicks: 16920, ctr: 1.14, status: "Paused", clickThroughUrl: "https://wandermiles.travel/ctv", linkedCampaigns: 1, linkedCampaignIds: ["CMP-2009"], linkedCampaignNames: ["Travel Escapes CTV"] },
  { createdOrder: 3, id: "CRT-3003", name: "FinPeak Native Card", advertiser: "FinPeak", startDate: "2026-04-14", endDate: "2026-06-28", dimension: "1200x627", selectedDimension: "Custom", customWidth: "1200", customHeight: "627", type: "Native", impressions: 1655000, clicks: 28140, ctr: 1.70, status: "Active", clickThroughUrl: "https://finpeak.io/card", linkedCampaigns: 2, linkedCampaignIds: ["CMP-2001", "CMP-2016"], linkedCampaignNames: ["Brand Awareness", "Wealth Elite Retention"] },
  { createdOrder: 4, id: "CRT-3004", name: "TrendCart App Install Reel", advertiser: "TrendCart", startDate: "2026-04-21", endDate: "2026-07-31", dimension: "1080x1920", selectedDimension: "1080x1920", type: "Video", impressions: 1943000, clicks: 30280, ctr: 1.56, status: "Active", clickThroughUrl: "https://trendcart.com/app", linkedCampaigns: 2, linkedCampaignIds: ["CMP-2000", "CMP-2003"], linkedCampaignNames: ["Spring Sale", "Travel Escapes"] },
  { createdOrder: 5, id: "CRT-3005", name: "Brand Lift Leaderboard", advertiser: "FinPeak", startDate: "2026-03-18", endDate: "2026-05-30", dimension: "728x90", selectedDimension: "728x90", type: "Image", impressions: 1212000, clicks: 11940, ctr: 0.99, status: "Draft", clickThroughUrl: "https://finpeak.io/brand", fileName: "brand-lift-leaderboard.png", fileType: "image/png", linkedCampaigns: 1, linkedCampaignIds: ["CMP-2007"], linkedCampaignNames: ["Brand Awareness Max"] },
  { createdOrder: 6, id: "CRT-3006", name: "Retail Carousel Refresh", advertiser: "TrendCart", startDate: "2026-04-11", endDate: "2026-06-25", dimension: "1080x1080", selectedDimension: "Custom", customWidth: "1080", customHeight: "1080", type: "Category based", impressions: 1567000, clicks: 23840, ctr: 1.52, status: "Active", clickThroughUrl: "https://trendcart.com/refresh", linkedCampaigns: 2, linkedCampaignIds: ["CMP-2006", "CMP-2009"], linkedCampaignNames: ["Spring Sale Plus", "Travel Escapes CTV"] },
  { createdOrder: 7, id: "CRT-3007", name: "Finance Premium Interstitial", advertiser: "FinPeak", startDate: "2026-02-07", endDate: "2026-06-12", dimension: "320x480", selectedDimension: "Custom", customWidth: "320", customHeight: "480", type: "HTML5", impressions: 1094000, clicks: 13350, ctr: 1.22, status: "Paused", clickThroughUrl: "https://finpeak.io/interstitial", linkedCampaigns: 1, linkedCampaignIds: ["CMP-2011"], linkedCampaignNames: ["Premium Advisory Reach"] },
  { createdOrder: 8, id: "CRT-3008", name: "Weekend Getaway Native", advertiser: "WanderMiles", startDate: "2026-05-06", endDate: "2026-08-10", dimension: "1200x628", selectedDimension: "Custom", customWidth: "1200", customHeight: "628", type: "Native", impressions: 1389000, clicks: 19720, ctr: 1.42, status: "Active", clickThroughUrl: "https://wandermiles.travel/weekend", linkedCampaigns: 1, linkedCampaignIds: ["CMP-2008"], linkedCampaignNames: ["Weekend Getaway Native"] },
  { createdOrder: 9, id: "CRT-3009", name: "JS Tag Interstitial", advertiser: "TrendCart", startDate: "2026-03-01", endDate: "2026-09-01", dimension: "Full", selectedDimension: "Custom", customWidth: "1024", customHeight: "768", type: "JS Tag", impressions: 1184000, clicks: 10200, ctr: 0.86, status: "Active", clickThroughUrl: "https://trendcart.com/interstitial", linkedCampaigns: 1, linkedCampaignIds: ["CMP-2010"], linkedCampaignNames: ["Atlas Wealth Prospecting"] },
  { createdOrder: 10, id: "CRT-3010", name: "Audio Bumper 15s", advertiser: "FinPeak", startDate: "2026-02-01", endDate: "2026-07-31", dimension: ":15 sec", selectedDimension: "Custom", customWidth: "15", customHeight: "0", type: "Audio", impressions: 970000, clicks: 5900, ctr: 0.61, status: "Paused", clickThroughUrl: "https://finpeak.io/audio", linkedCampaigns: 1, linkedCampaignIds: ["CMP-2012"], linkedCampaignNames: ["Wellness Habit Builder Sprint"] },
  { createdOrder: 11, id: "CRT-3011", name: "Category Shopping Grid", advertiser: "WanderMiles", startDate: "2026-02-10", endDate: "2026-08-15", dimension: "300x250", selectedDimension: "300x250", type: "Category based", impressions: 1288000, clicks: 16100, ctr: 1.25, status: "Draft", clickThroughUrl: "https://wandermiles.travel/shopping", linkedCampaigns: 1, linkedCampaignIds: ["CMP-2002"], linkedCampaignNames: ["Retargeting Q2"] },
  { createdOrder: 12, id: "CRT-3012", name: "HTML5 Promo Strip", advertiser: "TrendCart", startDate: "2026-04-01", endDate: "2026-08-31", dimension: "320x50", selectedDimension: "320x50", type: "HTML5", impressions: 1140000, clicks: 9500, ctr: 0.83, status: "Draft", clickThroughUrl: "https://trendcart.com/promo-strip", linkedCampaigns: 1, linkedCampaignIds: ["CMP-2007"], linkedCampaignNames: ["Brand Awareness Max"] },
  { createdOrder: 13, id: "CRT-3013", name: "Aurora Recipe Reel", advertiser: "Aurora Foods", startDate: "2026-04-01", endDate: "2026-09-30", dimension: "1080x1920", selectedDimension: "1080x1920", type: "Video", impressions: 1020000, clicks: 12340, ctr: 1.21, status: "Active", clickThroughUrl: "https://aurorafoods.com/reel", linkedCampaigns: 0, linkedCampaignIds: [], linkedCampaignNames: [] },
  { createdOrder: 14, id: "CRT-3014", name: "Crest Skyline Banner", advertiser: "Crest Realty", startDate: "2026-04-10", endDate: "2026-10-01", dimension: "300x250", selectedDimension: "300x250", type: "Image", impressions: 910000, clicks: 7740, ctr: 0.85, status: "Paused", clickThroughUrl: "https://crestrealty.com/skyline", linkedCampaigns: 0, linkedCampaignIds: [], linkedCampaignNames: [] },
];

const sitePerformanceRows: SitePerformanceRow[] = [
  { name: "TechNews.com", impressions: 2100000, score: 96.2 },
  { name: "GameZone.app", impressions: 1800000, score: 94.8 },
  { name: "LifestyleBlog.net", impressions: 1500000, score: 92.1 },
  { name: "SportsCentral.com", impressions: 1300000, score: 95.3 },
  { name: "FoodieGuide.app", impressions: 1100000, score: 91.7 },
];

const demandPartners: DemandPartnerRow[] = [
  { name: "Google AdX", spend: 45230, share: 27.7, fill: 98.2, ecpm: 4.15, status: "active" },
  { name: "Amazon DSP", spend: 38940, share: 22.4, fill: 96.8, ecpm: 3.89, status: "active" },
  { name: "The Trade Desk", spend: 32150, share: 18.5, fill: 94.3, ecpm: 3.67, status: "active" },
  { name: "Xandr", spend: 28760, share: 11.6, fill: 92.1, ecpm: 3.45, status: "active" },
  { name: "Criteo", spend: 24890, share: 10.3, fill: 89.7, ecpm: 3.28, status: "warning" },
  { name: "PubMatic", spend: 21000, share: 9.5, fill: 91.4, ecpm: 3.1, status: "active" },
];


const creatives: CreativeRow[] = [
  { name: "Cinematic CTV 30s", format: "CTV", impressions: 2890000, spend: 80210, ctr: 1.82 },
  { name: "Dynamic Product Grid", format: "Display", impressions: 2410000, spend: 66820, ctr: 2.64 },
  { name: "Short Video Prospecting", format: "Video", impressions: 2180000, spend: 65110, ctr: 2.18 },
  { name: "Native Card Carousel", format: "Native", impressions: 1670000, spend: 40290, ctr: 1.97 },
];

const geos: GeoRow[] = [
  { country: "United States", impressions: 11680000, spend: 361200, winRate: 81.4 },
  { country: "United Kingdom", impressions: 2817000, spend: 87820, winRate: 79.8 },
  { country: "Canada", impressions: 2340000, spend: 72100, winRate: 78.6 },
  { country: "Germany", impressions: 1252000, spend: 42210, winRate: 76.8 },
];

const devices: DeviceRow[] = [
  { name: "Connected TV", impressions: 4380000, spend: 126400, ctr: 1.42 },
  { name: "Mobile App", impressions: 3720000, spend: 109850, ctr: 2.86 },
  { name: "Desktop Web", impressions: 2890000, spend: 84210, ctr: 1.91 },
  { name: "Mobile Web", impressions: 2440000, spend: 68740, ctr: 2.34 },
];

const alerts: AlertItem[] = [
  { title: "Low Fill Rate Alert", detail: "GameZone.app experiencing 15% drop in fill rate", time: "2 hours ago", tone: "amber" },
  { title: "New Partner Integrated", detail: "Yahoo DSP successfully connected and serving ads", time: "4 hours ago", tone: "blue" },
  { title: "Revenue Threshold Breach", detail: "Daily revenue target missed by 8.2%", time: "6 hours ago", tone: "red" },
  { title: "Inventory Update", detail: "New ad units deployed across 12 properties", time: "1 day ago", tone: "blue" },
];


const advertiserProfiles = {
  All: { factor: 1, pacingShift: 0, scoreShift: 0 },
  Northstar: { factor: 0.92, pacingShift: -4, scoreShift: 1.2 },
  Atlas: { factor: 0.88, pacingShift: 2, scoreShift: 0.6 },
  Orbit: { factor: 0.79, pacingShift: -6, scoreShift: -0.8 },
  Nimbus: { factor: 0.74, pacingShift: 5, scoreShift: -1.5 },
  Helio: { factor: 0.68, pacingShift: 8, scoreShift: -2.3 },
  Bloom: { factor: 0.63, pacingShift: -2, scoreShift: 0.1 },
} as const;

const formatCompact = (value: number) =>
  new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value);
const formatMoney = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
const formatMoneyShort = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 }).format(value);

const avatarColorPalette = [
  { background: "#2F6FB6", ring: "#DBEAFE" },
  { background: "#0F766E", ring: "#CCFBF1" },
  { background: "#7C3AED", ring: "#EDE9FE" },
  { background: "#C2410C", ring: "#FFEDD5" },
  { background: "#BE185D", ring: "#FCE7F3" },
  { background: "#166534", ring: "#DCFCE7" },
];

function getAvatarTheme(seed: string) {
  const normalized = seed.trim().toLowerCase();
  const hash = normalized.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return avatarColorPalette[hash % avatarColorPalette.length];
}

function formatDateInputValue(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatAxisDateLabel(date: Date) {
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatWidgetDateLabel(dateValue: string) {
  return new Date(dateValue).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function formatWidgetTriggerDateLabel(dateValue: string) {
  return new Date(dateValue).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function getDaysBetween(startDate: string, endDate: string) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  return Math.max(1, Math.floor((end.getTime() - start.getTime()) / 86400000) + 1);
}

function getPresetDateRange(option: CampaignDateRangeOption) {
  const today = new Date();
  const end = new Date(today);
  const start = new Date(today);

  if (option === "Today") {
    return { start: formatDateInputValue(start), end: formatDateInputValue(end) };
  }

  if (option === "Yesterday") {
    start.setDate(today.getDate() - 1);
    end.setDate(today.getDate() - 1);
    return { start: formatDateInputValue(start), end: formatDateInputValue(end) };
  }

  if (option === "Last 7 Days") {
    start.setDate(today.getDate() - 6);
    end.setDate(today.getDate() - 1);
    return { start: formatDateInputValue(start), end: formatDateInputValue(end) };
  }

  if (option === "Last 7 Days & Today") {
    start.setDate(today.getDate() - 6);
    return { start: formatDateInputValue(start), end: formatDateInputValue(end) };
  }

  if (option === "Last Week") {
    const day = today.getDay();
    const diffToMonday = (day + 6) % 7;
    const currentWeekMonday = new Date(today);
    currentWeekMonday.setDate(today.getDate() - diffToMonday);
    start.setTime(currentWeekMonday.getTime());
    start.setDate(currentWeekMonday.getDate() - 7);
    end.setTime(currentWeekMonday.getTime());
    end.setDate(currentWeekMonday.getDate() - 1);
    return { start: formatDateInputValue(start), end: formatDateInputValue(end) };
  }

  if (option === "Last 30 Days") {
    start.setDate(today.getDate() - 29);
    return { start: formatDateInputValue(start), end: formatDateInputValue(end) };
  }

  if (option === "This Month") {
    start.setDate(1);
    return { start: formatDateInputValue(start), end: formatDateInputValue(end) };
  }

  if (option === "Last Month") {
    start.setMonth(today.getMonth() - 1, 1);
    end.setMonth(today.getMonth(), 0);
    return { start: formatDateInputValue(start), end: formatDateInputValue(end) };
  }

  if (option === "Last 2 months") {
    start.setMonth(today.getMonth() - 2, 1);
    return { start: formatDateInputValue(start), end: formatDateInputValue(end) };
  }

  if (option === "Last 3 months") {
    start.setMonth(today.getMonth() - 3, 1);
    return { start: formatDateInputValue(start), end: formatDateInputValue(end) };
  }

  start.setDate(today.getDate() - 6);
  return { start: formatDateInputValue(start), end: formatDateInputValue(end) };
}

function monthStartValue(dateValue: string) {
  const date = new Date(dateValue);
  date.setDate(1);
  return formatDateInputValue(date);
}

function shiftMonth(dateValue: string, delta: number) {
  const date = new Date(dateValue);
  date.setMonth(date.getMonth() + delta, 1);
  return formatDateInputValue(date);
}

function buildCalendarDays(monthValue: string) {
  const base = new Date(monthValue);
  const month = base.getMonth();
  const firstDay = new Date(base.getFullYear(), month, 1);
  const lastDay = new Date(base.getFullYear(), month + 1, 0);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const cells: { value: string; day: number; inMonth: boolean }[] = [];

  for (let index = 0; index < startOffset; index += 1) {
    const date = new Date(firstDay);
    date.setDate(firstDay.getDate() - (startOffset - index));
    cells.push({ value: formatDateInputValue(date), day: date.getDate(), inMonth: false });
  }

  for (let day = 1; day <= lastDay.getDate(); day += 1) {
    const date = new Date(base.getFullYear(), month, day);
    cells.push({ value: formatDateInputValue(date), day, inMonth: true });
  }

  while (cells.length % 7 !== 0 || cells.length < 35) {
    const date = new Date(lastDay);
    date.setDate(lastDay.getDate() + (cells.length - (startOffset + lastDay.getDate()) + 1));
    cells.push({ value: formatDateInputValue(date), day: date.getDate(), inMonth: false });
  }

  return cells;
}

function generatePerformanceMetrics(days: number, startDate?: string) {
  const baseDate = startDate ? new Date(startDate) : new Date();

  return Array.from({ length: days }, (_, index) => {
    const seed = dailyMetrics[index % dailyMetrics.length];
    const currentDate = new Date(baseDate);
    if (startDate) {
      currentDate.setDate(baseDate.getDate() + index);
    } else {
      currentDate.setDate(baseDate.getDate() - (days - 1 - index));
    }

    const trendFactor = 1 + index * 0.012;
    const cycle = ((index % 4) - 1.5) * 0.018;

    const impressions = Math.round(seed.impressions * trendFactor * (1 + cycle));
    const spend = Math.round(seed.spend * trendFactor * (1 + cycle * 0.9));
    const ecpm = Number(((spend / impressions) * 1000).toFixed(2));

    return {
      ...seed,
      day: formatAxisDateLabel(currentDate),
      impressions,
      spend,
      ecpm,
    };
  });
}

function getPacingStatus(pacing: number): Status {
  if (pacing >= 100) return "Critical";
  if (pacing >= 85) return "Watch";
  return "Healthy";
}

function statusClasses(status: Status | "active" | "warning") {
  if (status === "Critical" || status === "warning") return "bg-amber-50 text-amber-700 border border-amber-200";
  if (status === "Watch") return "bg-amber-50 text-amber-700 border border-amber-200";
  return "bg-emerald-50 text-emerald-700 border border-emerald-200";
}

function ioStatusClasses(status: InsertionOrderStatus) {
  if (status === "Completed" || status === "Delivered") return "border border-red-200 bg-red-50 text-red-600";
  if (status === "Paused") return "border border-amber-200 bg-amber-50 text-amber-700";
  return "border border-emerald-200 bg-emerald-50 text-emerald-700";
}

function formatDateRange(startDate: string, endDate: string) {
  return `${startDate} - ${endDate}`;
}

function buildAttachmentDownload(file: string) {
  const content = `Attachment: ${file}
Apptomizer DSP export placeholder`;
  return `data:text/plain;charset=utf-8,${encodeURIComponent(content)}`;
}

function advertiserStatusClasses(status: AdvertiserStatus) {
  if (status === "Paused") return "border border-amber-200 bg-amber-50 text-amber-700";
  if (status === "Inactive") return "border border-red-200 bg-red-50 text-red-700";
  return "border border-emerald-200 bg-emerald-50 text-emerald-700";
}

function advertiserStatusLabel(status: AdvertiserStatus) {
  return status;
}

function campaignStatusClasses(status: CampaignListStatus) {
  if (status === "Paused") return "border border-amber-200 bg-amber-50 text-amber-700";
  if (status === "Completed") return "border border-indigo-200 bg-indigo-50 text-indigo-700";
  if (status === "Draft") return "border border-violet-200 bg-violet-50 text-violet-700";
  return "border border-emerald-200 bg-emerald-50 text-emerald-700";
}

function campaignPacingStyles(pacing: CampaignPacingState) {
  if (pacing === "Behind") return { bar: "bg-amber-600", text: "text-slate-500" };
  if (pacing === "Ahead") return { bar: "bg-blue-500", text: "text-slate-500" };
  return { bar: "bg-emerald-500", text: "text-slate-500" };
}

type DspControlCenterProps = {
  onLogout?: () => void;
  currentUserRole?: LoginAccessRole;
  currentUserName?: string;
  currentUserEmail?: string;
};

function DemandAccountsFrame({ operationsLine, assignments, isOperations }: { operationsLine?: string; assignments: string[]; isOperations: boolean }) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    let observer: ResizeObserver | undefined;
    const resize = () => {
      const document = frame.contentDocument;
      if (!document) return;
      frame.style.height = `${document.body.scrollHeight}px`;
    };
    const onLoad = () => {
      observer?.disconnect();
      const body = frame.contentDocument?.body;
      if (!body) return;
      observer = new ResizeObserver(resize);
      observer.observe(body);
      resize();
    };
    frame.addEventListener("load", onLoad);
    return () => { frame.removeEventListener("load", onLoad); observer?.disconnect(); };
  }, []);
  const params = new URLSearchParams();
  if (isOperations) params.set("operationsUser", "1");
  if (operationsLine) { params.set("operationLine", operationsLine); params.set("assigned", assignments.join("|")); }
  return <iframe ref={frameRef} title="Demand Accounts" src={`${(import.meta as ImportMeta & { env: { BASE_URL: string } }).env.BASE_URL}demand-accounts/index.html?${params}`} className="block w-full border-0 bg-white" />;
}

const ROLE_VISIBLE_MODULES: Record<LoginAccessRole, ModuleKey[]> = {
  "Super Admin": [
    "dashboard",
    "dashboardPhase1",
    "insertionOrders",
    "advertisers",
    "demandAccounts",
    "campaigns",
    "creatives",
    "lists",
    "audiences",
    "reports",
    "newReports",
    "reportingPhase1",
    "createCustomReport",
    "supplyPartners",
    "supplyCatalogue",
    "accounting",
    "accountingPhase1",
    "users",
    "usersPhase1",
  ],
  Admin: [
    "dashboard",
    "dashboardPhase1",
    "insertionOrders",
    "advertisers",
    "demandAccounts",
    "campaigns",
    "creatives",
    "lists",
    "audiences",
    "reports",
    "newReports",
    "reportingPhase1",
    "createCustomReport",
    "supplyPartners",
    "supplyCatalogue",
    "accounting",
    "accountingPhase1",
    "users",
    "usersPhase1",
  ],
  Operations: [
    "dashboard",
    "dashboardPhase1",
    "insertionOrders",
    "advertisers",
    "demandAccounts",
    "campaigns",
    "creatives",
    "lists",
    "audiences",
    "reports",
    "newReports",
    "reportingPhase1",
    "createCustomReport",
    "supplyPartners",
    "supplyCatalogue",
    "accounting",
    "accountingPhase1",
    "users",
    "usersPhase1",
  ],
  Finance: ["dashboard", "reports", "newReports", "createCustomReport", "accounting", "accountingPhase1"],
  Advertiser: ["dashboard", "newReports", "reportingPhase1", "createCustomReport"],
  "Publisher / SSP / Exchange": ["dashboard", "reportingPhase1"],
  Agency: ["dashboard", "newReports", "reportingPhase1", "createCustomReport"],
};

const ADVERTISER_MODULE_LABEL_TO_KEY: Record<string, ModuleKey> = {
  Dashboard: "dashboard",
  Advertisers: "advertisers",
  "Insertion Orders": "insertionOrders",
  Campaigns: "campaigns",
  Creatives: "creatives",
  Reports: "newReports",
  Audiences: "audiences",
  Lists: "lists",
};

export default function DspControlCenter({ onLogout, currentUserRole, currentUserName, currentUserEmail }: DspControlCenterProps) {
  const userName = currentUserName ?? "Ruchi";
  const userRole = currentUserRole ?? "Admin";
  const userInitial = userName.charAt(0).toUpperCase();
  const userAvatarTheme = getAvatarTheme(userName);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);
  const phase1User = useMemo(
    () => (currentUserEmail ? findUserPhase1ByEmail(currentUserEmail) : null),
    [currentUserEmail],
  );
  const advertiserScopedNames = useMemo(
    () => (phase1User && ["Operations", "Advertiser", "Agency"].includes(phase1User.role) ? phase1User.assignments.filter((name) => name.trim().length > 0) : []),
    [phase1User],
  );
  const advertiserScopedSet = useMemo(() => new Set(advertiserScopedNames.map((name) => name.trim().toLowerCase())), [advertiserScopedNames]);
  const isAdvertiserScopedContext = userRole === "Operations" ? Boolean(phase1User?.operationsLine || phase1User?.operationsLines?.length) || advertiserScopedNames.length > 0 : ["Advertiser", "Agency"].includes(userRole) && advertiserScopedNames.length > 0;
  const publisherScopedNames = useMemo(
    () => (phase1User?.role === "Publisher / SSP / Exchange" ? phase1User.assignments.filter((name) => name.trim().length > 0) : []),
    [phase1User],
  );
  const publisherScopedSet = useMemo(() => new Set(publisherScopedNames.map((name) => name.trim().toLowerCase())), [publisherScopedNames]);
  const isPublisherScopedContext = userRole === "Publisher / SSP / Exchange" && publisherScopedNames.length > 0;
  const moduleAssignmentsVisibleModules = useMemo<ModuleKey[] | null>(() => {
    if (!phase1User || phase1User.role !== "Advertiser") return null;
    const mapped = phase1User.moduleAssignments
      .map((label) => ADVERTISER_MODULE_LABEL_TO_KEY[label])
      .filter((key): key is ModuleKey => Boolean(key));
    return Array.from(new Set(mapped)) as ModuleKey[];
  }, [phase1User]);
  const initialShellViewState = useMemo(() => readPersistedShellViewState(), []);
  const initialGlobalAdvertiser = useMemo(() => readStoredGlobalAdvertiser(), []);
  const [selectedModule, setSelectedModule] = useState<ModuleKey>(() => initialShellViewState?.selectedModule ?? "dashboard");
  const [sidebarHovered, setSidebarHovered] = useState(false);
  const [dashboardView, setDashboardView] = useState<DashboardViewKey>(() => {
    if (typeof window === "undefined") return "performance";
    const stored = window.localStorage.getItem("dsp_dashboard_view");
    return stored === "inventory" || stored === "partners" || stored === "performance" ? stored : "performance";
  });
  const [dashboardMetricsOpen, setDashboardMetricsOpen] = useState(false);
  const [dashboardKpiPickerOpen, setDashboardKpiPickerOpen] = useState(false);
  const dashboardKpiPickerRef = useRef<HTMLDivElement | null>(null);
  const dashboardKpiAnchorRef = useRef<HTMLButtonElement | null>(null);
  const [dashboardKpiPickerStyle, setDashboardKpiPickerStyle] = useState<{ top: number; left: number; width: number } | null>(null);
  const [selectedKpiKeys, setSelectedKpiKeys] = useState<KpiMetricKey[]>(() => {
    const fallbackKpis = userRole === "Publisher / SSP / Exchange" ? PUBLISHER_DEFAULT_KPI_KEYS : DEFAULT_KPI_KEYS;
    if (typeof window === "undefined") return fallbackKpis;
    const storageKey = userRole === "Publisher / SSP / Exchange" ? "dsp_publisher_dashboard_kpis_v2" : "dsp_dashboard_kpis";
    const stored = window.localStorage.getItem(storageKey);
    if (!stored) return fallbackKpis;
    try {
      const parsed = JSON.parse(stored);
      if (!Array.isArray(parsed)) return fallbackKpis;
      const sanitized = parsed.filter((item): item is KpiMetricKey => typeof item === "string" && ALL_KPI_KEYS.includes(item as KpiMetricKey));
      return sanitized.length ? sanitized.slice(0, 10) : fallbackKpis;
    } catch {
      return fallbackKpis;
    }
  });
  const [dashboardStudioConfig, setDashboardStudioConfig] = useState<DashboardStudioConfig>(() => {
    if (typeof window === "undefined") return DEFAULT_DASHBOARD_STUDIO_CONFIG;
    const stored = window.localStorage.getItem(DASHBOARD_STUDIO_STORAGE_KEY);
    if (!stored) return DEFAULT_DASHBOARD_STUDIO_CONFIG;
    try {
      return normalizeDashboardStudioConfig(JSON.parse(stored));
    } catch {
      return DEFAULT_DASHBOARD_STUDIO_CONFIG;
    }
  });
  const [defaultDashboardSections, setDefaultDashboardSections] = useState<Record<DefaultDashboardSectionKey, boolean>>(() => {
    const fallback = Object.fromEntries(DEFAULT_DASHBOARD_SECTIONS.map((section) => [section.key, true])) as Record<DefaultDashboardSectionKey, boolean>;
    if (typeof window === "undefined") return fallback;
    const stored = window.localStorage.getItem(DEFAULT_DASHBOARD_STORAGE_KEY);
    if (!stored) return fallback;
    try {
      return { ...fallback, ...JSON.parse(stored) };
    } catch {
      return fallback;
    }
  });
  const [dashboardDrawerSnapshot, setDashboardDrawerSnapshot] = useState<null | {
    kpiKeys: KpiMetricKey[];
    studioConfig: DashboardStudioConfig;
    defaultSections: Record<DefaultDashboardSectionKey, boolean>;
  }>(null);
  const [dashboardRefreshTick, setDashboardRefreshTick] = useState(0);
  const visibleModules = useMemo(() => {
    if (userRole === "Advertiser" || userRole === "Agency") {
      return ["dashboard", "reportingPhase1"] as ModuleKey[];
    }
    if (userRole === "Publisher / SSP / Exchange") {
      return ["dashboard", "reportingPhase1"] as ModuleKey[];
    }
    if (moduleAssignmentsVisibleModules?.length) return moduleAssignmentsVisibleModules;
    return ROLE_VISIBLE_MODULES[userRole] ?? ROLE_VISIBLE_MODULES.Admin;
  }, [moduleAssignmentsVisibleModules, userRole]);
  const dashboardSectionsForRole = useMemo(() => {
    if (userRole !== "Advertiser" && userRole !== "Agency") return defaultDashboardSections;
    return {
      ...defaultDashboardSections,
      topSites: false,
      topAdvertisers: false,
      demandPartners: false,
      campaignPerformance: false,
      smartCpm: false,
      targetingInsights: false,
      fraudQuality: false,
      realtimeHealth: false,
    };
  }, [defaultDashboardSections, userRole]);
  const isAdvertiserUser = userRole === "Advertiser";
  const isPublisherUser = userRole === "Publisher / SSP / Exchange";
  const isDashboardPhase1Role = ["Super Admin", "Admin", "Operations"].includes(userRole);

  useEffect(() => {
    if (!dashboardKpiPickerOpen) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (dashboardKpiPickerRef.current && !dashboardKpiPickerRef.current.contains(event.target as Node)) {
        setDashboardKpiPickerOpen(false);
      }
    };

    const updatePosition = () => {
      const anchor = dashboardKpiAnchorRef.current;
      if (!anchor) return;
      const rect = anchor.getBoundingClientRect();
      setDashboardKpiPickerStyle({
        top: rect.bottom + 8,
        left: rect.left,
        width: 300,
      });
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    updatePosition();
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [dashboardKpiPickerOpen]);

  const [chartMode, setChartMode] = useState<ChartMode>("spend");
  const [smartCpmMode, setSmartCpmMode] = useState<SmartCpmMode>("bid");
  const [performanceRange, setPerformanceRange] = useState<DateRangeKey>("7");
  const [customStartDate, setCustomStartDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() - 6);
    return formatDateInputValue(date);
  });
  const [customEndDate, setCustomEndDate] = useState(() => formatDateInputValue(new Date()));
  const [appliedCustomRange, setAppliedCustomRange] = useState(() => ({
    start: (() => {
      const date = new Date();
      date.setDate(date.getDate() - 6);
      return formatDateInputValue(date);
    })(),
    end: formatDateInputValue(new Date()),
  }));
  const [channelFilter, setChannelFilter] = useState("All");
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [accountingToast, setAccountingToast] = useState<string | null>(null);
  const [accountingEmailOpen, setAccountingEmailOpen] = useState(false);
  const [accountingPreviewOpen, setAccountingPreviewOpen] = useState(false);
  const [accountingPreviewCurrency, setAccountingPreviewCurrency] = useState<"both" | "usd" | "inr">("both");
  const [accountingInvoicePaid, setAccountingInvoicePaid] = useState(false);
  const [accountingUsdInput, setAccountingUsdInput] = useState("12");
  const [accountingInrInput, setAccountingInrInput] = useState("1001");
  const [accountingOverviewRowCollapsed, setAccountingOverviewRowCollapsed] = useState(true);
  const [accountingConverterDirection, setAccountingConverterDirection] = useState<"usd-to-inr" | "inr-to-usd">("usd-to-inr");
  const [accountingAdvDraft, setAccountingAdvDraft] = useState<string[]>(["ALL"]);
  const [accountingCampDraft, setAccountingCampDraft] = useState<string[]>(["ALL"]);
  const [accountingAdvApplied, setAccountingAdvApplied] = useState<string[]>(["ALL"]);
  const [accountingCampApplied, setAccountingCampApplied] = useState<string[]>(["ALL"]);
  const [accountingExpandedMonth, setAccountingExpandedMonth] = useState<string | null>(null);
  const [accountingCurrencyMode, setAccountingCurrencyMode] = useState<"usd" | "inr">("usd");
  const [accountingTab, setAccountingTab] = useState<"monthly" | "advertiser" | "campaign" | "invoices">("monthly");
  const [ioRows, setIoRows] = useState<InsertionOrderRow[]>(() => {
    if (typeof window === "undefined") return insertionOrderRows;
    try {
      const raw = window.localStorage.getItem(IO_ROWS_STORAGE_KEY);
      if (!raw) return insertionOrderRows;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : insertionOrderRows;
    } catch {
      return insertionOrderRows;
    }
  });
  const accountingPhase1Summary = useMemo(() => {
    const totalCredit = ioRows.reduce((sum, row) => sum + row.totalBudget, 0);
    const totalDebit = ioRows.reduce((sum, row) => sum + row.spendToDate, 0);
    const availableBalance = Math.max(0, totalCredit - totalDebit);
    const creditUtilization = totalCredit > 0 ? (totalDebit / totalCredit) * 100 : 0;
    return { totalCredit, totalDebit, availableBalance, creditUtilization };
  }, [ioRows]);
  const [inventoryPartnerName, setInventoryPartnerName] = useState("");
  const [inventoryPartnerDomain, setInventoryPartnerDomain] = useState("");
  const [inventoryPartnerContact, setInventoryPartnerContact] = useState("");
  const [inventoryPartnerEmail, setInventoryPartnerEmail] = useState("");
  const [inventoryPartnerType, setInventoryPartnerType] = useState("SSP");
  const [inventoryPartnerStatus, setInventoryPartnerStatus] = useState<"Draft" | "Submitted">("Draft");
  const [inventoryPartnerSearch, setInventoryPartnerSearch] = useState("");
  const [inventoryPartnerTypeFilter, setInventoryPartnerTypeFilter] = useState("All partners");
  const [inventoryPartnerStatusFilter, setInventoryPartnerStatusFilter] = useState("All status");
  const [inventoryPartnerPage, setInventoryPartnerPage] = useState(1);
  const [inventoryPartnerPageSize, setInventoryPartnerPageSize] = useState(10);
  const [inventoryPartnerModalOpen, setInventoryPartnerModalOpen] = useState(() => Boolean(initialShellViewState?.inventoryPartnerModalOpen));
  const [inventoryPartnerCode, setInventoryPartnerCode] = useState("");
  const [inventoryPartnerTechnicalEmail, setInventoryPartnerTechnicalEmail] = useState("");
  const [inventoryPartnerCountry, setInventoryPartnerCountry] = useState("Select");
  const [inventoryBillingModel, setInventoryBillingModel] = useState("Net Media Cost");
  const [inventoryCurrency, setInventoryCurrency] = useState("USD");
  const [inventoryPaymentTerms, setInventoryPaymentTerms] = useState("Net 30");
  const [inventoryMargin, setInventoryMargin] = useState("");
  const [inventoryProtocol, setInventoryProtocol] = useState("OpenRTB 2.6");
  const [inventoryEndpointUrl, setInventoryEndpointUrl] = useState("");
  const [inventorySeatId, setInventorySeatId] = useState("");
  const [inventoryQpsLimit, setInventoryQpsLimit] = useState("");
  const [inventoryNurlSupport, setInventoryNurlSupport] = useState("Yes");
  const [inventoryBurlSupport, setInventoryBurlSupport] = useState("Yes");
  const [inventoryAdmTracking, setInventoryAdmTracking] = useState("Required");
  const [inventorySupplyChannels, setInventorySupplyChannels] = useState<string[]>(["Web", "App"]);
  const [inventoryFormats, setInventoryFormats] = useState<string[]>(["Banner", "Native"]);
  const [inventoryAdsTxt, setInventoryAdsTxt] = useState("Select");
  const [inventoryAppAdsTxt, setInventoryAppAdsTxt] = useState("Select");
  const [inventorySellersJson, setInventorySellersJson] = useState("Select");
  const [inventorySchain, setInventorySchain] = useState("Select");
  const [inventoryPartnerOnboardingSnapshot, setInventoryPartnerOnboardingSnapshot] = useState<Record<string, unknown>>({});
  const [inventoryPartnerMetricsOpen, setInventoryPartnerMetricsOpen] = useState(false);
  const inventoryPartnerMetricsRef = useRef<HTMLDivElement | null>(null);
  const [inventoryPartnerEditingId, setInventoryPartnerEditingId] = useState<string | null>(() => initialShellViewState?.inventoryPartnerEditingId ?? null);
  const [inventoryPartnerSortKey, setInventoryPartnerSortKey] = useState<string>("id");
  const [inventoryPartnerSortDirection, setInventoryPartnerSortDirection] = useState<"asc" | "desc">("asc");
  const [inventoryPartnerVisibleColumns, setInventoryPartnerVisibleColumns] = useState<string[]>(["id", "name", "type", "protocol", "qps", "status", "actions"]);
  const [inventoryPartnerColumnSearch, setInventoryPartnerColumnSearch] = useState("");
  const [inventoryPartnerSelection, setInventoryPartnerSelection] = useState<string[]>([]);
  const [userAccounts, setUserAccounts] = useState<UserAccountRow[]>(userAccountRows);
  const [usersView, setUsersView] = useState<"list" | "matrix">("list");
  const [userSearchTerm, setUserSearchTerm] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState<"All roles" | UserRole>("All roles");
  const [userStatusFilter, setUserStatusFilter] = useState<"All status" | UserStatus>("All status");
  const [userAssignmentFilter, setUserAssignmentFilter] = useState("All assignments");
  const [userModalOpen, setUserModalOpen] = useState(() => Boolean(initialShellViewState?.userModalOpen));
  const [editingUserId, setEditingUserId] = useState<string | null>(() => initialShellViewState?.editingUserId ?? null);
  const [userForm, setUserForm] = useState<UserFormState>(createEmptyUserForm());
  const [selectedMatrixRole, setSelectedMatrixRole] = useState<UserRole>("Super Admin");
  const [userActionIntent, setUserActionIntent] = useState<null | { userId: string; action: "activate" | "pause" | "resetPassword"; label: string }>(null);
  const [inventoryPartners, setInventoryPartners] = useState<InventoryPartnerRow[]>(() => {
    if (typeof window === "undefined") return inventoryPartnerRows;
    try {
      const raw = window.localStorage.getItem(INVENTORY_PARTNER_ROWS_STORAGE_KEY);
      if (!raw) return inventoryPartnerRows;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : inventoryPartnerRows;
    } catch {
      return inventoryPartnerRows;
    }
  });
  const [selectedIoId, setSelectedIoId] = useState(() => {
    if (initialShellViewState?.selectedModule === "insertionOrders" && initialShellViewState.editingIoId) {
      return initialShellViewState.editingIoId;
    }
    return insertionOrderRows[0].id;
  });
  const [ioSearchTerm, setIoSearchTerm] = useState("");
  const [ioAdvertiserFilter, setIoAdvertiserFilter] = useState("All advertisers");
  const [ioStatusFilter, setIoStatusFilter] = useState("All status");
  const [ioToast, setIoToast] = useState<string | null>(null);
  const [ioActionIntent, setIoActionIntent] = useState<IoActionIntent | null>(null);
  const [ioPage, setIoPage] = useState(1);
  const [ioPageSize, setIoPageSize] = useState(10);
  const [ioPreviewId, setIoPreviewId] = useState<string | null>(null);
  const [ioSelection, setIoSelection] = useState<string[]>([]);
  const [ioMetricsOpen, setIoMetricsOpen] = useState(false);
  const ioMetricsRef = useRef<HTMLDivElement | null>(null);
  const campaignMetricsRef = useRef<HTMLDivElement | null>(null);
  const campaignDatePickerRef = useRef<HTMLDivElement | null>(null);
  const creativeMetricsRef = useRef<HTMLDivElement | null>(null);
  const creativeDatePickerRef = useRef<HTMLDivElement | null>(null);
  const [ioVisibleColumns, setIoVisibleColumns] = useState<Array<"id" | "io" | "advertiser" | "campaigns" | "dates" | "budget" | "impressions" | "clicks" | "utilization" | "status" | "view" | "preview" | "actions">>([
    "id", "io", "campaigns", "budget", "impressions", "clicks", "utilization", "view", "status", "actions",
  ]);
  const [campaignIoScopedIds, setCampaignIoScopedIds] = useState<string[] | null>(() => initialShellViewState?.campaignIoScopedIds ?? null);
  const [createIoOpen, setCreateIoOpen] = useState(() => Boolean(initialShellViewState?.createIoOpen));
  const [advertiserRowsState, setAdvertiserRowsState] = useState<AdvertiserAccountRow[]>(advertiserAccountRows);
  const [campaignRowsState, setCampaignRowsState] = useState<CampaignListRow[]>(() => {
    if (typeof window === "undefined") return campaignListingRows;
    try {
      const raw = window.localStorage.getItem(CAMPAIGN_ROWS_STORAGE_KEY);
      if (!raw) return campaignListingRows;
      return normalizeCampaignRows(JSON.parse(raw));
    } catch {
      return campaignListingRows;
    }
  });
  const [creativeRowsState, setCreativeRowsState] = useState<CreativeListRow[]>(() => {
    if (typeof window === "undefined") return creativeListingRows;
    try {
      pruneOversizedCreativePreviews();
      const raw = window.localStorage.getItem(CREATIVE_ROWS_STORAGE_KEY);
      if (!raw) return creativeListingRows;
      const parsed = JSON.parse(raw);
      return normalizeCreativeRows(parsed);
    } catch {
      return creativeListingRows;
    }
  });
  const scopedAdvertiserRowsState = useMemo(
    () => (isAdvertiserScopedContext ? advertiserRowsState.filter((row) => advertiserScopedSet.has(row.name.trim().toLowerCase())) : advertiserRowsState),
    [advertiserRowsState, advertiserScopedSet, isAdvertiserScopedContext],
  );
  const scopedCampaignRowsState = useMemo(
    () => (isAdvertiserScopedContext ? campaignRowsState.filter((row) => advertiserScopedSet.has(row.advertiser.trim().toLowerCase())) : campaignRowsState),
    [advertiserScopedSet, campaignRowsState, isAdvertiserScopedContext],
  );
  const scopedCreativeRowsState = useMemo(
    () => (isAdvertiserScopedContext ? creativeRowsState.filter((row) => advertiserScopedSet.has(row.advertiser.trim().toLowerCase())) : creativeRowsState),
    [advertiserScopedSet, creativeRowsState, isAdvertiserScopedContext],
  );
  const scopedIoRows = useMemo(
    () => (isAdvertiserScopedContext ? ioRows.filter((row) => advertiserScopedSet.has(row.advertiser.trim().toLowerCase())) : ioRows),
    [advertiserScopedSet, ioRows, isAdvertiserScopedContext],
  );
  const scopedInventoryPartnerRows = useMemo(
    () => (isPublisherScopedContext ? inventoryPartners.filter((row) => publisherScopedSet.has(row.name.trim().toLowerCase())) : inventoryPartners),
    [inventoryPartners, isPublisherScopedContext, publisherScopedSet],
  );
  useEffect(() => {
    if (typeof window === "undefined") return;
    const advertiserSourceRows = userRole === "Publisher / SSP / Exchange" ? scopedInventoryPartnerRows : scopedAdvertiserRowsState;
    const ioSourceRows = userRole === "Publisher / SSP / Exchange" ? scopedInventoryPartnerRows : scopedIoRows;
    const campaignSourceRows = userRole === "Publisher / SSP / Exchange" ? scopedInventoryPartnerRows : scopedCampaignRowsState;
    const advertiserIdByName = new Map(advertiserSourceRows.map((row: any) => [String(row.name).trim().toLowerCase(), row.id]));
    const publisherRows = advertiserSourceRows.map((row: any) => ({
      id: row.id,
      name: row.name,
    }));
    const siteRows = ioSourceRows.map((row: any) => ({
      id: row.id,
      name: row.name,
      publisherId: advertiserIdByName.get(String(row.advertiser ?? row.name).trim().toLowerCase()) ?? row.publisherId ?? row.id,
    }));
    const placementRows = campaignSourceRows.map((row: any) => ({
      id: row.id,
      name: row.name,
      siteId: row.ioId ?? row.siteId ?? row.id,
      publisherId: advertiserIdByName.get(String(row.advertiser ?? row.name).trim().toLowerCase()) ?? row.publisherId ?? row.id,
    }));
    window.localStorage.setItem(
      REPORTING_PHASE1_DATA_STORAGE_KEY,
      JSON.stringify({ publishers: publisherRows, sites: siteRows, placements: placementRows }),
    );
  }, [scopedAdvertiserRowsState, scopedCampaignRowsState, scopedInventoryPartnerRows, scopedIoRows, userRole]);
  const [advertiserSearchTerm, setAdvertiserSearchTerm] = useState("");
  const [advertiserNameFilter, setAdvertiserNameFilter] = useState("All advertisers");
  const [advertiserStatusFilter, setAdvertiserStatusFilter] = useState("All status");
  const [advertiserSelection, setAdvertiserSelection] = useState<string[]>([]);
  const [campaignSearchTerm, setCampaignSearchTerm] = useState("");
  const [campaignAdvertiserFilter, setCampaignAdvertiserFilter] = useState("All advertisers");
  const [campaignStatusFilter, setCampaignStatusFilter] = useState("All status");
  const [campaignTimeFilter, setCampaignTimeFilter] = useState<CampaignDateRangeOption>("Last 7 Days & Today");
  const [campaignDatePickerOpen, setCampaignDatePickerOpen] = useState(false);
  const [appliedCampaignDateRange, setAppliedCampaignDateRange] = useState(() => getPresetDateRange("Last 7 Days & Today"));
  const [draftCampaignTimeFilter, setDraftCampaignTimeFilter] = useState<CampaignDateRangeOption>("Last 7 Days & Today");
  const [draftCampaignStartDate, setDraftCampaignStartDate] = useState(() => getPresetDateRange("Last 7 Days & Today").start);
  const [draftCampaignEndDate, setDraftCampaignEndDate] = useState(() => getPresetDateRange("Last 7 Days & Today").end);
  const [campaignCalendarMonth, setCampaignCalendarMonth] = useState(() => monthStartValue(getPresetDateRange("Last 7 Days & Today").start));
  const [campaignMetricsOpen, setCampaignMetricsOpen] = useState(false);
  const [campaignVisibleColumns, setCampaignVisibleColumns] = useState<CampaignMetricsColumnKey[]>(defaultCampaignMetricsColumns);
  const [creativeSearchTerm, setCreativeSearchTerm] = useState("");
  const [creativeTypeFilter, setCreativeTypeFilter] = useState("");
  const [creativeStatusFilter, setCreativeStatusFilter] = useState("All status");
  const [creativeTimeFilter, setCreativeTimeFilter] = useState<CampaignDateRangeOption>("Last 7 Days & Today");
  const [creativeDatePickerOpen, setCreativeDatePickerOpen] = useState(false);
  const [appliedCreativeDateRange, setAppliedCreativeDateRange] = useState(() => getPresetDateRange("Last 7 Days & Today"));
  const [draftCreativeTimeFilter, setDraftCreativeTimeFilter] = useState<CampaignDateRangeOption>("Last 7 Days & Today");
  const [draftCreativeStartDate, setDraftCreativeStartDate] = useState(() => getPresetDateRange("Last 7 Days & Today").start);
  const [draftCreativeEndDate, setDraftCreativeEndDate] = useState(() => getPresetDateRange("Last 7 Days & Today").end);
  const [creativeCalendarMonth, setCreativeCalendarMonth] = useState(() => monthStartValue(getPresetDateRange("Last 7 Days & Today").start));
  const [creativeMetricsOpen, setCreativeMetricsOpen] = useState(false);
  const [creativeVisibleColumns, setCreativeVisibleColumns] = useState<CreativeColumnKey[]>(defaultCreativeMetricsColumns);
  const [creativePage, setCreativePage] = useState(1);
  const [creativePageSize, setCreativePageSize] = useState(10);
  const [creativeToast, setCreativeToast] = useState<string | null>(null);
  const [creativeSelection, setCreativeSelection] = useState<string[]>([]);
  const [creativeSort, setCreativeSort] = useState<{ key: CreativeSortKey; direction: CreativeSortDirection }>({ key: "createdOrder", direction: "desc" });
  const [creativeActionIntent, setCreativeActionIntent] = useState<CreativeActionIntent | null>(null);
  const [creativeBuilderMode, setCreativeBuilderMode] = useState<CreativeBuilderMode>(() => (initialShellViewState?.selectedModule === "creatives" && initialShellViewState.creativeBuilderMode === "builder" ? "builder" : "list"));
  const [creativeBuilderStep, setCreativeBuilderStep] = useState<CreativeBuilderStep>(() => {
    if (initialShellViewState?.selectedModule !== "creatives") return 1;
    if (typeof initialShellViewState.creativeBuilderStep === "number") return initialShellViewState.creativeBuilderStep;
    return initialShellViewState.editingCreativeId ? 2 : 1;
  });
  const [editingCreativeId, setEditingCreativeId] = useState<string | null>(() => {
    if (initialShellViewState?.selectedModule !== "creatives") return null;
    if (initialShellViewState.creativeBuilderMode !== "builder") return null;
    return initialShellViewState.editingCreativeId ?? null;
  });
  const [creativeBuilderForm, setCreativeBuilderForm] = useState<CreativeBuilderForm>(() => {
    if (initialShellViewState?.selectedModule === "creatives" && initialShellViewState.creativeBuilderMode === "builder" && initialShellViewState.editingCreativeId) {
      const matchingCreative = creativeRowsState.find((row) => row.id === initialShellViewState.editingCreativeId);
      if (matchingCreative) {
        return createCreativeBuilderFormFromRow(
          {
            ...matchingCreative,
            previewUrl: matchingCreative.previewUrl || readStoredCreativePreview(matchingCreative.id, matchingCreative.fileName),
          },
          supportedCreativeTypes,
          creativeDimensionOptions,
        );
      }
    }
    return createEmptyCreativeBuilderForm(initialGlobalAdvertiser);
  });
  const [reportsMode, setReportsMode] = useState<ReportsMode>(() => {
    if (initialShellViewState?.selectedModule !== "newReports" && initialShellViewState?.selectedModule !== "reports") return "landing";
    return initialShellViewState.reportsMode ?? "landing";
  });
  const [newReportsEntryContext, setNewReportsEntryContext] = useState<NewReportsEntryContext | null>(() => {
    if (initialShellViewState?.selectedModule !== "newReports" && initialShellViewState?.selectedModule !== "reports") return null;
    return initialShellViewState.newReportsEntryContext ?? null;
  });
  const [reportAdvertiser, setReportAdvertiser] = useState("TrendCart");
  const [reportAdvertiserQuery, setReportAdvertiserQuery] = useState("TrendCart");
  const [reportCampaignSelection, setReportCampaignSelection] = useState<string[]>([]);
  const [reportCampaignStatusFilter, setReportCampaignStatusFilter] = useState<"all" | "active" | "paused" | "completed">("all");
  const [reportDateFilter, setReportDateFilter] = useState<CampaignDateRangeOption>("Last 7 Days & Today");
  const [reportDatePickerOpen, setReportDatePickerOpen] = useState(false);
  const [appliedReportDateRange, setAppliedReportDateRange] = useState(() => getPresetDateRange("Last 7 Days & Today"));
  const [draftReportDateFilter, setDraftReportDateFilter] = useState<CampaignDateRangeOption>("Last 7 Days & Today");
  const [draftReportStartDate, setDraftReportStartDate] = useState(() => getPresetDateRange("Last 7 Days & Today").start);
  const [draftReportEndDate, setDraftReportEndDate] = useState(() => getPresetDateRange("Last 7 Days & Today").end);
  const [reportCalendarMonth, setReportCalendarMonth] = useState(() => monthStartValue(getPresetDateRange("Last 7 Days & Today").start));
  const [selectedReportType, setSelectedReportType] = useState<ReportTypeKey | null>(() => initialShellViewState?.selectedReportType ?? null);
  const [activeReportTab, setActiveReportTab] = useState<ReportTabKey>(() => initialShellViewState?.activeReportTab ?? "spendMonth");
  const [reportDailyMetricView, setReportDailyMetricView] = useState<"spend" | "impressions" | "ctr" | "ecpm">("spend");
  const [reportChartsCollapsed, setReportChartsCollapsed] = useState(false);
  const [campaignPage, setCampaignPage] = useState(1);
  const [campaignPageSize, setCampaignPageSize] = useState(10);
  const [campaignToast, setCampaignToast] = useState<string | null>(null);
  const [campaignSelection, setCampaignSelection] = useState<string[]>([]);
  const [campaignSort, setCampaignSort] = useState<{ key: CampaignSortKey; direction: CampaignSortDirection }>({ key: "spend", direction: "desc" });
  const [campaignBuilderMode, setCampaignBuilderMode] = useState<"list" | "builder">(() => (initialShellViewState?.selectedModule === "campaigns" && initialShellViewState.campaignBuilderMode === "builder" ? "builder" : "list"));
  const [editingCampaign, setEditingCampaign] = useState<CampaignListRow | null>(() => {
    if (initialShellViewState?.selectedModule !== "campaigns") return null;
    if (initialShellViewState.campaignBuilderMode !== "builder") return null;
    if (!initialShellViewState.editingCampaignId) return null;
    return campaignRowsState.find((row) => row.id === initialShellViewState.editingCampaignId) ?? null;
  });
  const [campaignBuilderSnapshots, setCampaignBuilderSnapshots] = useState<Record<string, CampaignBuilderSnapshot>>(() => {
    if (typeof window === "undefined") return {};
    try {
      const raw = window.localStorage.getItem(CAMPAIGN_BUILDER_SNAPSHOTS_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw) as Record<string, CampaignBuilderSnapshot>;
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  });
  const [campaignBuilderSession, setCampaignBuilderSession] = useState(0);
  const [campaignActionIntent, setCampaignActionIntent] = useState<CampaignActionIntent | null>(null);
  const [inventoryPartnerActionIntent, setInventoryPartnerActionIntent] = useState<InventoryPartnerActionIntent | null>(null);
  const [inventoryPartnerToast, setInventoryPartnerToast] = useState<string | null>(null);
  const [campaignViewSourceModule, setCampaignViewSourceModule] = useState<"advertisers" | "insertionOrders" | "supplyPartners" | null>(() => initialShellViewState?.campaignViewSourceModule ?? null);
  const [campaignSupplyPartnerFilter, setCampaignSupplyPartnerFilter] = useState("All supply partners");
  const [selectedReportCampaignId, setSelectedReportCampaignId] = useState<string | null>(() => initialShellViewState?.selectedReportCampaignId ?? null);
  const [reportBreadcrumbSourceModule, setReportBreadcrumbSourceModule] = useState<ReportBreadcrumbSourceModule>(() => initialShellViewState?.reportBreadcrumbSourceModule ?? null);

  const nextIoId = useMemo(() => {
    const highest = ioRows.reduce((max, row) => {
      const match = Number(String(row.id).replace(/^IO-/, ""));
      return Number.isFinite(match) ? Math.max(max, match) : max;
    }, 1010);
    return `IO-${highest + 1}`;
  }, [ioRows]);

  useEffect(() => {
    setAdvertiserSelection([]);
    setIoSelection([]);
    setCampaignSelection([]);
    setCreativeSelection([]);
  }, [selectedModule]);

  useEffect(() => {
    setInventoryPartnerPage(1);
  }, [inventoryPartnerSearch, inventoryPartnerTypeFilter, inventoryPartnerStatusFilter, inventoryPartnerPageSize]);

  useEffect(() => {
    if (!inventoryPartnerMetricsOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (!inventoryPartnerMetricsRef.current) return;
      const target = event.target as Node;
      if (!inventoryPartnerMetricsRef.current.contains(target)) {
        setInventoryPartnerMetricsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [inventoryPartnerMetricsOpen]);
  useEffect(() => {
    if (!ioMetricsOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (!ioMetricsRef.current) return;
      const target = event.target as Node;
      if (!ioMetricsRef.current.contains(target)) setIoMetricsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [ioMetricsOpen]);
  useEffect(() => {
    if (!campaignMetricsOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (!campaignMetricsRef.current) return;
      const target = event.target as Node;
      if (!campaignMetricsRef.current.contains(target)) setCampaignMetricsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [campaignMetricsOpen]);
  useEffect(() => {
    if (!creativeMetricsOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (!creativeMetricsRef.current) return;
      const target = event.target as Node;
      if (!creativeMetricsRef.current.contains(target)) setCreativeMetricsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [creativeMetricsOpen]);
  useEffect(() => {
    if (!campaignDatePickerOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (!campaignDatePickerRef.current) return;
      const target = event.target as Node;
      if (!campaignDatePickerRef.current.contains(target)) setCampaignDatePickerOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [campaignDatePickerOpen]);
  useEffect(() => {
    if (!creativeDatePickerOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (!creativeDatePickerRef.current) return;
      const target = event.target as Node;
      if (!creativeDatePickerRef.current.contains(target)) setCreativeDatePickerOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [creativeDatePickerOpen]);
  useEffect(() => {
    if (!profileMenuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (!profileMenuRef.current) return;
      const target = event.target as Node;
      if (!profileMenuRef.current.contains(target)) setProfileMenuOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [profileMenuOpen]);
  useEffect(() => {
    if (!campaignToast) return;
    const timeout = window.setTimeout(() => setCampaignToast(null), 15000);
    return () => window.clearTimeout(timeout);
  }, [campaignToast]);
  const [advertiserModalOpen, setAdvertiserModalOpen] = useState(() => Boolean(initialShellViewState?.advertiserModalOpen));
  const [advertiserModalMode, setAdvertiserModalMode] = useState<"create" | "edit">(() => initialShellViewState?.advertiserModalMode === "edit" ? "edit" : "create");
  const [editingAdvertiserId, setEditingAdvertiserId] = useState<string | null>(() => initialShellViewState?.editingAdvertiserId ?? null);
  const [advertiserFormErrors, setAdvertiserFormErrors] = useState<AdvertiserFormErrors>({});
  const [advertiserPage, setAdvertiserPage] = useState(1);
  const [advertiserPageSize, setAdvertiserPageSize] = useState(10);
  const [advertiserSort, setAdvertiserSort] = useState<{ key: AdvertiserSortKey; direction: AdvertiserSortDirection }>({ key: "spend", direction: "desc" });
  const [advertiserToast, setAdvertiserToast] = useState<string | null>(null);
  const [advertiserActionIntent, setAdvertiserActionIntent] = useState<AdvertiserActionIntent | null>(null);
  const [globalAdvertiser, setGlobalAdvertiser] = useState(() => initialGlobalAdvertiser);
  const [isAdvertiserContextLoading, setIsAdvertiserContextLoading] = useState(false);
  useEffect(() => {
    if (!advertiserToast) return;
    const timeout = window.setTimeout(() => setAdvertiserToast(null), 15000);
    return () => window.clearTimeout(timeout);
  }, [advertiserToast]);

  useEffect(() => {
    if (!ioToast) return;
    const timeout = window.setTimeout(() => setIoToast(null), 15000);
    return () => window.clearTimeout(timeout);
  }, [ioToast]);

  useEffect(() => {
    if (!inventoryPartnerToast) return;
    const timeout = window.setTimeout(() => setInventoryPartnerToast(null), 15000);
    return () => window.clearTimeout(timeout);
  }, [inventoryPartnerToast]);

  function resetModuleStateForNavigation(module: ModuleKey) {
    const defaultCreativeDateRange = getPresetDateRange("Last 7 Days & Today");
    const defaultReportDateRange = getPresetDateRange("Last 7 Days & Today");

    if (module === "campaigns") {
      resetCampaignListingScope({
        setCampaignAdvertiserFilter,
        setCampaignSupplyPartnerFilter,
        setCampaignSearchTerm,
        setCampaignPage,
        setCampaignViewSourceModule,
        setCampaignIoScopedIds,
      }, {
        advertiser: globalAdvertiser,
        page: 1,
      });
      setCampaignSort({ key: "spend", direction: "desc" });
      setCampaignSelection([]);
      setCampaignToast(null);
      setCampaignBuilderMode("list");
      setEditingCampaign(null);
      setCampaignActionIntent(null);
      setCampaignMetricsOpen(false);
      setCampaignDatePickerOpen(false);
      setCampaignVisibleColumns(defaultCampaignMetricsColumns);
      setCampaignPageSize(10);
      return;
    }

    if (module === "creatives") {
      setCreativeSearchTerm("");
      setCreativeTypeFilter("");
      setCreativeStatusFilter("All status");
      setCreativeTimeFilter("Last 7 Days & Today");
      setAppliedCreativeDateRange(defaultCreativeDateRange);
      setDraftCreativeTimeFilter("Last 7 Days & Today");
      setDraftCreativeStartDate(defaultCreativeDateRange.start);
      setDraftCreativeEndDate(defaultCreativeDateRange.end);
      setCreativeCalendarMonth(monthStartValue(defaultCreativeDateRange.start));
      setCreativeMetricsOpen(false);
      setCreativeDatePickerOpen(false);
      setCreativePage(1);
      setCreativePageSize(10);
      setCreativeSelection([]);
      setCreativeSort({ key: "createdOrder", direction: "desc" });
      setCreativeToast(null);
      setCreativeActionIntent(null);
      setCreativeBuilderMode("list");
      setCreativeBuilderStep(1);
      setEditingCreativeId(null);
      setCreativeBuilderForm(createEmptyCreativeBuilderForm(globalAdvertiser !== "All advertisers" ? globalAdvertiser : "TrendCart"));
      return;
    }

    if (module === "insertionOrders") {
      const scopedAdvertiser = resolveScopedIoAdvertiser(globalAdvertiser, advertiserOptions);
      setIoSearchTerm("");
      setIoAdvertiserFilter("All advertisers");
      setIoStatusFilter("All status");
      setIoPage(1);
      setIoPageSize(10);
      setIoSelection([]);
      setIoMetricsOpen(false);
      setIoToast(null);
      setIoActionIntent(null);
      setCreateIoOpen(false);
      setIoModalMode("create");
      setEditingIoId(null);
      setShowIoDetails(false);
      setIoFiles([]);
      setIoAttachmentUrls({});
      setIoSort({ key: "utilization", direction: "desc" });
      setIoFormErrors({});
      setIoForm(createEmptyIoForm(scopedAdvertiser));
      return;
    }

    if (module === "advertisers") {
      setAdvertiserSearchTerm("");
      setAdvertiserNameFilter("All advertisers");
      setAdvertiserStatusFilter("All status");
      setAdvertiserSelection([]);
      setAdvertiserPage(1);
      setAdvertiserPageSize(10);
      setAdvertiserSort({ key: "spend", direction: "desc" });
      setAdvertiserToast(null);
      setAdvertiserActionIntent(null);
      setAdvertiserModalOpen(false);
      setAdvertiserModalMode("create");
      setEditingAdvertiserId(null);
      setAdvertiserFormErrors({});
      setAdvertiserForm(createEmptyAdvertiserForm());
      return;
    }

    if (module === "newReports" || module === "reports" || module === "createCustomReport") {
      setReportBreadcrumbSourceModule(null);
      setNewReportsEntryContext({
        advertiser: "All advertisers",
        reportKey: "month",
        selectedCampaignId: null,
        listingMode: "campaign",
        campaignItems: campaignRowsState.map((campaign) => ({
          id: campaign.id,
          name: campaign.name,
          tag: `${campaign.id} · ${campaign.advertiser}`,
          advertiser: campaign.advertiser,
          imp: campaign.impressions.toLocaleString("en-US"),
          clicks: campaign.clicks.toLocaleString("en-US"),
          spend: `$${campaign.spend.toFixed(2)} of $${campaign.budget.toFixed(0)}`,
          spendValue: campaign.spend,
          budget: campaign.budget,
          width: Math.min(100, Math.max(1, Math.round((campaign.spend / Math.max(1, campaign.budget)) * 100))),
          ctr: `${campaign.ctr.toFixed(2)}%`,
          cpc: campaign.clicks ? `$${(campaign.spend / campaign.clicks).toFixed(3)}` : "$0.000",
          win: `${campaign.winRate.toFixed(1)}%`,
          status: campaign.status === "Completed"
            ? "Complete"
            : campaign.status === "Paused"
              ? "Paused"
              : "Active",
        })),
        advertiserOptions: advertiserSearchableOptionsWithAll.map((option) => option.label),
      });
      setReportsMode("landing");
      setReportAdvertiser("TrendCart");
      setReportAdvertiserQuery("TrendCart");
      setReportCampaignSelection([]);
      setReportCampaignStatusFilter("all");
      setReportDateFilter("Last 7 Days & Today");
      setReportDatePickerOpen(false);
      setAppliedReportDateRange(defaultReportDateRange);
      setDraftReportDateFilter("Last 7 Days & Today");
      setDraftReportStartDate(defaultReportDateRange.start);
      setDraftReportEndDate(defaultReportDateRange.end);
      setReportCalendarMonth(monthStartValue(defaultReportDateRange.start));
      setSelectedReportType(null);
      setActiveReportTab("spendMonth");
      setReportDailyMetricView("spend");
      setReportChartsCollapsed(false);
      setSelectedReportCampaignId(null);
      return;
    }

    if (module === "supplyPartners") {
      setInventoryPartnerSearch("");
      setInventoryPartnerTypeFilter("All partners");
      setInventoryPartnerStatusFilter("All status");
      setInventoryPartnerPage(1);
      setInventoryPartnerPageSize(10);
      setInventoryPartnerMetricsOpen(false);
      setInventoryPartnerSortKey("id");
      setInventoryPartnerSortDirection("asc");
      setInventoryPartnerSelection([]);
      setInventoryPartnerToast(null);
      setInventoryPartnerActionIntent(null);
      return;
    }

    if (module === "users") {
      setUsersView("list");
      setUserSearchTerm("");
      setUserRoleFilter("All roles");
      setUserStatusFilter("All status");
      setUserAssignmentFilter("All assignments");
      setUserModalOpen(false);
      setEditingUserId(null);
      setUserForm(createEmptyUserForm());
      setSelectedMatrixRole("Super Admin");
      setUserActionIntent(null);
      return;
    }

    if (module === "usersPhase1") {
      setUsersView("list");
      setUserSearchTerm("");
      setUserRoleFilter("All roles");
      setUserStatusFilter("All status");
      setUserAssignmentFilter("All assignments");
      setUserModalOpen(false);
      setEditingUserId(null);
      setUserForm(createEmptyUserForm("Advertiser"));
      setSelectedMatrixRole("Super Admin");
      setUserActionIntent(null);
      return;
    }
  }

  function navigateModule(module: ModuleKey) {
    if (!visibleModules.includes(module)) return;
    resetModuleStateForNavigation(module);
    setSelectedModule(module);
  }

  useEffect(() => {
    if (!visibleModules.includes(selectedModule)) {
      setSelectedModule(visibleModules[0] ?? "dashboard");
    }
  }, [selectedModule, visibleModules]);
  const [advertiserForm, setAdvertiserForm] = useState<AdvertiserForm>({
    name: "",
    domain: "",
    category: "",
    currency: "USD",
  });
  const [ioModalMode, setIoModalMode] = useState<"create" | "edit">(() => (initialShellViewState?.selectedModule === "insertionOrders" && initialShellViewState.ioModalMode === "edit" ? "edit" : "create"));
  const [editingIoId, setEditingIoId] = useState<string | null>(() => {
    if (initialShellViewState?.selectedModule !== "insertionOrders") return null;
    return initialShellViewState.editingIoId ?? null;
  });
  const [showIoDetails, setShowIoDetails] = useState(() => {
    if (initialShellViewState?.selectedModule !== "insertionOrders") return false;
    if (!initialShellViewState.editingIoId) return Boolean(initialShellViewState.createIoOpen);
    const matchingIo = ioRows.find((row) => row.id === initialShellViewState.editingIoId);
    return Boolean(matchingIo?.kpiGoals || matchingIo?.attachments?.length);
  });
  const [ioFiles, setIoFiles] = useState<string[]>(() => {
    if (initialShellViewState?.selectedModule !== "insertionOrders" || !initialShellViewState.editingIoId) return [];
    return ioRows.find((row) => row.id === initialShellViewState.editingIoId)?.attachments ?? [];
  });
  const [ioAttachmentUrls, setIoAttachmentUrls] = useState<Record<string, string>>({});
  const [ioSort, setIoSort] = useState<{ key: IoSortKey; direction: IoSortDirection }>({ key: "utilization", direction: "desc" });
  const [ioFormErrors, setIoFormErrors] = useState<IoFormErrors>({});
  const [ioForm, setIoForm] = useState<CreateIoForm>(() => {
    if (initialShellViewState?.selectedModule === "insertionOrders" && initialShellViewState.editingIoId) {
      const matchingIo = ioRows.find((row) => row.id === initialShellViewState.editingIoId);
      if (matchingIo) return createIoFormFromRow(matchingIo);
    }
    return {
      name: "",
      advertiser: "Northstar Retail",
      startDate: "",
      endDate: "",
      totalBudget: "",
      dailyBudget: "",
      kpiGoals: "",
    };
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const snapshot: PersistedShellViewState = {
      selectedModule,
      campaignBuilderMode,
      editingCampaignId: editingCampaign?.id ?? null,
      campaignViewSourceModule,
      campaignIoScopedIds,
      creativeBuilderMode,
      creativeBuilderStep,
      editingCreativeId,
      createIoOpen,
      ioModalMode,
      editingIoId,
      advertiserModalOpen,
      advertiserModalMode,
      editingAdvertiserId,
      userModalOpen,
      editingUserId,
      reportsMode,
      newReportsEntryContext,
      selectedReportType,
      activeReportTab,
      selectedReportCampaignId,
      reportBreadcrumbSourceModule,
      inventoryPartnerModalOpen,
      inventoryPartnerEditingId,
    };
    safeStorageSetItem(window.sessionStorage, SHELL_VIEW_STATE_STORAGE_KEY, snapshot);
  }, [
    activeReportTab,
    advertiserModalMode,
    advertiserModalOpen,
    campaignBuilderMode,
    campaignIoScopedIds,
    campaignViewSourceModule,
    createIoOpen,
    creativeBuilderMode,
    creativeBuilderStep,
    editingAdvertiserId,
    editingCampaign?.id,
    editingCreativeId,
    editingIoId,
    editingUserId,
    inventoryPartnerEditingId,
    inventoryPartnerModalOpen,
    ioModalMode,
    newReportsEntryContext,
    reportBreadcrumbSourceModule,
    reportsMode,
    selectedModule,
    selectedReportCampaignId,
    selectedReportType,
    userModalOpen,
  ]);

  const advertiserProfile = advertiserProfiles[channelFilter as keyof typeof advertiserProfiles] ?? advertiserProfiles.All;
  const sidebarCollapsed = !sidebarHovered;
  const scopedDashboardCampaignRows = useMemo(
    () => (isAdvertiserScopedContext ? campaignRows.filter((row) => advertiserScopedSet.has(row.advertiser.trim().toLowerCase())) : campaignRows),
    [advertiserScopedSet, isAdvertiserScopedContext],
  );
  const scopedDashboardAdvertiserRows = useMemo(
    () => (isAdvertiserScopedContext ? advertiserRows.filter((row) => advertiserScopedSet.has(row.name.trim().toLowerCase())) : advertiserRows),
    [advertiserScopedSet, isAdvertiserScopedContext],
  );
  const advertiserScopeFactor = useMemo(() => {
    if (!isAdvertiserScopedContext) return 1;
    const ratio = scopedDashboardCampaignRows.length / Math.max(1, campaignRows.length);
    return Math.max(0.15, ratio);
  }, [campaignRows.length, isAdvertiserScopedContext, scopedDashboardCampaignRows.length]);

  useEffect(() => {
    window.localStorage.setItem("dsp_dashboard_view", dashboardView);
  }, [dashboardView]);

  useEffect(() => {
    window.localStorage.setItem(userRole === "Publisher / SSP / Exchange" ? "dsp_publisher_dashboard_kpis_v2" : "dsp_dashboard_kpis", JSON.stringify(selectedKpiKeys));
  }, [selectedKpiKeys, userRole]);

  useEffect(() => {
    window.localStorage.setItem(DASHBOARD_STUDIO_STORAGE_KEY, JSON.stringify(dashboardStudioConfig));
  }, [dashboardStudioConfig]);

  useEffect(() => {
    window.localStorage.setItem(DEFAULT_DASHBOARD_STORAGE_KEY, JSON.stringify(defaultDashboardSections));
  }, [defaultDashboardSections]);

  useEffect(() => {
    window.localStorage.setItem(CAMPAIGN_BUILDER_SNAPSHOTS_STORAGE_KEY, JSON.stringify(campaignBuilderSnapshots));
  }, [campaignBuilderSnapshots]);

  useEffect(() => {
    safeStorageSetItem(window.localStorage, CAMPAIGN_ROWS_STORAGE_KEY, campaignRowsState);
  }, [campaignRowsState]);

  useEffect(() => {
    safeStorageSetItem(window.localStorage, IO_ROWS_STORAGE_KEY, ioRows);
  }, [ioRows]);

  useEffect(() => {
    safeStorageSetItem(window.localStorage, CREATIVE_ROWS_STORAGE_KEY, creativeRowsState);
  }, [creativeRowsState]);
  useEffect(() => {
    safeStorageSetItem(window.localStorage, INVENTORY_PARTNER_ROWS_STORAGE_KEY, inventoryPartners);
  }, [inventoryPartners]);

  const performanceMetrics = useMemo(() => {
    const today = new Date();
    let baseMetrics: DailyMetric[];

    if (performanceRange === "today") {
      baseMetrics = generatePerformanceMetrics(1);
    } else if (performanceRange === "yesterday") {
      const yesterday = new Date();
      yesterday.setDate(today.getDate() - 1);
      baseMetrics = generatePerformanceMetrics(1, formatDateInputValue(yesterday));
    } else if (performanceRange === "month") {
      const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
      baseMetrics = generatePerformanceMetrics(today.getDate(), formatDateInputValue(monthStart));
    } else if (performanceRange === "custom") {
      baseMetrics = generatePerformanceMetrics(
        getDaysBetween(appliedCustomRange.start, appliedCustomRange.end),
        appliedCustomRange.start,
      );
    } else {
      baseMetrics = generatePerformanceMetrics(7);
    }

    return baseMetrics.map((row, index) => {
      const wave = 1 + ((index % 3) - 1) * 0.015;
      const factor = advertiserProfile.factor * wave * advertiserScopeFactor;
      const impressions = Math.round(row.impressions * factor);
      const spend = Math.round(row.spend * factor * 1.02);
      const bidRequests = Math.round(row.bidRequests * factor * 1.06);
      const ecpm = Number(((spend / impressions) * 1000).toFixed(2));
      const campaignCpm = Number((row.campaignCpm * (0.985 + index * 0.002)).toFixed(2));
      const smartCpm = Number((row.smartCpm * (0.98 + index * 0.0015)).toFixed(2));
      const floorCpm = Number((row.floorCpm * (0.99 + index * 0.001)).toFixed(2));
      const winRate = Number(Math.max(34, Math.min(49, row.winRate + advertiserProfile.pacingShift * 0.22)).toFixed(1));
      const savingsRate = Number(Math.max(6.5, Math.min(14.5, row.savingsRate + advertiserProfile.scoreShift * 0.35)).toFixed(1));

      return { ...row, bidRequests, impressions, spend, ecpm, campaignCpm, smartCpm, floorCpm, winRate, savingsRate };
    });
  }, [advertiserProfile.factor, advertiserProfile.pacingShift, advertiserProfile.scoreShift, advertiserScopeFactor, appliedCustomRange.end, appliedCustomRange.start, performanceRange]);

  const filteredCampaigns = useMemo(() => {
    const base = channelFilter === "All"
      ? scopedDashboardCampaignRows
      : scopedDashboardCampaignRows.filter((row) => row.advertiser.toLowerCase().includes(channelFilter.toLowerCase()));

    return base.map((row, index) => {
      const wave = 1 + ((index % 2) * 0.03 - 0.015);
      const factor = advertiserProfile.factor * wave * advertiserScopeFactor;
      const impressions = Math.round(row.impressions * factor);
      const clicks = Math.round(row.clicks * factor * 0.98);
      const spend = Math.round(row.spend * factor * 1.02);
      const bidRequests = Math.round(row.bidRequests * factor * 1.05);
      const revenue = Math.round(row.revenue * factor * 1.01);
      return { ...row, impressions, clicks, spend, bidRequests, revenue };
    });
  }, [advertiserProfile.factor, advertiserScopeFactor, channelFilter, scopedDashboardCampaignRows]);

  const topCampaigns = useMemo(() => {
    return [...filteredCampaigns].sort((a, b) => b.spend - a.spend).slice(0, 5);
  }, [filteredCampaigns]);

  const totals = useMemo(() => {
    const bidRequests = performanceMetrics.reduce((sum, row) => sum + row.bidRequests, 0);
    const impressions = performanceMetrics.reduce((sum, row) => sum + row.impressions, 0);
    const spend = performanceMetrics.reduce((sum, row) => sum + row.spend, 0);
    const clicks = filteredCampaigns.reduce((sum, row) => sum + row.clicks, 0);
    const conversions = Math.round(clicks * 0.038);
    const bidResponses = Math.round(bidRequests * 0.71);
    const winRate = (impressions / Math.max(1, bidRequests)) * 100;
    const ctr = (clicks / Math.max(1, filteredCampaigns.reduce((sum, row) => sum + row.impressions, 0))) * 100;
    const cvr = (conversions / Math.max(1, clicks)) * 100;
    const ecpm = (spend / Math.max(1, impressions)) * 1000;
    const cpc = spend / Math.max(1, clicks);
    const cpa = spend / Math.max(1, conversions);
    const activeCampaigns = filteredCampaigns.filter((row) => row.status === "active").length;

    return { bidRequests, bidResponses, impressions, clicks, winRate, ctr, conversions, cvr, ecpm, cpc, cpa, spend, activeCampaigns };
  }, [filteredCampaigns, performanceMetrics]);

  const publisherDashboardNames = useMemo(() => {
    const assigned = publisherScopedNames.filter((name) => name.trim().length > 0);
    if (assigned.length) return assigned;
    const partnerNames = inventoryPartners.map((partner) => partner.name.trim()).filter(Boolean);
    return partnerNames.length ? partnerNames.slice(0, 6) : ["Publisher Network"];
  }, [inventoryPartners, publisherScopedNames]);

  const publisherScopeFactor = useMemo(() => Math.max(0.45, Math.min(1.35, publisherDashboardNames.length / 3)), [publisherDashboardNames.length]);

  const publisherSeries = useMemo(() => {
    return performanceMetrics.map((row, index) => {
      const wave = 0.94 + (index % 4) * 0.025;
      const adRequests = Math.round(row.bidRequests * 1.18 * publisherScopeFactor * wave);
      const bidRequests = Math.round(adRequests * 0.96);
      const bidResponses = Math.round(bidRequests * (0.69 + (index % 3) * 0.012));
      const wins = Math.round(bidResponses * (0.76 + (index % 2) * 0.018));
      const impressions = Math.round(row.impressions * publisherScopeFactor * wave);
      const billableImpressions = Math.round(impressions * 0.968);
      const clicks = Math.round(row.impressions * 0.0042 * publisherScopeFactor * wave);
      const publisherRevenue = Math.round(row.spend * 0.72 * publisherScopeFactor * (0.98 + index * 0.004));
      const publisherEcpm = Number(((publisherRevenue / Math.max(1, billableImpressions)) * 1000).toFixed(2));
      const fillRate = Number(((impressions / Math.max(1, adRequests)) * 100).toFixed(1));
      const bidRate = Number(((bidResponses / Math.max(1, bidRequests)) * 100).toFixed(1));
      const winRate = Number(((wins / Math.max(1, bidResponses)) * 100).toFixed(1));
      const ctr = Number(((clicks / Math.max(1, impressions)) * 100).toFixed(2));
      return { ...row, adRequests, bidRequests, bidResponses, wins, impressions, billableImpressions, clicks, publisherRevenue, publisherEcpm, fillRate, bidRate, winRate, ctr };
    });
  }, [performanceMetrics, publisherScopeFactor]);

  const publisherTotals = useMemo(() => {
    const adRequests = publisherSeries.reduce((sum, row) => sum + row.adRequests, 0);
    const bidRequests = publisherSeries.reduce((sum, row) => sum + row.bidRequests, 0);
    const bidResponses = publisherSeries.reduce((sum, row) => sum + row.bidResponses, 0);
    const wins = publisherSeries.reduce((sum, row) => sum + row.wins, 0);
    const impressions = publisherSeries.reduce((sum, row) => sum + row.impressions, 0);
    const billableImpressions = publisherSeries.reduce((sum, row) => sum + row.billableImpressions, 0);
    const clicks = publisherSeries.reduce((sum, row) => sum + row.clicks, 0);
    const publisherRevenue = publisherSeries.reduce((sum, row) => sum + row.publisherRevenue, 0);
    const noBidCount = Math.max(0, bidRequests - bidResponses);
    const bidRate = (bidResponses / Math.max(1, bidRequests)) * 100;
    const noBidRate = (noBidCount / Math.max(1, bidRequests)) * 100;
    const winRate = (wins / Math.max(1, bidResponses)) * 100;
    const fillRate = (impressions / Math.max(1, adRequests)) * 100;
    const ctr = (clicks / Math.max(1, impressions)) * 100;
    const publisherEcpm = (publisherRevenue / Math.max(1, billableImpressions)) * 1000;
    const averageBidCpm = publisherSeries.reduce((sum, row) => sum + row.publisherEcpm * 1.08, 0) / Math.max(1, publisherSeries.length);
    const averageClearingCpm = publisherSeries.reduce((sum, row) => sum + row.publisherEcpm * 0.94, 0) / Math.max(1, publisherSeries.length);
    const videoAttempts = Math.round(impressions * 0.13);
    const videoStarts = Math.round(videoAttempts * 0.88);
    const firstQuartile = Math.round(videoStarts * 0.88);
    const midpoint = Math.round(videoStarts * 0.79);
    const thirdQuartile = Math.round(videoStarts * 0.73);
    const videoCompletes = Math.round(videoStarts * 0.7);
    return {
      adRequests,
      bidRequests,
      bidResponses,
      wins,
      impressions,
      billableImpressions,
      clicks,
      publisherRevenue,
      noBidCount,
      bidRate,
      noBidRate,
      winRate,
      fillRate,
      ctr,
      publisherEcpm,
      averageBidCpm,
      averageClearingCpm,
      videoAttempts,
      videoStarts,
      firstQuartile,
      midpoint,
      thirdQuartile,
      videoCompletes,
    };
  }, [publisherSeries]);

  const publisherRevenueByUnit = useMemo(() => [
    { name: "Homepage Leaderboard 970x250", revenue: Math.round(8420 * publisherScopeFactor), ecpm: 6.2 },
    { name: "In-Article Video", revenue: Math.round(6710 * publisherScopeFactor), ecpm: 18.4 },
    { name: "Sticky Footer 320x50", revenue: Math.round(5390 * publisherScopeFactor), ecpm: 1.95 },
    { name: "Sidebar MREC 300x250", revenue: Math.round(4180 * publisherScopeFactor), ecpm: 3.4 },
    { name: "App Interstitial", revenue: Math.round(3025 * publisherScopeFactor), ecpm: 9.85 },
    { name: "CTV Pre-roll :15", revenue: Math.round(2260 * publisherScopeFactor), ecpm: 24.1 },
  ], [publisherScopeFactor]);

  const topAdvertisers = useMemo(() => {
    const baseRows = channelFilter === "All"
      ? scopedDashboardAdvertiserRows
      : scopedDashboardAdvertiserRows.filter((row) => row.name.toLowerCase().includes(channelFilter.toLowerCase()) || row.name.toLowerCase().includes(filteredCampaigns[0]?.advertiser.toLowerCase() ?? ""));

    return (baseRows.length ? baseRows : scopedDashboardAdvertiserRows).map((row, index) => {
      const factor = channelFilter === "All" ? advertiserScopeFactor : advertiserProfile.factor * advertiserScopeFactor * (1 + index * 0.02);
      const spend = Math.round(row.spend * factor);
      const budget = Math.round(row.budget * (channelFilter === "All" ? 1 : 0.98 + index * 0.01));
      const impressions = Math.round(row.impressions * factor);
      const ctr = Number((row.ctr * (channelFilter === "All" ? 1 : 0.97 + index * 0.01)).toFixed(2));
      const pacing = (spend / Math.max(1, budget)) * 100;
      return { ...row, spend, budget, impressions, ctr, pacing, status: getPacingStatus(pacing) };
    });
  }, [advertiserProfile.factor, advertiserScopeFactor, channelFilter, filteredCampaigns, scopedDashboardAdvertiserRows]);

  const smartCpmSummary = useMemo(() => {
    const avgFloor = performanceMetrics.reduce((sum, row) => sum + row.floorCpm, 0) / performanceMetrics.length;
    const avgSmartBid = performanceMetrics.reduce((sum, row) => sum + row.smartCpm, 0) / performanceMetrics.length;
    const avgWinRate = performanceMetrics.reduce((sum, row) => sum + row.winRate, 0) / performanceMetrics.length;
    const avgSavings = performanceMetrics.reduce((sum, row) => sum + row.savingsRate, 0) / performanceMetrics.length;

    return { avgFloor, avgSmartBid, avgWinRate, avgSavings };
  }, [performanceMetrics]);

  const scopedSites = useMemo(() => sitePerformanceRows.map((row: SitePerformanceRow, index: number) => ({
    ...row,
    impressions: Math.round(row.impressions * advertiserProfile.factor * advertiserScopeFactor * (1 + index * 0.015)),
    score: Math.max(84, Math.min(99, Number((row.score + advertiserProfile.scoreShift - index * 0.3).toFixed(1)))),
  })), [advertiserProfile.factor, advertiserProfile.scoreShift, advertiserScopeFactor]);

  const scopedPartners = useMemo(() => demandPartners.map((partner: DemandPartnerRow, index: number) => ({
    ...partner,
    spend: Math.round(partner.spend * advertiserProfile.factor * (1 + index * 0.01)),
    share: Number((Math.max(6.8, partner.share + advertiserProfile.scoreShift * 0.2 - index * 0.15)).toFixed(1)),
    fill: Number((Math.max(84, Math.min(99, partner.fill + advertiserProfile.scoreShift * 0.35 - index * 0.2))).toFixed(1)),
    ecpm: Number((partner.ecpm * (0.98 + advertiserProfile.factor * 0.04)).toFixed(2)),
  })), [advertiserProfile.factor, advertiserProfile.scoreShift]);

  const scopedCreatives = useMemo(() => creatives.map((creative: CreativeRow, index: number) => ({
    ...creative,
    impressions: Math.round(creative.impressions * advertiserProfile.factor * (1 + index * 0.02)),
    spend: Math.round(creative.spend * advertiserProfile.factor * (1 + index * 0.015)),
    ctr: Number((creative.ctr * (0.98 + advertiserProfile.factor * 0.04)).toFixed(2)),
  })), [advertiserProfile.factor]);

  const scopedGeos = useMemo(() => geos.map((geo: GeoRow, index: number) => ({
    ...geo,
    impressions: Math.round(geo.impressions * advertiserProfile.factor * advertiserScopeFactor * (1 + index * 0.01)),
    spend: Math.round(geo.spend * advertiserProfile.factor * advertiserScopeFactor * (1 + index * 0.012)),
    winRate: Number((Math.max(70, Math.min(88, geo.winRate + advertiserProfile.scoreShift * 0.4 - index * 0.3))).toFixed(1)),
  })), [advertiserProfile.factor, advertiserProfile.scoreShift, advertiserScopeFactor]);

  const scopedDevices = useMemo(() => devices.map((device: DeviceRow, index: number) => ({
    ...device,
    impressions: Math.round(device.impressions * advertiserProfile.factor * advertiserScopeFactor * (1 + index * 0.02)),
    spend: Math.round(device.spend * advertiserProfile.factor * advertiserScopeFactor * (1 + index * 0.015)),
    ctr: Number((device.ctr * (0.97 + advertiserProfile.factor * 0.05)).toFixed(2)),
  })), [advertiserProfile.factor, advertiserScopeFactor]);

  const campaignSupplyPartnerOptions = useMemo(
    () => Array.from(new Set(inventoryPartners.map((partner) => partner.name.trim()).filter(Boolean))),
    [inventoryPartners],
  );
  const publisherAssignmentOptions = useMemo(
    () => Array.from(new Set(inventoryPartners.map((partner) => partner.name.trim()).filter(Boolean))).sort(),
    [inventoryPartners],
  );
  const userAssignmentOptions = useMemo(
    () => ["All assignments", ...Array.from(new Set([
      ...scopedAdvertiserRowsState.map((row) => row.name),
      ...publisherAssignmentOptions,
      "Global Platform",
      "Campaign Ops",
      "Creative Ops",
      "Billing",
      "Invoices",
      "Payouts",
      "Inventory Partners",
    ])).sort()],
    [publisherAssignmentOptions, scopedAdvertiserRowsState],
  );
  const roleSearchableOptions = useMemo<SearchableSelectOption[]>(
    () => [{ value: "All roles", label: "All roles" }, ...userRoles.map((role) => ({ value: role, label: role, searchText: role }))],
    [],
  );
  const userStatusSearchableOptions = useMemo<SearchableSelectOption[]>(
    () => [
      { value: "All status", label: "All status" },
      { value: "Active", label: "Active" },
      { value: "Paused", label: "Paused" },
      { value: "Invited", label: "Invited" },
    ],
    [],
  );
  const userAssignmentSearchableOptions = useMemo<SearchableSelectOption[]>(
    () => userAssignmentOptions.map((option) => ({ value: option, label: option, searchText: option })),
    [userAssignmentOptions],
  );
  const campaignSupplyPartnerSearchableOptions = useMemo<SearchableSelectOption[]>(
    () => [
      { value: "All supply partners", label: "All supply partners", searchText: "all supply partners" },
      ...campaignSupplyPartnerOptions
        .filter((partner) => partner.trim().length > 0)
        .slice()
        .sort((a, b) => a.localeCompare(b))
        .map((partner) => ({ value: partner, label: partner, searchText: partner })),
    ],
    [campaignSupplyPartnerOptions],
  );
  const campaignSupplyPartnerMap = useMemo<Record<string, string[]>>(() => {
    const map: Record<string, string[]> = {};
    scopedCampaignRowsState.forEach((row) => {
      const snapshotPartners = campaignBuilderSnapshots[row.id]?.form.selectedSsps ?? [];
      map[row.id] = snapshotPartners.length ? snapshotPartners : (seededCampaignSupplyPartnerMap[row.id] ?? []);
    });
    return map;
  }, [campaignBuilderSnapshots, scopedCampaignRowsState]);
  const filteredUsers = useMemo(() => {
    const query = userSearchTerm.trim().toLowerCase();
    return userAccounts.filter((user) => {
      const matchesQuery = !query
        || user.fullName.toLowerCase().includes(query)
        || user.email.toLowerCase().includes(query)
        || user.id.toLowerCase().includes(query);
      const matchesRole = userRoleFilter === "All roles" || user.role === userRoleFilter;
      const matchesStatus = userStatusFilter === "All status" || user.status === userStatusFilter;
      const matchesAssignment = userAssignmentFilter === "All assignments" || user.assignments.includes(userAssignmentFilter);
      return matchesQuery && matchesRole && matchesStatus && matchesAssignment;
    });
  }, [userAccounts, userAssignmentFilter, userRoleFilter, userSearchTerm, userStatusFilter]);

  const filteredCampaignRows = useMemo(() => {
    const query = campaignSearchTerm.trim().toLowerCase();
    return scopedCampaignRowsState.filter((row) => {
      const matchesQuery = !query || row.name.toLowerCase().includes(query) || row.id.toLowerCase().includes(query);
      const matchesAdvertiser = campaignAdvertiserFilter === "All advertisers" || row.advertiser === campaignAdvertiserFilter;
      const matchesStatus =
        campaignStatusFilter === "All status" ||
        row.status === campaignStatusFilter ||
        (campaignStatusFilter === "Pause" && row.status === "Paused");
      const matchesIoScope = !campaignIoScopedIds || campaignIoScopedIds.includes(row.id);
      const mappedSupplyPartners = campaignSupplyPartnerMap[row.id] ?? [];
      const matchesSupplyPartner = campaignSupplyPartnerFilter === "All supply partners" || mappedSupplyPartners.includes(campaignSupplyPartnerFilter);
      return matchesQuery && matchesAdvertiser && matchesStatus && matchesIoScope && matchesSupplyPartner;
    });
  }, [campaignAdvertiserFilter, campaignIoScopedIds, campaignSearchTerm, campaignStatusFilter, campaignSupplyPartnerFilter, campaignSupplyPartnerMap, scopedCampaignRowsState]);

  const filteredCreativeRows = useMemo(() => {
    const query = creativeSearchTerm.trim().toLowerCase();
    return scopedCreativeRowsState.filter((row) => {
      const matchesQuery = !query || row.name.toLowerCase().includes(query) || row.id.toLowerCase().includes(query);
      const creativeType = row.type === "Image"
        ? "Banner"
        : row.type === "JS Tag"
          ? "JavaScript"
          : row.type;
      const matchesCreativeType = !creativeTypeFilter || creativeType === creativeTypeFilter;
      const matchesStatus =
        creativeStatusFilter === "All status"
        || row.status === creativeStatusFilter
        || (creativeStatusFilter === "Completed" && row.status === "Draft");
      return matchesQuery && matchesCreativeType && matchesStatus;
    });
  }, [creativeSearchTerm, creativeStatusFilter, creativeTypeFilter, scopedCreativeRowsState]);
  const campaignCreativeCountMap = useMemo(() => {
    return scopedCreativeRowsState.reduce<Record<string, number>>((acc, creative) => {
      acc[creative.advertiser] = (acc[creative.advertiser] ?? 0) + 1;
      return acc;
    }, {});
  }, [scopedCreativeRowsState]);

  const sortedCampaignRows = useMemo(() => {
    const rows = [...filteredCampaignRows];
    rows.sort((a, b) => {
      let comparison = 0;
      switch (campaignSort.key) {
        case "id":
          comparison = a.id.localeCompare(b.id);
          break;
        case "name":
          comparison = a.name.localeCompare(b.name);
          break;
        case "advertiser":
          comparison = a.advertiser.localeCompare(b.advertiser);
          break;
        case "dates":
          comparison = a.startDate.localeCompare(b.startDate) || a.endDate.localeCompare(b.endDate);
          break;
        case "status":
          comparison = a.status.localeCompare(b.status);
          break;
        case "budget":
          comparison = a.budget - b.budget;
          break;
        case "impressions":
          comparison = a.impressions - b.impressions;
          break;
        case "clicks":
          comparison = a.clicks - b.clicks;
          break;
        case "cpc":
          comparison = (a.spend / Math.max(1, a.clicks)) - (b.spend / Math.max(1, b.clicks));
          break;
        case "ecpm":
          comparison = ((a.spend / Math.max(1, a.impressions)) * 1000) - ((b.spend / Math.max(1, b.impressions)) * 1000);
          break;
        case "spend":
          comparison = a.spend - b.spend;
          break;
        case "pacing":
          comparison = a.pacingPercent - b.pacingPercent;
          break;
        case "creativeCount":
          comparison = (campaignCreativeCountMap[a.advertiser] ?? 0) - (campaignCreativeCountMap[b.advertiser] ?? 0);
          break;
        case "ctr":
          comparison = a.ctr - b.ctr;
          break;
        case "winRate":
          comparison = a.winRate - b.winRate;
          break;
        case "analytics":
          comparison = a.id.localeCompare(b.id);
          break;
      }
      return campaignSort.direction === "asc" ? comparison : -comparison;
    });
    return rows;
  }, [campaignCreativeCountMap, campaignSort, filteredCampaignRows]);

  const sortedCreativeRows = useMemo(() => {
    const rows = [...filteredCreativeRows];
    rows.sort((a, b) => {
      let comparison = 0;
      switch (creativeSort.key) {
        case "createdOrder":
          comparison = (a.createdOrder ?? 0) - (b.createdOrder ?? 0);
          break;
        case "id":
          comparison = a.id.localeCompare(b.id);
          break;
        case "name":
          comparison = a.name.localeCompare(b.name);
          break;
        case "advertiser":
          comparison = a.advertiser.localeCompare(b.advertiser);
          break;
        case "dimension":
          comparison = a.dimension.localeCompare(b.dimension);
          break;
        case "type":
          comparison = a.type.localeCompare(b.type);
          break;
        case "impressions":
          comparison = a.impressions - b.impressions;
          break;
        case "clicks":
          comparison = a.clicks - b.clicks;
          break;
        case "ctr":
          comparison = a.ctr - b.ctr;
          break;
        case "status":
          comparison = a.status.localeCompare(b.status);
          break;
      }
      return creativeSort.direction === "asc" ? comparison : -comparison;
    });
    return rows;
  }, [creativeSort, filteredCreativeRows]);

  const systemAdvertiserOptions = useMemo(
    () => Array.from(new Set(scopedAdvertiserRowsState.map((row) => row.name))).sort(),
    [scopedAdvertiserRowsState],
  );
  const advertiserSearchableOptions = useMemo<SearchableSelectOption[]>(
    () => scopedAdvertiserRowsState
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((row) => ({
        value: row.name,
        label: row.name,
        searchText: `${row.id} ${row.name}`,
      })),
    [scopedAdvertiserRowsState],
  );
  const advertiserSearchableOptionsWithAll = useMemo<SearchableSelectOption[]>(
    () => [{ value: "All advertisers", label: "All advertisers", searchText: "all advertisers" }, ...advertiserSearchableOptions],
    [advertiserSearchableOptions],
  );
  const creativeAdvertiserOptions = useMemo(
    () => Array.from(new Set(scopedCreativeRowsState.map((row) => row.advertiser))),
    [scopedCreativeRowsState],
  );
  const creativeTypeSearchableOptionsWithAll = useMemo<SearchableSelectOption[]>(
    () => [
      { value: "All", label: "All", searchText: "all" },
      { value: "Banner", label: "Banner", searchText: "banner image" },
      { value: "Video", label: "Video", searchText: "video" },
      { value: "Audio", label: "Audio", searchText: "audio" },
      { value: "Native", label: "Native", searchText: "native" },
      { value: "HTML5", label: "HTML5", searchText: "html5" },
      { value: "JavaScript", label: "JavaScript", searchText: "javascript js tag" },
    ],
    [],
  );
  const reportCampaignRows = useMemo(
    () => {
      if (userRole === "Advertiser") {
        const scopedRows = scopedCampaignRowsState.filter((row) => advertiserScopedSet.has(row.advertiser.trim().toLowerCase()));
        if (reportAdvertiser && reportAdvertiser !== "All advertisers") {
          return scopedRows.filter((row) => row.advertiser === reportAdvertiser);
        }
        return scopedRows;
      }
      return scopedCampaignRowsState;
    },
    [advertiserScopedSet, reportAdvertiser, scopedCampaignRowsState, userRole],
  );
  const visibleReportCampaignRows = useMemo(() => {
    if (reportCampaignStatusFilter === "all") return reportCampaignRows;
    return reportCampaignRows.filter((row) => row.status.toLowerCase() === reportCampaignStatusFilter);
  }, [reportCampaignRows, reportCampaignStatusFilter]);
  const visibleCampaignColumnConfigs = useMemo(
    () => campaignMetricsColumnOptions.filter((column) => campaignVisibleColumns.includes(column.key)),
    [campaignVisibleColumns],
  );
  const visibleCreativeColumnConfigs = useMemo(
    () => creativeMetricsColumnOptions.filter((column) => creativeVisibleColumns.includes(column.key)),
    [creativeVisibleColumns],
  );
  const campaignTableGridTemplate = useMemo(
    () => ["56px", ...visibleCampaignColumnConfigs.map((column) => column.width)].join(" "),
    [visibleCampaignColumnConfigs],
  );
  const creativeTableGridTemplate = useMemo(
    () => ["0.5fr", ...visibleCreativeColumnConfigs.map((column) => column.width)].join(" "),
    [visibleCreativeColumnConfigs],
  );
  const campaignTotalPages = Math.max(1, Math.ceil(sortedCampaignRows.length / campaignPageSize));
  const creativeTotalPages = Math.max(1, Math.ceil(sortedCreativeRows.length / creativePageSize));
  const normalizedCampaignPage = Math.min(campaignPage, campaignTotalPages);
  const normalizedCreativePage = Math.min(creativePage, creativeTotalPages);
  const paginatedCampaignRows = useMemo(() => {
    const start = (normalizedCampaignPage - 1) * campaignPageSize;
    return sortedCampaignRows.slice(start, start + campaignPageSize);
  }, [campaignPageSize, normalizedCampaignPage, sortedCampaignRows]);
  const paginatedCreativeRows = useMemo(() => {
    const start = (normalizedCreativePage - 1) * creativePageSize;
    return sortedCreativeRows.slice(start, start + creativePageSize);
  }, [creativePageSize, normalizedCreativePage, sortedCreativeRows]);

  const selectedReportCampaign = useMemo(() => scopedCampaignRowsState.find((row) => row.id === selectedReportCampaignId) ?? null, [scopedCampaignRowsState, selectedReportCampaignId]);
  const campaignCountByAdvertiser = useMemo(() => {
    return scopedCampaignRowsState.reduce<Record<string, number>>((acc, campaign) => {
      acc[campaign.advertiser] = (acc[campaign.advertiser] ?? 0) + 1;
      return acc;
    }, {});
  }, [scopedCampaignRowsState]);
  const creativeCountByAdvertiser = useMemo(() => {
    return scopedCreativeRowsState.reduce<Record<string, number>>((acc, creative) => {
      acc[creative.advertiser] = (acc[creative.advertiser] ?? 0) + 1;
      return acc;
    }, {});
  }, [scopedCreativeRowsState]);
  const selectedReportCampaignRows = useMemo(
    () => reportCampaignRows.filter((row) => reportCampaignSelection.includes(row.id)),
    [reportCampaignRows, reportCampaignSelection],
  );
  const reportCreativeRows = useMemo(
    () => scopedCreativeRowsState.filter((row) => row.advertiser === reportAdvertiser),
    [reportAdvertiser, scopedCreativeRowsState],
  );
  const nextCampaignId = useMemo(() => {
    const maxId = scopedCampaignRowsState.reduce((max, row) => {
      const numeric = Number(row.id.replace(/[^0-9]/g, ""));
      return Number.isFinite(numeric) ? Math.max(max, numeric) : max;
    }, 2000);
    return `CMP-${maxId + 1}`;
  }, [scopedCampaignRowsState]);

  const filteredAdvertiserRows = useMemo(() => {
    const query = advertiserSearchTerm.trim().toLowerCase();
    return scopedAdvertiserRowsState.filter((row) => {
      const spendDisplay = row.currency === "EUR"
        ? new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(row.spend)
        : row.currency === "GBP"
          ? new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 }).format(row.spend)
          : formatMoney(row.spend);
      const matchesQuery = !query
        || row.name.toLowerCase().includes(query)
        || row.id.toLowerCase().includes(query)
        || row.domain.toLowerCase().includes(query)
        || row.category.toLowerCase().includes(query)
        || spendDisplay.toLowerCase().includes(query);
      const matchesAdvertiser = advertiserNameFilter === "All advertisers" || row.name === advertiserNameFilter;
      const matchesStatus = advertiserStatusFilter === "All status"
        || (advertiserStatusFilter === "Paused" && row.status === "Paused")
        || (advertiserStatusFilter === "Inactive" && row.status === "Inactive")
        || row.status === advertiserStatusFilter;
      return matchesQuery && matchesAdvertiser && matchesStatus;
    });
  }, [advertiserSearchTerm, advertiserNameFilter, advertiserStatusFilter, scopedAdvertiserRowsState]);

  const sortedAdvertiserRows = useMemo(() => {
    const rows = [...filteredAdvertiserRows];
    rows.sort((a, b) => {
      let comparison = 0;
      switch (advertiserSort.key) {
        case "id":
          comparison = a.id.localeCompare(b.id);
          break;
        case "name":
          comparison = a.name.localeCompare(b.name);
          break;
        case "category":
          comparison = a.category.localeCompare(b.category);
          break;
        case "status":
          comparison = a.status.localeCompare(b.status);
          break;
        case "currency":
          comparison = a.currency.localeCompare(b.currency);
          break;
        case "campaigns":
          comparison = a.campaigns - b.campaigns;
          break;
        case "spend":
          comparison = a.spend - b.spend;
          break;
        case "created":
          comparison = a.created.localeCompare(b.created);
          break;
      }
      return advertiserSort.direction === "asc" ? comparison : -comparison;
    });
    return rows;
  }, [advertiserSort, filteredAdvertiserRows]);

  const ioCampaignMap = useMemo<Record<string, string[]>>(() => {
    const map: Record<string, string[]> = {};
    scopedCampaignRowsState.forEach((row) => {
      if (!row.ioId) return;
      if (!map[row.ioId]) map[row.ioId] = [];
      map[row.ioId].push(row.id);
    });
    return map;
  }, [scopedCampaignRowsState]);

  const advertiserCampaignCountMap = useMemo(() => {
    const map = new Map<string, number>();
    scopedCampaignRowsState.forEach((row) => {
      map.set(row.advertiser, (map.get(row.advertiser) ?? 0) + 1);
    });
    return map;
  }, [scopedCampaignRowsState]);

  const advertiserTotalPages = Math.max(1, Math.ceil(sortedAdvertiserRows.length / advertiserPageSize));
  const normalizedAdvertiserPage = Math.min(advertiserPage, advertiserTotalPages);
  const paginatedAdvertiserRows = useMemo(() => {
    const start = (normalizedAdvertiserPage - 1) * advertiserPageSize;
    return sortedAdvertiserRows.slice(start, start + advertiserPageSize);
  }, [advertiserPageSize, normalizedAdvertiserPage, sortedAdvertiserRows]);

  const filteredIoRows = useMemo(() => {
    const query = ioSearchTerm.trim().toLowerCase();
    return scopedIoRows.filter((row) => {
      const matchesQuery = !query
        || row.name.toLowerCase().includes(query)
        || row.id.toLowerCase().includes(query)
        || row.advertiser.toLowerCase().includes(query)
        || String(row.totalBudget).includes(query)
        || formatMoney(row.totalBudget).toLowerCase().includes(query);
      const matchesAdvertiser = ioAdvertiserFilter === "All advertisers" || row.advertiser === ioAdvertiserFilter;
      const matchesStatus = ioStatusFilter === "All status"
        || (ioStatusFilter === "Active" && row.status === "Active")
        || (ioStatusFilter === "Pause" && row.status === "Paused")
        || (ioStatusFilter === "Completed" && (row.status === "Completed" || row.status === "Delivered"));
      return matchesQuery && matchesAdvertiser && matchesStatus;
    });
  }, [ioAdvertiserFilter, ioSearchTerm, ioStatusFilter, scopedIoRows]);
  const ioAdvertiserScopedCount = useMemo(() => (
    scopedIoRows.filter((row) => ioAdvertiserFilter === "All advertisers" || row.advertiser === ioAdvertiserFilter).length
  ), [ioAdvertiserFilter, scopedIoRows]);

  const sortedIoRows = useMemo(() => {
    const rows = [...filteredIoRows];
    rows.sort((a, b) => {
      const utilizationA = a.spendToDate / Math.max(1, a.totalBudget);
      const utilizationB = b.spendToDate / Math.max(1, b.totalBudget);
      let comparison = 0;
      switch (ioSort.key) {
        case "name":
          comparison = a.name.localeCompare(b.name);
          break;
        case "advertiser":
          comparison = a.advertiser.localeCompare(b.advertiser);
          break;
        case "campaigns":
          comparison = a.linkedCampaigns - b.linkedCampaigns;
          break;
        case "dates":
          comparison = a.startDate.localeCompare(b.startDate) || a.endDate.localeCompare(b.endDate);
          break;
        case "budget":
          comparison = a.totalBudget - b.totalBudget;
          break;
        case "utilization":
          comparison = utilizationA - utilizationB;
          break;
        case "status":
          comparison = a.status.localeCompare(b.status);
          break;
      }
      return ioSort.direction === "asc" ? comparison : -comparison;
    });
    return rows;
  }, [filteredIoRows, ioSort]);

  const selectedIo = useMemo(() => sortedIoRows.find((row) => row.id === selectedIoId) ?? sortedIoRows[0] ?? null, [selectedIoId, sortedIoRows]);
  const ioTotalPages = Math.max(1, Math.ceil(sortedIoRows.length / ioPageSize));
  const normalizedIoPage = Math.min(ioPage, ioTotalPages);
  const paginatedIoRows = useMemo(() => {
    const start = (normalizedIoPage - 1) * ioPageSize;
    return sortedIoRows.slice(start, start + ioPageSize);
  }, [ioPageSize, normalizedIoPage, sortedIoRows]);

  const topSummaryMetricCatalog = [
    { key: "totalSpend" as const, label: "Total Spend", value: formatMoneyShort(totals.spend), detail: "Current selected range", icon: CircleDollarSign },
    { key: "impressions" as const, label: "Impressions", value: formatCompact(totals.impressions), detail: "Served delivery", icon: LayoutGrid },
    { key: "clicks" as const, label: "Clicks", value: formatCompact(totals.clicks), detail: "Qualified traffic", icon: Target },
    { key: "ctr" as const, label: "CTR", value: `${totals.ctr.toFixed(2)}%`, detail: "Campaign average", icon: Gauge },
    { key: "conversions" as const, label: "Conversions", value: formatCompact(totals.conversions), detail: "Post-click actions", icon: CircleAlert },
    { key: "cvr" as const, label: "CVR", value: `${totals.cvr.toFixed(2)}%`, detail: "Conversion efficiency", icon: TrendingUp },
    { key: "ecpm" as const, label: "eCPM", value: `$${totals.ecpm.toFixed(2)}`, detail: "Monetization rate", icon: CircleDollarSign },
    { key: "cpc" as const, label: "CPC", value: `$${totals.cpc.toFixed(2)}`, detail: "Spend per click", icon: CircleDollarSign },
    { key: "cpa" as const, label: "CPA", value: `$${totals.cpa.toFixed(2)}`, detail: "Spend per conversion", icon: CircleDollarSign },
    { key: "winRate" as const, label: "Win Rate", value: `${totals.winRate.toFixed(1)}%`, detail: "Auction success", icon: TrendingUp },
    { key: "activeCampaigns" as const, label: "Active Campaigns", value: String(totals.activeCampaigns), detail: "Live programs", icon: Megaphone },
  ];

  const publisherSummaryMetricCatalog = [
    { key: "publisherRevenue" as const, label: "Publisher Revenue", value: formatMoneyShort(publisherTotals.publisherRevenue), detail: "Cleared publisher earnings", icon: CircleDollarSign },
    { key: "publisherEcpm" as const, label: "Publisher eCPM", value: `$${publisherTotals.publisherEcpm.toFixed(2)}`, detail: "Revenue per 1K billable impressions", icon: Gauge },
    { key: "impressions" as const, label: "Impressions", value: formatCompact(publisherTotals.impressions), detail: "Confirmed ad renders", icon: LayoutGrid },
    { key: "publisherFillRate" as const, label: "Pub Fill Rate", value: `${publisherTotals.fillRate.toFixed(1)}%`, detail: "Impressions over ad requests", icon: TrendingUp },
    { key: "winRate" as const, label: "Win Rate", value: `${publisherTotals.winRate.toFixed(1)}%`, detail: "Wins over bid responses", icon: Trophy },
    { key: "ctr" as const, label: "CTR", value: `${publisherTotals.ctr.toFixed(2)}%`, detail: "Clicks over impressions", icon: Target },
    { key: "adRequests" as const, label: "Ad Requests", value: formatCompact(publisherTotals.adRequests), detail: "Publisher ad calls received", icon: Network },
    { key: "bidRequests" as const, label: "Bid Requests", value: formatCompact(publisherTotals.bidRequests), detail: "OpenRTB requests sent", icon: Wifi },
    { key: "bidResponses" as const, label: "Bid Responses", value: formatCompact(publisherTotals.bidResponses), detail: "Responses with demand", icon: PlugZap },
    { key: "bidRate" as const, label: "Bid Rate", value: `${publisherTotals.bidRate.toFixed(1)}%`, detail: "Bid responses over bid requests", icon: BarChart3 },
    { key: "noBidCount" as const, label: "No Bid Count", value: formatCompact(publisherTotals.noBidCount), detail: "Requests without eligible demand", icon: CircleAlert },
    { key: "noBidRate" as const, label: "No Bid Rate", value: `${publisherTotals.noBidRate.toFixed(1)}%`, detail: "No bids over bid requests", icon: Gauge },
    { key: "wins" as const, label: "Wins", value: formatCompact(publisherTotals.wins), detail: "Selected auction winners", icon: Trophy },
    { key: "clicks" as const, label: "Clicks", value: formatCompact(publisherTotals.clicks), detail: "Click tracker events", icon: Target },
    { key: "averageBidCpm" as const, label: "Average Bid CPM", value: `$${publisherTotals.averageBidCpm.toFixed(2)}`, detail: "Average response bid price", icon: CircleDollarSign },
    { key: "averageClearingCpm" as const, label: "Average Clearing CPM", value: `$${publisherTotals.averageClearingCpm.toFixed(2)}`, detail: "Average auction clearing price", icon: CircleDollarSign },
    { key: "videoStarts" as const, label: "Video Starts", value: formatCompact(publisherTotals.videoStarts), detail: "VAST start events", icon: Film },
  ];

  const activeDashboardMetricCatalog = isPublisherUser ? publisherSummaryMetricCatalog : topSummaryMetricCatalog;

  const selectedKpis = selectedKpiKeys
    .map((key) => activeDashboardMetricCatalog.find((metric) => metric.key === key))
    .filter((metric): metric is (typeof activeDashboardMetricCatalog)[number] => Boolean(metric));

  const isKpiSelectionMaxed = selectedKpiKeys.length >= 10;
  const isKpiCompact = selectedKpis.length > 8;

  const currentModuleLabel = moduleLabels[selectedModule] ?? "Dashboard";
  const advertiserOptions = systemAdvertiserOptions;
  const advertiserOptionsWithAll = ["All advertisers", ...systemAdvertiserOptions];
  const breadcrumbItems = useMemo(() => {
    const isReportsModule = selectedModule === "newReports" || selectedModule === "reports" || selectedModule === "reportingPhase1" || selectedModule === "createCustomReport";
    const isCreating =
      selectedModule === "advertisers"
        ? advertiserModalOpen
        : selectedModule === "campaigns"
          ? campaignBuilderMode === "builder"
          : selectedModule === "creatives"
            ? creativeBuilderMode === "builder"
            : selectedModule === "insertionOrders"
              ? createIoOpen
              : false;

    const createLabel =
      selectedModule === "advertisers" && advertiserModalOpen
        ? advertiserModalMode === "edit"
          ? "Edit Advertiser"
          : "Create New Advertiser"
        : selectedModule === "campaigns" && campaignBuilderMode === "builder"
          ? editingCampaign ? "Edit Campaign" : "Create New Campaign"
          : selectedModule === "creatives" && creativeBuilderMode === "builder"
            ? editingCreativeId ? "Edit Creative" : "Create New Creative"
            : selectedModule === "insertionOrders" && createIoOpen
              ? ioModalMode === "edit"
                ? "Edit Insertion Order"
                : "Create New Insertion Order"
              : "";

    const goToModule = (module: ModuleKey) => {
      setReportsMode("landing");
      setSelectedReportCampaignId(null);
      setNewReportsEntryContext(null);
      setReportBreadcrumbSourceModule(null);
      navigateModule(module);
    };

    const goToCampaigns = () => {
      setReportsMode("landing");
      setSelectedReportCampaignId(null);
      setSelectedModule("campaigns");
      setCampaignBuilderMode("list");
      setEditingCampaign(null);
    };

    const goToReportsLanding = () => {
      setReportsMode("landing");
      setSelectedModule("newReports");
    };

    const rootModule = isReportsModule
      ? (reportBreadcrumbSourceModule ?? newReportsEntryContext?.sourceModule ?? null)
      : (selectedModule === "campaigns" ? campaignViewSourceModule : null);

    const items: Array<{ label: string; onClick?: () => void; isCurrent?: boolean }> = [];
    const pushDashboardRoot = () => {
      items.push({
        label: "Dashboard",
        onClick: () => goToModule("dashboard"),
      });
    };
    const appendRoot = (module: Exclude<ReportBreadcrumbSourceModule, null>) => {
      items.push({
        label: moduleLabels[module] ?? "Dashboard",
        onClick: () => goToModule(module),
      });
    };

    if (selectedModule !== "dashboard") {
      pushDashboardRoot();
    }

    if (selectedModule === "campaigns") {
      if (campaignViewSourceModule) {
        appendRoot(campaignViewSourceModule);
      }
      items.push({
        label: "Campaigns",
        onClick: isCreating
          ? () => {
              setCampaignBuilderMode("list");
              setEditingCampaign(null);
              resetCampaignListingScope({
                setCampaignAdvertiserFilter,
                setCampaignSupplyPartnerFilter,
                setCampaignSearchTerm,
                setCampaignPage,
                setCampaignViewSourceModule,
                setCampaignIoScopedIds,
              }, {
                advertiser: "All advertisers",
                page: campaignPage,
              });
            }
          : goToCampaigns,
        isCurrent: !isCreating,
      });
    } else if (isReportsModule) {
      if (rootModule === "creatives") {
        appendRoot("creatives");
      } else if (rootModule === "campaigns") {
        items.push({
          label: "Campaigns",
          onClick: goToCampaigns,
        });
      } else if (rootModule === "advertisers" || rootModule === "insertionOrders" || rootModule === "supplyPartners") {
        appendRoot(rootModule);
        items.push({
          label: "Campaigns",
          onClick: goToCampaigns,
        });
      }
      const reportModuleLabel =
        selectedModule === "createCustomReport"
          ? "Schedule Report"
          : selectedModule === "reportingPhase1"
            ? "Reporting – Phase 1"
            : "Reports";
      items.push({
        label: reportModuleLabel,
        onClick: selectedModule === "createCustomReport" ? undefined : goToReportsLanding,
        isCurrent: true,
      });
    } else {
      items.push({
        label: moduleLabels[selectedModule] ?? "Dashboard",
        onClick: isCreating
          ? () => {
              if (selectedModule === "advertisers") {
                setAdvertiserModalOpen(false);
                setAdvertiserModalMode("create");
                setEditingAdvertiserId(null);
                setAdvertiserFormErrors({});
                setAdvertiserForm(createEmptyAdvertiserForm());
                return;
              }
              if (selectedModule === "creatives") {
                setCreativeBuilderMode("list");
                setEditingCreativeId(null);
                setCreativeBuilderStep(1);
                return;
              }
              if (selectedModule === "insertionOrders") {
                const scopedAdvertiser = resolveScopedIoAdvertiser(globalAdvertiser, advertiserOptions);
                setCreateIoOpen(false);
                setIoModalMode("create");
                setEditingIoId(null);
                setShowIoDetails(false);
                setIoFiles([]);
                setIoFormErrors({});
                setIoForm(createEmptyIoForm(scopedAdvertiser));
              }
            }
          : undefined,
          isCurrent: !isCreating,
      });
    }

    if (isCreating && createLabel) {
      items.push({ label: createLabel, isCurrent: true });
    }

    return items;
  }, [
    advertiserModalMode,
    advertiserModalOpen,
    campaignBuilderMode,
    createIoOpen,
    creativeBuilderMode,
    editingCampaign,
    editingCreativeId,
    ioModalMode,
    campaignPage,
    setAdvertiserModalMode,
    setAdvertiserModalOpen,
    setAdvertiserForm,
    setAdvertiserFormErrors,
    setCampaignBuilderMode,
    setCampaignBuilderSession,
    setCampaignIoScopedIds,
    setCampaignPage,
    setCampaignSearchTerm,
    setCampaignSupplyPartnerFilter,
    setCampaignViewSourceModule,
    setCreativeBuilderMode,
    setCreativeBuilderStep,
    setEditingAdvertiserId,
    setEditingCampaign,
    setEditingCreativeId,
    setCreateIoOpen,
    setIoFiles,
    setIoForm,
    setIoFormErrors,
    setIoModalMode,
    setEditingIoId,
    setShowIoDetails,
    globalAdvertiser,
    advertiserOptions,
    campaignViewSourceModule,
    newReportsEntryContext?.sourceModule,
    reportBreadcrumbSourceModule,
    selectedModule,
  ]);

  useEffect(() => {
    if (!advertiserOptionsWithAll.length) return;
    if (!advertiserOptionsWithAll.includes(globalAdvertiser)) {
      setGlobalAdvertiser(advertiserOptionsWithAll[0]);
    }
  }, [advertiserOptionsWithAll, globalAdvertiser]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem("dsp_global_advertiser_v1", globalAdvertiser);
  }, [globalAdvertiser]);

  useEffect(() => {
    if (!globalAdvertiser) return;
    setIsAdvertiserContextLoading(true);
    setCampaignAdvertiserFilter(globalAdvertiser);
    setIoAdvertiserFilter(globalAdvertiser);
    setAdvertiserNameFilter(globalAdvertiser);
    syncReportAdvertiserScope(
      {
        setReportAdvertiser,
        setReportAdvertiserQuery,
        setReportCampaignSelection,
      },
      {
        advertiser: globalAdvertiser,
        fallbackAdvertiser: systemAdvertiserOptions[0] ?? "TrendCart",
        campaignRows: scopedCampaignRowsState,
      },
    );
    const timer = window.setTimeout(() => setIsAdvertiserContextLoading(false), 220);
    return () => window.clearTimeout(timer);
  }, [globalAdvertiser, scopedCampaignRowsState, systemAdvertiserOptions]);

  const closeIoModal = () => {
    const scopedAdvertiser = resolveScopedIoAdvertiser(globalAdvertiser, advertiserOptions);
    setCreateIoOpen(false);
    setIoModalMode("create");
    setEditingIoId(null);
    setShowIoDetails(false);
    setIoFiles([]);
    setIoFormErrors({});
    setIoForm(createEmptyIoForm(scopedAdvertiser));
  };

  const openCreateIoModal = () => {
    const scopedAdvertiser = resolveScopedIoAdvertiser(globalAdvertiser, advertiserOptions);
    setIoModalMode("create");
    setEditingIoId(null);
    setCreateIoOpen(true);
    setShowIoDetails(false);
    setIoFiles([]);
    setIoFormErrors({});
    setIoForm(createEmptyIoForm(scopedAdvertiser));
  };

  const openEditIoModal = () => {
    if (!selectedIo) return;
    setIoModalMode("edit");
    setEditingIoId(selectedIo.id);
    setCreateIoOpen(true);
    setShowIoDetails(Boolean(selectedIo.kpiGoals || selectedIo.attachments?.length));
    setIoFiles(selectedIo.attachments ?? []);
    setIoFormErrors({});
    setIoForm(createIoFormFromRow(selectedIo));
  };

  const handleIoFormChange = (field: keyof CreateIoForm, value: string) => {
    setIoForm((current) => updateIoFormField(current, field, value));
    if (field !== "kpiGoals") {
      setIoFormErrors((current) => ({ ...current, [field]: undefined }));
    }
  };

  const triggerDatePicker = (event: any) => {
    const input = event.currentTarget as HTMLInputElement;
    if (typeof input.showPicker === "function") {
      input.showPicker();
      return;
    }
    input.focus();
  };

  const downloadIoAttachment = (fileName: string) => {
    const existingUrl = ioAttachmentUrls[fileName];
    const url =
      existingUrl ??
      URL.createObjectURL(
        new Blob([`Attachment placeholder for ${fileName}`], {
          type: "text/plain;charset=utf-8",
        }),
      );

    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();

    if (!existingUrl) {
      window.setTimeout(() => URL.revokeObjectURL(url), 400);
    }
  };

  const validateIoForm = () => {
    const nextErrors: IoFormErrors = validateIoFormValues(ioForm);
    setIoFormErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleCreateIo = () => {
    if (!validateIoForm()) return;
    const durationDays = Math.max(1, getDaysBetween(ioForm.startDate, ioForm.endDate));
    const derivedDailyBudget = Number((Number(ioForm.totalBudget) / durationDays).toFixed(2));

    if (ioModalMode === "edit" && editingIoId) {
      setIoRows((current) => current.map((row) => row.id === editingIoId ? {
        ...row,
        name: ioForm.name,
        advertiser: row.advertiser,
        startDate: ioForm.startDate,
        endDate: ioForm.endDate,
        totalBudget: Number(ioForm.totalBudget),
        dailyBudget: derivedDailyBudget,
        kpiGoals: ioForm.kpiGoals.trim() || undefined,
        attachments: ioFiles.length ? ioFiles : undefined,
      } : row));
      closeIoModal();
      return;
    }

    const nextId = nextIoId;
    const effectiveAdvertiser = globalAdvertiser !== "All advertisers" ? globalAdvertiser : ioForm.advertiser;
    const newRow: InsertionOrderRow = {
      id: nextId,
      name: ioForm.name,
      advertiser: effectiveAdvertiser,
      startDate: ioForm.startDate,
      endDate: ioForm.endDate,
      totalBudget: Number(ioForm.totalBudget),
      dailyBudget: derivedDailyBudget,
      spendToDate: 0,
      impressions: 0,
      clicks: 0,
      status: "Paused",
      linkedCampaigns: 0,
      kpiGoals: ioForm.kpiGoals.trim() || undefined,
      attachments: ioFiles.length ? ioFiles : undefined,
    };

    setIoRows((current) => [newRow, ...current]);
    setSelectedIoId(newRow.id);
    closeIoModal();
  };

  const updateIoStatus = (id: string, status: InsertionOrderStatus) => {
    const row = ioRows.find((item) => item.id === id);
    setIoRows((current) => current.map((rowItem) => (rowItem.id === id ? { ...rowItem, status } : rowItem)));
    setIoSelection((current) => current.filter((item) => item !== id));
    if (row) setIoToast(`${row.name} marked as ${status}.`);
  };

  const deleteIo = (id: string) => {
    const row = ioRows.find((item) => item.id === id);
    setIoRows((current) => current.filter((row) => row.id !== id));
    setIoSelection((current) => current.filter((item) => item !== id));
    if (row) setIoToast(`${row.name} deleted successfully.`);
  };

  const closeAdvertiserModal = () => {
    setAdvertiserModalOpen(false);
    setAdvertiserModalMode("create");
    setEditingAdvertiserId(null);
    setAdvertiserFormErrors({});
    setAdvertiserForm(createEmptyAdvertiserForm());
  };

  const openCreateAdvertiserModal = () => {
    setAdvertiserModalMode("create");
    setEditingAdvertiserId(null);
    setAdvertiserFormErrors({});
    setAdvertiserForm(createEmptyAdvertiserForm());
    setAdvertiserModalOpen(true);
  };

  const openEditAdvertiserModal = (row: AdvertiserAccountRow) => {
    setAdvertiserModalMode("edit");
    setEditingAdvertiserId(row.id);
    setAdvertiserFormErrors({});
    setAdvertiserForm(createAdvertiserFormFromRow(row));
    setAdvertiserModalOpen(true);
  };

  const handleAdvertiserFormChange = (field: keyof AdvertiserForm, value: string) => {
    setAdvertiserForm((current) => updateAdvertiserFormField(current, field, value));
    if (field !== "category") {
      setAdvertiserFormErrors((current) => ({ ...current, [field]: undefined }));
    }
  };

  const validateAdvertiserForm = () => {
    const nextErrors: AdvertiserFormErrors = validateAdvertiserFormValues(advertiserForm);
    setAdvertiserFormErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSaveAdvertiser = () => {
    if (!validateAdvertiserForm()) return;

    if (advertiserModalMode === "edit" && editingAdvertiserId) {
      setAdvertiserRowsState((current) => current.map((row) => row.id === editingAdvertiserId ? {
        ...row,
        name: advertiserForm.name.trim(),
        domain: advertiserForm.domain.trim(),
        category: advertiserForm.category.trim() || "Uncategorized",
        currency: advertiserForm.currency,
      } : row));
      setAdvertiserToast(`Advertiser ${advertiserForm.name.trim()} updated successfully.`);
      closeAdvertiserModal();
      return;
    }

    const nextId = `ADV-${1001 + advertiserRowsState.length}`;
    const created = new Date().toISOString().slice(0, 10);
    const newRow: AdvertiserAccountRow = {
      id: nextId,
      name: advertiserForm.name.trim(),
      domain: advertiserForm.domain.trim(),
      category: advertiserForm.category.trim() || "Uncategorized",
      status: "Inactive",
      currency: advertiserForm.currency,
      campaigns: 0,
      spend: 0,
      created,
    };
    setAdvertiserRowsState((current) => [newRow, ...current]);
    setAdvertiserSort({ key: "created", direction: "desc" });
    setAdvertiserPage(1);
    setAdvertiserToast(`Advertiser ${newRow.name} created successfully.`);
    closeAdvertiserModal();
  };

  const updateAdvertiserStatus = (id: string, status: AdvertiserStatus) => {
    const row = advertiserRowsState.find((item) => item.id === id);
    setAdvertiserRowsState((current) => current.map((item) => item.id === id ? { ...item, status } : item));
    if (row) setAdvertiserToast(`${row.name} marked as ${advertiserStatusLabel(status)}.`);
  };

  const deleteAdvertiser = (id: string) => {
    const row = advertiserRowsState.find((item) => item.id === id);
    setAdvertiserRowsState((current) => current.filter((item) => item.id !== id));
    if (row) setAdvertiserToast(`${row.name} deleted successfully.`);
  };

  const openCreateUserModal = () => {
    setEditingUserId(null);
    setUserForm(createEmptyUserForm("Advertiser"));
    setUserModalOpen(true);
  };

  const openEditUserModal = (user: UserAccountRow) => {
    setEditingUserId(user.id);
    setUserForm(createUserFormFromAccount(user));
    setUserModalOpen(true);
  };

  const applyRolePresetToForm = (role: UserRole) => {
    setUserForm((current) => applyRolePresetToUserForm(current, role));
  };

  const toggleUserAssignment = (value: string) => {
    setUserForm((current) => toggleUserAssignmentValue(current, value));
  };

  const updateUserPermission = (module: UserPermissionModule, key: AccessToggleKey, checked: boolean) => {
    setUserForm((current) => updateUserFormPermission(current, module, key, checked));
  };

  const saveUserForm = () => {
    if (!userForm.fullName.trim() || !userForm.email.trim()) return;
    const auditEntry = {
      at: "2026-05-25 18:00 IST",
      actor: `${userName} (${userRole})`,
      action: editingUserId ? "User profile, role, or permissions updated" : "User created and access assigned",
    };
    if (editingUserId) {
      setUserAccounts((current) => current.map((user) => user.id === editingUserId
        ? mergeUserAccountWithForm(user, userForm, auditEntry)
        : user));
    } else {
      const nextId = `USR-${1001 + userAccounts.length}`;
      setUserAccounts((current) => [createSavedUserAccount({
        nextId,
        userForm,
        auditEntry,
        createdDate: "2026-05-25",
      }), ...current]);
    }
    setUserModalOpen(false);
  };

  const updateRoleMatrixPermission = (role: UserRole, module: UserPermissionModule, key: PermissionColumnKey, checked: boolean) => {
    setUserAccounts((current) => current.map((user) => {
      if (user.role !== role) return user;
      return updateRoleMatrixForUser(
        user,
        module,
        key,
        checked,
        { at: "2026-05-25 18:05 IST", actor: `${userName} (${userRole})`, action: `Permission matrix updated for ${module}` },
      );
    }));
  };

  const resolveScopedAssignments = (role: UserRole) => {
    if (role === "Advertiser") return scopedAdvertiserRowsState.map((row) => row.name);
    if (role === "Publisher") return publisherAssignmentOptions;
    return usersPermissionModules;
  };

  const viewAdvertiserCampaigns = (advertiserName: string) => {
    navigateToCampaignsForAdvertiser({
      setCampaignAdvertiserFilter,
      setCampaignSupplyPartnerFilter,
      setCampaignSearchTerm,
      setCampaignPage,
      setCampaignViewSourceModule,
      setCampaignIoScopedIds,
      setSelectedModule,
    }, advertiserName, "campaigns");
  };

  const updateCampaignStatus = (ids: string[], status: CampaignListStatus) => {
    const names = scopedCampaignRowsState.filter((row) => ids.includes(row.id)).map((row) => row.name);
    setCampaignRowsState((current) => updateRowsStatusByIds(current, ids, { status }));
    setCampaignSelection([]);
    setCampaignToast(`${names.length > 1 ? `${names.length} campaigns` : names[0]} marked as ${status}.`);
  };

  const deleteCampaigns = (ids: string[]) => {
    const names = scopedCampaignRowsState.filter((row) => ids.includes(row.id)).map((row) => row.name);
    setCampaignRowsState((current) => removeRowsByIds(current, ids));
    setCampaignSelection([]);
    setCampaignToast(`${names.length > 1 ? `${names.length} campaigns` : names[0]} deleted successfully.`);
  };

  const requestCampaignAction = (campaignIds: string[], action: "activate" | "pause" | "delete") => {
    const intent = buildNamedActionIntent({
      ids: campaignIds,
      rows: scopedCampaignRowsState,
      action,
      getName: (row) => row.name,
    });
    setCampaignActionIntent({ campaignIds: intent.ids, campaignNames: intent.names, action: intent.action });
  };

  const openCreateCampaignBuilder = () => {
    resetCampaignListingScope({
      setCampaignAdvertiserFilter,
      setCampaignSupplyPartnerFilter,
      setCampaignSearchTerm,
      setCampaignPage,
      setCampaignViewSourceModule,
      setCampaignIoScopedIds,
    }, {
      advertiser: "All advertisers",
      page: campaignPage,
    });
    setEditingCampaign(null);
    setCampaignBuilderSession((current) => current + 1);
    setCampaignBuilderMode("builder");
    setCampaignToast(null);
  };

  const openEditCampaignBuilder = (campaign: CampaignListRow) => {
    setEditingCampaign(campaign);
    setCampaignBuilderMode("builder");
    setCampaignToast(null);
  };

  const closeCampaignBuilder = () => {
    setCampaignBuilderMode("list");
    setEditingCampaign(null);
    resetCampaignListingScope({
      setCampaignAdvertiserFilter,
      setCampaignSupplyPartnerFilter,
      setCampaignSearchTerm,
      setCampaignPage,
      setCampaignViewSourceModule,
      setCampaignIoScopedIds,
    }, {
      advertiser: "All advertisers",
      page: campaignPage,
    });
  };

  const handleCampaignBuilderSave = (campaign: CampaignListRow, message: string, snapshot: CampaignBuilderSnapshot) => {
    setCampaignRowsState((current) => editingCampaign
      ? current.map((row) => row.id === editingCampaign.id ? campaign : row)
      : [campaign, ...current]);
    setCampaignBuilderSnapshots((current) => ({ ...current, [campaign.id]: snapshot }));
    setCampaignPage(1);
    setCampaignBuilderMode("list");
    setEditingCampaign(null);
    resetCampaignListingScope({
      setCampaignAdvertiserFilter,
      setCampaignSupplyPartnerFilter,
      setCampaignSearchTerm,
      setCampaignPage,
      setCampaignViewSourceModule,
      setCampaignIoScopedIds,
    }, {
      advertiser: "All advertisers",
      page: 1,
    });
    setCampaignToast(message);
  };

  const handleInlineCreateIoFromCampaign = (io: { id: string; name: string; advertiser: string; startDate: string; endDate: string; totalBudget: number; dailyBudget: number }) => {
    const newRow: InsertionOrderRow = {
      id: io.id,
      name: io.name,
      advertiser: io.advertiser,
      startDate: io.startDate,
      endDate: io.endDate,
      totalBudget: io.totalBudget,
      dailyBudget: io.dailyBudget,
      spendToDate: 0,
      impressions: 0,
      clicks: 0,
      status: "Active",
      linkedCampaigns: 1,
    };
    setIoRows((current) => [newRow, ...current]);
  };

  const confirmCampaignAction = () => {
    if (!campaignActionIntent) return;
    if (campaignActionIntent.action === "delete") {
      deleteCampaigns(campaignActionIntent.campaignIds);
    } else if (campaignActionIntent.action === "activate") {
      updateCampaignStatus(campaignActionIntent.campaignIds, "Active");
    } else {
      updateCampaignStatus(campaignActionIntent.campaignIds, "Paused");
    }
    setCampaignActionIntent(null);
  };

  const toggleCampaignSort = (key: CampaignSortKey) => {
    setCampaignSort((current) => current.key === key ? { key, direction: current.direction === "asc" ? "desc" : "asc" } : { key, direction: "asc" });
    setCampaignPage(1);
  };

  const renderCampaignSortHeader = (label: string, key: CampaignSortKey) => (
    <SortHeaderButton
      label={label}
      active={campaignSort.key === key}
      onClick={() => toggleCampaignSort(key)}
    />
  );

  const toggleAdvertiserSort = (key: AdvertiserSortKey) => {
    setAdvertiserSort((current) => current.key === key
      ? { key, direction: current.direction === "asc" ? "desc" : "asc" }
      : { key, direction: key === "spend" || key === "campaigns" || key === "created" ? "desc" : "asc" });
    setAdvertiserPage(1);
  };

  const renderAdvertiserSortHeader = (label: string, key: AdvertiserSortKey) => (
    <SortHeaderButton
      label={label}
      active={advertiserSort.key === key}
      onClick={() => toggleAdvertiserSort(key)}
      className="inline-flex items-center gap-1 text-[14px] font-semibold text-slate-500 transition hover:text-slate-800"
    />
  );

  const toggleIoSort = (key: IoSortKey) => {
    setIoSort((current) => current.key === key
      ? { key, direction: current.direction === "asc" ? "desc" : "asc" }
      : { key, direction: key === "budget" || key === "utilization" || key === "campaigns" ? "desc" : "asc" });
  };

  const renderIoSortHeader = (label: string, key: IoSortKey) => (
    <SortHeaderButton
      label={label}
      active={ioSort.key === key}
      onClick={() => toggleIoSort(key)}
      className="inline-flex items-center gap-1 text-[14px] font-semibold text-slate-500 transition hover:text-slate-800"
    />
  );

  const toggleInventoryPartnerSort = (key: string) => {
    setInventoryPartnerSortKey((currentKey) => {
      if (currentKey === key) {
        setInventoryPartnerSortDirection((currentDirection) => (currentDirection === "asc" ? "desc" : "asc"));
        return currentKey;
      }
      setInventoryPartnerSortDirection("asc");
      return key;
    });
    setInventoryPartnerPage(1);
  };

  const renderInventorySortHeader = (label: string, key: string) => (
    <SortHeaderButton
      label={label}
      active={inventoryPartnerSortKey === key}
      onClick={() => toggleInventoryPartnerSort(key)}
      className="inline-flex items-center gap-1 text-[14px] font-semibold text-slate-500 transition hover:text-slate-800"
    />
  );

  const toggleCampaignSelection = (campaignId: string) => {
    setCampaignSelection((current) => current.includes(campaignId) ? current.filter((id) => id !== campaignId) : [...current, campaignId]);
  };

  const updateCreativeStatus = (ids: string[], status: CreativeListStatus) => {
    const names = scopedCreativeRowsState.filter((row) => ids.includes(row.id)).map((row) => row.name);
    setCreativeRowsState((current) => updateRowsStatusByIds(current, ids, { status }));
    setCreativeSelection([]);
    setCreativeToast(`${names.length > 1 ? `${names.length} creatives` : names[0]} marked as ${status}.`);
  };

  const deleteCreatives = (ids: string[]) => {
    const names = scopedCreativeRowsState.filter((row) => ids.includes(row.id)).map((row) => row.name);
    setCreativeRowsState((current) => removeRowsByIds(current, ids));
    setCreativeSelection([]);
    setCreativeToast(`${names.length > 1 ? `${names.length} creatives` : names[0]} deleted successfully.`);
  };

  const requestCreativeAction = (creativeIds: string[], action: "activate" | "pause" | "delete") => {
    const intent = buildNamedActionIntent({
      ids: creativeIds,
      rows: scopedCreativeRowsState,
      action,
      getName: (row) => row.name,
    });
    setCreativeActionIntent({ creativeIds: intent.ids, creativeNames: intent.names, action: intent.action });
  };

  const confirmCreativeAction = () => {
    if (!creativeActionIntent) return;
    if (creativeActionIntent.action === "delete") {
      deleteCreatives(creativeActionIntent.creativeIds);
    } else if (creativeActionIntent.action === "activate") {
      updateCreativeStatus(creativeActionIntent.creativeIds, "Active");
    } else {
      updateCreativeStatus(creativeActionIntent.creativeIds, "Paused");
    }
    setCreativeActionIntent(null);
  };

  const openCreativeBuilder = () => {
    setEditingCreativeId(null);
    setCreativeBuilderForm(createDefaultCreativeBuilderForm({
      creativeAdvertiserFilter: globalAdvertiser,
      creativeAdvertiserOptions,
    }));
    setCreativeBuilderStep(1);
    setCreativeBuilderMode("builder");
    setCreativeToast(null);
  };

  const openEditCreativeBuilder = (creative: CreativeListRow) => {
    setEditingCreativeId(creative.id);
    const assetPreviewUrl = creative.assets?.find((asset) => asset.previewUrl)?.previewUrl ?? "";
    const previewUrl = creative.previewUrl || assetPreviewUrl || readStoredCreativePreview(creative.id, creative.fileName);
    const hydratedAssets = creative.assets?.length
      ? creative.assets.map((asset) => ({
          ...asset,
          previewUrl: asset.previewUrl || readStoredCreativePreview(creative.id, asset.fileName) || previewUrl,
          jsTag: (asset as any).jsTag ?? (creative as any).jsTag ?? creative.previewUrl ?? "",
          creativeTags: asset.creativeTags ?? creative.creativeTags ?? asset.brandSafetyTags ?? "",
          iabCategories: asset.iabCategories ?? creative.iabCategories ?? asset.brandSafetyIabCategories ?? [],
          trackers: asset.trackers ?? creative.trackers,
        }))
      : undefined;
    setCreativeBuilderForm(createCreativeBuilderFormFromRow(
      {
        ...creative,
        previewUrl,
        brandSafetyEnabled: creative.brandSafetyEnabled ?? Boolean(creative.creativeTags || creative.iabCategories?.length || creative.assets?.some((asset) => asset.creativeTags || asset.iabCategories?.length || asset.brandSafetyTags || asset.brandSafetyIabCategories?.length)),
        creativeTags: creative.creativeTags ?? "",
        iabCategories: creative.iabCategories ?? [],
        trackingPerAsset: Boolean(creative.assets?.some((asset) => asset.trackers)),
        assets: hydratedAssets,
      },
      supportedCreativeTypes,
      creativeDimensionOptions,
    ));
    setCreativeBuilderStep(2);
    setCreativeBuilderMode("builder");
    setCreativeToast(null);
  };

  const handleCreativeBuilderFieldChange = <K extends keyof CreativeBuilderForm>(field: K, value: CreativeBuilderForm[K]) => {
    setCreativeBuilderForm((current) => ({ ...current, [field]: value }));
  };

  const handleCreativeFileUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/jpg", "image/gif"].includes(file.type)) {
      setCreativeToast("Only png, jpeg, jpg, and gif files are supported for image creatives.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const previewUrl = typeof reader.result === "string" ? reader.result : "";
      storeCreativePreview(editingCreativeId, file.name, previewUrl);
      setCreativeBuilderForm((current) => patchCreativeBuilderFile(current, file, previewUrl));
      setCreativeToast(null);
    };
    reader.readAsDataURL(file);
  };

  const saveCreativeBuilder = () => {
    const validationError = validateCreativeBuilderForm(creativeBuilderForm);
    if (validationError) {
      setCreativeToast(validationError);
      return;
    }

    const startDate = formatDateInputValue(new Date());
    const endDate = formatDateInputValue(new Date(new Date().setMonth(new Date().getMonth() + 1)));
    const assetRows = creativeBuilderForm.assets?.length ? creativeBuilderForm.assets : [{
      id: 1,
      creativeName: creativeBuilderForm.name || creativeBuilderForm.fileName || "Creative 1",
      fileName: creativeBuilderForm.fileName,
      fileType: creativeBuilderForm.fileType,
      previewUrl: creativeBuilderForm.previewUrl,
      clickUrl: creativeBuilderForm.clickThroughUrl,
      dimension: creativeBuilderForm.selectedDimension === "Custom"
        ? `${creativeBuilderForm.customWidth}x${creativeBuilderForm.customHeight}`
        : creativeBuilderForm.selectedDimension,
      brandSafetyTags: creativeBuilderForm.creativeTags ?? "",
      brandSafetyIabCategories: creativeBuilderForm.iabCategories ?? [],
      trackers: creativeBuilderForm.trackingPerAsset ? creativeBuilderForm.assets[0]?.trackers : creativeBuilderForm.assets?.[0]?.trackers,
    }];
    const savedRows = assetRows.map((asset, index) => createSavedCreativeFromBuilder({
      form: {
        ...creativeBuilderForm,
        name: asset.creativeName || creativeBuilderForm.name,
        fileName: asset.fileName || creativeBuilderForm.fileName,
        fileType: asset.fileType || creativeBuilderForm.fileType,
        previewUrl: asset.previewUrl || creativeBuilderForm.previewUrl,
        clickThroughUrl: asset.clickUrl || creativeBuilderForm.clickThroughUrl,
        selectedDimension: asset.dimension || creativeBuilderForm.selectedDimension,
        creativeTags: asset.brandSafetyTags ?? creativeBuilderForm.creativeTags,
        iabCategories: asset.brandSafetyIabCategories ?? creativeBuilderForm.iabCategories,
        trackingPerAsset: creativeBuilderForm.trackingPerAsset,
        assets: creativeBuilderForm.assets?.map((nextAsset) => ({ ...nextAsset, trackers: nextAsset.trackers ?? asset.trackers })) ?? creativeBuilderForm.assets,
      } as any,
      existingCount: scopedCreativeRowsState.length + index,
      startDate,
      endDate,
    }));
    savedRows.forEach((row) => storeCreativePreview(editingCreativeId ?? row.id, row.fileName ?? row.name, row.previewUrl ?? ""));

    if (editingCreativeId) {
      setCreativeRowsState((current) => {
        const remaining = current.filter((row) => row.id !== editingCreativeId);
        return [...savedRows, ...remaining];
      });
      setCreativeToast(`${savedRows[0]?.name ?? "Creative"} updated successfully.`);
    } else {
      setCreativeRowsState((current) => [...savedRows, ...current]);
      setCreativeToast(`${savedRows.length} creative(s) created successfully.`);
    }
    setCreativePage(1);
    setCreativeBuilderMode("list");
    setCreativeBuilderStep(1);
    setEditingCreativeId(null);
  };

  const closeCreativeBuilder = () => {
    setCreativeBuilderMode("list");
    setSelectedModule("creatives");
    setEditingCreativeId(null);
    setCreativeBuilderStep(1);
  };

  const toggleCreativeSort = (key: CreativeSortKey) => {
    setCreativeSort((current) => current.key === key ? { key, direction: current.direction === "asc" ? "desc" : "asc" } : { key, direction: "asc" });
    setCreativePage(1);
  };

  const renderCreativeSortHeader = (label: string, key: CreativeSortKey) => (
    <SortHeaderButton
      label={label}
      active={creativeSort.key === key}
      onClick={() => toggleCreativeSort(key)}
    />
  );

  const toggleCreativeSelection = (creativeId: string) => {
    setCreativeSelection((current) => toggleSelectionValue(current, creativeId));
  };

  const toggleSelectAllCreativesOnPage = () => {
    const pageIds = paginatedCreativeRows.map((row) => row.id);
    setCreativeSelection((current) => toggleSelectAllPageItems(current, pageIds));
  };

  const toggleCreativeVisibleColumn = (columnKey: CreativeColumnKey) => {
    setCreativeVisibleColumns((current) => toggleOrderedVisibleColumn(current, columnKey, creativeMetricsColumnOptions.map((column) => column.key)));
  };
  const toggleIoColumn = (columnKey: "id" | "io" | "advertiser" | "campaigns" | "dates" | "budget" | "utilization" | "status" | "preview" | "view" | "actions") => {
    setIoVisibleColumns((current) => toggleAppendVisibleColumn(current, columnKey, ["view", "actions"]));
  };

  const toggleIoSelection = (ioId: string) => {
    setIoSelection((current) => toggleSelectionValue(current, ioId));
  };

  const toggleSelectAllIoOnPage = () => {
    const pageIds = paginatedIoRows.map((row) => row.id);
    setIoSelection((current) => toggleSelectAllPageItems(current, pageIds));
  };

  const applyIoBulkAction = (action: "pause" | "active" | "delete") => {
    if (!ioSelection.length) return;
    const intent = buildNamedActionIntent({
      ids: ioSelection,
      rows: ioRows,
      action,
      getName: (row) => row.name,
    });
    setIoActionIntent({ action: intent.action, ioIds: intent.ids, ioNames: intent.names });
  };

  const confirmIoAction = () => {
    if (!ioActionIntent) return;
    if (ioActionIntent.action === "delete") {
      setIoRows((current) => removeRowsByIds(current, ioActionIntent.ioIds));
      setIoToast(`${ioActionIntent.ioIds.length > 1 ? `${ioActionIntent.ioIds.length} IOs` : ioActionIntent.ioNames[0]} deleted successfully.`);
    } else {
      const nextStatus: InsertionOrderStatus = ioActionIntent.action === "pause" ? "Paused" : "Active";
      setIoRows((current) => updateRowsStatusByIds(current, ioActionIntent.ioIds, { status: nextStatus }));
      setIoToast(`${ioActionIntent.ioIds.length > 1 ? `${ioActionIntent.ioIds.length} IOs` : ioActionIntent.ioNames[0]} marked as ${nextStatus}.`);
    }
    setIoSelection([]);
    setIoActionIntent(null);
  };

  const renderCreativeCell = (row: CreativeListRow, columnKey: CreativeColumnKey) => {
    return (
      <CreativeTableCell
        row={row}
        columnKey={columnKey}
        campaignCountByAdvertiser={campaignCountByAdvertiser}
        formatCompact={formatCompact}
        creativeStatusClasses={campaignStatusClasses}
        onViewAnalytics={(creativeRow) => {
          const linkedCampaignRows = creativeRow.linkedCampaignIds?.length
            ? scopedCampaignRowsState.filter((campaign) => creativeRow.linkedCampaignIds?.includes(campaign.id))
            : [];
          const campaignItems = linkedCampaignRows.map((campaign) => {
            const spendValue = campaign.spend;
            const budget = campaign.budget;
            const width = Math.min(100, Math.max(1, Math.round((spendValue / Math.max(1, budget)) * 100)));
            const status = campaign.status === "Completed"
              ? "Complete"
              : campaign.status === "Paused"
                ? "Paused"
                : "Active";

            return {
              id: campaign.id,
              name: campaign.name,
              tag: `${campaign.id} · ${campaign.advertiser}`,
              advertiser: campaign.advertiser,
              imp: campaign.impressions.toLocaleString("en-US"),
              clicks: campaign.clicks.toLocaleString("en-US"),
              spend: `$${spendValue.toFixed(2)} of $${budget.toFixed(0)}`,
              spendValue,
              budget,
              width,
              ctr: `${campaign.ctr.toFixed(2)}%`,
              cpc: campaign.clicks ? `$${(spendValue / campaign.clicks).toFixed(3)}` : "$0.000",
              win: `${campaign.winRate.toFixed(1)}%`,
              status,
            } as const;
          });
          setNewReportsEntryContext({
            advertiser: "All advertisers",
            reportKey: "creative",
            selectedCampaignId: campaignItems.length === 1 ? campaignItems[0].id : null,
            listingMode: "campaign",
            campaignItems,
            advertiserOptions: advertiserSearchableOptionsWithAll.map((option) => option.label),
            sourceModule: "creatives",
          });
          setReportBreadcrumbSourceModule("creatives");
          setSelectedModule("newReports");
        }}
        onEdit={openEditCreativeBuilder}
        onRequestAction={requestCreativeAction}
      />
    );
  };

  const toggleSelectAllCampaignsOnPage = () => {
    const pageIds = paginatedCampaignRows.map((row) => row.id);
    setCampaignSelection((current) => toggleSelectAllPageItems(current, pageIds));
  };

  const toggleCampaignVisibleColumn = (columnKey: CampaignMetricsColumnKey) => {
    setCampaignVisibleColumns((current) => toggleOrderedVisibleColumn(current, columnKey, campaignMetricsColumnOptions.map((column) => column.key)));
  };

  const renderCampaignCell = (row: CampaignListRow, columnKey: CampaignMetricsColumnKey) => {
    return (
      <CampaignTableCell
        row={row}
        columnKey={columnKey}
        campaignStatusClasses={campaignStatusClasses}
        formatMoney={formatMoney}
        creativeCountByAdvertiser={creativeCountByAdvertiser}
        campaignPacingStyles={campaignPacingStyles}
        onViewAnalytics={(campaignRow) => {
          setGlobalAdvertiser(campaignRow.advertiser);
          setNewReportsEntryContext({
            advertiser: campaignRow.advertiser,
            reportKey: "month",
            autoOpenFirstCampaign: true,
            selectedCampaignId: campaignRow.id,
            listingMode: "campaign",
            advertiserOptions: advertiserSearchableOptionsWithAll.map((option) => option.label),
            sourceModule: campaignViewSourceModule ?? "campaigns",
          });
          setReportBreadcrumbSourceModule(campaignViewSourceModule ?? "campaigns");
          setSelectedModule("newReports");
        }}
        onEdit={openEditCampaignBuilder}
        onRequestAction={requestCampaignAction}
      />
    );
  };

  const requestAdvertiserAction = (row: AdvertiserAccountRow, action: "activate" | "pause" | "delete") => {
    setAdvertiserActionIntent({ advertiserId: row.id, advertiserName: row.name, action });
  };

  const requestAdvertiserBulkAction = (action: "activate" | "pause" | "delete") => {
    if (!advertiserSelection.length) return;
    const selectedRows = sortedAdvertiserRows.filter((row) => advertiserSelection.includes(row.id));
    const label = selectedRows.length === 1 ? selectedRows[0].name : `${selectedRows.length} advertisers`;
    setAdvertiserActionIntent({
      advertiserId: "__bulk__",
      advertiserName: label,
      action,
    });
  };

  const confirmAdvertiserAction = () => {
    if (!advertiserActionIntent) return;
    if (advertiserActionIntent.advertiserId === "__bulk__") {
      const selectedSet = new Set(advertiserSelection);
      if (advertiserActionIntent.action === "delete") {
        setAdvertiserRowsState((current) => current.filter((row) => !selectedSet.has(row.id)));
        setAdvertiserToast(`${advertiserSelection.length} advertisers deleted successfully.`);
      } else {
        const nextStatus: AdvertiserStatus = advertiserActionIntent.action === "activate" ? "Active" : "Paused";
        setAdvertiserRowsState((current) => current.map((row) => (selectedSet.has(row.id) ? { ...row, status: nextStatus } : row)));
        setAdvertiserToast(`${advertiserSelection.length} advertisers marked as ${nextStatus}.`);
      }
      setAdvertiserSelection([]);
      setAdvertiserActionIntent(null);
      return;
    }
    if (advertiserActionIntent.action === "delete") {
      deleteAdvertiser(advertiserActionIntent.advertiserId);
    } else if (advertiserActionIntent.action === "activate") {
      updateAdvertiserStatus(advertiserActionIntent.advertiserId, "Active");
    } else {
      updateAdvertiserStatus(advertiserActionIntent.advertiserId, "Paused");
    }
    setAdvertiserActionIntent(null);
  };

  const exportCampaignCsv = () => {
    const allHeaders = [
      "ID",
      "Campaign Name",
      "Advertiser",
      "Status",
      "Start Date",
      "End Date",
      "Budget($)",
      "Impressions",
      "Clicks",
      "CTR",
      "CPC",
      "eCPM",
      "Win%",
      "Spend($)",
      "Pacing",
      "Creative Count",
    ];
    const lines = filteredCampaignRows.map((row) => [
      row.id,
      row.name,
      row.advertiser,
      row.status,
      row.startDate,
      row.endDate,
      row.budget,
      row.impressions,
      row.clicks,
      row.ctr.toFixed(1),
      (row.spend / Math.max(1, row.clicks)).toFixed(2),
      ((row.spend / Math.max(1, row.impressions)) * 1000).toFixed(2),
      row.winRate,
      row.spend,
      row.pacing,
      creativeCountByAdvertiser[row.advertiser] ?? 0,
    ]);
    const csv = [
      allHeaders.join(","),
      ...lines.map((line) => line.map((value) => `"${String(value).replace(/"/g, "\"\"")}"`).join(",")),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "campaigns.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderCampaigns = () => {
    if (campaignBuilderMode === "builder") {
      return (
        <CampaignBuilder
          key={`${editingCampaign?.id ?? "new"}-${campaignBuilderSession}`}
          advertisers={scopedAdvertiserRowsState}
          creativeRows={scopedCreativeRowsState}
          insertionOrders={scopedIoRows}
          initialCampaign={editingCampaign}
          initialSnapshot={editingCampaign ? campaignBuilderSnapshots[editingCampaign.id] ?? null : null}
          nextCampaignId={nextCampaignId}
          globalAdvertiser={globalAdvertiser}
          lockAdvertiser={globalAdvertiser !== "All advertisers"}
          onCancel={closeCampaignBuilder}
          onSave={handleCampaignBuilderSave}
          onCreateIo={handleInlineCreateIoFromCampaign}
          supplyPartnerOptions={campaignSupplyPartnerOptions}
        />
      );
    }
    return (
      <CampaignsPage
        paginatedCampaignRows={paginatedCampaignRows}
        campaignSelection={campaignSelection}
        campaignBuilderMode={campaignBuilderMode}
        campaignToast={campaignToast}
        setCampaignToast={setCampaignToast}
        campaignViewSourceModule={campaignViewSourceModule}
        setCampaignIoScopedIds={setCampaignIoScopedIds}
        setCampaignSearchTerm={setCampaignSearchTerm}
        setCampaignPage={setCampaignPage}
        setSelectedModule={setSelectedModule}
        setCampaignViewSourceModule={setCampaignViewSourceModule}
        openCreateCampaignBuilder={openCreateCampaignBuilder}
        filteredCampaignRows={filteredCampaignRows}
        campaignSearchTerm={campaignSearchTerm}
        campaignDatePickerRef={campaignDatePickerRef}
        campaignDatePickerOpen={campaignDatePickerOpen}
        setCampaignDatePickerOpen={setCampaignDatePickerOpen}
        setCampaignMetricsOpen={setCampaignMetricsOpen}
        campaignTimeFilter={campaignTimeFilter}
        appliedCampaignDateRange={appliedCampaignDateRange}
        setAppliedCampaignDateRange={setAppliedCampaignDateRange}
        formatWidgetTriggerDateLabel={formatWidgetTriggerDateLabel}
        getPresetDateRange={getPresetDateRange}
        setCampaignTimeFilter={setCampaignTimeFilter}
        setDraftCampaignTimeFilter={setDraftCampaignTimeFilter}
        setDraftCampaignStartDate={setDraftCampaignStartDate}
        setDraftCampaignEndDate={setDraftCampaignEndDate}
        setCampaignCalendarMonth={setCampaignCalendarMonth}
        campaignDateRangeOptions={campaignDateRangeOptions}
        draftCampaignTimeFilter={draftCampaignTimeFilter}
        draftCampaignStartDate={draftCampaignStartDate}
        draftCampaignEndDate={draftCampaignEndDate}
        campaignCalendarMonth={campaignCalendarMonth}
        shiftMonth={shiftMonth}
        buildCalendarDays={buildCalendarDays}
        campaignSupplyPartnerFilter={campaignSupplyPartnerFilter}
        campaignSupplyPartnerSearchableOptions={campaignSupplyPartnerSearchableOptions}
        setCampaignSupplyPartnerFilter={setCampaignSupplyPartnerFilter}
        campaignStatusFilter={campaignStatusFilter}
        setCampaignStatusFilter={setCampaignStatusFilter}
        exportCampaignCsv={exportCampaignCsv}
        campaignMetricsRef={campaignMetricsRef}
        campaignMetricsOpen={campaignMetricsOpen}
        campaignVisibleColumns={campaignVisibleColumns}
        campaignMetricsColumnOptions={campaignMetricsColumnOptions}
        setCampaignVisibleColumns={setCampaignVisibleColumns}
        defaultCampaignMetricsColumns={defaultCampaignMetricsColumns}
        toggleCampaignVisibleColumn={toggleCampaignVisibleColumn}
        requestCampaignAction={requestCampaignAction}
        setCampaignSelection={setCampaignSelection}
        campaignTableGridTemplate={campaignTableGridTemplate}
        toggleSelectAllCampaignsOnPage={toggleSelectAllCampaignsOnPage}
        visibleCampaignColumnConfigs={visibleCampaignColumnConfigs}
        renderCampaignSortHeader={renderCampaignSortHeader}
        toggleCampaignSelection={toggleCampaignSelection}
        renderCampaignCell={renderCampaignCell}
        sortedCampaignRows={sortedCampaignRows}
        normalizedCampaignPage={normalizedCampaignPage}
        campaignPageSize={campaignPageSize}
        setCampaignPageSize={setCampaignPageSize}
        campaignTotalPages={campaignTotalPages}
        campaignActionIntent={campaignActionIntent}
        setCampaignActionIntent={setCampaignActionIntent}
        confirmCampaignAction={confirmCampaignAction}
        monthStartValue={monthStartValue}
      />
    );
  };

  const renderCreatives = () => {
    const nextCreativeOrder = () => Math.max(0, ...scopedCreativeRowsState.map((item) => item.createdOrder ?? 0)) + 1;
    if (creativeBuilderMode === "builder") {
      const editingCreative = editingCreativeId ? scopedCreativeRowsState.find((row) => row.id === editingCreativeId) ?? null : null;
      const editingCreativeInitialForm = editingCreative
        ? {
            creativeType: editingCreative.type as any,
            imgName: editingCreative.name,
            imgClickUrl: editingCreative.clickThroughUrl ?? "",
            imgDimension: editingCreative.selectedDimension ?? (editingCreative.dimension && creativeDimensionOptions.includes(editingCreative.dimension) ? editingCreative.dimension : "Custom"),
            imgWidth: editingCreative.customWidth ?? (editingCreative.dimension?.includes("x") ? editingCreative.dimension.split("x")[0] : ""),
            imgHeight: editingCreative.customHeight ?? (editingCreative.dimension?.includes("x") ? editingCreative.dimension.split("x")[1] : ""),
            imgAltText: editingCreative.altText ?? "",
            fileName: editingCreative.fileName ?? "",
            fileType: editingCreative.fileType ?? "",
            previewUrl: editingCreative.previewUrl ?? "",
            natName: editingCreative.type === "Native" ? (((editingCreative as any).natName ?? editingCreative.name) as string) : "",
            natTemplate: editingCreative.type === "Native" ? ((editingCreative as any).natTemplate ?? "") : "",
            natPlacementType: editingCreative.type === "Native" ? ((editingCreative as any).natPlacementType ?? "1 — In-feed / In-stream") : "1 — In-feed / In-stream",
            natContextType: editingCreative.type === "Native" ? ((editingCreative as any).natContextType ?? "1 — Content-centric (article, news, video)") : "1 — Content-centric (article, news, video)",
            natVersion: editingCreative.type === "Native" ? ((editingCreative as any).natVersion ?? "1.2") : "1.2",
            natIabCategory: editingCreative.type === "Native" ? ((editingCreative as any).natIabCategory ?? "IAB1 — Arts & Entertainment") : "IAB1 — Arts & Entertainment",
            natLanguage: editingCreative.type === "Native" ? ((editingCreative as any).natLanguage ?? "en — English") : "en — English",
            natUniversalAdId: editingCreative.type === "Native" ? ((editingCreative as any).natUniversalAdId ?? "") : "",
            natCreativeId: editingCreative.type === "Native" ? ((editingCreative as any).natCreativeId ?? "") : "",
            natCampaign: editingCreative.type === "Native" ? ((editingCreative as any).natCampaign ?? "") : "",
            natStatus: editingCreative.type === "Native" ? ((editingCreative as any).natStatus ?? "Draft") : "Draft",
            natTitle: editingCreative.type === "Native" ? ((editingCreative as any).natTitle ?? "") : "",
            natBrand: editingCreative.type === "Native" ? ((editingCreative as any).natBrand ?? "") : "",
            natDesc: editingCreative.type === "Native" ? ((editingCreative as any).natDesc ?? "") : "",
            natDesc2: editingCreative.type === "Native" ? ((editingCreative as any).natDesc2 ?? "") : "",
            natRating: editingCreative.type === "Native" ? ((editingCreative as any).natRating ?? "") : "",
            natLikeCount: editingCreative.type === "Native" ? ((editingCreative as any).natLikeCount ?? "") : "",
            natDownloadCount: editingCreative.type === "Native" ? ((editingCreative as any).natDownloadCount ?? "") : "",
            natPrice: editingCreative.type === "Native" ? ((editingCreative as any).natPrice ?? "") : "",
            natSalePrice: editingCreative.type === "Native" ? ((editingCreative as any).natSalePrice ?? "") : "",
            natDisplayUrl: editingCreative.type === "Native" ? ((editingCreative as any).natDisplayUrl ?? "") : "",
            natPhone: editingCreative.type === "Native" ? ((editingCreative as any).natPhone ?? "") : "",
            natAddress: editingCreative.type === "Native" ? ((editingCreative as any).natAddress ?? "") : "",
            natCta: editingCreative.type === "Native" ? ((editingCreative as any).natCta ?? "") : "",
            natClickUrl: editingCreative.type === "Native" ? ((editingCreative as any).natClickUrl ?? editingCreative.clickThroughUrl ?? "") : "",
            natMainImageName: editingCreative.type === "Native" ? ((editingCreative as any).natMainImageName ?? "") : "",
            natMainImagePreviewUrl: editingCreative.type === "Native" ? ((editingCreative as any).natMainImagePreviewUrl ?? "") : "",
            natIconImageName: editingCreative.type === "Native" ? ((editingCreative as any).natIconImageName ?? "") : "",
            natIconImagePreviewUrl: editingCreative.type === "Native" ? ((editingCreative as any).natIconImagePreviewUrl ?? "") : "",
            natLogoImageName: editingCreative.type === "Native" ? ((editingCreative as any).natLogoImageName ?? "") : "",
            natLogoImagePreviewUrl: editingCreative.type === "Native" ? ((editingCreative as any).natLogoImagePreviewUrl ?? "") : "",
            natMainImageUrl: editingCreative.type === "Native" ? ((editingCreative as any).natMainImageUrl ?? "") : "",
            natIconImageUrl: editingCreative.type === "Native" ? ((editingCreative as any).natIconImageUrl ?? "") : "",
            natLogoImageUrl: editingCreative.type === "Native" ? ((editingCreative as any).natLogoImageUrl ?? "") : "",
            natVideoUrl: editingCreative.type === "Native" ? ((editingCreative as any).natVideoUrl ?? "") : "",
            natVideoFileName: editingCreative.type === "Native" ? ((editingCreative as any).natVideoFileName ?? "") : "",
            natVideoPreviewUrl: editingCreative.type === "Native" ? ((editingCreative as any).natVideoPreviewUrl ?? "") : "",
            natVideoDuration: editingCreative.type === "Native" ? ((editingCreative as any).natVideoDuration ?? "") : "",
            natVideoWidth: editingCreative.type === "Native" ? ((editingCreative as any).natVideoWidth ?? "") : "",
            natVideoHeight: editingCreative.type === "Native" ? ((editingCreative as any).natVideoHeight ?? "") : "",
            natVideoFileSize: editingCreative.type === "Native" ? ((editingCreative as any).natVideoFileSize ?? "") : "",
            natVideoMinDuration: editingCreative.type === "Native" ? ((editingCreative as any).natVideoMinDuration ?? "") : "",
            natVideoMaxDuration: editingCreative.type === "Native" ? ((editingCreative as any).natVideoMaxDuration ?? "") : "",
            natVideoProtocols: editingCreative.type === "Native" ? ((editingCreative as any).natVideoProtocols ?? []) : [],
            natVideoMimeTypes: editingCreative.type === "Native" ? ((editingCreative as any).natVideoMimeTypes ?? []) : [],
            natClickDeepLink: editingCreative.type === "Native" ? ((editingCreative as any).natClickDeepLink ?? "") : "",
            natFallbackUrl: editingCreative.type === "Native" ? ((editingCreative as any).natFallbackUrl ?? "") : "",
            natClickOverride: editingCreative.type === "Native" ? ((editingCreative as any).natClickOverride ?? "No override — use link URL") : "No override — use link URL",
            natClickTrackers: editingCreative.type === "Native" ? ((editingCreative as any).natClickTrackers ?? "") : "",
            natEventImpression: editingCreative.type === "Native" ? ((editingCreative as any).natEventImpression ?? [""]) : [""],
            natEventJsImpression: editingCreative.type === "Native" ? ((editingCreative as any).natEventJsImpression ?? "") : "",
            natEventView50: editingCreative.type === "Native" ? ((editingCreative as any).natEventView50 ?? [""]) : [""],
            natEventView100: editingCreative.type === "Native" ? ((editingCreative as any).natEventView100 ?? [""]) : [""],
            natEventViewVideo50: editingCreative.type === "Native" ? ((editingCreative as any).natEventViewVideo50 ?? [""]) : [""],
            natMeasurementVendor: editingCreative.type === "Native" ? ((editingCreative as any).natMeasurementVendor ?? "None") : "None",
            natMeasurementIntegration: editingCreative.type === "Native" ? ((editingCreative as any).natMeasurementIntegration ?? "JS Tag (native friendly)") : "JS Tag (native friendly)",
            natMeasurementTagType: editingCreative.type === "Native" ? ((editingCreative as any).natMeasurementTagType ?? "JavaScript") : "JavaScript",
            natMeasurementTag: editingCreative.type === "Native" ? ((editingCreative as any).natMeasurementTag ?? "") : "",
            natPrivacyUrl: editingCreative.type === "Native" ? ((editingCreative as any).natPrivacyUrl ?? "") : "",
            natPrivacyText: editingCreative.type === "Native" ? ((editingCreative as any).natPrivacyText ?? "") : "",
            natGdprConsent: editingCreative.type === "Native" ? ((editingCreative as any).natGdprConsent ?? "Auto (detect from bid request regs.gdpr)") : "Auto (detect from bid request regs.gdpr)",
            natUsPrivacy: editingCreative.type === "Native" ? ((editingCreative as any).natUsPrivacy ?? "Auto (detect from regs.ext.us_privacy)") : "Auto (detect from regs.ext.us_privacy)",
            natCoppa: editingCreative.type === "Native" ? ((editingCreative as any).natCoppa ?? "No — not directed at children") : "No — not directed at children",
            natAdDisclosure: editingCreative.type === "Native" ? ((editingCreative as any).natAdDisclosure ?? "Sponsored") : "Sponsored",
            vidAdDomain: (editingCreative as any).vidAdDomain ?? (editingCreative as any).adomain ?? "",
            h5Name: editingCreative.type === "HTML5" ? editingCreative.name : "",
            h5ClickUrl: editingCreative.type === "HTML5" ? (editingCreative.clickThroughUrl ?? "") : "",
            h5Dimension: editingCreative.type === "HTML5" ? (editingCreative.dimension ?? editingCreative.selectedDimension ?? "") : "",
            jsName: editingCreative.type === "JS Tag" ? editingCreative.name : "",
            jsDimension: editingCreative.type === "JS Tag" ? (editingCreative.dimension ?? editingCreative.selectedDimension ?? "") : "300x250",
            jsTag: editingCreative.type === "JS Tag" ? ((editingCreative as any).jsTag ?? editingCreative.previewUrl ?? "") : "",
            backupFileName: (editingCreative as any).backupFileName ?? "",
            backupPreviewUrl: (editingCreative as any).backupPreviewUrl ?? "",
            vidSource: editingCreative.type === "Video" ? ((editingCreative as any).vidSource ?? "") : "file",
            vidAdType: editingCreative.type === "Video" ? ((editingCreative as any).vidAdType ?? "Video — Linear") : "Video — Linear",
            vidName: editingCreative.type === "Video" ? editingCreative.name : "",
            vidAssetType: editingCreative.type === "Video" ? ((editingCreative as any).vidAssetType ?? "Video File") : "Video File",
            vidVastProtocols: editingCreative.type === "Video" ? ((editingCreative as any).vidVastProtocols ?? "") : "",
            vidApiFrameworks: editingCreative.type === "Video" ? ((editingCreative as any).vidApiFrameworks ?? "") : "",
            vidStartDelay: editingCreative.type === "Video" ? ((editingCreative as any).vidStartDelay ?? "") : "",
            vidStartDelaySeconds: editingCreative.type === "Video" ? ((editingCreative as any).vidStartDelaySeconds ?? "") : "",
            vidLinearity: editingCreative.type === "Video" ? ((editingCreative as any).vidLinearity ?? "1 — Linear (In-stream)") : "1 — Linear (In-stream)",
            vidSkipAllowed: editingCreative.type === "Video" ? ((editingCreative as any).vidSkipAllowed ?? "0 — No, Non-skippable") : "0 — No, Non-skippable",
            vidSkipOffset: editingCreative.type === "Video" ? ((editingCreative as any).vidSkipOffset ?? "") : "",
            vidDuration: editingCreative.type === "Video" ? ((editingCreative as any).vidDuration ?? "") : "",
            vidSkippable: editingCreative.type === "Video" ? ((editingCreative as any).vidSkippable ?? "No") : "No",
            vidClickUrl: editingCreative.type === "Video" ? (editingCreative.clickThroughUrl ?? "") : "",
            vidFileName: editingCreative.type === "Video" ? (editingCreative.fileName ?? "") : "",
            vidFileType: editingCreative.type === "Video" ? (editingCreative.fileType ?? "") : "",
            vidResolution: editingCreative.type === "Video" ? ((editingCreative as any).vidResolution ?? "") : "",
            vidAspectRatio: editingCreative.type === "Video" ? ((editingCreative as any).vidAspectRatio ?? "") : "",
            vidFileSize: editingCreative.type === "Video" ? ((editingCreative as any).vidFileSize ?? "") : "",
            vidCodec: editingCreative.type === "Video" ? ((editingCreative as any).vidCodec ?? "") : "",
            vidBitrate: editingCreative.type === "Video" ? ((editingCreative as any).vidBitrate ?? "") : "",
            vidAudioTrack: editingCreative.type === "Video" ? ((editingCreative as any).vidAudioTrack ?? "") : "",
            vidDelivery: editingCreative.type === "Video" ? ((editingCreative as any).vidDelivery ?? "") : "",
            vidVastUrl: editingCreative.type === "Video" ? ((editingCreative as any).vidVastUrl ?? "") : "",
            vidMaxWrapperDepth: editingCreative.type === "Video" ? ((editingCreative as any).vidMaxWrapperDepth ?? "3 — recommended ceiling") : "3 — recommended ceiling",
            vidWrapperTimeout: editingCreative.type === "Video" ? ((editingCreative as any).vidWrapperTimeout ?? "") : "",
            vidVastVersion: editingCreative.type === "Video" ? ((editingCreative as any).vidVastVersion ?? "") : "",
            vidAdSystem: editingCreative.type === "Video" ? ((editingCreative as any).vidAdSystem ?? "") : "",
            vidUniversalAdId: editingCreative.type === "Video" ? ((editingCreative as any).vidUniversalAdId ?? "") : "",
            vidMediaFileUrl: editingCreative.type === "Video" ? ((editingCreative as any).vidMediaFileUrl ?? "") : "",
            vidWrapperCount: editingCreative.type === "Video" ? ((editingCreative as any).vidWrapperCount ?? "") : "",
            vidContainsVpaid: editingCreative.type === "Video" ? ((editingCreative as any).vidContainsVpaid ?? "") : "",
            vidVastXml: editingCreative.type === "Video" ? ((editingCreative as any).vidVastXml ?? "") : "",
            vidSchemaCheck: editingCreative.type === "Video" ? ((editingCreative as any).vidSchemaCheck ?? "") : "",
            vidAdTitle: editingCreative.type === "Video" ? ((editingCreative as any).vidAdTitle ?? "") : "",
            vidSequence: editingCreative.type === "Video" ? ((editingCreative as any).vidSequence ?? "") : "",
            vidMezzanineFile: editingCreative.type === "Video" ? ((editingCreative as any).vidMezzanineFile ?? "") : "",
            vidPlacement: editingCreative.type === "Video" ? ((editingCreative as any).vidPlacement ?? "In-stream") : "In-stream",
            vidSecureDelivery: editingCreative.type === "Video" ? ((editingCreative as any).vidSecureDelivery ?? "Required") : "Required",
            vidInteractiveApiFramework: editingCreative.type === "Video" ? ((editingCreative as any).vidInteractiveApiFramework ?? "None") : "None",
            vidAdPodPosition: editingCreative.type === "Video" ? ((editingCreative as any).vidAdPodPosition ?? "Standalone") : "Standalone",
            vidConditionalAd: editingCreative.type === "Video" ? ((editingCreative as any).vidConditionalAd ?? "No") : "No",
            vidClickOverride: editingCreative.type === "Video" ? ((editingCreative as any).vidClickOverride ?? "No Override") : "No Override",
            vidClickTrackingUrls: editingCreative.type === "Video" ? ((editingCreative as any).vidClickTrackingUrls ?? "") : "",
            vidMeasurementVendor: editingCreative.type === "Video" ? ((editingCreative as any).vidMeasurementVendor ?? "None") : "None",
            vidIntegrationMethod: editingCreative.type === "Video" ? ((editingCreative as any).vidIntegrationMethod ?? "Open Measurement (OM SDK)") : "Open Measurement (OM SDK)",
            vidVerificationTag: editingCreative.type === "Video" ? ((editingCreative as any).vidVerificationTag ?? "") : "",
            vidMeasurementTags: editingCreative.type === "Video" ? (((editingCreative as any).vidMeasurementTags ?? []).map((value: string, index: number) => ({ id: index + 1, value })) ) : [],
            vidIabCategory: editingCreative.type === "Video" ? ((editingCreative as any).vidIabCategory ?? "") : "",
            vidLanguage: editingCreative.type === "Video" ? ((editingCreative as any).vidLanguage ?? "en-US") : "en-US",
            vidCompanionAttach: editingCreative.type === "Video" ? ((editingCreative as any).vidCompanionAttach ?? "No") : "No",
            vidCompanionSize: editingCreative.type === "Video" ? ((editingCreative as any).vidCompanionSize ?? "300×250") : "300×250",
            vidCompanionWidth: editingCreative.type === "Video"
              ? ((editingCreative as any).vidCompanionWidth ?? (((editingCreative as any).vidCompanionSize ?? "300×250").match(/^\s*(\d+)\s*[×x]\s*(\d+)\s*$/i)?.[1] ?? ""))
              : "",
            vidCompanionHeight: editingCreative.type === "Video"
              ? ((editingCreative as any).vidCompanionHeight ?? (((editingCreative as any).vidCompanionSize ?? "300×250").match(/^\s*(\d+)\s*[×x]\s*(\d+)\s*$/i)?.[2] ?? ""))
              : "",
            vidCompanionImageName: editingCreative.type === "Video" ? ((editingCreative as any).vidCompanionImageName ?? "") : "",
            vidCompanionClickUrl: editingCreative.type === "Video" ? ((editingCreative as any).vidCompanionClickUrl ?? "") : "",
            vidCtvCertified: editingCreative.type === "Video" ? ((editingCreative as any).vidCtvCertified ?? "No") : "No",
            vidLetterbox: editingCreative.type === "Video" ? ((editingCreative as any).vidLetterbox ?? "None — Full Frame") : "None — Full Frame",
            vidServerToServerTracking: editingCreative.type === "Video" ? ((editingCreative as any).vidServerToServerTracking ?? "Yes") : "Yes",
            vidQrCodePresent: editingCreative.type === "Video" ? ((editingCreative as any).vidQrCodePresent ?? "No") : "No",
            measurementVendor: (editingCreative as any).measurementVendor ?? (editingCreative.type === "Video" || editingCreative.type === "Audio" || editingCreative.type === "HTML5" || editingCreative.type === "JS Tag" || editingCreative.type === "Image" || editingCreative.type === "Native" ? (editingCreative as any).vidMeasurementVendor ?? "None" : "None"),
            measurementTags: (((editingCreative as any).measurementTags ?? (editingCreative as any).vidMeasurementTags ?? [])).map((value: string, index: number) => ({ id: index + 1, value })),
            measurementVendors: (editingCreative as any).measurementVendors ?? ((editingCreative as any).measurementVendor && (editingCreative as any).measurementVendor !== "None" ? String((editingCreative as any).measurementVendor).split(", ").filter(Boolean) : []),
            measurementTagsByVendor: (editingCreative as any).measurementTagsByVendor ?? ((editingCreative as any).measurementTrackers ? Object.fromEntries(Object.entries((editingCreative as any).measurementTrackers).map(([vendor, values]) => [vendor, (values as string[]).map((value: string, index: number) => ({ id: index + 1, value }))])) : {}),
            measurementTrackingPerAsset: Boolean((editingCreative as any).measurementTrackingPerAsset ?? (editingCreative as any).vidMeasurementTrackingPerAsset),
            videotrackerImpression: editingCreative.type === "Video" ? ((editingCreative as any).videotrackerImpression ?? "") : "",
            videotrackerClick: editingCreative.type === "Video" ? ((editingCreative as any).videotrackerClick ?? "") : "",
            videotrackerStart: editingCreative.type === "Video" ? ((editingCreative as any).videotrackerStart ?? "") : "",
            videotrackerFirstQuartile: editingCreative.type === "Video" ? ((editingCreative as any).videotrackerFirstQuartile ?? "") : "",
            videotrackerMidpoint: editingCreative.type === "Video" ? ((editingCreative as any).videotrackerMidpoint ?? "") : "",
            videotrackerThirdQuartile: editingCreative.type === "Video" ? ((editingCreative as any).videotrackerThirdQuartile ?? "") : "",
            videotrackerComplete: editingCreative.type === "Video" ? ((editingCreative as any).videotrackerComplete ?? "") : "",
            videotrackerSkipClose: editingCreative.type === "Video" ? ((editingCreative as any).videotrackerSkipClose ?? "") : "",
            videotrackerMuteUnmute: editingCreative.type === "Video" ? ((editingCreative as any).videotrackerMuteUnmute ?? "") : "",
            videotrackerError: editingCreative.type === "Video" ? ((editingCreative as any).videotrackerError ?? "") : "",
            audSource: editingCreative.type === "Audio" ? ((editingCreative as any).audSource ?? "") : "",
            audAssetType: editingCreative.type === "Audio" ? ((editingCreative as any).audAssetType ?? "Audio File") : "Audio File",
            audName: editingCreative.type === "Audio" ? ((editingCreative as any).audName ?? editingCreative.name) : "",
            audClickUrl: editingCreative.type === "Audio" ? ((editingCreative as any).audClickUrl ?? editingCreative.clickThroughUrl ?? "") : "",
            audProtocol: editingCreative.type === "Audio" ? ((editingCreative as any).audProtocol ?? "") : "",
            audApiFrameworks: editingCreative.type === "Audio" ? ((editingCreative as any).audApiFrameworks ?? "") : "",
            audVastProtocols: editingCreative.type === "Audio" ? ((editingCreative as any).audVastProtocols ?? "") : "",
            audDuration: editingCreative.type === "Audio" ? ((editingCreative as any).audDuration ?? "") : "",
            audMimeType: editingCreative.type === "Audio" ? ((editingCreative as any).audMimeType ?? "") : "",
            audBitrate: editingCreative.type === "Audio" ? ((editingCreative as any).audBitrate ?? "") : "",
            audSampleRate: editingCreative.type === "Audio" ? ((editingCreative as any).audSampleRate ?? "") : "",
            audChannels: editingCreative.type === "Audio" ? ((editingCreative as any).audChannels ?? "") : "",
            audSkippable: editingCreative.type === "Audio" ? ((editingCreative as any).audSkippable ?? "No") : "No",
            audSkipOffset: editingCreative.type === "Audio" ? ((editingCreative as any).audSkipOffset ?? "") : "",
            audStartDelay: editingCreative.type === "Audio" ? ((editingCreative as any).audStartDelay ?? "") : "",
            audStartDelaySeconds: editingCreative.type === "Audio" ? ((editingCreative as any).audStartDelaySeconds ?? "") : "",
            audLinearity: editingCreative.type === "Audio" ? ((editingCreative as any).audLinearity ?? "") : "",
            audSkipAllowed: editingCreative.type === "Audio" ? ((editingCreative as any).audSkipAllowed ?? "0") : "0",
            audFileName: editingCreative.type === "Audio" ? (editingCreative.fileName ?? "") : "",
            audFileType: editingCreative.type === "Audio" ? (editingCreative.fileType ?? "") : "",
            audFileSize: editingCreative.type === "Audio" ? ((editingCreative as any).audFileSize ?? "") : "",
            audResolution: editingCreative.type === "Audio" ? ((editingCreative as any).audResolution ?? "") : "",
            audAspectRatio: editingCreative.type === "Audio" ? ((editingCreative as any).audAspectRatio ?? "") : "",
            audVastUrl: editingCreative.type === "Audio" ? ((editingCreative as any).audVastUrl ?? "") : "",
            audVastXml: editingCreative.type === "Audio" ? ((editingCreative as any).audVastXml ?? "") : "",
            audVastVersion: editingCreative.type === "Audio" ? ((editingCreative as any).audVastVersion ?? "") : "",
            audMediaFileUrl: editingCreative.type === "Audio" ? ((editingCreative as any).audMediaFileUrl ?? "") : "",
            audCompanionAttach: editingCreative.type === "Audio" ? ((editingCreative as any).audCompanionAttach ?? "No") : "No",
            audCompanionSize: editingCreative.type === "Audio" ? ((editingCreative as any).audCompanionSize ?? "") : "",
            audCompanionWidth: editingCreative.type === "Audio" ? ((editingCreative as any).audCompanionWidth ?? "") : "",
            audCompanionHeight: editingCreative.type === "Audio" ? ((editingCreative as any).audCompanionHeight ?? "") : "",
            audCompanionImageName: editingCreative.type === "Audio" ? ((editingCreative as any).audCompanionImageName ?? "") : "",
            audCompanionClickUrl: editingCreative.type === "Audio" ? ((editingCreative as any).audCompanionClickUrl ?? "") : "",
            audiotrackerImpression: editingCreative.type === "Audio" ? ((editingCreative as any).audiotrackerImpression ?? "") : "",
            audiotrackerCreativeView: editingCreative.type === "Audio" ? ((editingCreative as any).audiotrackerCreativeView ?? "") : "",
            audiotrackerClick: editingCreative.type === "Audio" ? ((editingCreative as any).audiotrackerClick ?? "") : "",
            audiotrackerStart: editingCreative.type === "Audio" ? ((editingCreative as any).audiotrackerStart ?? "") : "",
            audiotrackerFirstQuartile: editingCreative.type === "Audio" ? ((editingCreative as any).audiotrackerFirstQuartile ?? "") : "",
            audiotrackerMidpoint: editingCreative.type === "Audio" ? ((editingCreative as any).audiotrackerMidpoint ?? "") : "",
            audiotrackerThirdQuartile: editingCreative.type === "Audio" ? ((editingCreative as any).audiotrackerThirdQuartile ?? "") : "",
            audiotrackerComplete: editingCreative.type === "Audio" ? ((editingCreative as any).audiotrackerComplete ?? "") : "",
            audiotrackerError: editingCreative.type === "Audio" ? ((editingCreative as any).audiotrackerError ?? "") : "",
            audiotrackerMute: editingCreative.type === "Audio" ? ((editingCreative as any).audiotrackerMute ?? "") : "",
            audiotrackerUnmute: editingCreative.type === "Audio" ? ((editingCreative as any).audiotrackerUnmute ?? "") : "",
            audiotrackerPause: editingCreative.type === "Audio" ? ((editingCreative as any).audiotrackerPause ?? "") : "",
            audiotrackerResume: editingCreative.type === "Audio" ? ((editingCreative as any).audiotrackerResume ?? "") : "",
            audiotrackerSkip: editingCreative.type === "Audio" ? ((editingCreative as any).audiotrackerSkip ?? "") : "",
            audiotrackerClose: editingCreative.type === "Audio" ? ((editingCreative as any).audiotrackerClose ?? "") : "",
            brandSafetyEnabled: editingCreative.brandSafetyEnabled ?? Boolean(editingCreative.creativeTags || editingCreative.iabCategories?.length || editingCreative.assets?.some((asset) => asset.creativeTags || asset.iabCategories?.length || (asset as any).brandSafetyTags || (asset as any).brandSafetyIabCategories?.length)),
            creativeTags: editingCreative.creativeTags ?? "",
            iabCategories: editingCreative.iabCategories ?? [],
            trackingPerAsset: Boolean(editingCreative.assets?.some((asset) => asset.trackers)),
            assets: editingCreative.assets?.length
                ? editingCreative.assets
                : [{
                  id: 1,
                  creativeName: editingCreative.name,
                  fileName: editingCreative.fileName ?? "",
                  fileType: editingCreative.fileType ?? "",
                  previewUrl: editingCreative.previewUrl ?? "",
                  clickUrl: editingCreative.clickThroughUrl ?? "",
                  dimension: editingCreative.selectedDimension ?? editingCreative.dimension ?? "",
                  jsTag: (editingCreative as any).jsTag ?? editingCreative.previewUrl ?? "",
                  creativeTags: (editingCreative as any).creativeTags ?? "",
                  iabCategories: (editingCreative as any).iabCategories ?? [],
                  trackers: editingCreative.trackers,
                }],
            impTrackers: editingCreative.trackers?.impression?.length
              ? editingCreative.trackers.impression.map((value, index) => ({ id: index + 1, value }))
              : [{ id: 1, value: "" }],
            clickTrackers: editingCreative.trackers?.click?.length
              ? editingCreative.trackers.click.map((value, index) => ({ id: index + 1, value }))
              : [{ id: 2, value: "" }],
            viewabilityTags: editingCreative.trackers?.viewability?.length
              ? editingCreative.trackers.viewability.map((value, index) => ({ id: index + 1, value }))
              : [{ id: 3, value: "" }],
          }
        : undefined;
      const persistCreativeRows = (rows: any, status: "Active" | "Draft") => {
        const nextRows = Array.isArray(rows) ? rows : [rows];
        if (editingCreativeId) {
          setCreativeRowsState((current) => {
            const remaining = current.filter((existing) => existing.id !== editingCreativeId);
            const mapped = nextRows.map((row, index) => {
              const merged = mergeCreativeRowWithBuilderRow(current.find((existing) => existing.id === editingCreativeId) ?? row, row as CreativeListRow);
              return {
                ...merged,
                id: `${editingCreativeId}${index > 0 ? `-${index + 1}` : ""}`,
                createdOrder: merged.createdOrder ?? nextCreativeOrder(),
                startDate: merged.startDate ?? (current.find((existing) => existing.id === editingCreativeId)?.startDate ?? formatDateInputValue(new Date())),
                endDate: merged.endDate ?? (current.find((existing) => existing.id === editingCreativeId)?.endDate ?? formatDateInputValue(new Date(new Date().setMonth(new Date().getMonth() + 1)))),
                linkedCampaigns: merged.linkedCampaigns ?? row.linkedCampaigns ?? 0,
                status,
              };
            });
            return [...mapped, ...remaining];
          });
        } else {
          setCreativeRowsState((current) => [
            ...nextRows.map((savedRow, index) => ({
              ...savedRow,
              id: `${current.length + index + 1}`,
              createdOrder: nextCreativeOrder(),
              linkedCampaigns: savedRow.linkedCampaigns ?? 0,
              startDate: formatDateInputValue(new Date()),
              endDate: formatDateInputValue(new Date(new Date().setMonth(new Date().getMonth() + 1))),
            })),
            ...current,
          ]);
        }
        closeCreativeBuilder();
      };
      return <CreativeBuilderReplica initialForm={editingCreativeInitialForm} initialAdvertiser={editingCreative?.advertiser ?? undefined} initialStep={editingCreativeId ? 1 : 0} initialSeedKey={editingCreativeId ?? "create"} initialValidationStatus={editingCreative?.validationStatus ?? (editingCreative?.status === "Active" ? "Validation Passed" : "Not Validated")} onBack={closeCreativeBuilder} globalAdvertiser={globalAdvertiser} advertiserOptions={advertiserSearchableOptionsWithAll.map((option) => option.label)} onSaveCreative={(rows) => persistCreativeRows(rows, "Active")} onSaveDraftCreative={(rows) => persistCreativeRows(rows, "Draft")} />;
    }
    if (false) {
      const isImageCreative = creativeBuilderForm.creativeType === "Image";
      const effectiveDimension = creativeBuilderForm.selectedDimension === "Custom"
        ? `${creativeBuilderForm.customWidth || "0"} x ${creativeBuilderForm.customHeight || "0"}`
        : creativeBuilderForm.selectedDimension;
      const uploadReady = Boolean(
        creativeBuilderForm.creativeType
        && (!isImageCreative || creativeBuilderForm.previewUrl),
      );
      const previewReady = Boolean(
        creativeBuilderForm.advertiser
        && creativeBuilderForm.creativeType
        && creativeBuilderForm.name.trim()
        && creativeBuilderForm.clickThroughUrl.trim()
        && (creativeBuilderForm.selectedDimension !== "Custom" || (creativeBuilderForm.customWidth && creativeBuilderForm.customHeight))
        && (!isImageCreative || creativeBuilderForm.previewUrl),
      );
      const canAccessUploadStep = Boolean(creativeBuilderForm.creativeType);
      const canAccessPreviewStep = uploadReady;
      const steps: Array<{ key: CreativeBuilderStep; label: string }> = [
        { key: 1, label: "Choose Type" },
        { key: 2, label: "Upload Files" },
        { key: 3, label: "Preview" },
      ];

      return (
        <div className="mx-auto w-full max-w-[1560px] space-y-5 px-6 md:px-10">
          {creativeToast ? (
            <div className="rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-medium text-blue-700">
              <div className="flex items-center justify-between gap-3">
                <span>{creativeToast}</span>
                <button onClick={() => setCreativeToast(null)} className="text-blue-500 transition hover:text-blue-700">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : null}

          <div className="space-y-1">
            <h1 className="text-[17px] font-semibold tracking-tight text-slate-950">New Creative</h1>
            <p className="text-[12px] text-slate-500">Choose a supported type, add upload details, and review the preview.</p>
          </div>

          <Card className="rounded-[22px] border border-slate-200">
            <CardContent className="p-4">
              <div className="mx-auto grid max-w-[740px] gap-2.5 md:grid-cols-3">
                {steps.map((step) => {
                  const active = creativeBuilderStep === step.key;
                  const complete = creativeBuilderStep > step.key;
                  const disabled = (step.key === 2 && !canAccessUploadStep) || (step.key === 3 && !canAccessPreviewStep);
                  return (
                    <button
                      key={step.key}
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        if (!disabled) setCreativeBuilderStep(step.key);
                      }}
                      className={[
                        "flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition",
                        active ? "border-blue-300 bg-blue-50" : "border-slate-200 bg-white",
                        disabled ? "cursor-not-allowed opacity-55" : "hover:bg-slate-50",
                      ].join(" ")}
                    >
                      <span className={["inline-flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold", active || complete ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-500"].join(" ")}>{step.key}</span>
                      <span className={["text-[13px] font-medium", active ? "text-blue-700" : "text-slate-600"].join(" ")}>{step.label}</span>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {creativeBuilderStep === 1 ? (
            <Card className="rounded-[22px] border border-slate-200">
              <CardHeader className="pb-3">
                <CardTitle>Select Creative Type</CardTitle>
                <CardDescription>Select the creative format to continue.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-2.5 md:grid-cols-3 xl:grid-cols-6">
                {supportedCreativeTypes.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      handleCreativeBuilderFieldChange("creativeType", type);
                      setCreativeBuilderStep(2);
                    }}
                    className={["rounded-xl border px-3 py-2.5 text-left transition", creativeBuilderForm.creativeType === type ? "border-blue-300 bg-blue-50" : "border-slate-200 bg-white hover:bg-slate-50"].join(" ")}
                  >
                    <div className="truncate text-[13px] font-semibold text-slate-900">{type}</div>
                  </button>
                ))}
              </CardContent>
            </Card>
          ) : null}

          {creativeBuilderStep === 2 ? (
            <Card className="rounded-[22px] border border-slate-200">
              <CardHeader className="pb-3">
                <CardTitle>Upload Files</CardTitle>
                <CardDescription>Upload files and complete the required creative details.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid gap-4 md:grid-cols-2">
                  <label className="space-y-2">
                      <div className="text-sm font-medium text-slate-700">Advertiser *</div>
                    <select
                      value={creativeBuilderForm.advertiser}
                      onChange={(event) => handleCreativeBuilderFieldChange("advertiser", event.target.value)}
                      className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none transition focus:border-blue-400"
                    >
                      {creativeAdvertiserOptions.map((option) => <option key={option} value={option}>{option}</option>)}
                    </select>
                  </label>
                  <label className="space-y-2">
                    <div className="text-sm font-medium text-slate-700">Creative Name</div>
                    <input
                      value={creativeBuilderForm.name}
                      onChange={(event) => handleCreativeBuilderFieldChange("name", event.target.value)}
                      placeholder="Enter creative name"
                      className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none transition focus:border-blue-400"
                    />
                  </label>
                </div>

                {isImageCreative ? (
                  <label className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-[22px] border border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center transition hover:border-blue-300 hover:bg-blue-50/40">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white text-slate-600 shadow-sm">
                      <Upload className="h-5 w-5" />
                    </span>
                    <div>
                        <div className="text-sm font-semibold text-slate-900">Upload image file *</div>
                      <div className="mt-1 text-xs text-slate-500">Supported formats: png, jpeg, jpg, gif</div>
                    </div>
                    <input type="file" accept=".png,.jpeg,.jpg,.gif,image/png,image/jpeg,image/gif" onChange={handleCreativeFileUpload} className="hidden" />
                  </label>
                ) : (
                  <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-5 text-sm text-slate-500">
                    Upload flow for <span className="font-semibold text-slate-700">{creativeBuilderForm.creativeType}</span> can be extended next. For now, the builder is ready for Image creatives first.
                  </div>
                )}

                {creativeBuilderForm.fileName || creativeBuilderForm.previewUrl ? (
                  <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
                    <div className="text-sm font-semibold text-slate-900">{creativeBuilderForm.fileName || "Uploaded image"}</div>
                    <div className="mt-1 text-xs text-slate-500">{creativeBuilderForm.fileType || "Uploaded file"}</div>
                  </div>
                ) : null}

                <div className="grid gap-4 md:grid-cols-2">
                  <label className="space-y-2">
                    <div className="text-sm font-medium text-slate-700">Dimension *</div>
                    <select
                      value={creativeBuilderForm.selectedDimension}
                      onChange={(event) => handleCreativeBuilderFieldChange("selectedDimension", event.target.value)}
                      className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none transition focus:border-blue-400"
                    >
                      {creativeDimensionOptions.map((option) => <option key={option} value={option}>{option}</option>)}
                    </select>
                  </label>
                  <label className="space-y-2">
                    <div className="text-sm font-medium text-slate-700">Click through URL *</div>
                    <input
                      value={creativeBuilderForm.clickThroughUrl}
                      onChange={(event) => handleCreativeBuilderFieldChange("clickThroughUrl", event.target.value)}
                      placeholder="https://example.com"
                      className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none transition focus:border-blue-400"
                    />
                  </label>
                </div>

                {creativeBuilderForm.selectedDimension === "Custom" ? (
                  <div className="grid gap-4 md:grid-cols-2">
                    <label className="space-y-2">
                      <div className="text-sm font-medium text-slate-700">Width</div>
                      <input
                        value={creativeBuilderForm.customWidth}
                        onChange={(event) => handleCreativeBuilderFieldChange("customWidth", event.target.value)}
                        placeholder="e.g. 300"
                        className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none transition focus:border-blue-400"
                      />
                    </label>
                    <label className="space-y-2">
                      <div className="text-sm font-medium text-slate-700">Height</div>
                      <input
                        value={creativeBuilderForm.customHeight}
                        onChange={(event) => handleCreativeBuilderFieldChange("customHeight", event.target.value)}
                        placeholder="e.g. 250"
                        className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none transition focus:border-blue-400"
                      />
                    </label>
                  </div>
                ) : null}

                <div className="flex flex-wrap items-center gap-3">
                  <Button variant="secondary" className="h-10 rounded-[18px] px-4 text-[14px]" onClick={() => setCreativeBuilderStep(1)}>Back</Button>
                  {uploadReady ? (
                    <Button className="h-10 rounded-[18px] px-4 text-[14px]" onClick={() => setCreativeBuilderStep(3)}>Continue to Preview</Button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="inline-flex h-10 cursor-not-allowed items-center rounded-[18px] bg-slate-300 px-4 text-[14px] font-medium text-white"
                    >
                      Continue to Preview
                    </button>
                  )}
                </div>
              </CardContent>
            </Card>
          ) : null}

          {creativeBuilderStep === 3 ? (
            <Card className="rounded-[22px] border border-slate-200">
              <CardHeader className="pb-3">
                <CardTitle>Preview</CardTitle>
                <CardDescription>Review the creative before saving.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-[22px] border border-slate-200 bg-slate-50 p-4">
                  {creativeBuilderForm.previewUrl ? (
                    <img src={creativeBuilderForm.previewUrl} alt={creativeBuilderForm.name || "Creative preview"} className="mx-auto max-h-[260px] rounded-xl object-contain" />
                  ) : (
                    <div className="flex h-[220px] items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white text-sm text-slate-400">
                      Preview will appear here after upload.
                    </div>
                  )}
                </div>

                <div className="space-y-3 rounded-[22px] border border-slate-200 bg-white p-4 text-sm">
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-slate-500">Advertiser</span>
                    <span className="text-right font-medium text-slate-900">{creativeBuilderForm.advertiser || "-"}</span>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-slate-500">Creative Type</span>
                    <span className="text-right font-medium text-slate-900">{creativeBuilderForm.creativeType}</span>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-slate-500">Creative Name</span>
                    <span className="text-right font-medium text-slate-900">{creativeBuilderForm.name || "-"}</span>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-slate-500">Dimension</span>
                    <span className="text-right font-medium text-slate-900">{effectiveDimension}</span>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-slate-500">Click through URL</span>
                    <span className="max-w-[220px] break-all text-right font-medium text-slate-900">{creativeBuilderForm.clickThroughUrl || "-"}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Button variant="secondary" className="h-10 rounded-[18px] px-4 text-[14px]" onClick={() => setCreativeBuilderStep(2)}>Back</Button>
                  <Button variant="secondary" className="h-10 rounded-[18px] px-4 text-[14px]" onClick={closeCreativeBuilder}>Abort</Button>
                  {previewReady ? (
                    <Button className="h-10 rounded-[18px] px-4 text-[14px]" onClick={saveCreativeBuilder}>{editingCreativeId ? "Update" : "Save Creative"}</Button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="inline-flex h-10 cursor-not-allowed items-center rounded-[18px] bg-slate-300 px-4 text-[14px] font-medium text-white"
                    >
                      {editingCreativeId ? "Update" : "Save Creative"}
                    </button>
                  )}
                </div>
              </CardContent>
            </Card>
          ) : null}
        </div>
      );
    }

    const pageIds = paginatedCreativeRows.map((row) => row.id);
    const allSelectedOnPage = pageIds.length > 0 && pageIds.every((id) => creativeSelection.includes(id));

    const syncDraftCreativeDatePicker = () => {
      syncDraftDateRange(
        {
          setDraftFilter: setDraftCreativeTimeFilter,
          setDraftStartDate: setDraftCreativeStartDate,
          setDraftEndDate: setDraftCreativeEndDate,
          setCalendarMonth: setCreativeCalendarMonth,
        },
        {
          appliedFilter: creativeTimeFilter,
          appliedDateRange: appliedCreativeDateRange,
          monthStartValue,
        },
      );
    };

    const handleSelectCreativeDatePreset = (option: CampaignDateRangeOption) => {
      selectDateRangePreset(
        {
          setDraftFilter: setDraftCreativeTimeFilter,
          setDraftStartDate: setDraftCreativeStartDate,
          setDraftEndDate: setDraftCreativeEndDate,
          setCalendarMonth: setCreativeCalendarMonth,
        },
        {
          option,
          getPresetDateRange,
          monthStartValue,
        },
      );
    };

    const handleCreativeCalendarSelect = (dateValue: string) => {
      selectCalendarDateRange(
        {
          setDraftFilter: setDraftCreativeTimeFilter,
          setDraftStartDate: setDraftCreativeStartDate,
          setDraftEndDate: setDraftCreativeEndDate,
        },
        {
          draftFilter: draftCreativeTimeFilter,
          draftStartDate: draftCreativeStartDate,
          draftEndDate: draftCreativeEndDate,
          dateValue,
        },
      );
    };

    const applyCreativeDateRange = () => {
      applyDraftDateRange(
        {
          setAppliedFilter: setCreativeTimeFilter,
          setAppliedDateRange: setAppliedCreativeDateRange,
          setDatePickerOpen: setCreativeDatePickerOpen,
        },
        {
          draftFilter: draftCreativeTimeFilter,
          draftStartDate: draftCreativeStartDate,
          draftEndDate: draftCreativeEndDate,
        },
      );
    };

    const calendarMonths = [creativeCalendarMonth, shiftMonth(creativeCalendarMonth, 1)];
    const compactCreativeDateLabel = appliedCreativeDateRange.start
      ? new Date(appliedCreativeDateRange.start).toLocaleDateString("en-US", { month: "short", year: "numeric" })
      : "Select";

    return (
      <div className="mx-auto w-full max-w-[1560px] space-y-5 px-6 md:px-10">
        {creativeToast ? (
          <div className="rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-medium text-blue-700">
            <div className="flex items-center justify-between gap-3">
              <span>{creativeToast}</span>
              <button onClick={() => setCreativeToast(null)} className="text-blue-500 transition hover:text-blue-700">
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : null}

        <div className="rounded-[18px] border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <Button className="h-10 w-fit rounded-xl px-4 text-[14px]" onClick={openCreativeBuilder}>New Creative</Button>
            <div className="text-[22px] font-bold text-slate-950">{filteredCreativeRows.length} Creatives</div>
            <span className="inline-flex h-8 items-center rounded-xl border border-emerald-200 bg-emerald-50 px-3 text-[13px] font-semibold text-emerald-700">
              {filteredCreativeRows.filter((row) => row.status === "Active").length} Active
            </span>
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-2.5 md:flex-row md:flex-nowrap md:items-center">
              <div className="relative min-w-0 md:w-[240px]">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={creativeSearchTerm}
                  onChange={(event) => {
                    setCreativeSearchTerm(event.target.value);
                    setCreativePage(1);
                  }}
                  placeholder="Search creative"
                  className="h-10 w-full rounded-[18px] border border-slate-200 bg-white pl-10 pr-3.5 text-[14px] text-slate-700 outline-none transition focus:border-blue-400"
                />
              </div>
              <SearchableSelect
                value={creativeTypeFilter}
                options={creativeTypeSearchableOptionsWithAll}
                onChange={(nextValue) => {
                  setCreativeTypeFilter(nextValue === "All" ? "" : nextValue);
                  setCreativePage(1);
                }}
                placeholder="Creative Type"
                searchPlaceholder="Search creative type"
                className="shrink-0 md:w-[180px]"
                triggerClassName="h-10 rounded-[18px] px-3.5 text-[14px] font-medium"
                dropdownClassName="z-50"
              />

              <div className="relative min-w-[150px] shrink-0 md:w-[150px]" ref={creativeMetricsRef}>
                <button
                  type="button"
                  onClick={() => {
                    setCreativeMetricsOpen((current) => !current);
                    setCreativeDatePickerOpen(false);
                  }}
                  className="inline-flex h-10 w-full items-center gap-2.5 rounded-[18px] border border-slate-200 bg-white px-3.5 text-left text-[14px] text-slate-700 outline-none transition hover:border-blue-300"
                >
                  <ListFilter className="h-4 w-4 text-slate-500" />
                  <div className="flex min-w-0 flex-1 items-center gap-2 self-center leading-none">
                    <div className="text-[14px] font-medium whitespace-nowrap text-slate-700">Columns</div>
                  </div>
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                </button>
                {creativeMetricsOpen ? (
                  <div className="absolute right-0 top-12 z-20 w-72 rounded-xl border border-slate-200 bg-white p-3 shadow-[0_18px_45px_rgba(15,23,42,0.18)]">
                    <div className="mb-2 text-[15px] font-semibold text-slate-700">Select Columns</div>
                    <div className="max-h-80 space-y-1 overflow-auto">
                      {creativeMetricsColumnOptions.map((column) => {
                        const selected = creativeVisibleColumns.includes(column.key);
                        return (
                          <label
                            key={column.key}
                            className={["flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-[14px] transition", selected ? "bg-blue-50 text-blue-700" : "text-slate-700 hover:bg-slate-50"].join(" ")}
                          >
                            <input
                              type="checkbox"
                              checked={selected}
                              onChange={() => toggleCreativeVisibleColumn(column.key)}
                              className="h-4 w-4 rounded border-slate-300 text-blue-600"
                            />
                            <span>{column.label}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ) : null}
              </div>
              <div className="relative min-w-[165px] shrink-0 md:w-[165px]" ref={creativeDatePickerRef}>
                <div className="flex h-10 items-center gap-2.5 rounded-[18px] border border-slate-200 bg-white px-3.5 text-[14px] text-slate-700 transition hover:border-blue-300">
                  <button
                    type="button"
                    onClick={() => {
                      if (!creativeDatePickerOpen) syncDraftCreativeDatePicker();
                      setCreativeDatePickerOpen((current) => !current);
                      setCreativeMetricsOpen(false);
                    }}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <CalendarRange className="h-4 w-4 text-slate-500" />
                    <div className="min-w-0 flex-1 truncate">
                      <span className="mr-1.5 text-[13px] font-medium text-slate-700">Date</span>
                      <span className="text-[13px] font-medium text-[#4663ff]">
                        {compactCreativeDateLabel}...
                      </span>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const resetRange = getPresetDateRange("Last 7 Days & Today");
                      setCreativeTimeFilter("Last 7 Days & Today");
                      setAppliedCreativeDateRange(resetRange);
                      setDraftCreativeTimeFilter("Last 7 Days & Today");
                      setDraftCreativeStartDate(resetRange.start);
                      setDraftCreativeEndDate(resetRange.end);
                      setCreativeDatePickerOpen(false);
                    }}
                    className="inline-flex h-6 w-6 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                {creativeDatePickerOpen ? (
                  <div className="absolute right-0 top-12 z-30 grid w-[520px] grid-cols-[136px_1fr] overflow-hidden rounded-[18px] border border-slate-200 bg-white shadow-[0_20px_44px_rgba(15,23,42,0.14)]">
                    <div className="border-r border-slate-200 bg-white p-2.5">
                      <div className="space-y-1">
                        {campaignDateRangeOptions.map((option) => (
                          <button
                            key={option}
                            type="button"
                            onClick={() => handleSelectCreativeDatePreset(option)}
                            className={["flex w-full items-center rounded-xl px-2.5 py-1.5 text-left text-[12px] transition", draftCreativeTimeFilter === option ? "bg-[#eef0ff] font-semibold text-[#4663ff]" : "text-slate-700 hover:bg-blue-50"].join(" ")}
                          >
                            {option}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex min-h-[320px] flex-col">
                      <div className="grid gap-2 border-b border-slate-200 p-3 md:grid-cols-2">
                        <label className="space-y-2">
                          <div className="text-sm font-medium text-slate-700">From</div>
                          <input
                            type="date"
                            value={draftCreativeStartDate}
                            onChange={(event) => {
                              setDraftCreativeStartDate(event.target.value);
                              setDraftCreativeTimeFilter("Custom range");
                            }}
                            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[14px] text-slate-700 outline-none transition focus:border-blue-400"
                          />
                        </label>
                        <label className="space-y-2">
                          <div className="text-sm font-medium text-slate-700">To</div>
                          <input
                            type="date"
                            value={draftCreativeEndDate}
                            onChange={(event) => {
                              setDraftCreativeEndDate(event.target.value);
                              setDraftCreativeTimeFilter("Custom range");
                            }}
                            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[14px] text-slate-700 outline-none transition focus:border-blue-400"
                          />
                        </label>
                      </div>
                      <div className="flex-1 p-3">
                        <div className="grid grid-cols-2 gap-2">
                          {calendarMonths.map((monthValue, monthIndex) => {
                            const monthDate = new Date(monthValue);
                            const monthLabel = monthDate.toLocaleDateString("en-US", { month: "long", year: "numeric" });
                            const monthDays = buildCalendarDays(monthValue);

                            return (
                              <div key={monthValue}>
                                <div className="mb-3 flex items-center justify-between">
                                  <button
                                    type="button"
                                    onClick={() => setCreativeCalendarMonth((current) => shiftMonth(current, -1))}
                                    className="inline-flex h-7 w-7 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                                  >
                                    {monthIndex === 0 ? <ChevronLeft className="h-5 w-5" /> : <span className="h-5 w-5" />}
                                  </button>
                                  <div className="text-[13px] font-medium text-slate-900">{monthLabel}</div>
                                  <button
                                    type="button"
                                    onClick={() => setCreativeCalendarMonth((current) => shiftMonth(current, 1))}
                                    className="inline-flex h-7 w-7 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                                  >
                                    {monthIndex === 1 ? <ChevronRight className="h-5 w-5" /> : <span className="h-5 w-5" />}
                                  </button>
                                </div>
                                <div className="grid grid-cols-7 gap-y-1.5 text-center text-[11px] text-slate-500">
                                  {["M", "T", "W", "T", "F", "S", "S"].map((day) => (
                                    <div key={`${monthValue}-${day}`} className="pb-2">{day}</div>
                                  ))}
                                  {monthDays.map((cell) => {
                                    const isStart = cell.value === draftCreativeStartDate;
                                    const isEnd = cell.value === draftCreativeEndDate;
                                    const isInRange = cell.value >= draftCreativeStartDate && cell.value <= draftCreativeEndDate;
                                    return (
                                      <button
                                        key={cell.value}
                                        type="button"
                                        onClick={() => handleCreativeCalendarSelect(cell.value)}
                                        className={[
                                          "mx-auto flex h-7 w-7 items-center justify-center rounded-full text-[12px] transition",
                                          cell.inMonth ? "text-slate-800" : "text-slate-300",
                                          isInRange && !isStart && !isEnd ? "bg-[#eef0ff]" : "",
                                          isStart || isEnd ? "border-2 border-[#4663ff] text-[#4663ff]" : "hover:bg-slate-100",
                                        ].join(" ")}
                                      >
                                        {cell.day}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                      <div className="flex items-center justify-end gap-2 border-t border-slate-200 p-3">
                        <button
                          type="button"
                          onClick={() => {
                            syncDraftCreativeDatePicker();
                            setCreativeDatePickerOpen(false);
                          }}
                          className="inline-flex h-9 items-center rounded-xl px-4 text-[13px] font-medium text-slate-600 transition hover:bg-slate-100"
                        >
                          Cancel
                        </button>
                        <Button className="h-9 rounded-xl px-4 text-[13px]" onClick={applyCreativeDateRange}>Apply</Button>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
              <Button variant="secondary" className="inline-flex h-10 shrink-0 min-w-[44px] items-center justify-center gap-2 rounded-[18px] px-3.5 text-[14px] md:w-[108px]">
                <Download className="h-4 w-4" />
                <span className="hidden md:inline">Export</span>
              </Button>
              <select
                value={creativeStatusFilter}
                onChange={(event) => {
                  setCreativeStatusFilter(event.target.value);
                  setCreativePage(1);
                }}
                className="h-10 min-w-0 shrink-0 rounded-[18px] border border-slate-200 bg-white px-3.5 text-[14px] font-medium text-slate-700 outline-none transition focus:border-blue-400 md:w-[145px]"
              >
                <option>All status</option>
                <option>Active</option>
                <option>Paused</option>
                <option>Completed</option>
                <option>Draft</option>
              </select>
          </div>
        </div>

        {creativeSelection.length ? (
          <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm">
            <span className="font-semibold text-blue-800">{creativeSelection.length} selected</span>
            <span className="text-slate-300">|</span>
            <button onClick={() => requestCreativeAction(creativeSelection, "pause")} className="font-medium text-blue-700 underline-offset-2 hover:underline">Pause</button>
            <button onClick={() => requestCreativeAction(creativeSelection, "activate")} className="font-medium text-blue-700 underline-offset-2 hover:underline">Activate</button>
            <button onClick={() => requestCreativeAction(creativeSelection, "delete")} className="font-medium text-red-600 underline-offset-2 hover:underline">Delete</button>
            <button onClick={() => setCreativeSelection([])} className="ml-auto text-slate-400 transition hover:text-slate-600">
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : null}

        <Card className="overflow-hidden rounded-[22px]">
          <div className="border-b border-slate-200 bg-slate-50 px-4 py-4">
            <div className="grid gap-4 text-[14px] font-semibold text-slate-600" style={{ gridTemplateColumns: creativeTableGridTemplate }}>
              <div>
                <input type="checkbox" checked={allSelectedOnPage} onChange={toggleSelectAllCreativesOnPage} className="h-4 w-4 rounded border-slate-300 text-blue-600" />
              </div>
              {visibleCreativeColumnConfigs.map((column) => (
                <div key={column.key}>
                  {column.sortKey ? renderCreativeSortHeader(column.label, column.sortKey) : column.label}
                </div>
              ))}
            </div>
          </div>
          <div>
            {paginatedCreativeRows.length ? paginatedCreativeRows.map((row) => {
              const isSelected = creativeSelection.includes(row.id);
              return (
                <div key={row.id} className={["grid gap-4 border-b border-slate-200 px-4 py-3.5 transition last:border-b-0", isSelected ? "bg-blue-50/70" : "bg-white hover:bg-blue-50/80"].join(" ")} style={{ gridTemplateColumns: creativeTableGridTemplate }}>
                  <div className="flex items-start pt-1">
                    <input type="checkbox" checked={isSelected} onChange={() => toggleCreativeSelection(row.id)} className="h-4 w-4 rounded border-slate-300 text-blue-600" />
                  </div>
                  {visibleCreativeColumnConfigs.map((column) => (
                    <div key={`${row.id}-${column.key}`} className="self-center">
                      {renderCreativeCell(row, column.key)}
                    </div>
                  ))}
                </div>
              );
            }) : (
              <div className="px-4 py-12 text-center text-sm text-slate-500">No creatives match the current search and advertiser selection.</div>
            )}
          </div>
          <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-[13px] font-medium text-slate-500">
              {sortedCreativeRows.length ? `Showing ${(normalizedCreativePage - 1) * creativePageSize + 1}-${Math.min(normalizedCreativePage * creativePageSize, sortedCreativeRows.length)} of ${sortedCreativeRows.length} creatives` : "Showing 0 creatives"}
            </div>
            <div className="flex items-center gap-3 self-end">
              <select
                value={creativePageSize}
                onChange={(event) => {
                  setCreativePageSize(Number(event.target.value));
                  setCreativePage(1);
                }}
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>
              <button
                onClick={() => setCreativePage((current) => Math.max(1, current - 1))}
                disabled={normalizedCreativePage === 1}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="text-[13px] font-medium text-slate-700">{normalizedCreativePage} / {creativeTotalPages}</div>
              <button
                onClick={() => setCreativePage((current) => Math.min(creativeTotalPages, current + 1))}
                disabled={normalizedCreativePage === creativeTotalPages}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </Card>

        {creativeActionIntent ? (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-sm">
            <div className="w-full max-w-[460px] rounded-[24px] border border-slate-200 bg-white p-6 shadow-[0_24px_80px_rgba(15,23,42,0.22)]">
              <h3 className="text-[20px] font-semibold tracking-tight text-slate-950">Confirm Action</h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                {creativeActionIntent.action === "delete"
                  ? `Delete ${creativeActionIntent.creativeIds.length > 1 ? `${creativeActionIntent.creativeIds.length} creatives` : creativeActionIntent.creativeNames[0]}? This action cannot be undone.`
                  : creativeActionIntent.action === "activate"
                    ? `Activate ${creativeActionIntent.creativeIds.length > 1 ? `${creativeActionIntent.creativeIds.length} creatives` : creativeActionIntent.creativeNames[0]}?`
                    : `Pause ${creativeActionIntent.creativeIds.length > 1 ? `${creativeActionIntent.creativeIds.length} creatives` : creativeActionIntent.creativeNames[0]}?`}
              </p>
              <div className="mt-6 flex items-center justify-end gap-3">
                <button type="button" onClick={() => setCreativeActionIntent(null)} className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-4 text-[13px] font-medium text-slate-700 transition hover:bg-slate-50">Cancel</button>
                <button
                  type="button"
                  onClick={confirmCreativeAction}
                  className={[
                    "inline-flex h-9 items-center rounded-lg px-4 text-[13px] font-semibold text-white transition",
                    creativeActionIntent.action === "delete"
                      ? "bg-red-600 hover:bg-red-700"
                      : creativeActionIntent.action === "pause"
                        ? "bg-amber-600 hover:bg-amber-700"
                        : "bg-emerald-600 hover:bg-emerald-700",
                  ].join(" ")}
                >
                  {creativeActionIntent.action === "delete" ? "Delete" : creativeActionIntent.action === "activate" ? "Activate" : "Pause"}
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    );
  };

  const renderReports = () => {
    const reportReady = reportCampaignSelection.length > 0;
    const { reportStep1Done, reportStep2Done, reportStep3Done, reportStep4Unlocked } = buildReportProgressState({
      reportAdvertiser,
      reportCampaignSelection,
      reportDateFilter,
    });
    const reportSummaryText = buildReportSummaryText({
      reportAdvertiser,
      selectedReportCampaignRows,
      reportDateFilter,
    });
    const {
      totalSpend,
      totalImpressions,
      totalClicks,
      avgCtr,
      avgWinRate,
      conversions,
      cvr,
      ecpm,
      cpc,
      cpa,
      bidRequests,
      bidResponses,
      monthlySeries,
      dailySeries,
      creativeDimensionRows,
    } = buildReportAggregateMetrics({
      selectedReportCampaignRows,
      reportCreativeRows,
      appliedReportDateRange,
    });

    const platformRows = [
      { label: "CTV", spend: totalSpend * 0.28, impressions: totalImpressions * 0.24, ctr: avgCtr * 0.84 },
      { label: "Mobile App", spend: totalSpend * 0.34, impressions: totalImpressions * 0.36, ctr: avgCtr * 1.22 },
      { label: "Desktop Web", spend: totalSpend * 0.21, impressions: totalImpressions * 0.2, ctr: avgCtr * 0.93 },
      { label: "Mobile Web", spend: totalSpend * 0.17, impressions: totalImpressions * 0.2, ctr: avgCtr * 1.06 },
    ].map((row) => ({ ...row, spend: Math.round(row.spend), impressions: Math.round(row.impressions), ctr: Number(row.ctr.toFixed(2)) }));

    const mediumRows = [
      { label: "Banner", spend: totalSpend * 0.22, impressions: totalImpressions * 0.24, ctr: avgCtr * 1.04 },
      { label: "Video", spend: totalSpend * 0.31, impressions: totalImpressions * 0.27, ctr: avgCtr * 0.82 },
      { label: "Native", spend: totalSpend * 0.19, impressions: totalImpressions * 0.17, ctr: avgCtr * 1.21 },
      { label: "Interstitial", spend: totalSpend * 0.16, impressions: totalImpressions * 0.18, ctr: avgCtr * 0.91 },
      { label: "Audio", spend: totalSpend * 0.12, impressions: totalImpressions * 0.14, ctr: avgCtr * 0.58 },
    ].map((row) => ({ ...row, spend: Math.round(row.spend), impressions: Math.round(row.impressions), ctr: Number(row.ctr.toFixed(2)) }));

    const osRows = [
      { label: "iOS", spend: totalSpend * 0.37, impressions: totalImpressions * 0.34, ctr: avgCtr * 1.07 },
      { label: "Android", spend: totalSpend * 0.43, impressions: totalImpressions * 0.47, ctr: avgCtr * 0.96 },
      { label: "Windows", spend: totalSpend * 0.12, impressions: totalImpressions * 0.11, ctr: avgCtr * 0.88 },
      { label: "tvOS", spend: totalSpend * 0.08, impressions: totalImpressions * 0.08, ctr: avgCtr * 0.65 },
    ].map((row) => ({ ...row, spend: Math.round(row.spend), impressions: Math.round(row.impressions), ctr: Number(row.ctr.toFixed(2)) }));

    const exchangeRows = [
      { label: "Google AdX", spend: totalSpend * 0.29, winRate: avgWinRate + 3.2, requests: bidRequests * 0.26 },
      { label: "Xandr", spend: totalSpend * 0.18, winRate: avgWinRate - 1.4, requests: bidRequests * 0.17 },
      { label: "PubMatic", spend: totalSpend * 0.17, winRate: avgWinRate + 1.1, requests: bidRequests * 0.18 },
      { label: "Magnite", spend: totalSpend * 0.21, winRate: avgWinRate + 0.3, requests: bidRequests * 0.22 },
      { label: "OpenX", spend: totalSpend * 0.15, winRate: avgWinRate - 0.6, requests: bidRequests * 0.17 },
    ].map((row) => ({ ...row, spend: Math.round(row.spend), requests: Math.round(row.requests), winRate: Number(row.winRate.toFixed(1)) }));

    const creativeTypeRows = [
      { label: "Image", spend: Math.round(totalSpend * 0.25) },
      { label: "Native", spend: Math.round(totalSpend * 0.18) },
      { label: "HTML5", spend: Math.round(totalSpend * 0.12) },
      { label: "Video and Audio", spend: Math.round(totalSpend * 0.29) },
      { label: "Category based", spend: Math.round(totalSpend * 0.16) },
    ];
    const creativeCategoryRows = [
      { label: "Brand", spend: Math.round(totalSpend * 0.33) },
      { label: "Performance", spend: Math.round(totalSpend * 0.29) },
      { label: "Retargeting", spend: Math.round(totalSpend * 0.21) },
      { label: "Awareness", spend: Math.round(totalSpend * 0.17) },
    ];

    const syncDraftReportDatePicker = () => {
      syncDraftReportDateState(
        {
          setDraftReportDateFilter,
          setDraftReportStartDate,
          setDraftReportEndDate,
          setReportCalendarMonth,
        },
        {
          reportDateFilter,
          appliedReportDateRange,
          monthStartValue,
        },
      );
    };
    const handleSelectReportDatePreset = (option: CampaignDateRangeOption) => {
      selectReportDatePreset(
        {
          setDraftReportDateFilter,
          setDraftReportStartDate,
          setDraftReportEndDate,
          setReportCalendarMonth,
        },
        {
          option,
          getPresetDateRange,
          monthStartValue,
        },
      );
    };
    const handleReportCalendarSelect = (dateValue: string) => {
      selectReportCalendarDate(
        {
          setDraftReportDateFilter,
          setDraftReportStartDate,
          setDraftReportEndDate,
        },
        {
          draftReportDateFilter,
          draftReportStartDate,
          draftReportEndDate,
          dateValue,
        },
      );
    };
    const applyReportDateRange = () => {
      applyDraftReportDateRange(
        {
          setReportDateFilter,
          setAppliedReportDateRange,
          setReportDatePickerOpen,
        },
        {
          draftReportDateFilter,
          draftReportStartDate,
          draftReportEndDate,
        },
      );
    };
    const reportCalendarMonths = [reportCalendarMonth, shiftMonth(reportCalendarMonth, 1)];

    const renderUnifiedTable = (rows: Array<Record<string, string | number>>, columns: string[]) => (
      <UnifiedReportTable rows={rows} columns={columns} formatMoney={formatMoney} formatCompact={formatCompact} />
    );

    const renderReportContent = () => {
      if (activeReportTab === "spendMonth") {
        return (
          <ReportSpendMonthTab
            monthlySeries={monthlySeries}
            avgWinRate={avgWinRate}
            avgCtr={avgCtr}
            cvr={cvr}
            formatMoney={formatMoney}
            renderUnifiedTable={renderUnifiedTable}
          />
        );
      }
      if (activeReportTab === "spendDate") {
        return (
          <ReportSpendDateTab
            dailySeries={dailySeries}
            reportDailyMetricView={reportDailyMetricView}
            setReportDailyMetricView={setReportDailyMetricView}
            formatMoney={formatMoney}
            formatCompact={formatCompact}
            renderUnifiedTable={renderUnifiedTable}
          />
        );
      }
      if (activeReportTab === "spendPlatform") {
        return (
          <ReportSpendPlatformTab
            totalSpend={totalSpend}
            totalImpressions={totalImpressions}
            totalClicks={totalClicks}
            formatMoney={formatMoney}
            renderUnifiedTable={renderUnifiedTable}
          />
        );
      }
      if (activeReportTab === "spendMedium") {
        return (
          <ReportSpendMediumTab
            totalSpend={totalSpend}
            totalImpressions={totalImpressions}
            totalClicks={totalClicks}
            formatMoney={formatMoney}
            formatCompact={formatCompact}
            renderUnifiedTable={renderUnifiedTable}
          />
        );
      }
      if (activeReportTab === "spendOs") {
        return <ReportSpendOsTab formatMoney={formatMoney} renderUnifiedTable={renderUnifiedTable} />;
      }
      if (activeReportTab === "spendExchange") {
        return <ReportSpendExchangeTab formatMoney={formatMoney} renderUnifiedTable={renderUnifiedTable} />;
      }
      if (activeReportTab === "creative") {
        return <ReportCreativeOverviewTab reportCreativeRows={reportCreativeRows} formatMoney={formatMoney} renderUnifiedTable={renderUnifiedTable} />;
      }
      if (activeReportTab === "creativeDimension") {
        return <ReportCreativeDimensionTab formatMoney={formatMoney} renderUnifiedTable={renderUnifiedTable} />;
      }
      if (activeReportTab === "creativeCategory") {
        return <ReportCreativeCategoryTab formatMoney={formatMoney} formatCompact={formatCompact} />;
      }
      if (activeReportTab === "creativeVideo") {
        return <ReportCreativeVideoTab formatMoney={formatMoney} formatCompact={formatCompact} renderUnifiedTable={renderUnifiedTable} />;
      }
      if (activeReportTab === "creativeAudio") {
        return <ReportCreativeAudioTab formatMoney={formatMoney} renderUnifiedTable={renderUnifiedTable} />;
      }
      if (activeReportTab === "performanceDate") {
        return <ReportPerformanceDateTab dailySeries={dailySeries} renderUnifiedTable={renderUnifiedTable} />;
      }

      const sourceRows = activeReportTab === "creativeType" ? creativeTypeRows : null;
      if (sourceRows) {
        return <ReportSegmentTab title={unifiedReportTabs.find((tab) => tab.key === activeReportTab)?.label ?? "Segment Report"} rows={sourceRows} formatMoney={formatMoney} renderUnifiedTable={renderUnifiedTable} />;
      }

      return (
        <ReportCreativeCardsTab
          reportCreativeRows={reportCreativeRows}
          totalSpend={totalSpend}
          formatMoney={formatMoney}
          title={unifiedReportTabs.find((tab) => tab.key === activeReportTab)?.label ?? "Creative Report"}
          renderUnifiedTable={renderUnifiedTable}
        />
      );
    };

    if (reportsMode === "landing") {
      return (
        <ReportsLandingView
          advertiserSearchableOptions={advertiserSearchableOptionsWithAll}
          globalAdvertiser={globalAdvertiser}
          reportStep1Done={reportStep1Done}
          reportStep2Done={reportStep2Done}
          reportStep3Done={reportStep3Done}
          reportStep4Unlocked={reportStep4Unlocked}
          reportAdvertiser={reportAdvertiser}
          setReportAdvertiser={setReportAdvertiser}
          setReportAdvertiserQuery={setReportAdvertiserQuery}
          setReportCampaignSelection={setReportCampaignSelection}
          setReportCampaignStatusFilter={setReportCampaignStatusFilter}
          campaignRowsState={scopedCampaignRowsState}
          reportCampaignSelection={reportCampaignSelection}
          reportCampaignRows={reportCampaignRows}
          visibleReportCampaignRows={visibleReportCampaignRows}
          campaignStatusClasses={campaignStatusClasses}
          formatMoney={formatMoney}
          reportDateFilter={reportDateFilter}
          campaignDateRangeOptions={campaignDateRangeOptions}
          handleSelectReportDatePreset={handleSelectReportDatePreset}
          applyReportDateRange={applyReportDateRange}
          toggleCustomReportDatePicker={toggleCustomReportDatePicker}
          syncDraftReportDatePicker={syncDraftReportDatePicker}
          setDraftReportDateFilter={setDraftReportDateFilter}
          setReportDatePickerOpen={setReportDatePickerOpen}
          reportDatePickerOpen={reportDatePickerOpen}
          draftReportDateFilter={draftReportDateFilter}
          draftReportStartDate={draftReportStartDate}
          draftReportEndDate={draftReportEndDate}
          setDraftReportStartDate={setDraftReportStartDate}
          setDraftReportEndDate={setDraftReportEndDate}
          reportTypeSections={reportTypeSections}
          openReportTypeCard={openReportTypeCard}
          setSelectedReportType={setSelectedReportType}
          setReportsMode={setReportsMode}
          setActiveReportTab={setActiveReportTab}
          reportSummaryText={reportSummaryText}
          updateReportAdvertiserSelection={updateReportAdvertiserSelection}
        />
      );
    }

    return (
      <ReportsDetailView
        setReportsMode={setReportsMode}
        reportAdvertiser={reportAdvertiser}
        unifiedReportTabs={unifiedReportTabs}
        activeReportTab={activeReportTab}
        selectedReportCampaignRows={selectedReportCampaignRows}
        formatWidgetTriggerDateLabel={formatWidgetTriggerDateLabel}
        appliedReportDateRange={appliedReportDateRange}
        advertiserSearchableOptions={advertiserSearchableOptionsWithAll}
        globalAdvertiser={globalAdvertiser}
        updateReportAdvertiserSelection={updateReportAdvertiserSelection}
        setReportAdvertiser={setReportAdvertiser}
        setReportAdvertiserQuery={setReportAdvertiserQuery}
        setReportCampaignSelection={setReportCampaignSelection}
        campaignRowsState={scopedCampaignRowsState}
        reportCampaignRows={reportCampaignRows}
        reportChartsCollapsed={reportChartsCollapsed}
        setReportChartsCollapsed={setReportChartsCollapsed}
        toggleCustomReportDatePicker={toggleCustomReportDatePicker}
        syncDraftReportDatePicker={syncDraftReportDatePicker}
        setDraftReportDateFilter={setDraftReportDateFilter}
        setReportDatePickerOpen={setReportDatePickerOpen}
        reportDatePickerOpen={reportDatePickerOpen}
        draftReportStartDate={draftReportStartDate}
        draftReportEndDate={draftReportEndDate}
        setDraftReportStartDate={setDraftReportStartDate}
        setDraftReportEndDate={setDraftReportEndDate}
        applyReportDateRange={applyReportDateRange}
        setActiveReportTab={setActiveReportTab}
        totalSpend={totalSpend}
        totalImpressions={totalImpressions}
        totalClicks={totalClicks}
        avgCtr={avgCtr}
        ecpm={ecpm}
        avgWinRate={avgWinRate}
        conversions={conversions}
        cvr={cvr}
        cpc={cpc}
        cpa={cpa}
        bidRequests={bidRequests}
        bidResponses={bidResponses}
        formatMoney={formatMoney}
        formatCompact={formatCompact}
        reportReady={reportReady}
        renderUnifiedTable={renderUnifiedTable}
        renderReportContent={renderReportContent}
        updateReportCampaignSelection={updateReportCampaignSelection}
      />
    );
  };

  const renderAdvertisers = () => (
    <AdvertisersPage
      advertiserToast={advertiserToast}
      setAdvertiserToast={setAdvertiserToast}
      sortedAdvertiserRows={sortedAdvertiserRows}
      openCreateAdvertiserModal={openCreateAdvertiserModal}
      advertiserSearchTerm={advertiserSearchTerm}
      setAdvertiserSearchTerm={setAdvertiserSearchTerm}
      setAdvertiserPage={setAdvertiserPage}
      advertiserStatusFilter={advertiserStatusFilter}
      setAdvertiserStatusFilter={setAdvertiserStatusFilter}
      advertiserSelection={advertiserSelection}
      requestAdvertiserBulkAction={requestAdvertiserBulkAction}
      setAdvertiserSelection={setAdvertiserSelection}
      paginatedAdvertiserRows={paginatedAdvertiserRows}
      renderAdvertiserSortHeader={renderAdvertiserSortHeader}
      advertiserCampaignCountMap={advertiserCampaignCountMap}
      formatMoney={formatMoney}
      viewAdvertiserCampaigns={viewAdvertiserCampaigns}
      advertiserStatusClasses={advertiserStatusClasses}
      advertiserStatusLabel={advertiserStatusLabel}
      openEditAdvertiserModal={openEditAdvertiserModal}
      requestAdvertiserAction={requestAdvertiserAction}
      normalizedAdvertiserPage={normalizedAdvertiserPage}
      advertiserPageSize={advertiserPageSize}
      setAdvertiserPageSize={setAdvertiserPageSize}
      advertiserTotalPages={advertiserTotalPages}
      advertiserActionIntent={advertiserActionIntent}
      setAdvertiserActionIntent={setAdvertiserActionIntent}
      confirmAdvertiserAction={confirmAdvertiserAction}
      advertiserModalOpen={advertiserModalOpen}
      advertiserModalMode={advertiserModalMode}
      closeAdvertiserModal={closeAdvertiserModal}
      advertiserForm={advertiserForm}
      handleAdvertiserFormChange={handleAdvertiserFormChange}
      advertiserFormErrors={advertiserFormErrors}
      handleSaveAdvertiser={handleSaveAdvertiser}
    />
  );

  const toggleDashboardKpi = (metricKey: KpiMetricKey) => {
    setSelectedKpiKeys((current) => {
      if (current.includes(metricKey)) return current.filter((item) => item !== metricKey);
      if (current.length >= 10) return current;
      return [...current, metricKey];
    });
  };

  const updateDashboardStudioConfig = (
    moduleKey: DashboardStudioModuleKey,
    patch: Partial<DashboardStudioConfig[DashboardStudioModuleKey]>,
  ) => {
    setDashboardStudioConfig((current) => ({
      ...current,
      [moduleKey]: {
        ...current[moduleKey],
        ...patch,
      },
    }));
  };

  const toggleDashboardStudioMetric = (moduleKey: DashboardStudioModuleKey, metric: string) => {
    setDashboardStudioConfig((current) => {
      const moduleConfig = current[moduleKey];
      const selectedMetrics = moduleConfig.selectedMetrics;
      const isSelected = selectedMetrics.includes(metric);

      if (isSelected && selectedMetrics.length === 1) return current;
      if (!isSelected && selectedMetrics.length >= 3) return current;

      return {
        ...current,
        [moduleKey]: {
          ...moduleConfig,
          selectedMetrics: isSelected
            ? selectedMetrics.filter((item) => item !== metric)
            : [...selectedMetrics, metric],
        },
      };
    });
  };

  const dashboardStudioMetricColors = ["#2563EB", "#06B6D4", "#7C3AED", "#F97316", "#059669"];
  const getDashboardStudioMetricColor = (index: number) => dashboardStudioMetricColors[index % dashboardStudioMetricColors.length];
  const dashboardStudioFunnelMetrics = ["Bid Requests", "Eligible Requests", "Bid Responses", "Wins", "Impressions", "Clicks", "Conversions"];

  const getDashboardStudioGraphOptions = (moduleKey: DashboardStudioModuleKey) => {
    if (moduleKey === "biddingAuction") {
      return [
        { value: "funnel" as DashboardStudioGraphType, label: "Auction Funnel Graph" },
        { value: "line" as DashboardStudioGraphType, label: "Line Trend" },
        { value: "area" as DashboardStudioGraphType, label: "Area Trend" },
        { value: "horizontal" as DashboardStudioGraphType, label: "Horizontal Bars" },
      ];
    }

    return [
      { value: "line" as DashboardStudioGraphType, label: "Line Trend" },
      { value: "area" as DashboardStudioGraphType, label: "Area Trend" },
      { value: "bar" as DashboardStudioGraphType, label: "Vertical Bars" },
      { value: "horizontal" as DashboardStudioGraphType, label: "Horizontal Bars" },
    ];
  };

  const updateDashboardStudioGraphType = (moduleKey: DashboardStudioModuleKey, graphType: DashboardStudioGraphType) => {
    setDashboardStudioConfig((current) => {
      const currentConfig = current[moduleKey];
      const selectedMetrics = moduleKey === "biddingAuction" && graphType === "funnel"
        ? dashboardStudioFunnelMetrics
        : currentConfig.selectedMetrics.length > 3
          ? currentConfig.selectedMetrics.slice(0, 2)
          : currentConfig.selectedMetrics.slice(0, 3);

      return {
        ...current,
        [moduleKey]: {
          ...currentConfig,
          graphType,
          selectedMetrics: selectedMetrics.length ? selectedMetrics : currentConfig.selectedMetrics,
        },
      };
    });
  };

  const setDashboardStudioMetricAtIndex = (moduleKey: DashboardStudioModuleKey, index: number, metric: string) => {
    if (metric === "__none__") {
      setDashboardStudioConfig((current) => {
        const selectedMetrics = current[moduleKey].selectedMetrics.filter((_, itemIndex) => itemIndex !== index);
        return {
          ...current,
          [moduleKey]: {
            ...current[moduleKey],
            selectedMetrics: selectedMetrics.length ? selectedMetrics : current[moduleKey].selectedMetrics,
          },
        };
      });
      return;
    }

    setDashboardStudioConfig((current) => {
      const selectedMetrics = [...current[moduleKey].selectedMetrics];
      if (selectedMetrics.includes(metric) && selectedMetrics[index] !== metric) return current;
      selectedMetrics[index] = metric;
      const compact = selectedMetrics.filter(Boolean).slice(0, 3);
      return {
        ...current,
        [moduleKey]: {
          ...current[moduleKey],
          selectedMetrics: compact,
        },
      };
    });
  };

  const addDashboardStudioMetricSlot = (moduleKey: DashboardStudioModuleKey) => {
    setDashboardStudioConfig((current) => {
      const moduleConfig = current[moduleKey];
      if (moduleConfig.selectedMetrics.length >= 3 || (moduleKey === "biddingAuction" && moduleConfig.graphType === "funnel")) return current;
      const moduleMeta = DASHBOARD_STUDIO_MODULES.find((item) => item.key === moduleKey);
      const nextMetric = moduleMeta?.metrics.find((metric) => !moduleConfig.selectedMetrics.includes(metric));
      if (!nextMetric) return current;
      return {
        ...current,
        [moduleKey]: {
          ...moduleConfig,
          selectedMetrics: [...moduleConfig.selectedMetrics, nextMetric],
        },
      };
    });
  };

  const removeDashboardStudioMetricSlot = (moduleKey: DashboardStudioModuleKey, index: number) => {
    setDashboardStudioConfig((current) => {
      const moduleConfig = current[moduleKey];
      if (moduleConfig.selectedMetrics.length <= 1) return current;
      return {
        ...current,
        [moduleKey]: {
          ...moduleConfig,
          selectedMetrics: moduleConfig.selectedMetrics.filter((_, itemIndex) => itemIndex !== index),
        },
      };
    });
  };

  const renderDashboardStudioCartesianChart = (
    data: Array<Record<string, string | number>>,
    selectedMetrics: string[],
    metricMap: Record<string, string>,
    graphType: DashboardStudioGraphType,
    options?: { yAxisWidth?: number },
  ) => {
    const metrics = selectedMetrics.filter((metric) => metricMap[metric]);
    if (!metrics.length) return null;

    if (graphType === "horizontal") {
      return (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: 16, right: 8, top: 10, bottom: 0 }}>
            <CartesianGrid stroke="#E5E7EB" horizontal={false} strokeDasharray="3 3" />
            <XAxis type="number" tickLine={false} axisLine={false} tick={{ fill: "#64748B", fontSize: 12 }} />
            <YAxis dataKey="name" type="category" tickLine={false} axisLine={false} tick={{ fill: "#64748B", fontSize: 12 }} width={options?.yAxisWidth ?? 96} />
            <Tooltip contentStyle={{ borderRadius: 14, borderColor: "#E5E7EB" }} />
            {metrics.map((metric, index) => <Bar key={metric} dataKey={metricMap[metric]} fill={getDashboardStudioMetricColor(index)} radius={[0, 6, 6, 0]} />)}
          </BarChart>
        </ResponsiveContainer>
      );
    }

    if (graphType === "bar") {
      return (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ left: 0, right: 8, top: 10, bottom: 0 }}>
            <CartesianGrid stroke="#E5E7EB" vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: "#64748B", fontSize: 12 }} />
            <YAxis tickLine={false} axisLine={false} tick={{ fill: "#64748B", fontSize: 12 }} />
            <Tooltip contentStyle={{ borderRadius: 14, borderColor: "#E5E7EB" }} />
            {metrics.map((metric, index) => <Bar key={metric} dataKey={metricMap[metric]} fill={getDashboardStudioMetricColor(index)} radius={[6, 6, 0, 0]} />)}
          </BarChart>
        </ResponsiveContainer>
      );
    }

    if (graphType === "area") {
      return (
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ left: 0, right: 8, top: 10, bottom: 0 }}>
            <CartesianGrid stroke="#E5E7EB" vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: "#64748B", fontSize: 12 }} />
            <YAxis tickLine={false} axisLine={false} tick={{ fill: "#64748B", fontSize: 12 }} />
            <Tooltip contentStyle={{ borderRadius: 14, borderColor: "#E5E7EB" }} />
            {metrics.map((metric, index) => (
              <Area key={metric} type="monotone" dataKey={metricMap[metric]} stroke={getDashboardStudioMetricColor(index)} fill={getDashboardStudioMetricColor(index)} fillOpacity={0.12} strokeWidth={2.5} />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      );
    }

    return (
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ left: 0, right: 8, top: 10, bottom: 0 }}>
          <CartesianGrid stroke="#E5E7EB" vertical={false} strokeDasharray="3 3" />
          <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: "#64748B", fontSize: 12 }} />
          <YAxis tickLine={false} axisLine={false} tick={{ fill: "#64748B", fontSize: 12 }} />
          <Tooltip contentStyle={{ borderRadius: 14, borderColor: "#E5E7EB" }} />
          {metrics.map((metric, index) => <Line key={metric} type="monotone" dataKey={metricMap[metric]} stroke={getDashboardStudioMetricColor(index)} strokeWidth={2.5} dot={false} />)}
        </LineChart>
      </ResponsiveContainer>
    );
  };

  const getTargetingInsightRanking = (metric: string) => {
    if (metric === "Device Performance") {
      return scopedDevices.map((device) => ({ name: device.name, value: Number(device.ctr.toFixed(2)), helper: `${formatCompact(device.impressions)} impr` }));
    }
    if (metric === "OS Performance") {
      return [
        { name: "Android", value: 2.18, helper: "6.9M impr" },
        { name: "iOS", value: 2.44, helper: "4.2M impr" },
        { name: "Windows", value: 1.72, helper: "1.8M impr" },
        { name: "macOS", value: 1.94, helper: "1.5M impr" },
      ];
    }
    if (metric === "Browser Performance") {
      return [
        { name: "Chrome", value: 2.22, helper: "8.4M impr" },
        { name: "Safari", value: 2.31, helper: "4.2M impr" },
        { name: "Edge", value: 1.88, helper: "1.6M impr" },
        { name: "Firefox", value: 1.76, helper: "1.2M impr" },
      ];
    }
    if (metric === "App / Site Performance") {
      return scopedSites.map((site) => ({ name: site.name.replace(/\..*/, ""), value: Number(site.score.toFixed(1)), helper: `${formatCompact(site.impressions)} impr` }));
    }
    if (metric === "Ad Format Performance") {
      return scopedCreatives.map((creative) => ({ name: creative.format, value: Number(creative.ctr.toFixed(2)), helper: `${formatCompact(creative.impressions)} impr` }));
    }
    if (metric === "Audience Segment Performance") {
      return [
        { name: "Retarget", value: 2.74, helper: "High CVR" },
        { name: "Lookalike", value: 2.56, helper: "Scaled" },
        { name: "Intent", value: 2.21, helper: "Mid funnel" },
        { name: "Contextual", value: 1.92, helper: "Reach" },
      ];
    }
    return scopedGeos.map((geo) => ({ name: geo.country.split(" ")[0], value: Number(geo.winRate.toFixed(1)), helper: `${formatCompact(geo.impressions)} impr` }));
  };

  const getDashboardStudioMetricSnapshot = (moduleKey: DashboardStudioModuleKey, metric: string) => {
    switch (moduleKey) {
      case "campaignPerformance": {
        if (metric === "Spend") return formatMoney(topCampaigns.reduce((sum, row) => sum + row.spend, 0));
        if (metric === "Impressions") return formatCompact(topCampaigns.reduce((sum, row) => sum + row.impressions, 0));
        if (metric === "Clicks") return formatCompact(topCampaigns.reduce((sum, row) => sum + row.clicks, 0));
        if (metric === "Conversions") return formatCompact(topCampaigns.reduce((sum, row) => sum + Math.round(row.clicks * 0.038), 0));
        if (metric === "CTR") return `${((totals.clicks / Math.max(1, totals.impressions)) * 100).toFixed(2)}%`;
        if (metric === "CPA") return formatMoney(totals.spend / Math.max(1, totals.conversions));
        return formatMoney(topCampaigns.reduce((sum, row) => sum + row.spend / 0.72, 0));
      }
      case "biddingAuction": {
        if (metric === "Bid Requests") return formatCompact(totals.bidRequests);
        if (metric === "Eligible Requests") return formatCompact(Math.round(totals.bidRequests * 0.82));
        if (metric === "Bid Responses") return formatCompact(totals.bidResponses);
        if (metric === "Wins") return formatCompact(Math.round(totals.impressions * 1.04));
        if (metric === "Impressions") return formatCompact(totals.impressions);
        if (metric === "Clicks") return formatCompact(totals.clicks);
        if (metric === "Conversions") return formatCompact(totals.conversions);
        if (metric === "Win Rate") return `${totals.winRate.toFixed(1)}%`;
        if (metric === "Avg Floor Price") return `$${smartCpmSummary.avgFloor.toFixed(2)}`;
        if (metric === "Avg Clearing Price") return `$${(smartCpmSummary.avgFloor * 1.08).toFixed(2)}`;
        if (metric === "Bid Price Avg") return `$${smartCpmSummary.avgSmartBid.toFixed(2)}`;
        return formatCompact(Math.max(0, totals.bidRequests - totals.bidResponses));
      }
      case "budgetPacing": {
        const totalBudget = topAdvertisers.reduce((sum, row) => sum + row.budget, 0);
        const spendToday = performanceMetrics[performanceMetrics.length - 1]?.spend ?? 0;
        const expectedSpend = Math.round(totalBudget * 0.72);
        if (metric === "Total Budget") return formatMoney(totalBudget);
        if (metric === "Daily Budget") return formatMoney(totalBudget / Math.max(1, performanceMetrics.length));
        if (metric === "Spend Today") return formatMoney(spendToday);
        if (metric === "Remaining Budget") return formatMoney(Math.max(0, totalBudget - totals.spend));
        if (metric === "Pacing %") return `${((totals.spend / Math.max(1, totalBudget)) * 100).toFixed(1)}%`;
        if (metric === "Expected Spend") return formatMoney(expectedSpend);
        return totals.spend > expectedSpend ? "Overspend watch" : "Underspend watch";
      }
      case "supplyExchange": {
        if (metric === "Requests") return formatCompact(Math.round(totals.bidRequests * 0.64));
        if (metric === "Responses") return formatCompact(Math.round(totals.bidResponses * 0.61));
        if (metric === "Wins") return formatCompact(Math.round(totals.impressions * 1.04));
        if (metric === "Impressions") return formatCompact(totals.impressions);
        if (metric === "Spend") return formatMoney(totals.spend);
        if (metric === "Win Rate") return `${totals.winRate.toFixed(1)}%`;
        if (metric === "Fill Rate") return `${(scopedPartners.reduce((sum, partner) => sum + partner.fill, 0) / Math.max(1, scopedPartners.length)).toFixed(1)}%`;
        if (metric === "Avg Floor Price") return `$${(smartCpmSummary.avgFloor * 0.96).toFixed(2)}`;
        return `$${(smartCpmSummary.avgFloor * 1.08).toFixed(2)}`;
      }
      case "creativePerformance": {
        if (metric === "Impressions") return formatCompact(scopedCreatives.reduce((sum, creative) => sum + creative.impressions, 0));
        if (metric === "Clicks") return formatCompact(scopedCreatives.reduce((sum, creative) => sum + Math.round((creative.impressions * creative.ctr) / 100), 0));
        if (metric === "CTR") return `${(scopedCreatives.reduce((sum, creative) => sum + creative.ctr, 0) / Math.max(1, scopedCreatives.length)).toFixed(2)}%`;
        if (metric === "Conversions") return formatCompact(scopedCreatives.reduce((sum, creative) => sum + Math.round((creative.impressions * creative.ctr * 0.038) / 100), 0));
        if (metric === "CVR") return `${(scopedCreatives.reduce((sum, creative) => sum + creative.ctr * 0.038, 0) / Math.max(1, scopedCreatives.length)).toFixed(2)}%`;
        if (metric === "Spend") return formatMoney(scopedCreatives.reduce((sum, creative) => sum + creative.spend, 0));
        if (metric === "CPA") return formatMoney(scopedCreatives.reduce((sum, creative) => sum + creative.spend, 0) / Math.max(1, totals.conversions));
        return "4 approved / 1 review";
      }
      case "targetingInsights": {
        const ranking = getTargetingInsightRanking(metric);
        return `${ranking[0]?.name ?? "Top"} • ${ranking[0]?.helper ?? ""}`;
      }
      case "fraudQuality": {
        if (metric === "Invalid Traffic %") return `${(totals.ctr * 0.42).toFixed(2)}%`;
        if (metric === "Viewability %") return `${(68 + totals.winRate / 4).toFixed(1)}%`;
        if (metric === "Brand Safety Blocked") return formatCompact(Math.round(totals.clicks * 0.04));
        if (metric === "Suspicious Clicks") return formatCompact(Math.round(totals.clicks * 0.19));
        if (metric === "Duplicate Impressions") return formatCompact(Math.round(totals.impressions * 0.0035));
        return formatCompact(Math.round(totals.clicks * 0.06));
      }
      case "realtimeHealth": {
        if (metric === "QPS") return String(Math.round(totals.bidRequests / Math.max(1, performanceMetrics.length * 120)));
        if (metric === "Bidder Latency") return "118 ms";
        if (metric === "Timeout Count") return "18";
        if (metric === "Error Rate") return "0.8%";
        if (metric === "Server Health") return "99.6%";
        if (metric === "Queue Lag") return "6 ms";
        return "9/9 healthy";
      }
      case "smartCpm": {
        if (metric === "Bid Price Avg") return `$${smartCpmSummary.avgSmartBid.toFixed(2)}`;
        if (metric === "Avg Floor Price") return `$${smartCpmSummary.avgFloor.toFixed(2)}`;
        if (metric === "Avg Clearing Price") return `$${(smartCpmSummary.avgFloor * 1.08).toFixed(2)}`;
        if (metric === "Win Rate") return `${smartCpmSummary.avgWinRate.toFixed(1)}%`;
        return `${smartCpmSummary.avgSavings.toFixed(1)}%`;
      }
      default:
        return "-";
    }
  };

  const toggleDefaultDashboardSection = (sectionKey: DefaultDashboardSectionKey) => {
    setDefaultDashboardSections((current) => ({
      ...current,
      [sectionKey]: !current[sectionKey],
    }));
  };

  const openDashboardMetricsDrawer = () => {
    setDashboardDrawerSnapshot({
      kpiKeys: [...selectedKpiKeys],
      studioConfig: JSON.parse(JSON.stringify(dashboardStudioConfig)) as DashboardStudioConfig,
      defaultSections: { ...defaultDashboardSections },
    });
    setDashboardMetricsOpen(true);
  };

  const closeDashboardMetricsDrawer = () => {
    setDashboardMetricsOpen(false);
    setDashboardDrawerSnapshot(null);
  };

  const cancelDashboardMetricsDrawer = () => {
    if (dashboardDrawerSnapshot) {
      setSelectedKpiKeys(dashboardDrawerSnapshot.kpiKeys);
      setDashboardStudioConfig(dashboardDrawerSnapshot.studioConfig);
      setDefaultDashboardSections(dashboardDrawerSnapshot.defaultSections);
    }
    setDashboardMetricsOpen(false);
    setDashboardDrawerSnapshot(null);
  };

  const refreshDashboardKpis = () => {
    if (typeof window === "undefined") return;
    window.location.reload();
  };

  const enabledDashboardStudioModules = DASHBOARD_STUDIO_MODULES
    .filter((module) => {
      if (userRole === "Advertiser" && module.key !== "smartCpm") return false;
      return dashboardStudioConfig[module.key].enabled;
    })
    .sort((left, right) => dashboardStudioConfig[left.key].order - dashboardStudioConfig[right.key].order);

  const moveDashboardStudioModule = (moduleKey: DashboardStudioModuleKey, direction: "up" | "down") => {
    setDashboardStudioConfig((current) => {
      const orderedKeys = Object.entries(current)
        .filter(([, value]) => value.enabled)
        .sort((left, right) => left[1].order - right[1].order)
        .map(([key]) => key as DashboardStudioModuleKey);

      const currentIndex = orderedKeys.indexOf(moduleKey);
      if (currentIndex === -1) return current;

      const targetIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
      if (targetIndex < 0 || targetIndex >= orderedKeys.length) return current;

      const reordered = [...orderedKeys];
      const [moved] = reordered.splice(currentIndex, 1);
      reordered.splice(targetIndex, 0, moved);

      const next = { ...current };
      reordered.forEach((key, index) => {
        next[key] = { ...next[key], order: index };
      });
      return next;
    });
  };

  const renderDashboardStudioDrawer = () => {
    if (!dashboardMetricsOpen) return null;

    return (
      <div className="fixed right-4 top-[88px] z-40 flex max-h-[calc(100vh-112px)] w-[420px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-[24px] border border-slate-200 bg-white/95 shadow-[0_28px_90px_rgba(15,23,42,0.18)] backdrop-blur">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4">
          <div>
            <div className="text-[15px] font-semibold text-slate-950">Customize Dashboard</div>
            <div className="mt-1 text-xs leading-5 text-slate-500">Choose which sample insight modules should appear. Metric and graph-type controls now live directly on each dashboard card.</div>
          </div>
          <button onClick={cancelDashboardMetricsDrawer} className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4 pb-6">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-slate-950">KPI Cards</div>
                <div className="mt-1 text-xs text-slate-500">Select up to 10 KPI cards. The layout stays in a single row on desktop.</div>
              </div>
              <div className="text-xs font-medium text-slate-500">{selectedKpiKeys.length}/10</div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {activeDashboardMetricCatalog.map((metric) => {
                const active = selectedKpiKeys.includes(metric.key);
                const disabled = !active && isKpiSelectionMaxed;
                return (
                  <button
                    key={metric.key}
                    type="button"
                    onClick={() => toggleDashboardKpi(metric.key)}
                    disabled={disabled}
                    className={[
                      "rounded-full border px-3 py-1.5 text-xs font-medium transition",
                      active
                        ? "border-blue-200 bg-blue-50 text-blue-700"
                        : disabled
                          ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
                          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900",
                    ].join(" ")}
                  >
                    {metric.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-slate-950">Default Dashboard</div>
                <div className="mt-1 text-xs text-slate-500">Choose which of the current 9 dashboard sections stay visible.</div>
              </div>
              <div className="text-xs font-medium text-slate-500">{Object.values(defaultDashboardSections).filter(Boolean).length} visible</div>
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {DEFAULT_DASHBOARD_SECTIONS.map((section) => (
                <label key={section.key} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={defaultDashboardSections[section.key]}
                    onChange={() => toggleDefaultDashboardSection(section.key)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600"
                  />
                  {section.title}
                </label>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-slate-950">Sample Insight Modules</div>

              </div>
              <div className="text-xs font-medium text-slate-500">{enabledDashboardStudioModules.length} active</div>
            </div>
            <div className="mt-4 space-y-3">
              {DASHBOARD_STUDIO_MODULES.map((module) => {
                const config = dashboardStudioConfig[module.key];
                return (
                  <div key={module.key} className="rounded-2xl border border-slate-200 bg-white p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <label className="flex items-center gap-3 text-sm font-semibold text-slate-950">
                          <input
                            type="checkbox"
                            checked={config.enabled}
                            onChange={(event) => updateDashboardStudioConfig(module.key, { enabled: event.target.checked })}
                            className="h-4 w-4 rounded border-slate-300 text-blue-600"
                          />
                          {module.title}
                        </label>
                        <div className="mt-1 text-xs leading-5 text-slate-500">{module.description}</div>
                      </div>
                      {config.enabled ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveDashboardStudioModule(module.key, "up")}
                            className="rounded-full border border-slate-200 p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                            title="Move up"
                          >
                            <ChevronLeft className="h-3.5 w-3.5 rotate-90" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveDashboardStudioModule(module.key, "down")}
                            className="rounded-full border border-slate-200 p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                            title="Move down"
                          >
                            <ChevronRight className="h-3.5 w-3.5 rotate-90" />
                          </button>
                        </div>
                      ) : null}
                    </div>
                    <div className="mt-3">
                      <select
                        value={config.view}
                        onChange={(event) => updateDashboardStudioConfig(module.key, { view: event.target.value as DashboardStudioView })}
                        className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none"
                      >
                        <option value="stats">Stats View</option>
                        <option value="graph">Graph View</option>
                      </select>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 items-center justify-end gap-3 border-t border-slate-200 bg-white/95 px-5 py-4 backdrop-blur">
          <Button variant="secondary" className="h-10 px-5" onClick={cancelDashboardMetricsDrawer}>Cancel</Button>
          <Button className="h-10 px-5" onClick={closeDashboardMetricsDrawer}>Save Layout</Button>
        </div>
      </div>
    );
  };

  const renderDashboardStudioGraph = (moduleKey: DashboardStudioModuleKey, selectedMetrics: string[], graphType: DashboardStudioGraphType) => {
    if (!selectedMetrics.length) return null;

    if (moduleKey === "campaignPerformance") {
      const metricMap: Record<string, string> = { Spend: "spend", Impressions: "impressions", Clicks: "clicks", Conversions: "conversions", CTR: "ctr", CPA: "cpa", Budget: "budget" };
      const data = topCampaigns.slice(0, 5).map((row) => ({
        name: row.name.split(" ")[0],
        spend: Number((row.spend / 1000).toFixed(1)),
        impressions: Number((row.impressions / 1000).toFixed(1)),
        clicks: row.clicks,
        conversions: Math.round(row.clicks * 0.038),
        ctr: Number(((row.clicks / Math.max(1, row.impressions)) * 100).toFixed(2)),
        cpa: Number((row.spend / Math.max(1, Math.round(row.clicks * 0.038))).toFixed(2)),
        budget: Number(((row.spend / 0.72) / 1000).toFixed(1)),
      }));
      return renderDashboardStudioCartesianChart(data, selectedMetrics, metricMap, graphType, { yAxisWidth: 92 });
    }

    if (moduleKey === "biddingAuction") {
      if (graphType === "funnel") {
        const funnelValueMap: Record<string, number> = {
          "Bid Requests": totals.bidRequests,
          "Eligible Requests": Math.round(totals.bidRequests * 0.82),
          "Bid Responses": totals.bidResponses,
          Wins: Math.round(totals.impressions * 1.04),
          Impressions: totals.impressions,
          Clicks: totals.clicks,
          Conversions: totals.conversions,
        };
        const maxValue = Math.max(...dashboardStudioFunnelMetrics.map((metric) => funnelValueMap[metric]));
        return (
          <div className="space-y-3">
            {dashboardStudioFunnelMetrics.map((metric, index) => (
              <div key={metric}>
                <div className="mb-1 flex items-center justify-between gap-3 text-sm">
                  <span className="font-medium text-slate-700">{metric}</span>
                  <span className="font-semibold text-slate-950">{formatCompact(funnelValueMap[metric])}</span>
                </div>
                <div className="h-3 rounded-full bg-slate-200">
                  <div className="h-3 rounded-full" style={{ width: `${Math.max(10, (funnelValueMap[metric] / Math.max(1, maxValue)) * 100)}%`, background: getDashboardStudioMetricColor(index) }} />
                </div>
              </div>
            ))}
          </div>
        );
      }

      const metricMap: Record<string, string> = {
        "Bid Requests": "bidRequests",
        "Eligible Requests": "eligibleRequests",
        "Bid Responses": "bidResponses",
        Wins: "wins",
        Impressions: "impressions",
        Clicks: "clicks",
        Conversions: "conversions",
        "Win Rate": "winRate",
        "Avg Floor Price": "avgFloorPrice",
        "Avg Clearing Price": "avgClearingPrice",
        "Bid Price Avg": "bidPriceAvg",
        "No-Bid Count": "noBidCount",
      };
      const data = performanceMetrics.slice(-7).map((row) => ({
        name: row.day,
        bidRequests: Math.round(row.bidRequests / 1000),
        eligibleRequests: Math.round(row.bidRequests * 0.82 / 1000),
        bidResponses: Math.round(row.bidRequests * 0.71 / 1000),
        wins: Math.round(row.impressions * 1.04 / 1000),
        impressions: Math.round(row.impressions / 1000),
        clicks: Math.round((row.impressions * totals.ctr) / 100 / 1000),
        conversions: Math.round((row.impressions * totals.ctr * 0.038) / 100 / 1000),
        winRate: Number(row.winRate.toFixed(1)),
        avgFloorPrice: Number(row.floorCpm.toFixed(2)),
        avgClearingPrice: Number((row.floorCpm * 1.08).toFixed(2)),
        bidPriceAvg: Number(row.smartCpm.toFixed(2)),
        noBidCount: Math.round((row.bidRequests - row.bidRequests * 0.71) / 1000),
      }));
      return renderDashboardStudioCartesianChart(data, selectedMetrics, metricMap, graphType);
    }

    if (moduleKey === "budgetPacing") {
      const totalBudget = topAdvertisers.reduce((sum, row) => sum + row.budget, 0);
      const days = performanceMetrics.length;
      const metricMap: Record<string, string> = { "Total Budget": "totalBudget", "Daily Budget": "dailyBudget", "Spend Today": "spendToday", "Remaining Budget": "remainingBudget", "Pacing %": "pacing", "Expected Spend": "expectedSpend", "Overspend / Underspend Alert": "overspendUnderspendAlert" };
      const data = performanceMetrics.map((row, index) => ({
        name: row.day,
        totalBudget: Number((totalBudget / 1000).toFixed(1)),
        dailyBudget: Number((totalBudget / Math.max(1, days) / 1000).toFixed(1)),
        spendToday: Number((row.spend / 1000).toFixed(1)),
        remainingBudget: Number((Math.max(0, totalBudget - performanceMetrics.slice(0, index + 1).reduce((sum, item) => sum + item.spend, 0)) / 1000).toFixed(1)),
        pacing: Number(((performanceMetrics.slice(0, index + 1).reduce((sum, item) => sum + item.spend, 0) / Math.max(1, totalBudget)) * 100).toFixed(1)),
        expectedSpend: Number(((totalBudget * ((index + 1) / Math.max(1, days))) / 1000).toFixed(1)),
        overspendUnderspendAlert: row.spend > totalBudget / Math.max(1, days) ? 1 : -1,
      }));
      return renderDashboardStudioCartesianChart(data, selectedMetrics, metricMap, graphType);
    }

    if (moduleKey === "supplyExchange") {
      const metricMap: Record<string, string> = { Requests: "requests", Responses: "responses", Wins: "wins", Impressions: "impressions", Spend: "spend", "Win Rate": "winRate", "Fill Rate": "fillRate", "Avg Floor Price": "avgFloorPrice", "Avg Clearing Price": "avgClearingPrice" };
      const data = scopedPartners.map((partner) => ({
        name: partner.name.split(" ")[0],
        requests: Number(((partner.share * totals.bidRequests) / 100000).toFixed(1)),
        responses: Number(((partner.share * totals.bidResponses) / 100000).toFixed(1)),
        wins: Number(((partner.share * totals.impressions) / 100000).toFixed(1)),
        impressions: Number((((partner.spend / Math.max(1, partner.ecpm)) * 1000) / 1000).toFixed(1)),
        spend: Number((partner.spend / 1000).toFixed(1)),
        winRate: partner.share,
        fillRate: partner.fill,
        avgFloorPrice: Number((partner.ecpm * 0.76).toFixed(2)),
        avgClearingPrice: Number((partner.ecpm * 0.92).toFixed(2)),
      }));
      return renderDashboardStudioCartesianChart(data, selectedMetrics, metricMap, graphType, { yAxisWidth: 92 });
    }

    if (moduleKey === "creativePerformance") {
      const metricMap: Record<string, string> = { Impressions: "impressions", Clicks: "clicks", CTR: "ctr", Conversions: "conversions", CVR: "cvr", Spend: "spend", CPA: "cpa", "Rejection / Approval Status": "approval" };
      const data = scopedCreatives.map((creative, index) => ({
        name: creative.name.split(" ")[0],
        impressions: Number((creative.impressions / 1000).toFixed(1)),
        clicks: Math.round((creative.impressions * creative.ctr) / 100),
        ctr: Number(creative.ctr.toFixed(2)),
        conversions: Math.round((creative.impressions * creative.ctr * 0.038) / 100),
        cvr: Number((creative.ctr * 0.038).toFixed(2)),
        spend: Number((creative.spend / 1000).toFixed(1)),
        cpa: Number((creative.spend / Math.max(1, Math.round((creative.impressions * creative.ctr * 0.038) / 100))).toFixed(2)),
        approval: Math.max(48, 92 - index * 9),
      }));
      return renderDashboardStudioCartesianChart(data, selectedMetrics, metricMap, graphType);
    }

    if (moduleKey === "targetingInsights") {
      return (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {selectedMetrics.map((metric, index) => {
            const ranking = getTargetingInsightRanking(metric).slice(0, 5).map((item) => ({ name: item.name, value: item.value, helper: item.helper }));
            const data = ranking.map((item) => ({ name: item.name, value: item.value }));
            return (
              <div key={metric} className="rounded-2xl border border-slate-200 bg-white/80 p-3">
                <div className="mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">{metric}</div>
                <div className="h-[180px]">{renderDashboardStudioCartesianChart(data, [metric], { [metric]: "value" }, graphType, { yAxisWidth: 88 })}</div>
                <div className="mt-2 text-xs text-slate-500">Top signal: {ranking[0]?.name} • {ranking[0]?.helper}</div>
              </div>
            );
          })}
        </div>
      );
    }

    if (moduleKey === "fraudQuality") {
      const metricMap: Record<string, string> = { "Invalid Traffic %": "invalidTraffic", "Viewability %": "viewability", "Brand Safety Blocked": "brandSafetyBlocked", "Suspicious Clicks": "suspiciousClicks", "Duplicate Impressions": "duplicateImpressions", "Blocked IP / Device Count": "blockedIpDeviceCount" };
      const data = performanceMetrics.slice(-7).map((row, index) => ({
        name: row.day,
        invalidTraffic: Number((row.ecpm * 0.32).toFixed(2)),
        viewability: Number((64 + index * 2.4).toFixed(1)),
        brandSafetyBlocked: Math.round(((row.impressions * totals.ctr) / 100) * 0.12),
        suspiciousClicks: Math.round(((row.impressions * totals.ctr) / 100) * 0.08),
        duplicateImpressions: Math.round(row.impressions * 0.0035),
        blockedIpDeviceCount: Math.round(((row.impressions * totals.ctr) / 100) * 0.06),
      }));
      return renderDashboardStudioCartesianChart(data, selectedMetrics, metricMap, graphType);
    }

    if (moduleKey === "realtimeHealth") {
      const metricMap: Record<string, string> = { QPS: "qps", "Bidder Latency": "bidderLatency", "Timeout Count": "timeoutCount", "Error Rate": "errorRate", "Server Health": "serverHealth", "Queue Lag": "queueLag", "Endpoint Status": "endpointStatus" };
      const data = performanceMetrics.slice(-7).map((row, index) => ({
        name: row.day,
        qps: Math.round(row.bidRequests / 120),
        bidderLatency: 112 + index * 3,
        timeoutCount: 10 + index * 2,
        errorRate: Number((0.48 + index * 0.05).toFixed(2)),
        serverHealth: Number((99.2 + index * 0.05).toFixed(2)),
        queueLag: 4 + index,
        endpointStatus: 98 + index * 0.2,
      }));
      return renderDashboardStudioCartesianChart(data, selectedMetrics, metricMap, graphType);
    }

    if (moduleKey === "smartCpm") {
      const metricMap: Record<string, string> = { "Bid Price Avg": "bidPriceAvg", "Avg Floor Price": "avgFloorPrice", "Avg Clearing Price": "avgClearingPrice", "Win Rate": "winRate", "Savings %": "savings" };
      const data = dailyMetrics.slice(-7).map((row) => ({
        name: row.day,
        bidPriceAvg: Number(row.smartCpm.toFixed(2)),
        avgFloorPrice: Number(row.floorCpm.toFixed(2)),
        avgClearingPrice: Number((row.floorCpm * 1.08).toFixed(2)),
        winRate: Number(row.winRate.toFixed(1)),
        savings: Number(row.savingsRate.toFixed(1)),
      }));
      return renderDashboardStudioCartesianChart(data, selectedMetrics, metricMap, graphType);
    }

    return null;
  };

  const renderDashboardStudioStats = (moduleKey: DashboardStudioModuleKey, selectedMetrics: string[]) => {
    return (
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {selectedMetrics.map((metric, index) => (
          <div key={`${moduleKey}-${metric}`} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3">
            <div className="flex items-center justify-between gap-3">
              <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">{metric}</div>
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: getDashboardStudioMetricColor(index) }} />
            </div>
            <div className="mt-3 text-lg font-semibold text-slate-950">{getDashboardStudioMetricSnapshot(moduleKey, metric)}</div>
          </div>
        ))}
      </div>
    );
  };

  const renderDashboardStudioModules = () => {
    if (isAdvertiserUser) return null;
    if (!enabledDashboardStudioModules.length) {
      return (
        <Card className="rounded-[20px] border border-dashed border-slate-300 bg-slate-50/60">
          <CardContent className="flex h-[140px] items-center justify-center p-6 text-center">
            <div>
              <div className="text-sm font-semibold text-slate-950">No sample modules selected</div>
              <div className="mt-1 text-xs text-slate-500">Use Customize Dashboard to pick which sample modules should appear below your current dashboard.</div>
            </div>
          </CardContent>
        </Card>
      );
    }

    return (
      <div className="space-y-4">
        <div className="grid gap-4 xl:grid-cols-2">
          {enabledDashboardStudioModules.map((module) => {
            const config = dashboardStudioConfig[module.key];
            const graphOptions = getDashboardStudioGraphOptions(module.key);
            return (
              <Card key={module.key} className="rounded-[20px] border-slate-200 bg-white/90 shadow-[0_8px_24px_rgba(16,24,40,0.05)]">
                <CardHeader className="pb-3">
                  <div className="flex flex-col gap-3">
                    <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_220px] lg:items-start">
                      <div className="min-w-0">
                        <CardTitle className="text-[24px]">{module.title}</CardTitle>
                        <CardDescription className="text-[13px]">{module.description}</CardDescription>
                      </div>
                      <div className="grid gap-2 lg:w-[220px]">
                        <select value={config.view} onChange={(event) => updateDashboardStudioConfig(module.key, { view: event.target.value as DashboardStudioView })} className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-700 outline-none">
                          <option value="stats">Stats View</option>
                          <option value="graph">Graph View</option>
                        </select>
                        {config.view === "graph" ? (
                          <select value={config.graphType} onChange={(event) => updateDashboardStudioGraphType(module.key, event.target.value as DashboardStudioGraphType)} className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-700 outline-none">
                            {graphOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                          </select>
                        ) : null}
                      </div>
                    </div>
                    {module.key === "biddingAuction" && config.graphType === "funnel" ? (
                      <div className="rounded-2xl border border-blue-100 bg-blue-50/60 px-3 py-2 text-xs text-blue-700">
                        Auction Funnel Graph uses the full DSP funnel: {dashboardStudioFunnelMetrics.join(" • ")}.
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2">
                        {config.selectedMetrics.map((metric, index) => {
                          const remainingOptions = module.metrics.filter((item) => item === metric || !config.selectedMetrics.includes(item));
                          return (
                            <div key={`${module.key}-${index}`} className="flex items-center gap-2">
                              <select value={metric} onChange={(event) => setDashboardStudioMetricAtIndex(module.key, index, event.target.value)} className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-700 outline-none">
                                {remainingOptions.map((option) => <option key={option} value={option}>{option}</option>)}
                              </select>
                              {config.selectedMetrics.length > 1 ? (
                                <button type="button" onClick={() => removeDashboardStudioMetricSlot(module.key, index)} className="rounded-full border border-slate-200 p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">
                                  <X className="h-3.5 w-3.5" />
                                </button>
                              ) : null}
                            </div>
                          );
                        })}
                        {config.selectedMetrics.length < 3 ? (
                          <button type="button" onClick={() => addDashboardStudioMetricSlot(module.key)} className="rounded-full border border-dashed border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-slate-400 hover:text-slate-900">
                            <Plus className="mr-1 inline h-3.5 w-3.5" />
                            Add Metric
                          </button>
                        ) : (
                          <span className="text-[11px] font-medium text-slate-500">Max 3 metrics</span>
                        )}
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  {config.view === "graph" ? (
                    <div className="min-h-[260px] rounded-2xl border border-slate-200 bg-slate-50/60 p-3">{renderDashboardStudioGraph(module.key, config.selectedMetrics, config.graphType)}</div>
                  ) : (
                    renderDashboardStudioStats(module.key, config.selectedMetrics)
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    );
  };

  const renderDashboardToolbar = () => (

    <>
      <Card className="rounded-[18px] border-slate-200 bg-white/90 shadow-[0_8px_24px_rgba(16,24,40,0.05)] backdrop-blur">
        <CardContent className="p-4">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <div className="text-[14px] font-semibold uppercase tracking-[0.12em] text-slate-600">
                Performance Overview
              </div>
              <select value={performanceRange} onChange={(event) => setPerformanceRange(event.target.value as DateRangeKey)} className="h-10 w-[190px] rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none">
                <option value="today">Today</option>
                <option value="yesterday">Yesterday</option>
                <option value="7">Last 7 Days</option>
                <option value="month">This Month</option>
                <option value="custom">Custom</option>
              </select>
              <div className="flex flex-wrap items-center gap-2">
                {performanceRange === "custom" ? (
                  <>
                    <input type="date" value={customStartDate} onChange={(event) => setCustomStartDate(event.target.value)} className="h-10 min-w-[148px] rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none" />
                    <input type="date" value={customEndDate} onChange={(event) => setCustomEndDate(event.target.value)} className="h-10 min-w-[148px] rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none" />
                    <Button className="h-10 px-4" onClick={() => setAppliedCustomRange({ start: customStartDate, end: customEndDate })}>Apply</Button>
                  </>
                ) : null}
              </div>
              {isAdvertiserUser || isPublisherUser ? (
                <div className="flex items-center gap-2">
                  <button
                    ref={dashboardKpiAnchorRef}
                    type="button"
                    onClick={() => setDashboardKpiPickerOpen((current) => !current)}
                    className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    KPI Cards
                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">{selectedKpiKeys.length}/10</span>
                  </button>
                  <button
                    type="button"
                    onClick={refreshDashboardKpis}
                    title="Refresh KPI cards"
                    aria-label="Refresh KPI cards"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-700 transition hover:bg-blue-100 hover:text-blue-800"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </button>
                </div>
              ) : null}
            </div>
            {!isAdvertiserUser && !isPublisherUser ? (
              <div className="flex items-center gap-2">
                <Button variant="secondary" className="h-10" onClick={() => setDashboardMetricsOpen(true)}>
                  <Filter className="mr-2 h-4 w-4" />
                  Customize Dashboard
                </Button>
              </div>
            ) : null}
          </div>
        </CardContent>
      </Card>
      {!isAdvertiserUser ? renderDashboardStudioDrawer() : null}
      {(isAdvertiserUser || isPublisherUser) && dashboardKpiPickerOpen && dashboardKpiPickerStyle && typeof document !== "undefined"
        ? createPortal(
          <div
            ref={dashboardKpiPickerRef}
            className="fixed z-[70] rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_18px_40px_rgba(15,23,42,0.14)]"
            style={{ top: dashboardKpiPickerStyle.top, left: dashboardKpiPickerStyle.left, width: dashboardKpiPickerStyle.width }}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-slate-950">KPI Cards</div>
                <div className="mt-1 text-xs text-slate-500">Select up to 10 KPI cards.</div>
              </div>
              <button type="button" onClick={() => setDashboardKpiPickerOpen(false)} className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3 max-h-[340px] space-y-2 overflow-auto pr-1">
              {activeDashboardMetricCatalog.map((metric) => {
                const active = selectedKpiKeys.includes(metric.key);
                const disabled = !active && isKpiSelectionMaxed;
                return (
                  <button
                    key={metric.key}
                    type="button"
                    onClick={() => toggleDashboardKpi(metric.key)}
                    disabled={disabled}
                    className={[
                      "flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left transition",
                      active
                        ? "border-blue-200 bg-blue-50 text-blue-700"
                        : disabled
                          ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50",
                    ].join(" ")}
                  >
                    <span className="text-[13px] font-medium">{metric.label}</span>
                    <span className="text-[11px] font-semibold uppercase tracking-[0.08em]">{active ? "Selected" : disabled ? "Maxed" : "Add"}</span>
                  </button>
                );
              })}
            </div>
          </div>,
          document.body,
        )
        : null}
    </>
  );

  const renderPublisherFunnel = (rows: Array<{ name: string; value: number }>, colorClass = "bg-blue-600") => {
    const maxValue = Math.max(1, rows[0]?.value ?? 1);
    return (
      <div>
        {rows.map((row, index) => {
          const width = (row.value / maxValue) * 100;
          const previous = index > 0 ? rows[index - 1].value : row.value;
          const drop = index > 0 ? Math.max(0, 100 - (row.value / Math.max(1, previous)) * 100) : 0;
          return (
            <div key={row.name} className="flex items-center gap-3 py-[7px]">
              <div className="w-[172px] flex-none truncate text-[12px] text-[#52514e]">{row.name}</div>
              <div className="group relative h-[26px] min-w-0 flex-1 rounded-md bg-[#e1e0d9]">
                <div className="h-full overflow-hidden rounded-md">
                  <div className={["h-full rounded-md", colorClass].join(" ")} style={{ width: `${width}%` }} />
                </div>
                <div className="pointer-events-none absolute bottom-[calc(100%+8px)] left-1/2 z-20 hidden -translate-x-1/2 whitespace-nowrap rounded-[9px] border border-[rgba(11,11,11,0.10)] bg-white px-3 py-2 text-xs shadow-[0_6px_18px_rgba(0,0,0,0.14)] group-hover:block">
                  <div className="mb-1 text-[11px] text-[#898781]">{row.name}</div>
                  <div className="flex items-center gap-2"><span className={["h-[3px] w-3 rounded", colorClass].join(" ")} /><span className="text-[#52514e]">Count</span><span className="font-semibold text-slate-950">{row.value.toLocaleString("en-US")}</span></div>
                </div>
              </div>
              <div className="w-[150px] flex-none text-right text-[12.5px] font-semibold tabular-nums text-slate-950">{formatCompact(row.value)}</div>
              <div className="w-[74px] flex-none text-right text-[11px] text-[#898781]">{index > 0 ? `−${drop.toFixed(1)}%` : ""}</div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderPublisherHorizontalBars = (
    rows: Array<{ name: string; value: number }>,
    colorClass: string,
    formatter: (value: number) => string,
  ) => {
    const maxValue = Math.max(1, ...rows.map((row) => row.value));
    return (
      <div className="space-y-0">
        {rows.map((row) => {
          const width = Math.max(2, (row.value / maxValue) * 100);
          return (
            <div key={row.name} className="flex items-center gap-2.5 py-1.5">
              <div className="w-[150px] flex-none truncate text-[12px] text-[#52514e]" title={row.name}>{row.name}</div>
              <div className="group relative h-4 min-w-0 flex-1">
                <div className={["h-full rounded-r", colorClass].join(" ")} style={{ width: `${width}%` }} />
                <div className="pointer-events-none absolute bottom-[calc(100%+8px)] left-1/2 z-20 hidden -translate-x-1/2 whitespace-nowrap rounded-[9px] border border-[rgba(11,11,11,0.10)] bg-white px-3 py-2 text-xs shadow-[0_6px_18px_rgba(0,0,0,0.14)] group-hover:block">
                  <div className="flex items-center gap-2"><span className={["h-[3px] w-3 rounded", colorClass].join(" ")} /><span className="text-[#52514e]">{row.name}</span><span className="font-semibold text-slate-950">{formatter(row.value)}</span></div>
                </div>
              </div>
              <div className="w-[84px] flex-none text-right text-[12px] font-semibold tabular-nums text-slate-950">{formatter(row.value)}</div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderPublisherDashboardView = () => {
    const auctionFunnelRows = [
      { name: "Ad Requests", value: publisherTotals.adRequests },
      { name: "Bid Requests", value: publisherTotals.bidRequests },
      { name: "Bid Responses", value: publisherTotals.bidResponses },
      { name: "Wins", value: publisherTotals.wins },
      { name: "Impressions", value: publisherTotals.impressions },
      { name: "Billable Impressions", value: publisherTotals.billableImpressions },
    ];
    const videoFunnelRows = [
      { name: "Video Ad Attempts", value: publisherTotals.videoAttempts },
      { name: "Video Starts", value: publisherTotals.videoStarts },
      { name: "First Quartile", value: publisherTotals.firstQuartile },
      { name: "Midpoint", value: publisherTotals.midpoint },
      { name: "Third Quartile", value: publisherTotals.thirdQuartile },
      { name: "Video Completes", value: publisherTotals.videoCompletes },
    ];
    const publisherRevenueLastPoint = publisherSeries[publisherSeries.length - 1];
    const publisherImpressionsLastPoint = publisherSeries[publisherSeries.length - 1];
    const publisherRatesLastPoint = publisherSeries[publisherSeries.length - 1];
    const publisherRevenueRows = publisherRevenueByUnit.map((row) => ({ name: row.name, value: row.revenue }));
    const publisherGeoYieldRows = [
      { name: "United States", code: "US", impressions: 1620000, fillRate: 85.2, ecpm: 6.05 },
      { name: "United Kingdom", code: "UK", impressions: 612000, fillRate: 81.4, ecpm: 6.86 },
      { name: "India", code: "IN", impressions: 1950000, fillRate: 88.9, ecpm: 1.59 },
      { name: "Germany", code: "DE", impressions: 398000, fillRate: 79.8, ecpm: 6.66 },
      { name: "Canada", code: "CA", impressions: 287000, fillRate: 83.1, ecpm: 6.59 },
      { name: "Australia", code: "AU", impressions: 201000, fillRate: 80.6, ecpm: 6.67 },
      { name: "Japan", code: "JP", impressions: 176000, fillRate: 76.3, ecpm: 6.36 },
      { name: "Brazil", code: "BR", impressions: 412000, fillRate: 74.2, ecpm: 2.38 },
    ];
    const publisherEcpmRows = [...publisherRevenueByUnit]
      .sort((left, right) => right.ecpm - left.ecpm)
      .map((row) => ({ name: row.name, value: row.ecpm }));

    return (
      <div className="space-y-4">
        <div className="overflow-x-auto pb-1">
          <div className="flex min-w-full gap-2">
            {selectedKpis.map((kpi) => {
              const Icon = kpi.icon;
              const publisherKpiCompact = selectedKpis.length > 6;
              return (
                <div key={kpi.label} className="min-w-[150px] xl:flex-none" style={{ width: `calc((100% - ${(selectedKpis.length - 1) * 8}px) / ${selectedKpis.length})` }}>
                  <Card className="h-full rounded-[18px] border-slate-200 shadow-[0_8px_22px_rgba(16,24,40,0.06)]">
                    <CardContent className={publisherKpiCompact ? "p-3" : "p-4"}>
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0 truncate text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">{kpi.label}</div>
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                          <Icon className="h-4 w-4" />
                        </div>
                      </div>
                      <div className={["mt-2 font-semibold leading-none text-slate-950", publisherKpiCompact ? "text-[18px]" : "text-[20px]"].join(" ")}>{kpi.value}</div>
                      <div className={["mt-1 text-slate-500", publisherKpiCompact ? "text-[11px]" : "text-[12px]"].join(" ")}>{kpi.detail}</div>
                    </CardContent>
                  </Card>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <Card className="rounded-[18px] border-slate-200 shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
            <CardHeader className="pb-3">
              <div>
                <CardTitle>Publisher Revenue</CardTitle>
                <CardDescription>Revenue trend for the selected publisher scope.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="h-[280px] pt-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={publisherSeries} margin={{ left: 0, right: 8, top: 10, bottom: 0 }}>
                  <CartesianGrid stroke="#E1E0D9" vertical={false} strokeDasharray="0" />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "#52514E", fontSize: 11 }} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fill: "#52514E", fontSize: 11 }} tickFormatter={(value) => formatMoneyShort(Number(value))} />
                  <Tooltip contentStyle={{ borderRadius: 9, borderColor: "rgba(11,11,11,0.10)", boxShadow: "0 6px 18px rgba(0,0,0,0.14)" }} formatter={(value: number) => [formatMoneyShort(value), "Publisher Revenue"]} />
                  <Area type="linear" dataKey="publisherRevenue" stroke="#2A78D6" fill="#2A78D6" fillOpacity={0.10} strokeWidth={2} dot={false} activeDot={{ r: 5, fill: "#2A78D6", stroke: "#fff", strokeWidth: 2 }} />
                  {publisherRevenueLastPoint ? <ReferenceDot x={publisherRevenueLastPoint.day} y={publisherRevenueLastPoint.publisherRevenue} r={5} fill="#2A78D6" stroke="#fff" strokeWidth={2} /> : null}
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="rounded-[18px] border-slate-200 shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
            <CardHeader className="pb-3">
              <div>
                <CardTitle>Impressions</CardTitle>
                <CardDescription>Confirmed ad renders from publisher inventory.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="h-[280px] pt-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={publisherSeries} margin={{ left: 0, right: 8, top: 10, bottom: 0 }}>
                  <CartesianGrid stroke="#E1E0D9" vertical={false} strokeDasharray="0" />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "#52514E", fontSize: 11 }} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fill: "#52514E", fontSize: 11 }} tickFormatter={(value) => formatCompact(Number(value))} />
                  <Tooltip contentStyle={{ borderRadius: 9, borderColor: "rgba(11,11,11,0.10)", boxShadow: "0 6px 18px rgba(0,0,0,0.14)" }} formatter={(value: number) => [formatCompact(value), "Impressions"]} />
                  <Area type="linear" dataKey="impressions" stroke="#1BAF7A" fill="#1BAF7A" fillOpacity={0.10} strokeWidth={2} dot={false} activeDot={{ r: 5, fill: "#1BAF7A", stroke: "#fff", strokeWidth: 2 }} />
                  {publisherImpressionsLastPoint ? <ReferenceDot x={publisherImpressionsLastPoint.day} y={publisherImpressionsLastPoint.impressions} r={5} fill="#1BAF7A" stroke="#fff" strokeWidth={2} /> : null}
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <Card className="rounded-[18px] border-slate-200 shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
          <CardHeader className="pb-3">
            <div>
              <CardTitle>Auction Funnel</CardTitle>
              <CardDescription>Supply-side request flow from ad call through billable impression.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            {renderPublisherFunnel(auctionFunnelRows, "bg-[#2A78D6]")}
          </CardContent>
        </Card>

        <Card className="rounded-[18px] border-slate-200 shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
          <CardHeader className="pb-3">
            <div>
              <CardTitle>Fill Rate (Publisher) vs. Bid Rate</CardTitle>
              <CardDescription>Daily, percent</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="h-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={publisherSeries} margin={{ left: 0, right: 12, top: 14, bottom: 0 }}>
                  <CartesianGrid stroke="#E1E0D9" vertical={false} strokeDasharray="0" />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "#52514E", fontSize: 11 }} interval="preserveStartEnd" minTickGap={48} />
                  <YAxis domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fill: "#52514E", fontSize: 11 }} tickCount={4} tickFormatter={(value) => `${Math.round(Number(value))}%`} />
                  <Tooltip contentStyle={{ borderRadius: 9, borderColor: "rgba(11,11,11,0.10)", boxShadow: "0 6px 18px rgba(0,0,0,0.14)" }} formatter={(value: number, name: string) => [`${Number(value).toFixed(0)}%`, name === "Fill Rate (Publisher)" ? "Fill Rate (Publisher)" : "Bid Rate"]} labelFormatter={(label) => label} />
                  <Line type="linear" dataKey="fillRate" stroke="#2A78D6" strokeWidth={2} dot={false} activeDot={{ r: 5, fill: "#2A78D6", stroke: "#fff", strokeWidth: 2 }} name="Fill Rate (Publisher)" strokeLinecap="round" strokeLinejoin="round" />
                  <Line type="linear" dataKey="bidRate" stroke="#EB6834" strokeWidth={2} dot={false} activeDot={{ r: 5, fill: "#EB6834", stroke: "#fff", strokeWidth: 2 }} name="Bid Rate" strokeLinecap="round" strokeLinejoin="round" />
                  {publisherRatesLastPoint ? <ReferenceDot x={publisherRatesLastPoint.day} y={publisherRatesLastPoint.fillRate} r={5} fill="#2A78D6" stroke="#fff" strokeWidth={2} /> : null}
                  {publisherRatesLastPoint ? <ReferenceDot x={publisherRatesLastPoint.day} y={publisherRatesLastPoint.bidRate} r={5} fill="#EB6834" stroke="#fff" strokeWidth={2} /> : null}
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-4 text-[11.5px] text-[#52514e]">
              <span className="inline-flex items-center gap-1.5"><span className="h-[3px] w-3 rounded bg-[#2A78D6]" />Fill Rate (Publisher)</span>
              <span className="inline-flex items-center gap-1.5"><span className="h-[3px] w-3 rounded bg-[#EB6834]" />Bid Rate</span>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <Card className="rounded-[18px] border-slate-200 shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
            <CardHeader className="pb-3">
              <div>
                <CardTitle>Publisher Revenue by Ad Unit</CardTitle>
                <CardDescription>Top inventory units ranked by publisher revenue.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              {renderPublisherHorizontalBars(publisherRevenueRows, "bg-[#2A78D6]", formatMoneyShort)}
            </CardContent>
          </Card>

          <Card className="rounded-[18px] border-slate-200 shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
            <CardHeader className="pb-3">
              <div>
                <CardTitle>Publisher eCPM by Ad Unit</CardTitle>
                <CardDescription>Publisher monetization efficiency by inventory unit.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              {renderPublisherHorizontalBars(publisherEcpmRows, "bg-[#1BAF7A]", (value) => `$${value.toFixed(2)}`)}
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <Card className="rounded-[18px] border-slate-200 shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
            <CardHeader className="pb-3">
              <div>
                <CardTitle>Video / Audio / CTV Delivery Funnel</CardTitle>
                <CardDescription>Playback progress from ad attempt through completion.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              {renderPublisherFunnel(videoFunnelRows, "bg-[#1BAF7A]")}
            </CardContent>
          </Card>

          <Card className="rounded-[18px] border-slate-200 shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
            <CardHeader className="pb-3">
              <div>
                <CardTitle>Delivery &amp; Yield by Country</CardTitle>
                <CardDescription>Same geography set, full detail.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-[12px]">
                  <thead>
                    <tr>
                      <th className="border-b border-[rgba(11,11,11,0.10)] pb-2 pr-2 text-left text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[#898781]">Country</th>
                      <th className="border-b border-[rgba(11,11,11,0.10)] pb-2 pr-2 text-right text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[#898781]">Impressions</th>
                      <th className="border-b border-[rgba(11,11,11,0.10)] pb-2 pr-2 text-right text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[#898781]">Fill Rate</th>
                      <th className="border-b border-[rgba(11,11,11,0.10)] pb-2 text-right text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[#898781]">eCPM</th>
                    </tr>
                  </thead>
                  <tbody>
                    {publisherGeoYieldRows.map((geo, index) => (
                      <tr key={geo.code}>
                        <td className={["py-2 pr-2 text-slate-950", index === publisherGeoYieldRows.length - 1 ? "" : "border-b border-[rgba(11,11,11,0.10)]"].join(" ")}>
                          <div className="flex items-center gap-[7px] font-semibold">
                            <span className="inline-flex h-[13px] w-[18px] flex-none items-center justify-center rounded-[2px] bg-[#e1e0d9] text-[8.5px] font-bold text-[#898781]">{geo.code}</span>
                            <span>{geo.name}</span>
                          </div>
                        </td>
                        <td className={["py-2 pr-2 text-right tabular-nums text-[#52514e]", index === publisherGeoYieldRows.length - 1 ? "" : "border-b border-[rgba(11,11,11,0.10)]"].join(" ")}>{formatCompact(geo.impressions)}</td>
                        <td className={["py-2 pr-2 text-right tabular-nums text-[#52514e]", index === publisherGeoYieldRows.length - 1 ? "" : "border-b border-[rgba(11,11,11,0.10)]"].join(" ")}>{geo.fillRate.toFixed(1)}%</td>
                        <td className={["py-2 text-right tabular-nums text-[#52514e]", index === publisherGeoYieldRows.length - 1 ? "" : "border-b border-[rgba(11,11,11,0.10)]"].join(" ")}>${geo.ecpm.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  const renderDashboardPerformanceView = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4 xl:flex xl:flex-nowrap xl:gap-2">
        {selectedKpis.map((kpi) => {
          const Icon = kpi.icon;
          const advertiserKpiCompact = userRole === "Advertiser";
          return (
            <div key={kpi.label} className="min-w-0 xl:flex-none" style={{ width: `calc((100% - ${(selectedKpis.length - 1) * 8}px) / ${selectedKpis.length})` }}>
              <Card className="h-full">
                <CardContent className={advertiserKpiCompact ? "px-3 py-2.5" : isKpiCompact ? "p-2.5" : "p-3"}>
                  <div className="flex items-center justify-between gap-2">
                    <div className={["font-medium uppercase tracking-[0.08em] text-slate-500", advertiserKpiCompact || isKpiCompact ? "text-[10px]" : "text-[11px]"].join(" ")}>
                      {kpi.label}
                    </div>
                    <div className={["rounded-md bg-slate-100 text-slate-600", advertiserKpiCompact || isKpiCompact ? "p-0.5" : "p-1"].join(" ")}>
                      <Icon className={isKpiCompact ? "h-3 w-3" : "h-3 w-3"} />
                    </div>
                  </div>
                  <div className={["mt-2 font-semibold leading-none text-slate-950", advertiserKpiCompact ? "text-[18px]" : isKpiCompact ? "text-[18px]" : "text-[20px]"].join(" ")}>{kpi.value}</div>
                  <div className={["mt-1 text-slate-500", advertiserKpiCompact ? "text-[11px]" : isKpiCompact ? "text-[12px]" : "text-[12px]"].join(" ")}>{kpi.detail}</div>
                </CardContent>
              </Card>
            </div>
          );
        })}
      </div>

      {(dashboardSectionsForRole.performance || dashboardSectionsForRole.topCampaigns) ? (
      <div className={[
        "grid gap-3",
        dashboardSectionsForRole.performance && dashboardSectionsForRole.topCampaigns
          ? "grid-cols-1 xl:grid-cols-[minmax(0,1.55fr)_minmax(420px,1.15fr)]"
          : "grid-cols-1",
      ].join(" ")}>
        {dashboardSectionsForRole.performance ? (
        <Card className="rounded-[18px] border-slate-200 shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
          <CardHeader className="pb-4">
            <div className="grid gap-4 xl:grid-cols-[minmax(420px,1fr)_minmax(0,520px)] xl:items-start">
              <div className="min-w-0">
                <CardTitle>Performance</CardTitle>
                <CardDescription className="mt-1 whitespace-nowrap text-[16px]">
                  Compare delivery, spend and monetization trends across the selected period.
                </CardDescription>
              </div>
              <div className="flex min-w-0 flex-col items-end gap-2.5">
                <div className="inline-flex w-fit max-w-full gap-1 rounded-xl bg-blue-50 p-0.5">
                  <button
                    className={[
                      "whitespace-nowrap rounded-[9px] px-2.5 py-1 text-[12px] font-semibold leading-none transition",
                      chartMode === "spend"
                        ? "bg-[linear-gradient(135deg,#2563eb_0%,#06b6d4_100%)] text-white shadow-[0_6px_16px_rgba(37,99,235,0.25)]"
                        : "text-slate-700",
                    ].join(" ")}
                    onClick={() => setChartMode("spend")}
                  >
                    Impressions vs Spend
                  </button>
                  <button
                    className={[
                      "whitespace-nowrap rounded-[9px] px-2.5 py-1 text-[12px] font-semibold leading-none transition",
                      chartMode === "ecpm"
                        ? "bg-[linear-gradient(135deg,#4f46e5_0%,#7c3aed_100%)] text-white shadow-[0_6px_16px_rgba(79,70,229,0.22)]"
                        : "text-slate-700",
                    ].join(" ")}
                    onClick={() => setChartMode("ecpm")}
                  >
                    eCPM
                  </button>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="px-6 pb-5 pt-0">
            <div className="mb-2 flex flex-wrap items-center gap-5 overflow-visible pl-3 pr-8 text-[14px] font-medium text-slate-500">
              {chartMode === "spend" ? (
                <>
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" />
                    Impressions
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#059669]" />
                    Spend
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#F97316]" />
                  eCPM
                </div>
              )}
            </div>
            <div className="h-[320px] pr-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={performanceMetrics} margin={{ left: 30, right: 34, top: 8, bottom: 4 }}>
                  <CartesianGrid stroke="#E5E7EB" vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "#667085", fontSize: 12 }} />
                  {chartMode === "spend" ? (
                    <>
                      <YAxis
                        yAxisId="left"
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: "#667085", fontSize: 12 }}
                        tickCount={5}
                        tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`}
                        label={{ value: "Impressions (M)", angle: -90, position: "insideLeft", offset: -6, style: { fill: "#667085", fontSize: 12, fontWeight: 600, textAnchor: "middle" } }}
                      />
                      <YAxis
                        yAxisId="right"
                        orientation="right"
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: "#667085", fontSize: 12 }}
                        tickCount={5}
                        tickFormatter={(value) => `$${Math.round(value / 1000)}k`}
                        label={{ value: "Spend ($)", angle: 90, position: "insideRight", offset: -2, style: { fill: "#667085", fontSize: 12, fontWeight: 600, textAnchor: "middle" } }}
                      />
                      <Tooltip
                        contentStyle={{ borderRadius: 14, borderColor: "#E5E7EB", boxShadow: "0 10px 24px rgba(16,24,40,0.10)" }}
                        formatter={(value: number, name: string) => {
                          if (name === "Impressions") return [formatCompact(value), name];
                          return [formatMoney(value), name];
                        }}
                      />
                      <Line yAxisId="left" type="monotone" dataKey="impressions" stroke="#0B5FFF" strokeWidth={3} dot={false} activeDot={{ r: 5, strokeWidth: 0, fill: "#0B5FFF" }} name="Impressions" />
                      <Line yAxisId="right" type="monotone" dataKey="spend" stroke="#059669" strokeWidth={3} dot={false} activeDot={{ r: 5, strokeWidth: 0, fill: "#059669" }} name="Spend" />
                    </>
                  ) : (
                    <>
                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: "#667085", fontSize: 12 }}
                        tickCount={5}
                        tickFormatter={(value) => `$${value.toFixed(2)}`}
                        domain={["dataMin - 0.03", "dataMax + 0.03"]}
                        label={{ value: "eCPM ($)", angle: -90, position: "insideLeft", offset: -6, style: { fill: "#667085", fontSize: 12, fontWeight: 600, textAnchor: "middle" } }}
                      />
                      <Tooltip
                        contentStyle={{ borderRadius: 14, borderColor: "#E5E7EB", boxShadow: "0 10px 24px rgba(16,24,40,0.10)" }}
                        formatter={(value: number) => [`$${value.toFixed(2)}`, "eCPM"]}
                      />
                      <Line type="monotone" dataKey="ecpm" stroke="#F97316" strokeWidth={3} dot={false} activeDot={{ r: 5, strokeWidth: 0, fill: "#F97316" }} name="eCPM" />
                    </>
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        ) : null}

        {dashboardSectionsForRole.topCampaigns ? (
        <Card className="rounded-[18px] border-slate-200 shadow-[0_8px_24px_rgba(16,24,40,0.06)]">
          <CardHeader className="pb-4">
            <div>
              <CardTitle>Top 5 Campaigns Performance</CardTitle>
              <CardDescription>Ranked by spend with impression, CTR, win rate and eCPM efficiency.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div>
              {topCampaigns.map((row, index) => {
                const ctr = (row.clicks / row.impressions) * 100;
                const winRate = (row.impressions / row.bidRequests) * 100;
                const ecpm = row.spend / (row.impressions / 1000);
                return (
                  <div key={row.id} className={index === topCampaigns.length - 1 ? "py-3.5" : "border-b border-slate-200 py-3.5"}>
                    <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
                      <div className="min-w-0">
                        <div className="mb-1.5 flex items-center gap-2">
                          <div className="truncate text-[16px] font-semibold text-slate-950">{row.name}</div>
                          <Badge className={statusClasses(row.status)}>{row.status}</Badge>
                        </div>
                        <div className="text-[14px] font-medium leading-5 text-slate-600">
                          Imps: {(row.impressions / 1000000).toFixed(2)}M | CTR: {ctr.toFixed(2)}% | Win: {winRate.toFixed(1)}%
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-base font-semibold text-slate-950">{formatMoney(row.spend)}</div>
                        <div className="mt-1 text-[13px] font-medium text-slate-500">eCPM: ${ecpm.toFixed(2)}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
        ) : null}
      </div>
      ) : null}

      {dashboardSectionsForRole.smartCpm ? (
      <div className="grid grid-cols-1 gap-4">
        {userRole === "Advertiser" ? (
          <AdvertiserSmartCpmWidget mode={smartCpmMode} onModeChange={setSmartCpmMode} />
        ) : (
          <Card className="overflow-hidden rounded-[20px] border-slate-200 shadow-[0_8px_22px_rgba(16,24,40,0.06)]">
            <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <CardTitle>SmartCPM Optimization</CardTitle>
                <CardDescription>Compact dashboard view showing bid behavior, win rate and savings trend.</CardDescription>
              </div>
              <div className="inline-flex whitespace-nowrap gap-1 rounded-[13px] bg-blue-50 p-1.5">
                <button className={["rounded-[10px] px-3 py-2 text-[13px] font-extrabold transition", smartCpmMode === "bid" ? "bg-[linear-gradient(135deg,#0066cc_0%,#1e40af_100%)] text-white shadow-[0_8px_18px_rgba(37,99,235,0.22)]" : "text-slate-700"].join(" ")} onClick={() => setSmartCpmMode("bid")}>Bid vs Floor</button>
                <button className={["rounded-[10px] px-3 py-2 text-[13px] font-extrabold transition", smartCpmMode === "win" ? "bg-[linear-gradient(135deg,#0066cc_0%,#1e40af_100%)] text-white shadow-[0_8px_18px_rgba(37,99,235,0.22)]" : "text-slate-700"].join(" ")} onClick={() => setSmartCpmMode("win")}>Win Rate</button>
                <button className={["rounded-[10px] px-3 py-2 text-[13px] font-extrabold transition", smartCpmMode === "saving" ? "bg-[linear-gradient(135deg,#0066cc_0%,#1e40af_100%)] text-white shadow-[0_8px_18px_rgba(37,99,235,0.22)]" : "text-slate-700"].join(" ")} onClick={() => setSmartCpmMode("saving")}>Savings</button>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="relative min-h-[430px]">
                <div className="pointer-events-none absolute inset-x-0 top-0 z-10 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
                  <div className="rounded-[14px] border border-slate-200/90 bg-white/90 p-3 shadow-[0_8px_20px_rgba(16,24,40,0.05)] backdrop-blur">
                    <div className="mb-1 text-[13px] font-extrabold uppercase tracking-[0.04em] text-slate-500">Avg Floor</div>
                    <div className="text-[19px] font-black tracking-[-0.03em] text-slate-950">${smartCpmSummary.avgFloor.toFixed(2)}</div>
                    <div className="mt-1 text-[13px] font-extrabold text-blue-600">14-day avg</div>
                  </div>
                  <div className="rounded-[14px] border border-slate-200/90 bg-white/90 p-3 shadow-[0_8px_20px_rgba(16,24,40,0.05)] backdrop-blur">
                    <div className="mb-1 text-[13px] font-extrabold uppercase tracking-[0.04em] text-slate-500">Avg Smart Bid</div>
                    <div className="text-[19px] font-black tracking-[-0.03em] text-slate-950">${smartCpmSummary.avgSmartBid.toFixed(2)}</div>
                    <div className="mt-1 text-[13px] font-extrabold text-cyan-600">+{(((smartCpmSummary.avgSmartBid - smartCpmSummary.avgFloor) / smartCpmSummary.avgFloor) * 100).toFixed(1)}% vs floor</div>
                  </div>
                  <div className="rounded-[14px] border border-slate-200/90 bg-white/90 p-3 shadow-[0_8px_20px_rgba(16,24,40,0.05)] backdrop-blur">
                    <div className="mb-1 text-[13px] font-extrabold uppercase tracking-[0.04em] text-slate-500">Avg Win Rate</div>
                    <div className="text-[19px] font-black tracking-[-0.03em] text-slate-950">{smartCpmSummary.avgWinRate.toFixed(1)}%</div>
                    <div className="mt-1 text-[13px] font-extrabold text-emerald-600">healthy delivery</div>
                  </div>
                  <div className="rounded-[14px] border border-slate-200/90 bg-white/90 p-3 shadow-[0_8px_20px_rgba(16,24,40,0.05)] backdrop-blur">
                    <div className="mb-1 text-[13px] font-extrabold uppercase tracking-[0.04em] text-slate-500">Est. Savings</div>
                    <div className="text-[19px] font-black tracking-[-0.03em] text-slate-950">{smartCpmSummary.avgSavings.toFixed(1)}%</div>
                    <div className="mt-1 text-[13px] font-extrabold text-violet-600">vs fixed CPM</div>
                  </div>
                </div>

                <div className="h-[390px] pt-[146px] md:pt-[146px] xl:pt-[98px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={dailyMetrics} margin={{ left: 6, right: 6, top: 8, bottom: 0 }}>
                      <CartesianGrid stroke="#E5E7EB" vertical={false} strokeDasharray="3 3" />
                      <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "#667085", fontSize: 12 }} />
                      {smartCpmMode === "bid" ? (
                        <>
                          <YAxis tickLine={false} axisLine={false} tick={{ fill: "#667085", fontSize: 12 }} tickFormatter={(value) => `$${value.toFixed(2)}`} />
                          <Tooltip contentStyle={{ borderRadius: 14, borderColor: "#E5E7EB", boxShadow: "0 10px 24px rgba(16,24,40,0.10)" }} formatter={(value: number, name: string) => [`$${value.toFixed(2)}`, name]} />
                          <Line type="monotone" dataKey="floorCpm" stroke="#06B6D4" strokeWidth={2.5} dot={false} activeDot={{ r: 5, fill: "#06B6D4", strokeWidth: 0 }} name="Floor CPM" />
                          <Line type="monotone" dataKey="smartCpm" stroke="#2563EB" strokeWidth={3} dot={false} activeDot={{ r: 5, fill: "#2563EB", strokeWidth: 0 }} name="Smart Bid" />
                          <Line type="monotone" dataKey="campaignCpm" stroke="#7C3AED" strokeWidth={2.25} strokeDasharray="6 6" dot={false} activeDot={{ r: 5, fill: "#7C3AED", strokeWidth: 0 }} name="Max CPM" />
                        </>
                      ) : smartCpmMode === "win" ? (
                        <>
                          <YAxis tickLine={false} axisLine={false} tick={{ fill: "#667085", fontSize: 12 }} tickFormatter={(value) => `${value.toFixed(0)}%`} domain={[35, 48]} />
                          <Tooltip contentStyle={{ borderRadius: 14, borderColor: "#E5E7EB", boxShadow: "0 10px 24px rgba(16,24,40,0.10)" }} formatter={(value: number) => [`${value.toFixed(1)}%`, "Win Rate"]} />
                          <Line type="monotone" dataKey="winRate" stroke="#2563EB" strokeWidth={3} dot={false} activeDot={{ r: 5, fill: "#2563EB", strokeWidth: 0 }} name="Win Rate" />
                        </>
                      ) : (
                        <>
                          <YAxis tickLine={false} axisLine={false} tick={{ fill: "#667085", fontSize: 12 }} tickFormatter={(value) => `${value.toFixed(0)}%`} domain={[7, 13]} />
                          <Tooltip contentStyle={{ borderRadius: 14, borderColor: "#E5E7EB", boxShadow: "0 10px 24px rgba(16,24,40,0.10)" }} formatter={(value: number) => [`${value.toFixed(1)}%`, "Savings"]} />
                          <Line type="monotone" dataKey="savingsRate" stroke="#7C3AED" strokeWidth={3} dot={false} activeDot={{ r: 5, fill: "#7C3AED", strokeWidth: 0 }} name="Savings" />
                        </>
                      )}
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-[14px] border border-slate-100 bg-slate-50 p-3">
                  <div className="mb-1 flex items-center justify-between gap-2 text-[13px] font-black text-slate-950">Floor Pressure <span className="rounded-full bg-amber-100 px-2 py-1 text-[10px] font-black text-amber-700">medium</span></div>
                  <div className="text-[12px] font-semibold leading-5 text-slate-600">Floors trended upward late in the period, pushing bids closer to the campaign ceiling.</div>
                </div>
                <div className="rounded-[14px] border border-slate-100 bg-slate-50 p-3">
                  <div className="mb-1 flex items-center justify-between gap-2 text-[13px] font-black text-slate-950">Bid Efficiency <span className="rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-black text-emerald-700">good</span></div>
                  <div className="text-[12px] font-semibold leading-5 text-slate-600">Smart bids remain above floor while avoiding unnecessary max CPM bidding.</div>
                </div>
                <div className="rounded-[14px] border border-slate-100 bg-slate-50 p-3">
                  <div className="mb-1 flex items-center justify-between gap-2 text-[13px] font-black text-slate-950">Pacing Impact <span className="rounded-full bg-blue-100 px-2 py-1 text-[10px] font-black text-blue-700">stable</span></div>
                  <div className="text-[12px] font-semibold leading-5 text-slate-600">Win-rate softness is not yet affecting daily pacing commitments.</div>
                </div>
                <div className="rounded-[14px] border border-slate-100 bg-slate-50 p-3">
                  <div className="mb-1 flex items-center justify-between gap-2 text-[13px] font-black text-slate-950">Savings Outlook <span className="rounded-full bg-violet-100 px-2 py-1 text-[10px] font-black text-violet-700">positive</span></div>
                  <div className="text-[12px] font-semibold leading-5 text-slate-600">Current trend suggests continued savings against a fixed CPM strategy.</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
      ) : null}

      {(dashboardSectionsForRole.topSites || dashboardSectionsForRole.topAdvertisers || dashboardSectionsForRole.demandPartners) ? (
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {dashboardSectionsForRole.topSites ? (
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Top Performing Sites / Apps</CardTitle>
              <CardDescription>Supply ranked by impression contribution and score</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pt-0">
            {scopedSites.map((site) => (
              <div key={site.name}>
                <div className="mb-1 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-slate-950">{site.name}</div>
                    <div className="text-xs text-slate-500">{formatCompact(site.impressions)} impressions</div>
                  </div>
                  <div className="text-sm font-medium text-slate-950">{site.score.toFixed(1)}%</div>
                </div>
                <div className="h-2.5 rounded-full bg-slate-200">
                  <div className="h-2.5 rounded-full bg-[#2563eb]" style={{ width: `${site.score}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
        ) : null}

        {dashboardSectionsForRole.topAdvertisers ? (
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Top Advertisers</CardTitle>
              <CardDescription>Pacing intensity and conversion readiness across accounts</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pt-0">
            {topAdvertisers.map((row) => (
              <div key={row.name}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-slate-950">{row.name}</div>
                    <div className="mt-1 text-xs text-slate-500">{formatCompact(row.impressions)} impr • CTR {row.ctr.toFixed(2)}%</div>
                  </div>
                  <Badge className={statusClasses(row.status)}>{row.pacing.toFixed(0)}%</Badge>
                </div>
                <div className="mt-3 h-2 rounded-full bg-slate-200">
                  <div
                    className={[
                      "h-2 rounded-full",
                      row.status === "Critical" ? "bg-red-500" : row.status === "Watch" ? "bg-amber-500" : "bg-emerald-500",
                    ].join(" ")}
                    style={{ width: `${Math.min(row.pacing, 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
        ) : null}

        {dashboardSectionsForRole.demandPartners ? (
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Demand Partners</CardTitle>
              <CardDescription>Share, fill, and revenue contribution by partner</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 pt-0">
            {scopedPartners.map((partner: DemandPartnerRow, index: number) => (
              <div key={partner.name} className={index === scopedPartners.length - 1 ? "py-2" : "border-b border-slate-200 py-2"}>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="text-sm font-semibold text-slate-950">{partner.name}</div>
                      <Badge className={statusClasses(partner.status)}>{partner.status}</Badge>
                    </div>
                    <div className="mt-1 text-xs text-slate-500">Share: {partner.share}% | Fill: {partner.fill}%</div>
                  </div>
                  <div className="text-right">
                    <div className="text-base font-semibold text-slate-950">{formatMoney(partner.spend)}</div>
                    <div className="text-xs text-slate-500">eCPM: ${partner.ecpm.toFixed(2)}</div>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
        ) : null}
      </div>
      ) : null}

      {(dashboardSectionsForRole.topCreatives || dashboardSectionsForRole.topGeos || dashboardSectionsForRole.devices) ? (
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {dashboardSectionsForRole.topCreatives ? (
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Top Creatives / Formats</CardTitle>
              <CardDescription>Inventory share by creative surface</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            {scopedCreatives.map((creative: CreativeRow) => (
              <div key={creative.name} className="rounded-lg border border-slate-200 p-3">
                <div className="text-sm font-semibold text-slate-950">{creative.name}</div>
                <div className="mt-1 text-xs text-slate-500">{creative.format} • {formatCompact(creative.impressions)} impr • CTR {creative.ctr.toFixed(2)}%</div>
                <div className="mt-2 text-sm font-medium text-slate-900">{formatMoneyShort(creative.spend)}</div>
              </div>
            ))}
          </CardContent>
        </Card>
        ) : null}

        {dashboardSectionsForRole.topGeos ? (
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Top Geos</CardTitle>
              <CardDescription>Leading countries by demand and win rate</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            {scopedGeos.map((geo: GeoRow) => (
              <div key={geo.country} className="rounded-lg border border-slate-200 p-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-slate-950">{geo.country}</div>
                    <div className="text-xs text-slate-500">{formatCompact(geo.impressions)} impressions • Win {geo.winRate.toFixed(1)}%</div>
                  </div>
                  <div className="text-sm font-semibold text-slate-950">{formatMoneyShort(geo.spend)}</div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
        ) : null}

        {dashboardSectionsForRole.devices ? (
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Devices</CardTitle>
              <CardDescription>Spend and click efficiency by device environment</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            {scopedDevices.map((device: DeviceRow) => (
              <div key={device.name} className="rounded-lg border border-slate-200 p-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-slate-950">{device.name}</div>
                    <div className="text-xs text-slate-500">{formatCompact(device.impressions)} impressions • CTR {device.ctr.toFixed(2)}%</div>
                  </div>
                  <div className="text-sm font-semibold text-slate-950">{formatMoneyShort(device.spend)}</div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
        ) : null}
      </div>
      ) : null}

      {!isAdvertiserUser && selectedModule !== "dashboardPhase1" ? renderDashboardStudioModules() : null}
    </div>
  );

  const renderDashboardPhase1Toolbar = () => (
    <>
      <Card className="rounded-[18px] border-slate-200 bg-white/90 shadow-[0_8px_24px_rgba(16,24,40,0.05)] backdrop-blur">
        <CardContent className="p-4">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <div className="text-[14px] font-semibold uppercase tracking-[0.12em] text-slate-600">
                Performance Overview
              </div>
              <select value={performanceRange} onChange={(event) => setPerformanceRange(event.target.value as DateRangeKey)} className="h-10 w-[190px] rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none">
                <option value="today">Today</option>
                <option value="yesterday">Yesterday</option>
                <option value="7">Last 7 Days</option>
                <option value="month">This Month</option>
                <option value="custom">Custom</option>
              </select>
              <div className="flex flex-wrap items-center gap-2">
                {performanceRange === "custom" ? (
                  <>
                    <input type="date" value={customStartDate} onChange={(event) => setCustomStartDate(event.target.value)} className="h-10 min-w-[148px] rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none" />
                    <input type="date" value={customEndDate} onChange={(event) => setCustomEndDate(event.target.value)} className="h-10 min-w-[148px] rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none" />
                    <Button className="h-10 px-4" onClick={() => setAppliedCustomRange({ start: customStartDate, end: customEndDate })}>Apply</Button>
                  </>
                ) : null}
              </div>
              <div className="flex items-center gap-2">
                <button
                  ref={dashboardKpiAnchorRef}
                  type="button"
                  onClick={() => setDashboardKpiPickerOpen((current) => !current)}
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  KPI Cards
                  <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">{selectedKpiKeys.length}/10</span>
                </button>
                <button
                  type="button"
                  onClick={refreshDashboardKpis}
                  title="Refresh KPI cards"
                  aria-label="Refresh KPI cards"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-700 transition hover:bg-blue-100 hover:text-blue-800"
                >
                  <RefreshCw className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      {dashboardKpiPickerOpen && dashboardKpiPickerStyle && typeof document !== "undefined"
        ? createPortal(
          <div
            ref={dashboardKpiPickerRef}
            className="fixed z-[70] rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_18px_40px_rgba(15,23,42,0.14)]"
            style={{ top: dashboardKpiPickerStyle.top, left: dashboardKpiPickerStyle.left, width: dashboardKpiPickerStyle.width }}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-slate-950">KPI Cards</div>
                <div className="mt-1 text-xs text-slate-500">Select up to 10 KPI cards.</div>
              </div>
              <button type="button" onClick={() => setDashboardKpiPickerOpen(false)} className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3 max-h-[340px] space-y-2 overflow-auto pr-1">
              {activeDashboardMetricCatalog.map((metric) => {
                const active = selectedKpiKeys.includes(metric.key);
                const disabled = !active && isKpiSelectionMaxed;
                return (
                  <button
                    key={metric.key}
                    type="button"
                    onClick={() => toggleDashboardKpi(metric.key)}
                    disabled={disabled}
                    className={[
                      "flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition",
                      active
                        ? "border-blue-200 bg-blue-50 text-blue-700"
                        : disabled
                          ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
                          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900",
                    ].join(" ")}
                  >
                    <span className="text-sm font-medium">{metric.label}</span>
                    <span className="text-xs font-semibold uppercase tracking-[0.14em]">{active ? "Selected" : "Add"}</span>
                  </button>
                );
              })}
            </div>
          </div>,
          document.body,
        )
        : null}
    </>
  );

  const renderDashboardPhase1View = () => renderDashboardPerformanceView();

  const renderDashboardInventoryView = () => (
    <div className="space-y-4">
      <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <Card className="overflow-hidden rounded-[20px] border-white/70 bg-white/75 shadow-[0_18px_44px_rgba(15,23,42,0.06)] backdrop-blur">
          <CardHeader className="pb-3">
            <div>
              <CardTitle>Inventory Health Command Center</CardTitle>
              <CardDescription>Quality, pressure, and monetization diagnostics across supply surfaces.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid gap-3 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/85 p-4">
                <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">Avg Site Score</div>
                <div className="mt-2 text-[24px] font-semibold text-slate-950">{(scopedSites.reduce((sum, row) => sum + row.score, 0) / scopedSites.length).toFixed(1)}%</div>
                <div className="mt-1 text-xs text-slate-500">Top app and web bundles remain in the healthy quality range.</div>
              </div>
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/85 p-4">
                <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">Geo Spend Spread</div>
                <div className="mt-2 text-[24px] font-semibold text-slate-950">{formatMoneyShort(scopedGeos.reduce((sum, row) => sum + row.spend, 0))}</div>
                <div className="mt-1 text-xs text-slate-500">Concentrated across high-win regions with room to diversify.</div>
              </div>
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/85 p-4">
                <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">Device Efficiency</div>
                <div className="mt-2 text-[24px] font-semibold text-slate-950">{(scopedDevices.reduce((sum, row) => sum + row.ctr, 0) / scopedDevices.length).toFixed(2)}%</div>
                <div className="mt-1 text-xs text-slate-500">Average CTR across desktop, mobile, app, and CTV environments.</div>
              </div>
            </div>
            <div className="mt-4 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-4">
                <div className="mb-3 text-sm font-semibold text-slate-950">Top Performing Sites / Apps</div>
                <div className="space-y-4">
                  {scopedSites.map((row: SitePerformanceRow) => (
                    <div key={row.name}>
                      <div className="mb-1 flex items-center justify-between gap-3">
                        <div>
                          <div className="text-sm font-semibold text-slate-950">{row.name}</div>
                          <div className="text-xs text-slate-500">{formatCompact(row.impressions)} impressions</div>
                        </div>
                        <div className="text-sm font-medium text-slate-950">{row.score.toFixed(1)}%</div>
                      </div>
                      <div className="h-2.5 rounded-full bg-slate-200/70"><div className="h-2.5 rounded-full bg-[#2563eb]" style={{ width: `${row.score}%` }} /></div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-4">
                <div className="mb-3 text-sm font-semibold text-slate-950">Inventory Risk Signals</div>
                <div className="space-y-3">
                  {scopedCreatives.map((creative: CreativeRow) => (
                    <div key={creative.name} className="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-sm font-semibold text-slate-950">{creative.name}</div>
                          <div className="text-xs text-slate-500">{creative.format} • {formatCompact(creative.impressions)} impr</div>
                        </div>
                        <div className="text-sm font-semibold text-slate-950">CTR {creative.ctr.toFixed(2)}%</div>
                      </div>
                      <div className="mt-2 text-xs text-slate-500">Spend contribution {formatMoneyShort(creative.spend)} across premium inventory.</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-[20px] border-white/70 bg-white/75 shadow-[0_18px_44px_rgba(15,23,42,0.06)] backdrop-blur">
          <CardHeader className="pb-3">
            <div>
              <CardTitle>Geo & Device Readiness</CardTitle>
              <CardDescription>Cross-slice inventory view for distribution and pressure.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            {scopedGeos.map((geo: GeoRow) => (
              <div key={geo.country} className="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-slate-950">{geo.country}</div>
                    <div className="text-xs text-slate-500">Win {geo.winRate.toFixed(1)}% • {formatCompact(geo.impressions)} impr</div>
                  </div>
                  <div className="text-sm font-semibold text-slate-950">{formatMoneyShort(geo.spend)}</div>
                </div>
              </div>
            ))}
            <div className="rounded-2xl border border-slate-200 bg-white/80 p-4">
              <div className="mb-3 text-sm font-semibold text-slate-950">Device Mix</div>
              <div className="space-y-3">{scopedDevices.map((device: DeviceRow) => (
                <div key={device.name}>
                  <div className="mb-1 flex items-center justify-between gap-3 text-sm">
                    <span className="font-medium text-slate-700">{device.name}</span>
                    <span className="text-slate-950">{formatMoneyShort(device.spend)}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200"><div className="h-2 rounded-full bg-emerald-500" style={{ width: `${Math.min(100, device.ctr * 28)}%` }} /></div>
                </div>
              ))}</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderDashboardPartnerView = () => (
    <div className="space-y-4">
      <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="rounded-[20px] border-white/70 bg-white/75 shadow-[0_18px_44px_rgba(15,23,42,0.06)] backdrop-blur">
          <CardHeader className="pb-3">
            <div>
              <CardTitle>Partner Analysis Workspace</CardTitle>
              <CardDescription>Evaluate demand partner economics, fill, and pacing contribution.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid gap-3 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/85 p-4">
                <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">Partner Spend</div>
                <div className="mt-2 text-[24px] font-semibold text-slate-950">{formatMoneyShort(scopedPartners.reduce((sum, row) => sum + row.spend, 0))}</div>
                <div className="mt-1 text-xs text-slate-500">Aggregated delivery across active exchange relationships.</div>
              </div>
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/85 p-4">
                <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">Avg Fill</div>
                <div className="mt-2 text-[24px] font-semibold text-slate-950">{(scopedPartners.reduce((sum, row) => sum + row.fill, 0) / scopedPartners.length).toFixed(1)}%</div>
                <div className="mt-1 text-xs text-slate-500">Healthy fill across the top SSP and exchange pathways.</div>
              </div>
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/85 p-4">
                <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">Avg eCPM</div>
                <div className="mt-2 text-[24px] font-semibold text-slate-950">${(scopedPartners.reduce((sum, row) => sum + row.ecpm, 0) / scopedPartners.length).toFixed(2)}</div>
                <div className="mt-1 text-xs text-slate-500">Average monetization efficiency from the active partner set.</div>
              </div>
            </div>
            <div className="mt-4 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-4">
                <div className="mb-3 text-sm font-semibold text-slate-950">Demand Partners</div>
                <div className="space-y-3">{scopedPartners.map((partner: DemandPartnerRow) => (
                  <div key={partner.name} className="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <div className="text-sm font-semibold text-slate-950">{partner.name}</div>
                          <Badge className={statusClasses(partner.status)}>{partner.status}</Badge>
                        </div>
                        <div className="mt-1 text-xs text-slate-500">Share {partner.share}% • Fill {partner.fill}% • eCPM ${partner.ecpm.toFixed(2)}</div>
                      </div>
                      <div className="text-sm font-semibold text-slate-950">{formatMoney(partner.spend)}</div>
                    </div>
                  </div>
                ))}</div>
              </div>
              <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-4">
                <div className="mb-3 text-sm font-semibold text-slate-950">Top Advertiser Pressure</div>
                <div className="space-y-4">{topAdvertisers.map((row) => (
                  <div key={row.name}>
                    <div className="mb-1 flex items-center justify-between gap-3">
                      <div>
                        <div className="text-sm font-semibold text-slate-950">{row.name}</div>
                        <div className="text-xs text-slate-500">CTR {row.ctr.toFixed(2)}% • {formatCompact(row.impressions)} impr</div>
                      </div>
                      <Badge className={statusClasses(row.status)}>{row.pacing.toFixed(0)}%</Badge>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200"><div className={['h-2 rounded-full', row.status === 'Critical' ? 'bg-red-500' : row.status === 'Watch' ? 'bg-amber-500' : 'bg-emerald-500'].join(' ')} style={{ width: `${Math.min(100, row.pacing)}%` }} /></div>
                  </div>
                ))}</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-[20px] border-white/70 bg-white/75 shadow-[0_18px_44px_rgba(15,23,42,0.06)] backdrop-blur">
          <CardHeader className="pb-3">
            <div>
              <CardTitle>Campaign Momentum</CardTitle>
              <CardDescription>Current spend leaders feeding partner performance.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            {topCampaigns.map((row) => {
              const ctr = (row.clicks / row.impressions) * 100;
              const winRate = (row.impressions / row.bidRequests) * 100;
              return (
                <div key={row.id} className="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-slate-950">{row.name}</div>
                      <div className="mt-1 text-xs text-slate-500">CTR {ctr.toFixed(2)}% • Win {winRate.toFixed(1)}% • Fill {row.fill.toFixed(1)}%</div>
                    </div>
                    <div className="text-sm font-semibold text-slate-950">{formatMoney(row.spend)}</div>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderDashboard = () => (
    <div className="space-y-4">
      {selectedModule === "dashboardPhase1" ? renderDashboardPhase1Toolbar() : renderDashboardToolbar()}
      {isPublisherUser
        ? renderPublisherDashboardView()
        : selectedModule === "dashboardPhase1"
        ? renderDashboardPhase1View()
        : dashboardView === "inventory"
          ? renderDashboardInventoryView()
          : dashboardView === "partners"
            ? renderDashboardPartnerView()
            : renderDashboardPerformanceView()}
    </div>
  );

  const renderInsertionOrders = () => (
    <InsertionOrdersPage
      ioVisibleColumns={ioVisibleColumns}
      ioToast={ioToast}
      setIoToast={setIoToast}
      openCreateIoModal={openCreateIoModal}
      ioAdvertiserScopedCount={ioAdvertiserScopedCount}
      filteredIoRows={filteredIoRows}
      ioSearchTerm={ioSearchTerm}
      setIoSearchTerm={setIoSearchTerm}
      setIoPage={setIoPage}
      ioStatusFilter={ioStatusFilter}
      setIoStatusFilter={setIoStatusFilter}
      ioMetricsRef={ioMetricsRef}
      ioMetricsOpen={ioMetricsOpen}
      setIoMetricsOpen={setIoMetricsOpen}
      toggleIoColumn={toggleIoColumn}
      ioSelection={ioSelection}
      applyIoBulkAction={applyIoBulkAction}
      setIoSelection={setIoSelection}
      paginatedIoRows={paginatedIoRows}
      toggleSelectAllIoOnPage={toggleSelectAllIoOnPage}
      renderIoSortHeader={renderIoSortHeader}
      ioCampaignMap={ioCampaignMap}
      formatDateRange={formatDateRange}
      formatMoney={formatMoney}
      ioStatusClasses={ioStatusClasses}
      setCampaignSupplyPartnerFilter={setCampaignSupplyPartnerFilter}
      setCampaignIoScopedIds={setCampaignIoScopedIds}
      setCampaignPage={setCampaignPage}
      setCampaignViewSourceModule={setCampaignViewSourceModule}
      setSelectedModule={setSelectedModule}
      setSelectedIoId={setSelectedIoId}
      setIoPreviewId={setIoPreviewId}
      toggleIoSelection={toggleIoSelection}
      openEditIoModal={openEditIoModal}
      setIoActionIntent={setIoActionIntent}
      sortedIoRows={sortedIoRows}
      normalizedIoPage={normalizedIoPage}
      ioPageSize={ioPageSize}
      setIoPageSize={setIoPageSize}
      ioTotalPages={ioTotalPages}
      ioActionIntent={ioActionIntent}
      confirmIoAction={confirmIoAction}
      selectedIo={selectedIo}
      ioPreviewId={ioPreviewId}
      downloadIoAttachment={downloadIoAttachment}
      createIoOpen={createIoOpen}
      ioModalMode={ioModalMode}
      closeIoModal={closeIoModal}
      ioForm={ioForm}
      handleIoFormChange={handleIoFormChange}
      ioFormErrors={ioFormErrors}
      advertiserOptions={advertiserOptions}
      triggerDatePicker={triggerDatePicker}
      showIoDetails={showIoDetails}
      setShowIoDetails={setShowIoDetails}
      setIoFiles={setIoFiles}
      setIoAttachmentUrls={setIoAttachmentUrls}
      ioFiles={ioFiles}
      globalAdvertiser={globalAdvertiser}
      handleCreateIo={handleCreateIo}
    />
  );

  const renderAccounting = () => {
    const exchangeRate = 83.42;
    const totalAdvertisers = advertiserRowsState.length;
    const totalIoBudget = ioRows.reduce((sum, row) => sum + row.totalBudget, 0);
    const totalIoSpend = ioRows.reduce((sum, row) => sum + row.spendToDate, 0);
    const totalCampaignSpend = campaignRowsState.reduce((sum, row) => sum + row.spend, 0);
    const outstanding = Math.max(0, totalIoBudget - totalIoSpend);
    const avgUtilization = totalIoBudget > 0 ? (totalIoSpend / totalIoBudget) * 100 : 0;
    const accountingMonthlyTrend = [
      { month: "Jan", debit: 1443.68, credit: 0 },
      { month: "Feb", debit: 115.29, credit: 0 },
      { month: "Mar", debit: 499.68, credit: 0 },
      { month: "Apr", debit: 6095.61, credit: 10084.1 },
      { month: "May", debit: 2028.49, credit: 5100 },
    ];

    const ioFinancialRows = ioRows
      .slice()
      .sort((a, b) => b.spendToDate - a.spendToDate)
      .slice(0, 8)
      .map((row) => ({
        id: row.id,
        name: row.name,
        advertiser: row.advertiser,
        budget: row.totalBudget,
        spend: row.spendToDate,
        remaining: Math.max(0, row.totalBudget - row.spendToDate),
        utilization: row.totalBudget > 0 ? (row.spendToDate / row.totalBudget) * 100 : 0,
        status: row.status,
      }));
    const selectedAdvertisers = accountingAdvApplied.includes("ALL") ? systemAdvertiserOptions : accountingAdvApplied;
    const advertiserCampaignRows = campaignRowsState.filter((row) => selectedAdvertisers.includes(row.advertiser));
    const availableCampaignNames = Array.from(new Set(advertiserCampaignRows.map((row) => row.name)));
    const selectedCampaignNames = accountingCampApplied.includes("ALL") ? availableCampaignNames : accountingCampApplied;
    const filteredCampaignRows = advertiserCampaignRows.filter((row) => selectedCampaignNames.includes(row.name));
    const servedAdvertiserCount = new Set(filteredCampaignRows.map((row) => row.advertiser)).size;
    const filteredSpendTotal = filteredCampaignRows.reduce((sum, row) => sum + row.spend, 0);
    const transactionDetailRows = filteredCampaignRows.slice(0, 10).map((row, index) => ({
      date: `${String(index + 1).padStart(2, "0")}/05/2026`,
      description: `${row.name} — Campaign Spend`,
      debit: row.spend,
      credit: 0,
      balance: Math.max(0, totalIoBudget - row.spend),
      inr: row.spend * exchangeRate,
      type: "Debit",
    }));
    const byAdvertiserRows = [
      { name: "ShopNow India", code: "ADV-001", initials: "SI", campaigns: 6, spend: 8420.5, credited: 15184.1, limit: 20000, status: "Paid", due: "" },
      { name: "FinEdge Capital", code: "ADV-002", initials: "FC", campaigns: 3, spend: 2840.3, credited: 0, limit: 10000, status: "Unpaid", due: "" },
      { name: "Wanderlust Travels", code: "ADV-003", initials: "WT", campaigns: 2, spend: 514.91, credited: 0, limit: 5000, status: "Overdue", due: "Due: 2026-04-30" },
    ];
    const byCampaignRows = [
      { code: "CMP-001", campaign: "ShopNow Banner Q2", advertiser: "ShopNow India", totalSpend: 8420.5, dailyBudget: 500, totalBudget: 20000, used: 42, spendInr: 702438, dateRange: "Apr 1 → Dec 31", status: "Active" },
      { code: "CMP-002", campaign: "ShopNow Video Retargeting", advertiser: "ShopNow India", totalSpend: 2840.3, dailyBudget: 300, totalBudget: 10000, used: 28, spendInr: 236938, dateRange: "Apr 1 → Dec 31", status: "Active" },
      { code: "CMP-003", campaign: "Summer Sale Native", advertiser: "ShopNow India", totalSpend: 514.91, dailyBudget: 200, totalBudget: 5000, used: 10, spendInr: 42954, dateRange: "Apr 15 → May 31", status: "Active" },
      { code: "CMP-004", campaign: "App Install Push Q2", advertiser: "ShopNow India", totalSpend: 1499.88, dailyBudget: 400, totalBudget: 15000, used: 10, spendInr: 125121, dateRange: "Mar 1 → Jun 30", status: "Active" },
      { code: "CMP-005", campaign: "Wanderlust Euro Deals", advertiser: "Wanderlust", totalSpend: 940.22, dailyBudget: 180, totalBudget: 5000, used: 19, spendInr: 78425, dateRange: "Apr 1 → Jun 30", status: "Active" },
      { code: "CMP-006", campaign: "FinEdge Loan Banner", advertiser: "FinEdge Capital", totalSpend: 640.12, dailyBudget: 300, totalBudget: 8000, used: 8, spendInr: 53323, dateRange: "Feb 1 → Jul 31", status: "Active" },
    ];
    const invoiceRows = [
      { id: "INV-2026-0042", advertiser: "ShopNow India", period: "April 2026", usd: 6095.61, inr: 508496, status: "Unpaid", due: "2026-05-31" },
      { id: "INV-2026-0041", advertiser: "FinEdge Capital", period: "April 2026", usd: 1480.22, inr: 123480, status: "Unpaid", due: "2026-05-31" },
      { id: "INV-2026-0040", advertiser: "Wanderlust Travels", period: "April 2026", usd: 514.91, inr: 42954, status: "Overdue", due: "2026-04-30" },
      { id: "INV-2026-0031", advertiser: "ShopNow India", period: "March 2026", usd: 499.68, inr: 41683, status: "Paid", due: "2026-04-30" },
      { id: "INV-2026-0021", advertiser: "ShopNow India", period: "February 2026", usd: 115.29, inr: 9617, status: "Paid", due: "2026-03-31" },
      { id: "INV-2026-0011", advertiser: "ShopNow India", period: "January 2026", usd: 1443.68, inr: 120432, status: "Paid", due: "2026-02-28" },
      { id: "INV-2026-0010", advertiser: "FinEdge Capital", period: "January 2026", usd: 940, inr: 78415, status: "Paid", due: "2026-02-28" },
    ];
    const toActiveCurrency = (usd: number) => accountingCurrencyMode === "usd" ? formatMoney(usd) : `₹${Math.round(usd * exchangeRate).toLocaleString("en-IN")}`;

    const invoiceAmountUsd = 6095.61;
    const invoiceAmountInr = invoiceAmountUsd * exchangeRate;
    const parseAmount = (value: string) => {
      const parsed = Number.parseFloat(value.replace(/,/g, "").trim());
      return Number.isFinite(parsed) ? parsed : 0;
    };
    const formatConverterValue = (value: number) => (Number.isFinite(value) ? value.toFixed(2).replace(/\.00$/, "") : "0");
    const handleUsdInputChange = (value: string) => {
      setAccountingConverterDirection("usd-to-inr");
      setAccountingUsdInput(value);
      const usdValue = parseAmount(value);
      setAccountingInrInput(formatConverterValue(usdValue * exchangeRate));
    };
    const handleInrInputChange = (value: string) => {
      setAccountingConverterDirection("inr-to-usd");
      setAccountingInrInput(value);
      const inrValue = parseAmount(value);
      setAccountingUsdInput(formatConverterValue(inrValue / exchangeRate));
    };
    const showAccountingMessage = (message: string) => {
      setAccountingToast(message);
      window.setTimeout(() => setAccountingToast(null), 2500);
    };

    return (
      <div className="space-y-4">
        {accountingToast ? (
          <div className="fixed bottom-6 right-6 z-[90] rounded-xl bg-slate-900 px-4 py-3 text-[14px] font-medium text-white shadow-[0_16px_40px_rgba(15,23,42,0.35)]">
            {accountingToast}
          </div>
        ) : null}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[13px]">
            <span className="text-slate-500">Finance</span>
            <span className="text-slate-400">›</span>
            <span className="font-semibold text-slate-900">Account Center</span>
            <span className="ml-4 text-slate-500">Currency:</span>
            <button
              type="button"
              onClick={() => {
                setAccountingToast("Rate: 1 USD = ₹83.42 · Updated daily");
                window.setTimeout(() => setAccountingToast(null), 2600);
              }}
              className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 font-mono text-[12px] font-semibold text-blue-700 transition hover:bg-blue-100"
            >
              1 USD = ₹83.42
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" className="h-9 rounded-xl px-3 text-[13px]" onClick={() => setAccountingEmailOpen(true)}>Email Invoice</Button>
            <Button variant="secondary" className="h-9 rounded-xl px-3 text-[13px]" onClick={() => showAccountingMessage("📊 Generating XLS… Your download will start shortly.")}>Export XLS</Button>
            <Button variant="secondary" className="h-9 rounded-xl px-3 text-[13px]" onClick={() => showAccountingMessage("📄 Generating PDF… Your download will start shortly.")}>Export PDF</Button>
            <Button className="h-9 rounded-xl px-3 text-[13px]" onClick={() => setAccountingPreviewOpen(true)}>Preview Invoice</Button>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <Card className="rounded-[20px] border border-slate-200">
            <CardContent className="p-4">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-600">Total Credit</div>
              <div className="mt-1 text-[24px] font-semibold tracking-tight text-slate-950">{formatMoney(totalIoBudget)}</div>
              <div className="mt-1 font-mono text-[12px] text-slate-500">≈ ₹{Math.round(totalIoBudget * 83.42).toLocaleString("en-IN")}</div>
              <div className="mt-1 text-[12px] font-medium text-emerald-600">↑ +12.4% vs last month</div>
            </CardContent>
          </Card>
          <Card className="rounded-[20px] border border-slate-200">
            <CardContent className="p-4">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-red-600">Total Debit (Spend)</div>
              <div className="mt-1 text-[24px] font-semibold tracking-tight text-slate-950">{formatMoney(totalIoSpend)}</div>
              <div className="mt-1 font-mono text-[12px] text-slate-500">≈ ₹{Math.round(totalIoSpend * 83.42).toLocaleString("en-IN")}</div>
              <div className="mt-1 text-[12px] font-medium text-red-600">↑ +8.2% vs last month</div>
            </CardContent>
          </Card>
          <Card className="rounded-[20px] border border-slate-200">
            <CardContent className="p-4">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-600">Available Balance</div>
              <div className="mt-1 text-[24px] font-semibold tracking-tight text-slate-950">{formatMoney(outstanding)}</div>
              <div className="mt-1 font-mono text-[12px] text-slate-500">≈ ₹{Math.round(outstanding * 83.42).toLocaleString("en-IN")}</div>
              <div className="mt-1 text-[12px] font-medium text-emerald-600">Healthy · Credit utilization: {avgUtilization.toFixed(1)}%</div>
            </CardContent>
          </Card>
        </div>

        <Card className="rounded-[16px] border border-slate-200">
          <button
            type="button"
            onClick={() => setAccountingOverviewRowCollapsed((prev) => !prev)}
            className="relative flex w-full items-center justify-center px-4 py-3 text-center transition hover:bg-slate-50"
          >
            <span className={`inline-flex items-center gap-2 text-[13px] font-semibold ${accountingOverviewRowCollapsed ? "text-blue-600" : "text-indigo-600"}`}>
              {accountingOverviewRowCollapsed ? "Expand to view Currency Converter box and Monthly Spend vs Credit Overview" : "Collapse Currency Converter and Monthly Spend vs Credit Overview"}
              <span className={`${accountingOverviewRowCollapsed ? "animate-bounce text-blue-600" : "text-indigo-600"} text-[18px]`}>
                {accountingOverviewRowCollapsed ? "▾" : "▴"}
              </span>
            </span>
          </button>
        </Card>

        {!accountingOverviewRowCollapsed ? (
          <div className="grid gap-3 xl:grid-cols-[320px_1fr]">
            <Card className="rounded-[22px] border border-slate-200 bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 text-white">
              <CardContent className="space-y-3 p-4">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-300">Currency Converter</div>
                  <div className="text-[18px] font-semibold">USD ⇄ INR</div>
                </div>
                <div className="space-y-2">
                  <div className="text-[11px] uppercase tracking-[0.12em] text-slate-300">Amount in USD ($)</div>
                  <div className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-1.5">
                    <span className="text-[18px] text-slate-300">$</span>
                    <input value={accountingUsdInput} onChange={(e) => handleUsdInputChange(e.target.value)} className="w-full bg-transparent text-right font-mono text-[16px] font-semibold text-white outline-none" />
                  </div>
                </div>
                <div className="text-center text-slate-300">
                  <button
                    type="button"
                    onClick={() => {
                      if (accountingConverterDirection === "usd-to-inr") {
                        setAccountingConverterDirection("inr-to-usd");
                        setAccountingInrInput(accountingUsdInput);
                        const inrValue = parseAmount(accountingUsdInput);
                        setAccountingUsdInput(formatConverterValue(inrValue / exchangeRate));
                      } else {
                        setAccountingConverterDirection("usd-to-inr");
                        setAccountingUsdInput(accountingInrInput);
                        const usdValue = parseAmount(accountingInrInput);
                        setAccountingInrInput(formatConverterValue(usdValue * exchangeRate));
                      }
                      showAccountingMessage("Currency direction swapped ⇅");
                    }}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-[22px] transition hover:bg-white/20"
                  >
                    ⇅
                  </button>
                </div>
                <div className="space-y-2">
                  <div className="text-[11px] uppercase tracking-[0.12em] text-slate-300">Amount in INR (₹)</div>
                  <div className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-1.5">
                    <span className="text-[18px] text-slate-300">₹</span>
                    <input value={accountingInrInput} onChange={(e) => handleInrInputChange(e.target.value)} className="w-full bg-transparent text-right font-mono text-[16px] font-semibold text-white outline-none" />
                  </div>
                </div>
                <div className="font-mono text-[11px] text-slate-300">Live rate: 1 USD = ₹83.42 · Updated daily</div>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="rounded-xl bg-white/10 px-3 py-3 text-center">
                    <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-slate-300">Total Spend</div>
                    <div className="mt-1 font-mono text-[16px] font-semibold text-blue-300">{formatMoney(totalIoSpend)}</div>
                    <div className="font-mono text-[11px] text-slate-300">₹{Math.round(totalIoSpend * exchangeRate).toLocaleString("en-IN")}</div>
                  </div>
                  <div className="rounded-xl bg-white/10 px-3 py-3 text-center">
                    <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-slate-300">Balance</div>
                    <div className="mt-1 font-mono text-[16px] font-semibold text-emerald-300">{formatMoney(outstanding)}</div>
                    <div className="font-mono text-[11px] text-slate-300">₹{Math.round(outstanding * exchangeRate).toLocaleString("en-IN")}</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-[22px] border border-slate-200">
              <CardHeader className="border-b border-slate-200 pb-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <CardTitle>Monthly Spend vs Credit Overview — All Advertisers</CardTitle>
                    <CardDescription>Auto-calculated from all campaigns across all advertisers</CardDescription>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[13px] text-slate-700">2026</div>
                </div>
              </CardHeader>
              <CardContent className="h-[260px] p-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={accountingMonthlyTrend}>
                    <CartesianGrid stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="month" stroke="#64748b" tickLine={false} axisLine={false} />
                    <YAxis stroke="#64748b" tickLine={false} axisLine={false} />
                    <Tooltip formatter={(value: number) => formatMoney(value)} />
                    <Bar dataKey="debit" fill="#dc6c66" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="credit" fill="#8dc5a7" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        ) : null}

        <Card className="rounded-[22px] border border-slate-200">
          <CardContent className="flex flex-wrap items-center gap-2 p-3">
            <span className="px-2 text-[13px] text-slate-500">Filter by:</span>
            <details className="relative">
              <summary className="flex h-9 min-w-[190px] cursor-pointer list-none items-center rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-700">Advertisers ({accountingAdvDraft.includes("ALL") ? "All" : accountingAdvDraft.length})</summary>
              <div className="absolute left-0 top-10 z-20 max-h-60 w-64 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                <label className="flex items-center gap-2 p-1.5 text-[13px]"><input type="checkbox" checked={accountingAdvDraft.includes("ALL")} onChange={() => setAccountingAdvDraft(["ALL"])} />All</label>
                {systemAdvertiserOptions.map((opt) => (
                  <label key={opt} className="flex items-center gap-2 p-1.5 text-[13px]">
                    <input checked={accountingAdvDraft.includes(opt)} type="checkbox" onChange={() => setAccountingAdvDraft((prev) => {
                      const base = prev.filter((v) => v !== "ALL");
                      return base.includes(opt) ? base.filter((v) => v !== opt) : [...base, opt];
                    })} />
                    {opt}
                  </label>
                ))}
              </div>
            </details>
            <details className="relative">
              <summary className="flex h-9 min-w-[190px] cursor-pointer list-none items-center rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-700">Campaigns ({accountingCampDraft.includes("ALL") ? "All" : accountingCampDraft.length})</summary>
              <div className="absolute left-0 top-10 z-20 max-h-60 w-72 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                <label className="flex items-center gap-2 p-1.5 text-[13px]"><input type="checkbox" checked={accountingCampDraft.includes("ALL")} onChange={() => setAccountingCampDraft(["ALL"])} />All</label>
                {Array.from(new Set(campaignRowsState.filter((row) => (accountingAdvDraft.includes("ALL") ? true : accountingAdvDraft.includes(row.advertiser))).map((row) => row.name))).map((name) => (
                  <label key={name} className="flex items-center gap-2 p-1.5 text-[13px]">
                    <input checked={accountingCampDraft.includes(name)} type="checkbox" onChange={() => setAccountingCampDraft((prev) => {
                      const base = prev.filter((v) => v !== "ALL");
                      return base.includes(name) ? base.filter((v) => v !== name) : [...base, name];
                    })} />
                    {name}
                  </label>
                ))}
              </div>
            </details>
            <span className="px-2 text-[13px] text-slate-500">Date:</span>
            <input type="date" defaultValue={appliedCampaignDateRange.start} className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-[13px] font-mono" />
            <input type="date" defaultValue={appliedCampaignDateRange.end} className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-[13px] font-mono" />
            <Button className="h-9 rounded-xl px-4 text-[13px]" onClick={() => {
              const nextAdv = accountingAdvDraft.length ? accountingAdvDraft : ["ALL"];
              setAccountingAdvApplied(nextAdv);
              const nextCamp = accountingCampDraft.length ? accountingCampDraft : ["ALL"];
              setAccountingCampApplied(nextCamp);
              setAccountingExpandedMonth(null);
            }}>Apply</Button>
            <Button variant="secondary" className="h-9 rounded-xl px-4 text-[13px]" onClick={() => {
              setAccountingAdvDraft(["ALL"]);
              setAccountingCampDraft(["ALL"]);
              setAccountingAdvApplied(["ALL"]);
              setAccountingCampApplied(["ALL"]);
              setAccountingExpandedMonth(null);
            }}>Reset</Button>
          </CardContent>
        </Card>

        <Card className="overflow-hidden rounded-[22px] border border-slate-200 bg-white">
          <CardHeader className="border-b border-slate-200 pb-3">
            <div className="flex items-center gap-8 text-[13px] font-semibold">
              <button type="button" onClick={() => setAccountingTab("monthly")} className={accountingTab === "monthly" ? "border-b-2 border-blue-600 pb-2 text-blue-600" : "pb-2 text-slate-500"}>Monthly Summary</button>
              <button type="button" onClick={() => setAccountingTab("advertiser")} className={accountingTab === "advertiser" ? "border-b-2 border-blue-600 pb-2 text-blue-600" : "pb-2 text-slate-500"}>By Advertiser</button>
              <button type="button" onClick={() => setAccountingTab("campaign")} className={accountingTab === "campaign" ? "border-b-2 border-blue-600 pb-2 text-blue-600" : "pb-2 text-slate-500"}>By Campaign</button>
              <button type="button" onClick={() => setAccountingTab("invoices")} className={accountingTab === "invoices" ? "border-b-2 border-blue-600 pb-2 text-blue-600" : "pb-2 text-slate-500"}>Invoices</button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {accountingTab !== "invoices" ? (
              <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2">
                <p className="text-[12px] text-slate-500">Showing all advertisers grouped by month · Auto-calculated</p>
                <div className="flex items-center gap-1.5 text-[11px]">
                  <span className="text-slate-500">Show:</span>
                  <span className="font-semibold text-blue-600">{accountingCurrencyMode === "usd" ? "USD ($)" : "INR (₹)"}</span>
                  <button type="button" onClick={() => setAccountingCurrencyMode((prev) => prev === "usd" ? "inr" : "usd")} className="rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-600">
                    {accountingCurrencyMode === "usd" ? "Switch to ₹" : "Switch to $"}
                  </button>
                </div>
              </div>
            ) : null}
            {accountingTab === "advertiser" ? (
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-[13px]">
                  <thead className="border-b border-slate-200 bg-slate-50 text-[14px] font-semibold text-slate-600">
                    <tr>
                      <th className="px-4 py-3">Advertiser</th><th className="px-4 py-3">Campaigns</th><th className="px-4 py-3 text-right">Total Spend ({accountingCurrencyMode === "usd" ? "$" : "₹"})</th><th className="px-4 py-3 text-right">Credited ({accountingCurrencyMode === "usd" ? "$" : "₹"})</th><th className="px-4 py-3 text-right">Balance ({accountingCurrencyMode === "usd" ? "$" : "₹"})</th><th className="px-4 py-3 text-right">₹ Equiv.</th><th className="px-4 py-3">Credit Limit</th><th className="px-4 py-3">Payment Status</th><th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {byAdvertiserRows.map((row) => {
                      const balance = row.credited - row.spend;
                      const usedPct = Math.round((row.spend / row.limit) * 100);
                      return (
                        <tr key={row.code} className="border-b border-slate-100 text-[13px]">
                          <td className="px-3 py-2.5">
                            <div className="flex items-center gap-3">
                              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-[14px] font-bold text-white">{row.initials}</span>
                              <div><div className="font-semibold text-slate-900">{row.name}</div><div className="text-[12px] text-slate-500">{row.code}</div></div>
                            </div>
                          </td>
                          <td className="px-3 py-2.5"><span className="inline-flex rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-600">• {row.campaigns} campaigns</span></td>
                          <td className="px-3 py-2.5 text-right font-mono text-red-500">{toActiveCurrency(row.spend)}</td>
                          <td className="px-3 py-2.5 text-right font-mono text-emerald-600">{row.credited > 0 ? toActiveCurrency(row.credited) : "—"}</td>
                          <td className={`px-3 py-2.5 text-right font-mono ${balance >= 0 ? "text-emerald-600" : "text-red-500"}`}>{toActiveCurrency(Math.abs(balance))}{balance < 0 ? " (Dr)" : ""}</td>
                          <td className="px-3 py-2.5 text-right font-mono text-slate-700">₹{Math.round(row.spend * exchangeRate).toLocaleString("en-IN")}</td>
                          <td className="px-3 py-2.5">
                            <div className="whitespace-nowrap font-mono text-[11px] text-slate-600">{toActiveCurrency(row.spend)} / {toActiveCurrency(row.limit)}</div>
                            <div className="mt-1 h-1.5 w-44 rounded-full bg-slate-200"><div className="h-full rounded-full bg-blue-600" style={{ width: `${Math.min(100, usedPct)}%` }} /></div>
                            <div className="mt-1 text-[11px] text-slate-500">{usedPct}% utilized</div>
                          </td>
                          <td className="px-3 py-2.5">
                            <div className={row.status === "Paid" ? "text-emerald-600" : row.status === "Overdue" ? "text-red-600" : "text-amber-600"}><span className="mr-1 text-[8px]">●</span>{row.status}</div>
                            {row.due ? <div className="text-[12px] text-red-500">{row.due}</div> : null}
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button onClick={() => setAccountingPreviewOpen(true)} className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-white text-[11px] text-slate-500">👁</button>
                              <button onClick={() => setAccountingEmailOpen(true)} className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-white text-[11px] text-slate-500">✉️</button>
                              <button onClick={() => showAccountingMessage("📄 Generating PDF… Your download will start shortly.")} className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-white text-[11px] text-slate-500">📄</button>
                              <button onClick={() => showAccountingMessage("📊 Generating XLS… Your download will start shortly.")} className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-white text-[11px] text-slate-500">📊</button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : null}
            {accountingTab === "campaign" ? (
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-[13px]">
                  <thead className="border-b border-slate-200 bg-slate-50 text-[14px] font-semibold text-slate-600">
                    <tr>
                      <th className="px-4 py-3">Campaign</th>
                      <th className="px-4 py-3">Advertiser</th>
                      <th className="px-4 py-3 text-right">Total Spend ({accountingCurrencyMode === "usd" ? "$" : "₹"})</th>
                      <th className="px-4 py-3 text-right">Daily Budget ({accountingCurrencyMode === "usd" ? "$" : "₹"})</th>
                      <th className="px-4 py-3 text-right">Total Budget ({accountingCurrencyMode === "usd" ? "$" : "₹"})</th>
                      <th className="px-4 py-3">% Used</th>
                      <th className="px-4 py-3 text-right">₹ Spend</th>
                      <th className="px-4 py-3">Date Range</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {byCampaignRows.map((row) => (
                      <tr key={row.code} className="border-b border-slate-100 text-[13px]">
                        <td className="px-3 py-2.5">
                          <div className="font-semibold text-slate-900">{row.campaign}</div>
                          <div className="text-[12px] text-slate-500">{row.code}</div>
                        </td>
                        <td className="px-3 py-2.5 text-slate-600">{row.advertiser}</td>
                        <td className="px-3 py-2.5 text-right font-mono text-red-500">{toActiveCurrency(row.totalSpend)}</td>
                        <td className="px-3 py-2.5 text-right font-mono text-slate-700">{toActiveCurrency(row.dailyBudget)}</td>
                        <td className="px-3 py-2.5 text-right font-mono text-slate-700">{toActiveCurrency(row.totalBudget)}</td>
                        <td className="px-3 py-2.5">
                          <div className="font-mono text-[11px] text-slate-600">{row.used}%</div>
                          <div className="mt-1 h-1.5 w-20 rounded-full bg-slate-200"><div className="h-full rounded-full bg-blue-600" style={{ width: `${row.used}%` }} /></div>
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono text-slate-700">₹{row.spendInr.toLocaleString("en-IN")}</td>
                        <td className="px-3 py-2.5 whitespace-nowrap font-mono text-[12px] text-slate-600">{row.dateRange}</td>
                        <td className="px-3 py-2.5"><span className="inline-flex whitespace-nowrap rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">● {row.status}</span></td>
                        <td className="px-3 py-2.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button onClick={() => setAccountingPreviewOpen(true)} className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-white text-[11px] text-slate-500">👁</button>
                            <button onClick={() => showAccountingMessage("📄 Generating PDF… Your download will start shortly.")} className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-white text-[11px] text-slate-500">📄</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
            {accountingTab === "invoices" ? (
              <>
                <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2">
                  <p className="text-[12px] text-slate-500">Auto-generated invoices per advertiser per month</p>
                  <Button className="h-7 rounded-lg px-3 text-[11px]">+ Generate New Invoice</Button>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full text-left text-[13px]">
                    <thead className="border-b border-slate-200 bg-slate-50 text-[14px] font-semibold text-slate-600">
                      <tr>
                        <th className="px-3 py-2.5">Invoice #</th>
                        <th className="px-3 py-2.5">Advertiser</th>
                        <th className="px-3 py-2.5">Period</th>
                        <th className="px-3 py-2.5 text-right">Amount ({accountingCurrencyMode === "usd" ? "$" : "₹"})</th>
                        <th className="px-3 py-2.5 text-right">Amount (₹)</th>
                        <th className="px-3 py-2.5">Status</th>
                        <th className="px-3 py-2.5">Due Date</th>
                        <th className="px-3 py-2.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {invoiceRows.map((row) => (
                        <tr key={row.id} className="border-b border-slate-100 text-[13px]">
                          <td className="px-3 py-2.5 font-mono font-semibold text-blue-600">{row.id}</td>
                          <td className="px-3 py-2.5 text-slate-700">{row.advertiser}</td>
                          <td className="px-3 py-2.5 font-mono text-slate-600">{row.period}</td>
                          <td className="px-3 py-2.5 text-right font-mono font-semibold text-slate-900">{accountingCurrencyMode === "usd" ? formatMoney(row.usd) : `₹${row.inr.toLocaleString("en-IN")}`}</td>
                          <td className="px-3 py-2.5 text-right font-mono text-slate-600">₹{row.inr.toLocaleString("en-IN")}</td>
                          <td className="px-3 py-2.5">
                            <span className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium ${row.status === "Paid" ? "bg-emerald-50 text-emerald-700" : row.status === "Overdue" ? "bg-red-50 text-red-600" : "bg-amber-50 text-amber-700"}`}>
                              <span className="mr-1 text-[8px]">●</span>{row.status}
                            </span>
                          </td>
                          <td className={`px-3 py-2.5 font-mono text-[12px] ${row.status === "Overdue" ? "text-red-500" : "text-slate-500"}`}>{row.due}</td>
                          <td className="px-3 py-2.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button onClick={() => setAccountingPreviewOpen(true)} className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-white text-[11px] text-slate-500">👁</button>
                              <button onClick={() => setAccountingEmailOpen(true)} className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-white text-[11px] text-slate-500">✉️</button>
                              <button onClick={() => showAccountingMessage("📄 Generating PDF… Your download will start shortly.")} className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-white text-[11px] text-slate-500">📄</button>
                              <span className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-white text-[11px] text-emerald-600">{row.status !== "Paid" ? <button onClick={() => setAccountingInvoicePaid(true)}>✓</button> : null}</span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : null}
            {accountingTab === "monthly" ? (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left">
                <thead className="border-b border-slate-200 bg-slate-50 text-[14px] font-semibold text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Month</th>
                    <th className="px-4 py-3">Advertisers Served</th>
                    <th className="px-4 py-3 text-right">Debit ({accountingCurrencyMode === "usd" ? "$" : "₹"})</th>
                    <th className="px-4 py-3 text-right">Credit ({accountingCurrencyMode === "usd" ? "$" : "₹"})</th>
                    <th className="px-4 py-3 text-right">Balance ({accountingCurrencyMode === "usd" ? "$" : "₹"})</th>
                    <th className="px-4 py-3 text-right">INR Equiv.</th>
                    <th className="px-4 py-3 text-right">Status</th>
                    <th className="px-4 py-3 text-right">Transactions</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {accountingMonthlyTrend.map((row) => {
                    const balance = row.credit - row.debit;
                    const status = balance >= 0 ? "Credited" : "Pending";
                    return (
                    [<tr key={`${row.month}-main`} className="border-b border-slate-100 text-[14px]">
                      <td className="px-4 py-3 font-semibold text-slate-900">{row.month} 2026</td>
                      <td className="px-4 py-3"><span className="inline-flex rounded-full bg-blue-50 px-2.5 py-1 text-[12px] font-medium text-blue-600">• {servedAdvertiserCount || 0} advertisers</span></td>
                      <td className="px-4 py-3 text-right font-mono text-[13px] font-semibold text-red-500">{toActiveCurrency(row.debit)}</td>
                      <td className="px-4 py-3 text-right font-mono text-[13px] font-semibold text-emerald-600">{toActiveCurrency(row.credit)}</td>
                      <td className={["px-4 py-3 text-right font-mono text-[13px] font-semibold", balance >= 0 ? "text-emerald-600" : "text-red-500"].join(" ")}>{toActiveCurrency(Math.abs(balance))}{balance < 0 ? " (Dr)" : ""}</td>
                      <td className="px-4 py-3 text-right font-mono text-[13px] text-slate-700">₹{Math.round(Math.abs(balance) * exchangeRate).toLocaleString("en-IN")}</td>
                      <td className="px-4 py-3 text-right">
                        <span className={["inline-flex rounded-full px-2.5 py-1 text-[12px] font-medium", accountingInvoicePaid ? "bg-emerald-50 text-emerald-700" : status === "Credited" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"].join(" ")}>{accountingInvoicePaid ? "Paid" : status}</span>
                      </td>
                      <td className="px-4 py-3 text-right"><button onClick={() => setAccountingExpandedMonth((prev) => (prev === row.month ? null : row.month))} className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[12px] font-medium text-blue-600">{Math.max(1, filteredCampaignRows.length)} txns ▼</button></td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button onClick={() => setAccountingPreviewOpen(true)} className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500">👁</button>
                          <button onClick={() => setAccountingEmailOpen(true)} className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500">✉️</button>
                          <button onClick={() => showAccountingMessage("📄 Generating PDF… Your download will start shortly.")} className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500">📄</button>
                          <button onClick={() => showAccountingMessage("📊 Generating XLS… Your download will start shortly.")} className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500">📊</button>
                        </div>
                      </td>
                    </tr>,
                    accountingExpandedMonth === row.month ? (
                      <tr key={`${row.month}-expanded`} className="border-b border-slate-200 bg-slate-50/60">
                        <td colSpan={9} className="px-4 py-3">
                          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                            <div className="text-[13px] font-semibold text-blue-700">📅 Day-wise Transactions — {row.month} 2026</div>
                            <div className="flex items-center gap-2">
                              <button onClick={() => showAccountingMessage("📄 Generating PDF… Your download will start shortly.")} className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[12px]">📄 Day Report PDF</button>
                              <button onClick={() => showAccountingMessage("📊 Generating XLS… Your download will start shortly.")} className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[12px]">📊 Day Report XLS</button>
                            </div>
                          </div>
                          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
                            <table className="min-w-full text-left text-[12px]">
                              <thead className="bg-slate-50 text-[14px] font-semibold text-slate-600">
                                <tr><th className="px-3 py-2">Date</th><th className="px-3 py-2">Campaign / Description</th><th className="px-3 py-2 text-right">Debit ({accountingCurrencyMode === "usd" ? "$" : "₹"})</th><th className="px-3 py-2 text-right">Credit ({accountingCurrencyMode === "usd" ? "$" : "₹"})</th><th className="px-3 py-2 text-right">Balance ({accountingCurrencyMode === "usd" ? "$" : "₹"})</th><th className="px-3 py-2 text-right">INR (₹)</th><th className="px-3 py-2 text-right">Type</th></tr>
                              </thead>
                              <tbody>
                                {transactionDetailRows.map((txn, idx) => (
                                  <tr key={`${row.month}-${idx}`} className="border-t border-slate-100">
                                    <td className="px-3 py-2 font-mono">{txn.date}</td>
                                    <td className="px-3 py-2">{txn.description}</td>
                                    <td className="px-3 py-2 text-right font-mono text-red-500">{accountingCurrencyMode === "usd" ? formatMoney(txn.debit) : `₹${Math.round(txn.debit * exchangeRate).toLocaleString("en-IN")}`}</td>
                                    <td className="px-3 py-2 text-right font-mono text-emerald-600">{txn.credit ? (accountingCurrencyMode === "usd" ? formatMoney(txn.credit) : `₹${Math.round(txn.credit * exchangeRate).toLocaleString("en-IN")}`) : "—"}</td>
                                    <td className="px-3 py-2 text-right font-mono text-emerald-600">{accountingCurrencyMode === "usd" ? formatMoney(txn.balance) : `₹${Math.round(txn.balance * exchangeRate).toLocaleString("en-IN")}`}</td>
                                    <td className="px-3 py-2 text-right font-mono">₹{Math.round(txn.inr).toLocaleString("en-IN")}</td>
                                    <td className="px-3 py-2 text-right"><span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-600">{txn.type}</span></td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </td>
                      </tr>
                    ) : null]
                  );})}
                </tbody>
              </table>
            </div>
            ) : null}
          </CardContent>
        </Card>

        {accountingEmailOpen ? (
          <div className="fixed inset-0 z-[95] flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-sm">
            <div className="flex max-h-[92vh] w-full max-w-[630px] flex-col overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.22)]">
              <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                <h3 className="text-[44px] font-semibold tracking-tight text-slate-900">✉️ Email Invoice</h3>
                <button onClick={() => setAccountingEmailOpen(false)} className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-500">✕</button>
              </div>
              <div className="flex-1 space-y-3 overflow-y-auto px-6 py-4">
                <label className="space-y-1.5"><div className="text-[17px] font-semibold text-slate-700">Advertiser</div><input value="ShopNow India · contact@shopnow.in" readOnly className="h-10 w-full rounded-xl border border-slate-300 bg-white px-4 text-[15px] text-slate-800" /></label>
                <label className="space-y-1.5"><div className="text-[17px] font-semibold text-slate-700">To (Recipients)</div><input value="cfo@shopnow.in, accounts@shopnow.in" readOnly className="h-10 w-full rounded-xl border border-slate-300 bg-white px-4 text-[15px] text-slate-800" /></label>
                <label className="space-y-1.5"><div className="text-[17px] font-semibold text-slate-700">CC</div><input placeholder="Optional CC emails" className="h-10 w-full rounded-xl border border-slate-300 bg-white px-4 text-[15px] text-slate-800" /></label>
                <label className="space-y-1.5"><div className="text-[17px] font-semibold text-slate-700">Subject</div><input value="Invoice INV-2026-0042 — ShopNow India — April 2026" readOnly className="h-10 w-full rounded-xl border border-slate-300 bg-white px-4 text-[15px] text-slate-800" /></label>
                <label className="space-y-1.5"><div className="text-[17px] font-semibold text-slate-700">Invoice Period</div><input value="April 2026 (INV-2026-0042)" readOnly className="h-10 w-full rounded-xl border border-slate-300 bg-white px-4 text-[15px] text-slate-800" /></label>
                <label className="space-y-1.5"><div className="text-[17px] font-semibold text-slate-700">Currency in Invoice</div><input value="Both USD + INR" readOnly className="h-10 w-full rounded-xl border border-slate-300 bg-white px-4 text-[15px] text-slate-800" /></label>
                <label className="space-y-1.5"><div className="text-[17px] font-semibold text-slate-700">Message</div><textarea readOnly value={`Dear ShopNow India Team,\n\nPlease find attached your invoice INV-2026-0042 for advertising services rendered in April 2026.\n\nTotal Amount Due: $6,095.61 (₹5,08,699.21)\nDue Date: May 31, 2026\n\nPlease process payment at your earliest convenience. Contact us for any queries.\n\nBest regards,\nApptomizer DSP Billing Team`} className="min-h-[170px] w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-[15px] text-slate-800" /></label>
                <div className="flex items-center gap-6 border-t border-slate-200 pt-2.5 text-[14px] text-slate-700"><label><input type="checkbox" defaultChecked className="mr-2" />Attach invoice PDF</label><label><input type="checkbox" defaultChecked className="mr-2" />Attach account statement</label></div>
              </div>
              <div className="flex items-center justify-end gap-3 border-t border-slate-200 bg-white px-6 py-3">
                <Button variant="secondary" className="h-11 rounded-xl px-5" onClick={() => setAccountingEmailOpen(false)}>Cancel</Button>
                <Button variant="secondary" className="h-11 rounded-xl px-5" onClick={() => { setAccountingEmailOpen(false); setAccountingPreviewOpen(true); }}>Preview Invoice First</Button>
                <Button className="h-11 rounded-xl px-5" onClick={() => { setAccountingEmailOpen(false); setAccountingToast("Invoice sent to recipients successfully."); window.setTimeout(() => setAccountingToast(null), 2500); }}>✉️ Send Email</Button>
              </div>
            </div>
          </div>
        ) : null}

        {accountingPreviewOpen ? (
          <div className="fixed inset-0 z-[96] flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-sm">
            <div className="flex h-[92vh] w-full max-w-[900px] flex-col overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.22)]">
              <div className="flex items-center justify-between border-b border-slate-200 px-6 py-3.5">
                <div><h3 className="text-[18px] font-semibold tracking-tight text-slate-900">Invoice Preview</h3><p className="text-[14px] text-slate-500">INV-2026-0042 · ShopNow India · April 2026</p></div>
                <div className="flex items-center gap-2">
                  <select value={accountingPreviewCurrency} onChange={(e) => setAccountingPreviewCurrency(e.target.value as "both" | "usd" | "inr")} className="h-11 rounded-xl border border-slate-300 bg-white px-4 text-[15px]">
                    <option value="both">Both Currencies</option>
                    <option value="usd">USD ($) only</option>
                    <option value="inr">INR (₹) Only</option>
                  </select>
                  <button onClick={() => setAccountingPreviewOpen(false)} className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-500">✕</button>
                </div>
              </div>
              <div className="overflow-y-auto px-6 py-5">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <div className="text-[22px] font-semibold text-blue-600">Apptomizer DSP</div>
                    <p className="text-[14px] text-slate-500">by Ventes Avenues · Billing Division</p>
                    <div className="mt-4 space-y-0.5 font-mono text-[14px] text-slate-500">
                      <div>Ventes Avenues Technologies Pvt. Ltd.</div>
                      <div>123 Tech Park, Andheri East</div>
                      <div>Mumbai, Maharashtra 400069</div>
                      <div>GST: 27AABCV1234F1ZQ</div>
                    </div>
                  </div>
                  <div className="text-right"><div className="font-mono text-[22px] font-semibold text-slate-900">INV-2026-0042</div><div className="text-[14px] text-slate-500">Issue Date: <span className="font-semibold">May 1, 2026</span></div><div className="text-[14px] text-red-600">Due Date: <span className="font-semibold">May 31, 2026</span></div><div className="mt-2 inline-flex rounded-full bg-amber-50 px-3 py-1 text-[13px] font-medium text-amber-700">{accountingInvoicePaid ? "Paid" : "Unpaid"}</div></div>
                </div>
                <div className="mt-5 h-px w-full bg-slate-200" />
                <div className="mt-6">
                  <div className="text-[12px] font-semibold uppercase tracking-[0.12em] text-slate-500">Bill To</div>
                  <div className="mt-1 text-[20px] font-semibold text-slate-900">ShopNow India</div>
                  <div className="mt-1 text-[14px] text-slate-500">Rajesh Kumar, CFO</div>
                  <div className="text-[14px] text-slate-400">ShopNow E-Commerce Pvt. Ltd.</div>
                  <div className="text-[14px] text-slate-400">456 Commerce Hub, Powai, Mumbai 400076</div>
                  <div className="text-[14px] text-slate-400">GST: 27AABCS9876G1ZK · contact@shopnow.in</div>
                </div>
                <div className="mt-8 mb-3 flex flex-wrap gap-5">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-[18px] py-3 text-center">
                    <div className="mb-1 text-[10px] font-semibold uppercase tracking-[1px] text-slate-500">Period</div>
                    <div className="text-[14px] font-semibold text-slate-900">April 1-30, 2026</div>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-[18px] py-3 text-center">
                    <div className="mb-1 text-[10px] font-semibold uppercase tracking-[1px] text-slate-500">Campaigns</div>
                    <div className="text-[14px] font-semibold text-slate-900">3 Active</div>
                  </div>
                  <div className="rounded-lg border border-blue-200 bg-blue-50 px-[18px] py-3 text-center">
                    <div className="mb-1 text-[10px] font-semibold uppercase tracking-[1px] text-blue-600">Total Due (USD)</div>
                    <div className="text-[16px] font-bold text-blue-600">${invoiceAmountUsd.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                  </div>
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-[18px] py-3 text-center">
                    <div className="mb-1 text-[10px] font-semibold uppercase tracking-[1px] text-emerald-700">Total Due (INR)</div>
                    <div className="text-[16px] font-bold text-emerald-700">₹{invoiceAmountInr.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                  </div>
                </div>
                <div className="mt-5 rounded-xl border border-slate-200 p-4">
                  <table className="w-full text-left"><thead className="text-[11px] uppercase tracking-[0.12em] text-slate-500"><tr><th className="pb-2">Campaign / Service</th><th className="pb-2">Period</th><th className="pb-2 text-right">Impressions</th><th className="pb-2 text-right">Clicks</th>{accountingPreviewCurrency !== "inr" ? <th className="pb-2 text-right">Amount (USD)</th> : null}{accountingPreviewCurrency !== "usd" ? <th className="pb-2 text-right">Amount (INR)</th> : null}</tr></thead><tbody className="text-[15px]">
                    <tr className="border-t border-slate-200"><td className="py-2 font-semibold">ShopNow Banner Q2 (CMP-001)</td><td>Apr 1-30</td><td className="text-right font-mono">578,000</td><td className="text-right font-mono">2,376</td>{accountingPreviewCurrency !== "inr" ? <td className="text-right font-mono">$3,240.50</td> : null}{accountingPreviewCurrency !== "usd" ? <td className="text-right font-mono text-emerald-600">₹2,70,322.51</td> : null}</tr>
                    <tr className="border-t border-slate-200"><td className="py-2 font-semibold">ShopNow Video Retargeting (CMP-002)</td><td>Apr 1-30</td><td className="text-right font-mono">375,000</td><td className="text-right font-mono">1,050</td>{accountingPreviewCurrency !== "inr" ? <td className="text-right font-mono">$2,100.00</td> : null}{accountingPreviewCurrency !== "usd" ? <td className="text-right font-mono text-emerald-600">₹1,75,182.00</td> : null}</tr>
                    <tr className="border-t border-slate-200"><td className="py-2 font-semibold">App Install Push Q2 (CMP-004)</td><td>Apr 1-30</td><td className="text-right font-mono">219,000</td><td className="text-right font-mono">832</td>{accountingPreviewCurrency !== "inr" ? <td className="text-right font-mono">$755.11</td> : null}{accountingPreviewCurrency !== "usd" ? <td className="text-right font-mono text-emerald-600">₹62,991.28</td> : null}</tr>
                  </tbody></table>
                </div>
                <div className="mt-6 flex justify-end">
                  <div className="w-full max-w-[300px] rounded-xl border border-slate-200 bg-slate-50 px-6 py-5">
                    <div className="flex items-center justify-between text-[15px] text-slate-700"><span>Subtotal (USD)</span><span className="font-mono">${invoiceAmountUsd.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span></div>
                    <div className="mt-2 flex items-center justify-between text-[15px] text-slate-700"><span>Tax / GST</span><span className="font-mono">$0.00</span></div>
                    <div className="mt-2 flex items-center justify-between text-[15px] text-slate-700"><span>Amount Paid</span><span className="font-mono text-emerald-600">$0.00</span></div>
                    <div className="mt-3 border-t border-slate-200 pt-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[16px] font-semibold tracking-tight text-slate-900">Total Due</span>
                        <div className="text-right">
                          <div className="font-mono text-[16px] font-semibold text-blue-600">${invoiceAmountUsd.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                          <div className="font-mono text-[14px] font-semibold text-emerald-700">₹{invoiceAmountInr.toLocaleString("en-IN", { minimumFractionDigits: 3, maximumFractionDigits: 3 })}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] text-amber-800">Payment Instructions: Please transfer to HDFC Bank · A/C: 12345678901 · IFSC: HDFC0001234 · or pay via UPI: <strong>billing@apptomizer</strong><br />Exchange rate used: 1 USD = ₹83.42 (rate as of invoice date)</div>
                <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-3 text-[12px] text-slate-500"><span>Thank you for your business · billing@apptomizer.com · +91 22 6789 0000</span><span className="font-mono">INV-2026-0042 · Generated 5/15/2026</span></div>
              </div>
              <div className="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
                <Button variant="secondary" className="h-10 rounded-xl px-4" onClick={() => setAccountingPreviewOpen(false)}>Close</Button>
                <Button variant="secondary" className="h-10 rounded-xl px-4" onClick={() => { setAccountingPreviewOpen(false); setAccountingEmailOpen(true); }}>✉️ Email to Client</Button>
                <Button variant="secondary" className="h-10 rounded-xl px-4" onClick={() => showAccountingMessage("📄 Generating PDF… Your download will start shortly.")}>📄 Download PDF</Button>
                <Button className="h-10 rounded-xl px-4" onClick={() => { setAccountingInvoicePaid(true); setAccountingPreviewOpen(false); setAccountingToast("Invoice marked as Paid."); window.setTimeout(() => setAccountingToast(null), 2200); }}>✓ Mark as Paid</Button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    );
  };

  const renderSupplyPartners = () => {
    const scopedInventoryRows = scopedInventoryPartnerRows;
    const totalPartnersCount = scopedInventoryRows.length;
    const metricOptions: Array<{ key: string; label: string; width: string }> = [
      { key: "id", label: "ID", width: "0.9fr" }, { key: "name", label: "Partner Name", width: "1.5fr" }, { key: "type", label: "Partner Type", width: "1.2fr" },
      { key: "protocol", label: "Protocol", width: "1.2fr" }, { key: "qps", label: "QPS Limit", width: "1fr" },
      { key: "billingModel", label: "Billing Model", width: "1.2fr" }, { key: "currency", label: "Currency", width: "0.9fr" },
      { key: "email", label: "Email", width: "1.3fr" }, { key: "status", label: "Status", width: "0.9fr" },
      { key: "actions", label: "Actions", width: "1fr" },
    ];
    const fixedTrailColumns = ["status", "actions"];
    const selectedBaseColumns = inventoryPartnerVisibleColumns.filter((key) => !fixedTrailColumns.includes(key));
    const baseLimitedColumns = selectedBaseColumns.slice(0, 9);
    const statusSelected = inventoryPartnerVisibleColumns.includes("status");
    const activeColumns = [...baseLimitedColumns, ...(statusSelected ? ["status"] : []), "actions"].slice(0, 12);
    const activeColumnConfigs = metricOptions.filter((opt) => activeColumns.includes(opt.key)).sort((a, b) => activeColumns.indexOf(a.key) - activeColumns.indexOf(b.key));
    const inventoryGridTemplate = activeColumnConfigs.map((col) => col.width).join(" ");
    const filteredRows = scopedInventoryRows.filter((row) => {
      const q = inventoryPartnerSearch.trim().toLowerCase();
      const matchesSearch = !q || row.name.toLowerCase().includes(q) || row.domain.toLowerCase().includes(q) || row.id.toLowerCase().includes(q);
      const matchesType = inventoryPartnerTypeFilter === "All partners" || row.type === inventoryPartnerTypeFilter;
      const matchesStatus = inventoryPartnerStatusFilter === "All status" || row.status === inventoryPartnerStatusFilter;
      return matchesSearch && matchesType && matchesStatus;
    });
    const activePartnersCount = filteredRows.filter((partner) => partner.status === "Active").length;
    const sortedRows = [...filteredRows].sort((a, b) => {
      const key = inventoryPartnerSortKey as keyof typeof a;
      const aValue = a[key];
      const bValue = b[key];
      const parseNumber = (value: unknown) => {
        const n = Number(String(value ?? "").replace(/[^0-9.-]/g, ""));
        return Number.isFinite(n) ? n : 0;
      };
      const numericKeys = new Set(["margin", "qps", "campaigns"]);
      let compare = 0;
      if (numericKeys.has(inventoryPartnerSortKey)) {
        compare = parseNumber(aValue) - parseNumber(bValue);
      } else {
        compare = String(aValue ?? "").localeCompare(String(bValue ?? ""), undefined, { numeric: true, sensitivity: "base" });
      }
      return inventoryPartnerSortDirection === "asc" ? compare : -compare;
    });
    const inventoryTotalPages = Math.max(1, Math.ceil(sortedRows.length / inventoryPartnerPageSize));
    const normalizedInventoryPage = Math.min(inventoryPartnerPage, inventoryTotalPages);
    const paginatedInventoryRows = sortedRows.slice(
      (normalizedInventoryPage - 1) * inventoryPartnerPageSize,
      normalizedInventoryPage * inventoryPartnerPageSize,
    );

    const handleInventoryColumnToggle = (key: string) => {
      if (fixedTrailColumns.includes(key)) return;
      setInventoryPartnerVisibleColumns((current) => {
        const next = toggleTrailingColumnsWithLimit(current, key, fixedTrailColumns, 10);
        if (next.length === current.length && !current.includes(key)) {
          window.alert("Only 12 columns are allowed.");
        }
        return next;
      });
    };
    const exportInventoryCsv = () => {
      const exportColumns = metricOptions.map((item) => ({ key: item.key, label: item.label })).filter((item) => !["actions"].includes(item.key));
      const rows = filteredRows.map((row) => ({
        id: row.id, name: row.name, type: row.type, margin: `${row.margin}%`, protocol: row.protocol, qps: row.qps, country: row.country,
        billingModel: row.billingModel, currency: row.currency, paymentTerms: row.paymentTerms, nurlSupport: row.nurlSupport,
        burlSupport: row.burlSupport, admTracking: row.admTracking, adsTxt: row.adsTxt, appAdsTxt: row.appAdsTxt, sellersJson: row.sellersJson,
        supplyChain: row.supplyChain, domain: row.domain, contact: row.contact, email: row.email, status: row.status,
      }));
      const csv = [
        exportColumns.map((c) => c.label).join(","),
        ...rows.map((r) => exportColumns.map((c) => `"${String((r as Record<string, string>)[c.key] ?? "").replace(/"/g, '""')}"`).join(",")),
      ].join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "inventory-partners.csv";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    };
    const openInventoryPartnerActionConfirm = (
      action: InventoryPartnerActionIntent["action"],
      partner: typeof inventoryPartners[number],
    ) => {
      setInventoryPartnerActionIntent({
        action,
        partnerIds: [partner.id],
        partnerNames: [partner.name],
      });
    };
    const toggleInventoryPartnerSelection = (partnerId: string) => {
      setInventoryPartnerSelection((current) => toggleSelectionValue(current, partnerId));
    };
    const toggleSelectAllInventoryPartnersOnPage = () => {
      const pageIds = paginatedInventoryRows.map((row) => row.id);
      setInventoryPartnerSelection((current) => toggleSelectAllPageItems(current, pageIds));
    };
    const applyInventoryPartnerBulkAction = (action: "pause" | "active" | "delete") => {
      if (!inventoryPartnerSelection.length) return;
      const intent = buildNamedActionIntent({
        ids: inventoryPartnerSelection,
        rows: scopedInventoryRows,
        action,
        getName: (row) => row.name,
      });
      setInventoryPartnerActionIntent({ action: intent.action, partnerIds: intent.ids, partnerNames: intent.names });
    };
    const confirmInventoryPartnerAction = () => {
      if (!inventoryPartnerActionIntent) return;
      const { action, partnerIds } = inventoryPartnerActionIntent;
      if (action === "delete") {
        setInventoryPartners((current) => removeRowsByIds(current, partnerIds));
        setInventoryPartnerToast(partnerIds.length > 1 ? "Selected partners deleted." : "Partner deleted.");
      } else {
        const nextStatus = action === "activate" ? "Active" : "Pause";
        setInventoryPartners((current) => updateRowsStatusByIds(current, partnerIds, { status: nextStatus }));
        setInventoryPartnerToast(
          action === "activate"
            ? partnerIds.length > 1
              ? "Selected partners turned Active."
              : "Partner turned Active."
            : partnerIds.length > 1
              ? "Selected partners paused."
              : "Partner paused.",
        );
      }
      setInventoryPartnerSelection([]);
      setInventoryPartnerActionIntent(null);
    };
    const renderInventoryCell = (row: typeof inventoryPartners[number], key: string) => {
      return (
        <InventoryPartnerTableCell
          row={row}
          columnKey={key}
          onEdit={(partnerRow) => {
            const nextState = createInventoryPartnerEditorState(partnerRow);
            setInventoryPartnerEditingId(nextState.inventoryPartnerEditingId);
            setInventoryPartnerOnboardingSnapshot(nextState.inventoryPartnerOnboardingSnapshot ?? {});
            setInventoryPartnerName(nextState.inventoryPartnerName);
            setInventoryPartnerDomain(nextState.inventoryPartnerDomain);
            setInventoryPartnerContact(nextState.inventoryPartnerContact);
            setInventoryPartnerEmail(nextState.inventoryPartnerEmail);
            setInventoryPartnerType(nextState.inventoryPartnerType);
            setInventoryPartnerStatus(nextState.inventoryPartnerStatus);
            setInventoryPartnerCode(nextState.inventoryPartnerCode);
            setInventoryPartnerTechnicalEmail(nextState.inventoryPartnerTechnicalEmail);
            setInventoryPartnerCountry(nextState.inventoryPartnerCountry);
            setInventoryBillingModel(nextState.inventoryBillingModel);
            setInventoryCurrency(nextState.inventoryCurrency);
            setInventoryPaymentTerms(nextState.inventoryPaymentTerms);
            setInventoryMargin(nextState.inventoryMargin);
            setInventoryProtocol(nextState.inventoryProtocol);
            setInventoryQpsLimit(nextState.inventoryQpsLimit);
            setInventoryNurlSupport(nextState.inventoryNurlSupport);
            setInventoryBurlSupport(nextState.inventoryBurlSupport);
            setInventoryAdmTracking(nextState.inventoryAdmTracking);
            setInventoryAdsTxt(nextState.inventoryAdsTxt);
            setInventoryAppAdsTxt(nextState.inventoryAppAdsTxt);
            setInventorySellersJson(nextState.inventorySellersJson);
            setInventorySchain(nextState.inventorySchain);
            setInventorySupplyChannels(nextState.inventorySupplyChannels);
            setInventoryFormats(nextState.inventoryFormats);
            setInventoryEndpointUrl(nextState.inventoryEndpointUrl);
            setInventorySeatId(nextState.inventorySeatId);
            setInventoryPartnerModalOpen(true);
          }}
          onRequestAction={openInventoryPartnerActionConfirm}
        />
      );
    };

    const resetWizard = () => {
      setInventoryPartnerName("");
      setInventoryPartnerDomain("");
      setInventoryPartnerContact("");
    setInventoryPartnerEmail("");
    setInventoryPartnerType("SSP");
    setInventoryPartnerStatus("Draft");
    setInventoryPartnerCode("");
    setInventoryPartnerTechnicalEmail("");
      setInventoryPartnerCountry("Select");
    setInventoryBillingModel("Net Media Cost");
    setInventoryCurrency("USD");
    setInventoryPartnerOnboardingSnapshot({});
      setInventoryPaymentTerms("Net 30");
      setInventoryMargin("");
      setInventoryProtocol("OpenRTB 2.6");
      setInventoryEndpointUrl("");
      setInventorySeatId("");
      setInventoryQpsLimit("");
      setInventoryNurlSupport("Yes");
      setInventoryBurlSupport("Yes");
      setInventoryAdmTracking("Required");
      setInventorySupplyChannels(["Web", "App"]);
      setInventoryFormats(["Banner", "Native"]);
      setInventoryAdsTxt("Select");
      setInventoryAppAdsTxt("Select");
      setInventorySellersJson("Select");
      setInventorySchain("Select");
    };

    return (
      <SupplyPartnersPage
        totalPartnersCount={totalPartnersCount}
        activePartnersCount={activePartnersCount}
        inventoryPartnerToast={inventoryPartnerToast}
        setInventoryPartnerToast={setInventoryPartnerToast}
        setInventoryPartnerEditingId={setInventoryPartnerEditingId}
        resetWizard={resetWizard}
        setInventoryPartnerModalOpen={setInventoryPartnerModalOpen}
        inventoryPartnerSearch={inventoryPartnerSearch}
        setInventoryPartnerSearch={setInventoryPartnerSearch}
        inventoryPartnerTypeFilter={inventoryPartnerTypeFilter}
        setInventoryPartnerTypeFilter={setInventoryPartnerTypeFilter}
        inventoryPartnerStatusFilter={inventoryPartnerStatusFilter}
        setInventoryPartnerStatusFilter={setInventoryPartnerStatusFilter}
        exportInventoryCsv={exportInventoryCsv}
        inventoryPartnerMetricsRef={inventoryPartnerMetricsRef}
        inventoryPartnerMetricsOpen={inventoryPartnerMetricsOpen}
        setInventoryPartnerMetricsOpen={setInventoryPartnerMetricsOpen}
        inventoryPartnerColumnSearch={inventoryPartnerColumnSearch}
        setInventoryPartnerColumnSearch={setInventoryPartnerColumnSearch}
        metricOptions={metricOptions}
        inventoryPartnerVisibleColumns={inventoryPartnerVisibleColumns}
        fixedTrailColumns={fixedTrailColumns}
        handleInventoryColumnToggle={handleInventoryColumnToggle}
        inventoryPartnerSelection={inventoryPartnerSelection}
        applyInventoryPartnerBulkAction={applyInventoryPartnerBulkAction}
        setInventoryPartnerSelection={setInventoryPartnerSelection}
        paginatedInventoryRows={paginatedInventoryRows}
        toggleSelectAllInventoryPartnersOnPage={toggleSelectAllInventoryPartnersOnPage}
        activeColumnConfigs={activeColumnConfigs}
        renderInventorySortHeader={renderInventorySortHeader}
        inventoryGridTemplate={inventoryGridTemplate}
        toggleInventoryPartnerSelection={toggleInventoryPartnerSelection}
        renderInventoryCell={renderInventoryCell}
        filteredRows={filteredRows}
        normalizedInventoryPage={normalizedInventoryPage}
        inventoryPartnerPageSize={inventoryPartnerPageSize}
        setInventoryPartnerPageSize={setInventoryPartnerPageSize}
        setInventoryPartnerPage={setInventoryPartnerPage}
        inventoryTotalPages={inventoryTotalPages}
        inventoryPartnerActionIntent={inventoryPartnerActionIntent}
        setInventoryPartnerActionIntent={setInventoryPartnerActionIntent}
        confirmInventoryPartnerAction={confirmInventoryPartnerAction}
        inventoryPartnerModalOpen={inventoryPartnerModalOpen}
        inventoryPartnerType={inventoryPartnerType}
        setInventoryPartnerType={setInventoryPartnerType}
        inventoryPartnerName={inventoryPartnerName}
        setInventoryPartnerName={setInventoryPartnerName}
        inventoryPartnerCode={inventoryPartnerCode}
        setInventoryPartnerCode={setInventoryPartnerCode}
        inventoryPartnerEmail={inventoryPartnerEmail}
        setInventoryPartnerEmail={setInventoryPartnerEmail}
        inventoryPartnerTechnicalEmail={inventoryPartnerTechnicalEmail}
        setInventoryPartnerTechnicalEmail={setInventoryPartnerTechnicalEmail}
        inventoryPartnerCountry={inventoryPartnerCountry}
        setInventoryPartnerCountry={setInventoryPartnerCountry}
        inventoryBillingModel={inventoryBillingModel}
        setInventoryBillingModel={setInventoryBillingModel}
        inventoryCurrency={inventoryCurrency}
        setInventoryCurrency={setInventoryCurrency}
        inventoryPaymentTerms={inventoryPaymentTerms}
        setInventoryPaymentTerms={setInventoryPaymentTerms}
        inventoryMargin={inventoryMargin}
        setInventoryMargin={setInventoryMargin}
        inventoryProtocol={inventoryProtocol}
        setInventoryProtocol={setInventoryProtocol}
        inventoryEndpointUrl={inventoryEndpointUrl}
        setInventoryEndpointUrl={setInventoryEndpointUrl}
        inventorySeatId={inventorySeatId}
        setInventorySeatId={setInventorySeatId}
        inventoryQpsLimit={inventoryQpsLimit}
        setInventoryQpsLimit={setInventoryQpsLimit}
        inventoryNurlSupport={inventoryNurlSupport}
        setInventoryNurlSupport={setInventoryNurlSupport}
        inventoryBurlSupport={inventoryBurlSupport}
        setInventoryBurlSupport={setInventoryBurlSupport}
        inventoryAdmTracking={inventoryAdmTracking}
        setInventoryAdmTracking={setInventoryAdmTracking}
        inventorySupplyChannels={inventorySupplyChannels}
        setInventorySupplyChannels={setInventorySupplyChannels}
        inventoryFormats={inventoryFormats}
        setInventoryFormats={setInventoryFormats}
        inventoryAdsTxt={inventoryAdsTxt}
        setInventoryAdsTxt={setInventoryAdsTxt}
        inventoryAppAdsTxt={inventoryAppAdsTxt}
        setInventoryAppAdsTxt={setInventoryAppAdsTxt}
        inventorySellersJson={inventorySellersJson}
        setInventorySellersJson={setInventorySellersJson}
        inventorySchain={inventorySchain}
        setInventorySchain={setInventorySchain}
        inventoryPartnerOnboardingSnapshot={inventoryPartnerOnboardingSnapshot}
        setInventoryPartnerOnboardingSnapshot={setInventoryPartnerOnboardingSnapshot}
        inventoryPartnerDomain={inventoryPartnerDomain}
        inventoryPartnerContact={inventoryPartnerContact}
        inventoryPartnerStatus={inventoryPartnerStatus}
        inventoryPartnerEditingId={inventoryPartnerEditingId}
        setInventoryPartners={setInventoryPartners}
      />
    );
  };

  const renderUsersModule = () => (
    <UsersPage
      createRolePermissionMatrix={createRolePermissionMatrix}
      selectedMatrixRole={selectedMatrixRole}
      userAccounts={userAccounts}
      usersView={usersView}
      setUsersView={setUsersView}
      openCreateUserModal={openCreateUserModal}
      filteredUsers={filteredUsers}
      userSearchTerm={userSearchTerm}
      setUserSearchTerm={setUserSearchTerm}
      userRoleFilter={userRoleFilter}
      roleSearchableOptions={roleSearchableOptions}
      setUserRoleFilter={setUserRoleFilter}
      userStatusFilter={userStatusFilter}
      userStatusSearchableOptions={userStatusSearchableOptions}
      setUserStatusFilter={setUserStatusFilter}
      userAssignmentFilter={userAssignmentFilter}
      userAssignmentSearchableOptions={userAssignmentSearchableOptions}
      setUserAssignmentFilter={setUserAssignmentFilter}
      openEditUserModal={openEditUserModal}
      setUserActionIntent={setUserActionIntent}
      userRoles={userRoles}
      setSelectedMatrixRole={setSelectedMatrixRole}
      permissionColumns={permissionColumns}
      usersPermissionModules={usersPermissionModules}
      updateRoleMatrixPermission={updateRoleMatrixPermission}
      userModalOpen={userModalOpen}
      editingUserId={editingUserId}
      setUserModalOpen={setUserModalOpen}
      userForm={userForm}
      setUserForm={setUserForm}
      applyRolePresetToForm={applyRolePresetToForm}
      resolveScopedAssignments={resolveScopedAssignments}
      toggleUserAssignment={toggleUserAssignment}
      updateUserPermission={updateUserPermission}
      saveUserForm={saveUserForm}
      userActionIntent={userActionIntent}
      setUserAccounts={setUserAccounts}
      userName={userName}
      userRole={userRole}
    />
  );

  const renderPlaceholderModule = () => (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>{currentModuleLabel}</CardTitle>
          <CardDescription>Reserved panel for upcoming module-specific views</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-sm text-slate-500">
            This module stays pinned to the shared SaaS shell and will expand in the next design pass.
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Planned Enhancements</CardTitle>
          <CardDescription>Enterprise workflows queued for build-out</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-slate-600">
          <div className="rounded-lg border border-slate-200 p-3">Advanced table controls with sticky columns and saved views</div>
          <div className="rounded-lg border border-slate-200 p-3">Approval workflows and collaborative review states</div>
          <div className="rounded-lg border border-slate-200 p-3">Bulk edit actions for budget, pacing, and status management</div>
        </CardContent>
      </Card>
    </div>
  );

  const shouldShowGlobalAdvertiser = userRole !== "Publisher / SSP / Exchange" && ![
    "supplyPartners",
    "reports",
    "newReports",
    "reportingPhase1",
    "createCustomReport",
    "accounting",
    "accountingPhase1",
    "users",
    "usersPhase1",
  ].includes(selectedModule);

  return (
    <DashboardLayout
      sidebarCollapsed={sidebarCollapsed}
      onSidebarHoverChange={setSidebarHovered}
      selectedModule={selectedModule}
      onSelectModule={navigateModule}
      breadcrumbItems={breadcrumbItems}
      globalAdvertiser={globalAdvertiser}
      advertiserOptions={advertiserSearchableOptionsWithAll}
      onGlobalAdvertiserChange={setGlobalAdvertiser}
      alertsOpen={alertsOpen}
      setAlertsOpen={setAlertsOpen}
      alerts={alerts}
      profileMenuOpen={profileMenuOpen}
      setProfileMenuOpen={setProfileMenuOpen}
      profileMenuRef={profileMenuRef}
      userAvatarTheme={userAvatarTheme}
      userInitial={userInitial}
      userName={userName}
      userRole={userRole}
      operationLines={userRole === "Operations" ? (phase1User?.operationsLines ?? (phase1User?.operationsLine ? [phase1User.operationsLine] : [])).map(line => ({ perf: "Performance", web: "Web", brand: "OpenRTB" })[line]) : []}
      onLogout={onLogout}
      isAdvertiserContextLoading={isAdvertiserContextLoading}
      visibleModules={visibleModules}
      moduleLabelOverrides={isPublisherUser ? { reportingPhase1: "Reporting" } : undefined}
      showGlobalAdvertiser={shouldShowGlobalAdvertiser && !(selectedModule === "campaigns" && campaignBuilderMode === "builder") && !(selectedModule === "creatives" && creativeBuilderMode === "builder" && editingCreativeId == null)}
    >
            {selectedModule === "dashboard" || selectedModule === "dashboardPhase1"
              ? renderDashboard()
              : selectedModule === "insertionOrders"
                ? renderInsertionOrders()
              : selectedModule === "advertisers"
                  ? renderAdvertisers()
              : selectedModule === "demandAccounts"
                  ? <DemandAccountsFrame isOperations={userRole === "Operations"} operationsLine={phase1User?.role === "Operations" ? (phase1User.operationsLines ?? (phase1User.operationsLine ? [phase1User.operationsLine] : [])).join(",") : undefined} assignments={phase1User?.assignments ?? []} />
                  : selectedModule === "users"
                    ? renderUsersModule()
                  : selectedModule === "usersPhase1"
                      ? <UserPhase1Page advertiserOptions={advertiserRowsState.map((row) => row.name)} />
                  : selectedModule === "campaigns"
                    ? renderCampaigns()
                    : selectedModule === "creatives"
                      ? renderCreatives()
                  : selectedModule === "newReports"
                    ? <NewReportsPage entryContext={newReportsEntryContext ?? undefined} />
                  : selectedModule === "reportingPhase1"
                    ? <ReportingPhase1Page />
          : selectedModule === "createCustomReport"
                          ? <CreateCustomReportPage />
                      : selectedModule === "supplyPartners"
                        ? renderSupplyPartners()
                      : selectedModule === "supplyCatalogue"
                        ? <iframe title="Supply Catalogue" src={`${(import.meta as ImportMeta & { env: { BASE_URL: string } }).env.BASE_URL}supply-catalogue/index.html`} className="block w-full rounded-2xl border-0 bg-white" style={{height:"calc(100dvh - 100px)",minHeight:"420px"}} />
                      : selectedModule === "accounting"
                        ? renderAccounting()
                      : selectedModule === "accountingPhase1"
                        ? <AccountingPhase1Page campaignRowsState={campaignRowsState.map((row) => ({ advertiser: row.advertiser, name: row.name, spend: row.spend, budget: row.budget, id: row.id }))} systemAdvertiserOptions={systemAdvertiserOptions} totalCredit={accountingPhase1Summary.totalCredit} totalDebit={accountingPhase1Summary.totalDebit} availableBalance={accountingPhase1Summary.availableBalance} creditUtilization={accountingPhase1Summary.creditUtilization} />
                      : renderPlaceholderModule()}
    </DashboardLayout>
  );
}
