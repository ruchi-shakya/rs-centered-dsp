import { Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type ReportStatus = "Active" | "Paused" | "Failed";
type Frequency = "Daily" | "Weekly" | "Monthly" | "First Day of Month";
type DateRange = "Today" | "Yesterday" | "Last 7 Days" | "This Month" | "Lifetime" | "Custom";
type TimeUnit = "Date Wise" | "Hour Wise" | "Month Wise";
type Page = "listing" | "builder";
type ReportAction = "pause" | "activate" | "delete";

interface CustomReport {
  id: number;
  name: string;
  io: string;
  campaigns: string;
  dimensions: string;
  metrics: string;
  dateRange: string;
  frequency: Frequency;
  format: "CSV";
  email: string;
  status: ReportStatus;
  lastSent: string;
  nextRun: string;
}

interface BuilderForm {
  reportName: string;
  io: string;
  dateRange: DateRange | string;
  startDate: string;
  endDate: string;
  timeUnit: TimeUnit;
  selectedCampaigns: string[];
  selectedDimensions: string[];
  selectedCampaignMetrics: string[];
  selectedPerfMetrics: string[];
  frequency: Frequency;
  sendTime: string;
  emailTo: string;
}

const IO_CAMPAIGNS: Record<string, string[]> = {
  "IO-Amazon-Global-Q2": ["Amazon_Global_Shopping_June", "Amazon_Prime_Video_Test", "Amazon_MX_Geo_Campaign", "Amazon_Retargeting_Install"],
  "IO-Finance-India-May": ["Stable Money", "Loan App India", "Credit Card Leads", "UPI Rewards Campaign"],
  "IO-CTV-Test-Supply": ["CTV_Test_Google_Supply", "OEM_Screensaver_Test", "Pubflux_Video_Test", "Direct_SSP_CTV"],
};

const IO_OPTIONS = Object.keys(IO_CAMPAIGNS);

const DIMENSIONS = [
  "Creative", "Platform", "Channel", "Geo", "Region", "City", "OS", "Device",
  "Browser", "Carrier", "Ad Size", "Site", "App", "Creative Format", "Video",
  "Audio", "Creative Category", "Conversion", "Exchange",
];

const CAMPAIGN_METRICS = [
  "Impressions", "Clicks", "CTR", "Conversions", "CPA", "CPC", "CPM", "CPI",
  "Spend", "Bid Responses", "Wins", "Win Rate", "eCPM", "Revenue", "ROAS",
];

const PERF_METRICS = [
  "Valid Install", "Registration", "Search", "Purchase / Order Placed", "Add to Cart",
  "Listen Song", "Ask Question", "Video Watch", "Login", "Successful Reply", "Tap Call",
  "Tap SMS", "Home Page / Open App", "Share", "Notification", "Tutorial Complete",
  "Fill in Form", "First Trip", "Load Money", "Product View", "Product Removed from Cart",
  "Subscription", "Product List Page", "Product Click", "International Flight Booking",
  "Domestic Flight Booking", "Cancel Order", "Retention", "Fraud", "Others",
];

const INITIAL_REPORTS: CustomReport[] = [
  { id: 1, name: "Amazon Geo Creative Weekly", io: "IO-Amazon-Global-Q2", campaigns: "4 campaigns", dimensions: "Geo, Creative, Platform", metrics: "Campaign + Performance", dateRange: "Last 7 Days", frequency: "Weekly", format: "CSV", email: "ops@company.com", status: "Active", lastSent: "28 May 2026, 09:00", nextRun: "04 Jun 2026, 09:00" },
  { id: 2, name: "Finance Daily Conversion Report", io: "IO-Finance-India-May", campaigns: "Stable Money, Loan App India", dimensions: "City, Device, Conversion", metrics: "Performance Metrics", dateRange: "Yesterday", frequency: "Daily", format: "CSV", email: "finance@company.com", status: "Paused", lastSent: "27 May 2026, 08:30", nextRun: "Paused" },
  { id: 3, name: "CTV Monthly Supply Report", io: "IO-CTV-Test-Supply", campaigns: "3 campaigns", dimensions: "Exchange, Video, Device", metrics: "Campaign + Video", dateRange: "This Month", frequency: "First Day of Month", format: "CSV", email: "supply@company.com", status: "Active", lastSent: "01 May 2026, 10:00", nextRun: "01 Jun 2026, 10:00" },
];

const EMPTY_FORM: BuilderForm = {
  reportName: "",
  io: IO_OPTIONS[0],
  dateRange: "Lifetime",
  startDate: "",
  endDate: "",
  timeUnit: "Date Wise",
  selectedCampaigns: [],
  selectedDimensions: [],
  selectedCampaignMetrics: [],
  selectedPerfMetrics: [],
  frequency: "Daily",
  sendTime: "09:00 AM",
  emailTo: "",
};

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap');
:root{
  --bg:#f0f4fb;--card:#fff;--line:#e2e8f4;--line-light:#edf1f9;--soft:#f7f9fe;
  --text:#0d1526;--muted:#6b7fa3;--muted-light:#94a3be;
  --blue:#1a56e8;--blue-dark:#1240c9;--blue-soft:#eff4ff;--blue-mid:#d6e4ff;
  --green:#0f9e66;--green-soft:#e8faf3;--green-mid:#9ee5c8;
  --amber:#b06f18;--amber-soft:#fff8ec;--amber-mid:#fcd97a;
  --red:#d42020;--red-soft:#fff2f2;--red-mid:#ffc9c9;
  --shadow-sm:0 1px 3px rgba(13,21,38,.06),0 1px 2px rgba(13,21,38,.04);
  --shadow:0 4px 16px rgba(13,21,38,.07),0 1px 4px rgba(13,21,38,.04);
  --shadow-lg:0 12px 32px rgba(13,21,38,.10),0 2px 8px rgba(13,21,38,.05);
  --radius-sm:8px;--radius:12px;--radius-lg:16px;
  --t:140ms cubic-bezier(.4,0,.2,1);
}
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
.cr-root{background:var(--bg);font-family:'DM Sans',-apple-system,BlinkMacSystemFont,sans-serif;color:var(--text);font-size:14px;line-height:1.5;-webkit-font-smoothing:antialiased;min-height:100vh}
.cr-module{width:100%;padding:28px 28px 40px}
.cr-page-header{margin-bottom:22px}
.cr-page-header h1{font-size:22px;font-weight:700;letter-spacing:-.03em;line-height:1.25}
.cr-page-header p{margin-top:5px;color:var(--muted);font-size:13.5px}
.cr-panel{background:var(--card);border:1px solid var(--line);border-radius:var(--radius-lg);box-shadow:var(--shadow);overflow:hidden}
.cr-content{padding:18px 20px 20px}
.cr-builder-shell{background:var(--card);border:1px solid var(--line);border-radius:var(--radius-lg);box-shadow:var(--shadow);overflow:hidden}
.cr-listing-shell{display:grid;gap:14px}
.cr-toolbar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;padding:16px 18px;border:1px solid var(--line);border-radius:18px;background:#fff;box-shadow:var(--shadow-sm)}
.cr-toolbar-left{display:flex;flex-wrap:wrap;align-items:center;gap:12px}
.cr-toolbar-right{display:flex;flex:1;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:10px}
.cr-summary-count{font-size:22px;font-weight:700;letter-spacing:-.03em;color:var(--text);white-space:nowrap}
.cr-summary-pill{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;border:1px solid #b7efcf;background:#eafaf2;color:#0d8a5c;font-size:12px;font-weight:700;white-space:nowrap}
.cr-summary-pill::before{content:'';width:7px;height:7px;border-radius:50%;background:#19a26f}
.cr-filters{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.cr-field{height:38px;border:1px solid var(--line);border-radius:var(--radius-sm);background:#fff;padding:0 12px;width:100%;color:var(--text);font-family:inherit;font-size:13px;transition:border-color var(--t),box-shadow var(--t);outline:none;appearance:none;-webkit-appearance:none}
.cr-field:focus{border-color:var(--blue);box-shadow:0 0 0 3px rgba(26,86,232,.10)}
select.cr-field{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%236b7fa3' d='M6 8L1 3h10z'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 10px center;padding-right:28px;cursor:pointer}
.cr-search{position:relative}
.cr-search-icon{position:absolute;left:11px;top:50%;transform:translateY(-50%);color:var(--muted-light);pointer-events:none;display:flex}
.cr-search input{padding-left:34px}
.cr-btn{height:36px;border:1px solid var(--line);border-radius:var(--radius-sm);background:#fff;color:#394963;font-family:inherit;font-size:12.5px;font-weight:600;padding:0 13px;display:inline-flex;align-items:center;justify-content:center;gap:6px;cursor:pointer;white-space:nowrap;transition:background var(--t),color var(--t),border-color var(--t),box-shadow var(--t),transform var(--t);letter-spacing:-.01em}
.cr-btn:hover{background:var(--soft);transform:translateY(-1px);box-shadow:var(--shadow-sm)}
.cr-btn:active{transform:translateY(0);box-shadow:none}
.cr-btn.primary{background:var(--blue);border-color:var(--blue);color:#fff;box-shadow:0 2px 8px rgba(26,86,232,.22)}
.cr-btn.primary:hover{background:var(--blue-dark);border-color:var(--blue-dark);box-shadow:0 4px 14px rgba(26,86,232,.32)}
.cr-btn.soft{background:var(--blue-soft);border-color:var(--blue-mid);color:var(--blue)}
.cr-btn.soft:hover{background:var(--blue-mid)}
.cr-list-card{border:1px solid var(--line);border-radius:18px;background:#fff;box-shadow:var(--shadow-sm);overflow:hidden}
.cr-table-wrap{background:#fff;overflow:auto}
.cr-bulk-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 16px;border-bottom:1px solid var(--line);background:#eff4ff}
.cr-bulk-count{font-size:13px;font-weight:600;color:#18438c}
.cr-bulk-actions{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.cr-bulk-btn{height:32px;border-radius:10px;border:1px solid var(--line);background:#fff;padding:0 12px;font-size:12px;font-weight:700;cursor:pointer;transition:background var(--t),transform var(--t)}
.cr-bulk-btn:hover{transform:translateY(-1px)}
.cr-bulk-btn.amber{border-color:#f4d48a;background:#fff6dc;color:#a96a18}
.cr-bulk-btn.amber:hover{background:#ffefc6}
.cr-bulk-btn.green{border-color:#b6ecd0;background:#ebfaf2;color:#0a8659}
.cr-bulk-btn.green:hover{background:#d8f5e6}
.cr-bulk-btn.red{border-color:#ffcaca;background:#fff1f1;color:#cf2525}
.cr-bulk-btn.red:hover{background:#ffe1e1}
.cr-bulk-clear{width:32px;padding:0;font-size:18px;line-height:1;color:#5c6d89}
.cr-bulk-clear:hover{background:#f8faff}
table.cr-table{width:100%;border-collapse:collapse}
table.cr-table thead tr{background:#f8fafd}
table.cr-table th{color:#64748b;font-size:14px;font-weight:600;text-align:left;padding:14px 14px;border-bottom:1px solid var(--line);white-space:nowrap;letter-spacing:.01em;text-transform:none}
table.cr-table td{padding:13px 14px;border-bottom:1px solid var(--line-light);color:#3a4a65;font-size:13px;vertical-align:middle;white-space:nowrap}
table.cr-table td:first-child,table.cr-table th:first-child{width:44px;padding-left:16px;padding-right:8px}
table.cr-table tr:last-child td{border-bottom:0}
table.cr-table tbody tr{transition:background var(--t)}
table.cr-table tbody tr:hover{background:#fafcff}
.cr-selected-row{background:#edf4ff}
.cr-check-cell{display:flex;align-items:center;justify-content:center}
.cr-check-input{width:15px;height:15px;accent-color:var(--blue);cursor:pointer}
.cr-report-name strong{display:block;color:var(--text);font-size:13.5px;font-weight:600}
.cr-report-name .sub{display:block;margin-top:3px;color:var(--muted-light);font-size:11.5px}
.cr-status{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:999px;font-size:11.5px;font-weight:600;border:1px solid transparent}
.cr-status::before{content:'';width:6px;height:6px;border-radius:50%;flex-shrink:0}
.cr-status.active{background:var(--green-soft);color:#0a8055;border-color:var(--green-mid)}
.cr-status.active::before{background:var(--green)}
.cr-status.paused{background:var(--amber-soft);color:var(--amber);border-color:var(--amber-mid)}
.cr-status.paused::before{background:var(--amber)}
.cr-status.failed{background:var(--red-soft);color:var(--red);border-color:var(--red-mid)}
.cr-status.failed::before{background:var(--red)}
.cr-action-row{display:flex;gap:4px;align-items:center}
.cr-btn-icon{width:32px;height:32px;border-radius:var(--radius-sm);border:1px solid var(--line);background:#fff;color:#394963;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;transition:background var(--t),color var(--t),border-color var(--t),box-shadow var(--t),transform var(--t);position:relative;flex-shrink:0}
.cr-btn-icon:hover{background:var(--soft);transform:translateY(-1px);box-shadow:var(--shadow-sm)}
.cr-btn-icon:active{transform:translateY(0);box-shadow:none}
.cr-btn-icon.soft{background:var(--blue-soft);border-color:var(--blue-mid);color:var(--blue)}
.cr-btn-icon.soft:hover{background:var(--blue-mid)}
.cr-btn-icon.violet{background:#f4f0ff;border-color:#d9cbff;color:#7a52db}
.cr-btn-icon.violet:hover{background:#e7ddff}
.cr-btn-icon.green{background:var(--green-soft);border-color:var(--green-mid);color:#0a8055}
.cr-btn-icon.green:hover{background:#d0f5e8}
.cr-btn-icon.red{background:var(--red-soft);border-color:var(--red-mid);color:var(--red)}
.cr-btn-icon.red:hover{background:#ffe0e0}
.cr-btn-icon.amber{background:var(--amber-soft);border-color:var(--amber-mid);color:var(--amber)}
.cr-btn-icon.amber:hover{background:#fdeec4}
.cr-btn-icon[data-tip]{position:relative}
.cr-btn-icon[data-tip]::after{content:attr(data-tip);position:absolute;bottom:calc(100% + 6px);left:50%;background:var(--text);color:#fff;font-size:11px;font-weight:500;white-space:nowrap;padding:4px 8px;border-radius:5px;pointer-events:none;opacity:0;transition:opacity .15s ease,transform .15s ease;transform:translateX(-50%) translateY(3px);z-index:200}
.cr-btn-icon[data-tip]:hover::after{opacity:1;transform:translateX(-50%) translateY(0)}
.cr-empty-state{border:1.5px dashed var(--blue-mid);background:var(--blue-soft);border-radius:var(--radius);padding:32px;text-align:center;color:var(--muted)}
.cr-builder-grid{display:grid;gap:14px}
.cr-builder-section{border:1px solid var(--line);border-radius:var(--radius);background:#fff;transition:box-shadow var(--t)}
.cr-builder-section:hover{box-shadow:var(--shadow-sm)}
.cr-section-head{padding:13px 16px;border-bottom:1px solid var(--line);background:#fafcff;display:flex;justify-content:space-between;align-items:center;gap:12px}
.cr-section-num{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:6px;background:var(--blue-soft);color:var(--blue);font-size:11px;font-weight:700;margin-right:8px;flex-shrink:0}
.cr-section-head h3{font-size:14px;font-weight:600;letter-spacing:-.01em;display:flex;align-items:center}
.cr-section-head p{margin-top:3px;color:var(--muted);font-size:12px;padding-left:30px}
.cr-section-body{padding:16px}
.cr-form-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
.cr-form-grid.two{grid-template-columns:repeat(2,1fr)}
.cr-form-label{display:block;margin-bottom:6px;color:var(--muted);font-size:11.5px;font-weight:600;letter-spacing:.02em;text-transform:uppercase}
.cr-checkbox-panel{border:1px solid var(--line);border-radius:var(--radius-sm);overflow:hidden;background:#fff}
.cr-checkbox-head{padding:10px 13px;background:#f8fafd;border-bottom:1px solid var(--line);font-size:11.5px;font-weight:600;color:#5a6a87;letter-spacing:.02em;text-transform:uppercase}
.cr-checkbox-grid{display:grid;grid-template-columns:repeat(4,1fr);max-height:210px;overflow:auto;padding:6px}
.cr-checkbox-grid.two-col{grid-template-columns:repeat(2,1fr)}
.cr-check{display:flex;gap:7px;align-items:center;padding:7px 8px;border-radius:6px;color:#3a4a65;font-size:12.5px;cursor:pointer;transition:background var(--t);user-select:none}
.cr-check:hover{background:var(--blue-soft)}
.cr-check input{accent-color:var(--blue);width:14px;height:14px;flex-shrink:0;cursor:pointer}
.cr-preview-card{border:1px solid var(--line);border-radius:var(--radius);background:#f8fafd;padding:16px}
.cr-preview-title{font-size:12px;font-weight:700;color:var(--muted);margin-bottom:12px;text-transform:uppercase;letter-spacing:.05em}
.cr-preview-list{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.cr-preview-item{background:#fff;border:1px solid var(--line);border-radius:var(--radius-sm);padding:10px 12px}
.cr-preview-item span{display:block;font-size:10.5px;color:var(--muted);font-weight:600;text-transform:uppercase;letter-spacing:.06em}
.cr-preview-item b{display:block;margin-top:4px;font-size:13px;font-weight:600;color:var(--text)}
.cr-builder-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:16px;padding-top:16px;border-top:1px solid var(--line)}
.cr-count-pill{font-size:12px;font-weight:600;color:var(--blue);background:var(--blue-soft);border:1px solid var(--blue-mid);border-radius:999px;padding:3px 10px;white-space:nowrap}
.cr-camp-wrap{position:relative}
.cr-camp-trigger{width:100%;height:38px;border:1px solid var(--line);border-radius:var(--radius-sm);background:#fff;padding:0 12px;display:flex;align-items:center;justify-content:space-between;font-family:inherit;font-size:13px;cursor:pointer;transition:border-color var(--t),box-shadow var(--t);gap:8px}
.cr-camp-trigger:hover{border-color:var(--blue-mid)}
.cr-camp-trigger.open{border-color:var(--blue);box-shadow:0 0 0 3px rgba(26,86,232,.10)}
.cr-camp-trigger span{flex:1;text-align:left;color:#3a4a65;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cr-camp-trigger svg{flex-shrink:0;color:var(--muted);transition:transform var(--t)}
.cr-camp-trigger.open svg{transform:rotate(180deg)}
.cr-camp-menu{position:absolute;top:calc(100% + 6px);left:0;right:0;background:#fff;border:1px solid var(--line);border-radius:var(--radius);box-shadow:var(--shadow-lg);z-index:50;overflow:hidden;animation:crFadeUp .15s ease}
.cr-camp-actions{display:flex;gap:8px;padding:9px 12px;border-bottom:1px solid var(--line-light);background:#f8fafd}
.cr-camp-actions button{background:none;border:none;font-family:inherit;font-size:11.5px;font-weight:600;color:var(--blue);cursor:pointer;padding:0}
.cr-camp-actions button:hover{opacity:.75}
.cr-camp-list{max-height:220px;overflow-y:auto;padding:6px;display:flex;flex-direction:column;gap:1px}
.cr-modal-overlay{display:none;position:fixed;inset:0;background:rgba(13,21,38,.45);z-index:1000;align-items:center;justify-content:center;padding:24px;backdrop-filter:blur(2px)}
.cr-modal-overlay.open{display:flex;animation:crModalIn .18s ease}
.cr-modal-box{background:var(--card);border-radius:var(--radius-lg);box-shadow:var(--shadow-lg);width:100%;max-width:560px;overflow:hidden;animation:crModalUp .2s ease}
.cr-modal-header{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:18px 20px 14px;border-bottom:1px solid var(--line);background:#fafcff}
.cr-modal-label{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);margin-bottom:4px}
.cr-modal-title{font-size:16px;font-weight:700;letter-spacing:-.02em;color:var(--text);line-height:1.3}
.cr-modal-close{width:30px;height:30px;border:1px solid var(--line);border-radius:var(--radius-sm);background:#fff;color:var(--muted);cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:background var(--t),color var(--t),border-color var(--t)}
.cr-modal-close:hover{background:var(--red-soft);color:var(--red);border-color:var(--red-mid)}
.cr-modal-body{padding:18px 20px}
.cr-modal-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.cr-modal-item{background:var(--soft);border:1px solid var(--line);border-radius:var(--radius-sm);padding:10px 12px}
.cr-modal-item span{display:block;font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);margin-bottom:4px}
.cr-modal-item b{display:block;font-size:13px;font-weight:600;color:var(--text);line-height:1.4;word-break:break-word}
.cr-modal-footer{display:flex;justify-content:flex-end;gap:8px;padding:14px 20px;border-top:1px solid var(--line);background:#fafcff}
.cr-confirm-overlay{display:flex;position:fixed;inset:0;background:rgba(13,21,38,.35);z-index:1000;align-items:center;justify-content:center;padding:24px;backdrop-filter:blur(2px)}
.cr-confirm-box{width:100%;max-width:440px;border:1px solid var(--line);border-radius:20px;background:#fff;box-shadow:var(--shadow-lg);padding:22px}
.cr-confirm-box h3{font-size:20px;font-weight:700;letter-spacing:-.03em;color:var(--text)}
.cr-confirm-box p{margin-top:10px;font-size:14px;line-height:1.6;color:#5d6f8d}
.cr-confirm-actions{display:flex;align-items:center;justify-content:flex-end;gap:8px;margin-top:18px}
.cr-confirm-btn{height:36px;border-radius:10px;padding:0 14px;border:1px solid var(--line);background:#fff;color:#46566f;font-size:13px;font-weight:600;cursor:pointer}
.cr-confirm-btn:hover{background:#f8faff}
.cr-confirm-btn.action{border-color:transparent;color:#fff}
.cr-confirm-btn.action.delete{background:#d92626}
.cr-confirm-btn.action.delete:hover{background:#c21f1f}
.cr-confirm-btn.action.pause{background:#c98717}
.cr-confirm-btn.action.pause:hover{background:#af7314}
.cr-confirm-btn.action.activate{background:#0e9b65}
.cr-confirm-btn.action.activate:hover{background:#0a8657}
.cr-toast{position:fixed;right:24px;bottom:24px;background:var(--text);color:#fff;border-radius:var(--radius-sm);padding:12px 16px 12px 14px;box-shadow:var(--shadow-lg);font-size:13px;font-weight:500;z-index:9999;display:flex;align-items:center;gap:8px;opacity:0;transform:translateY(8px);pointer-events:none;transition:opacity .2s,transform .2s}
.cr-toast::before{content:'';width:7px;height:7px;border-radius:50%;background:#4ade80;flex-shrink:0}
.cr-toast.show{opacity:1;transform:translateY(0);pointer-events:auto}
::-webkit-scrollbar{width:6px;height:6px}
::-webkit-scrollbar-track{background:transparent}
::-webkit-scrollbar-thumb{background:#d0d9ec;border-radius:99px}
::-webkit-scrollbar-thumb:hover{background:#b0bdd8}
@keyframes crFadeUp{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
@keyframes crModalIn{from{opacity:0}to{opacity:1}}
@keyframes crModalUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
@media(max-width:1200px){.cr-form-grid,.cr-form-grid.two{grid-template-columns:1fr 1fr}.cr-checkbox-grid{grid-template-columns:repeat(2,1fr)}.cr-preview-list{grid-template-columns:1fr 1fr}}
@media(max-width:700px){.cr-module{padding:14px}.cr-form-grid,.cr-form-grid.two,.cr-preview-list{grid-template-columns:1fr}.cr-checkbox-grid{grid-template-columns:1fr}.cr-action-row,.cr-builder-actions,.cr-toolbar-left,.cr-toolbar-right,.cr-bulk-bar,.cr-bulk-actions{flex-wrap:wrap}.cr-summary-count{font-size:18px}}
`;

function IcSearch() {
  return <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><circle cx="6.5" cy="6.5" r="4.5" stroke="#94a3be" strokeWidth="1.5"/><path d="M10.5 10.5L14 14" stroke="#94a3be" strokeWidth="1.5" strokeLinecap="round"/></svg>;
}
function IcPlus() {
  return <svg width="13" height="13" viewBox="0 0 14 14" fill="none"><path d="M7 1v12M1 7h12" stroke="#fff" strokeWidth="2" strokeLinecap="round"/></svg>;
}
function IcEye() {
  return <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" stroke="currentColor" strokeWidth="1.5"/><circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.5"/></svg>;
}
function IcEdit() {
  return <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M11 2.5a1.5 1.5 0 0 1 2.5 1.5L5 12.5 2 13.5l1-3L11 2.5z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}
function IcPlay() {
  return <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><polygon points="4,2 13,8 4,14" fill="currentColor"/></svg>;
}
function IcPause() {
  return <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><rect x="3" y="2" width="3.5" height="12" rx="1" fill="currentColor"/><rect x="9.5" y="2" width="3.5" height="12" rx="1" fill="currentColor"/></svg>;
}
function IcDown() {
  return <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M8 2v8M5 7l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M2 12h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>;
}
function IcChev() {
  return <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}
function IcX() {
  return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>;
}
function IcCheck() {
  return <svg width="13" height="13" viewBox="0 0 14 14" fill="none"><path d="M2 7l4 4 6-6" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}
function IcRefresh() {
  return <svg width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="M13.5 8A5.5 5.5 0 0 1 3.5 11.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/><path d="M2.5 8A5.5 5.5 0 0 1 12.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/><path d="M12 2l1 2.5-2.5.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}
function IcDownWhite() {
  return <svg width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="M8 2v8M5 7l3 3 3-3" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M2 12h12" stroke="#fff" strokeWidth="1.5" strokeLinecap="round"/></svg>;
}

function useToast() {
  const [msg, setMsg] = useState("");
  const [visible, setVisible] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  const show = useCallback((text: string) => {
    setMsg(text);
    setVisible(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setVisible(false), 2400);
  }, []);

  return { msg, visible, show };
}

function CampaignDropdown({ io, selected, onChange }: { io: string; selected: string[]; onChange: (v: string[]) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const campaigns = IO_CAMPAIGNS[io] ?? [];

  useEffect(() => {
    const handler = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const toggle = (name: string) => {
    onChange(selected.includes(name) ? selected.filter((item) => item !== name) : [...selected, name]);
  };

  const label = selected.length === 0 ? "Select campaigns..." : selected.length === 1 ? selected[0] : `${selected.length} campaigns selected`;

  return (
    <div className="cr-camp-wrap" ref={ref}>
      <button type="button" className={`cr-camp-trigger${open ? " open" : ""}`} onClick={() => setOpen((value) => !value)}>
        <span style={{ color: selected.length === 0 ? "var(--muted)" : "#3a4a65" }}>{label}</span>
        <IcChev />
      </button>
      {open ? (
        <div className="cr-camp-menu">
          <div className="cr-camp-actions">
            <button type="button" onClick={() => onChange(campaigns)}>Select all</button>
            <button type="button" onClick={() => onChange([])}>Clear all</button>
          </div>
          <div className="cr-camp-list">
            {campaigns.map((campaign) => (
              <label key={campaign} className="cr-check">
                <input type="checkbox" checked={selected.includes(campaign)} onChange={() => toggle(campaign)} /> {campaign}
              </label>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function PreviewModal({ report, onClose, onDownload }: { report: CustomReport | null; onClose: () => void; onDownload: () => void }) {
  if (!report) return null;

  const items = [
    { label: "Insertion Order", value: report.io },
    { label: "Campaigns", value: report.campaigns },
    { label: "Dimensions", value: report.dimensions },
    { label: "Metrics", value: report.metrics },
    { label: "Date Range", value: report.dateRange },
    { label: "Frequency", value: report.frequency },
    { label: "Format", value: "CSV" },
    { label: "Email To", value: report.email },
    { label: "Status", value: report.status },
    { label: "Last Run", value: report.lastSent },
    { label: "Next Run", value: report.nextRun },
  ];

  return (
    <div className="cr-modal-overlay open" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="cr-modal-box">
        <div className="cr-modal-header">
          <div>
            <div className="cr-modal-label">Scheduled Custom Report</div>
            <h2 className="cr-modal-title">{report.name}</h2>
          </div>
          <button className="cr-modal-close" onClick={onClose} type="button"><IcX /></button>
        </div>
        <div className="cr-modal-body">
          <div className="cr-modal-grid">
            {items.map((item) => (
              <div key={item.label} className="cr-modal-item">
                <span>{item.label}</span>
                <b>{item.value}</b>
              </div>
            ))}
          </div>
        </div>
        <div className="cr-modal-footer">
          <button className="cr-btn" onClick={onClose} type="button">Close</button>
          <button className="cr-btn primary" onClick={onDownload} type="button"><IcDownWhite /> Download CSV</button>
        </div>
      </div>
    </div>
  );
}

function ReportBuilder({
  editReport,
  onSave,
  onCancel,
}: {
  editReport: CustomReport | null;
  onSave: (data: Omit<CustomReport, "id" | "status" | "lastSent" | "nextRun">) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<BuilderForm>(() => {
    if (editReport) {
      return {
        ...EMPTY_FORM,
        reportName: editReport.name,
        io: editReport.io,
        dateRange: editReport.dateRange as DateRange,
        frequency: editReport.frequency,
        emailTo: editReport.email,
      };
    }
    return { ...EMPTY_FORM };
  });

  const set = <K extends keyof BuilderForm>(key: K, value: BuilderForm[K]) => setForm((current) => ({ ...current, [key]: value }));

  const toggleItem = (key: "selectedDimensions" | "selectedCampaignMetrics" | "selectedPerfMetrics", item: string) => {
    setForm((current) => {
      const arr = current[key] as string[];
      return { ...current, [key]: arr.includes(item) ? arr.filter((value) => value !== item) : [...arr, item] };
    });
  };

  const preview = {
    report: form.reportName || "—",
    io: form.io || "—",
    campaigns: form.selectedCampaigns.length ? `${form.selectedCampaigns.length} selected` : "—",
    dimensions: form.selectedDimensions.length ? form.selectedDimensions.slice(0, 4).join(", ") + (form.selectedDimensions.length > 4 ? ` +${form.selectedDimensions.length - 4}` : "") : "—",
    metrics: (form.selectedCampaignMetrics.length + form.selectedPerfMetrics.length) > 0 ? `${form.selectedCampaignMetrics.length + form.selectedPerfMetrics.length} selected` : "—",
    schedule: `${form.frequency} · ${form.sendTime}`,
    date: form.dateRange === "Custom" ? `${form.startDate || "Start"} → ${form.endDate || "End"}` : form.dateRange,
    format: "CSV",
    email: form.emailTo || "—",
  };

  const handleSave = () => {
    onSave({
      name: form.reportName || "Untitled Custom Report",
      io: form.io,
      campaigns: form.selectedCampaigns.length > 0 ? `${form.selectedCampaigns.length} campaigns` : "—",
      dimensions: form.selectedDimensions.slice(0, 3).join(", ") || "Custom",
      metrics: "Campaign + Performance",
      dateRange: form.dateRange,
      frequency: form.frequency,
      format: "CSV",
      email: form.emailTo || "—",
    });
  };

  return (
    <div className="cr-builder-grid">
      <div className="cr-builder-section">
        <div className="cr-section-head">
          <div>
            <h3><span className="cr-section-num">1</span>Report Details</h3>
            <p>Name the report and define the schedule scope.</p>
          </div>
        </div>
        <div className="cr-section-body">
          <div className="cr-form-grid">
            <div>
              <label className="cr-form-label">Report Name</label>
              <input className="cr-field" value={form.reportName} onChange={(event) => set("reportName", event.target.value)} placeholder="Enter report name…" />
            </div>
            <div>
              <label className="cr-form-label">Insertion Order</label>
              <select className="cr-field" value={form.io} onChange={(event) => { set("io", event.target.value); set("selectedCampaigns", []); }}>
                {IO_OPTIONS.map((io) => <option key={io}>{io}</option>)}
              </select>
            </div>
            <div>
              <label className="cr-form-label">Date Range</label>
              <select className="cr-field" value={form.dateRange} onChange={(event) => set("dateRange", event.target.value as DateRange)}>
                {["Today", "Yesterday", "Last 7 Days", "This Month", "Lifetime", "Custom"].map((range) => <option key={range}>{range}</option>)}
              </select>
            </div>
            <div>
              <label className="cr-form-label">Time Unit</label>
              <select className="cr-field" value={form.timeUnit} onChange={(event) => set("timeUnit", event.target.value as TimeUnit)}>
                {["Date Wise", "Hour Wise", "Month Wise"].map((unit) => <option key={unit}>{unit}</option>)}
              </select>
            </div>
          </div>
          {form.dateRange === "Custom" ? (
            <div className="cr-form-grid two" style={{ marginTop: 12 }}>
              <div>
                <label className="cr-form-label">Start Date</label>
                <input className="cr-field" type="date" value={form.startDate} onChange={(event) => set("startDate", event.target.value)} />
              </div>
              <div>
                <label className="cr-form-label">End Date</label>
                <input className="cr-field" type="date" value={form.endDate} onChange={(event) => set("endDate", event.target.value)} />
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <div className="cr-builder-section">
        <div className="cr-section-head">
          <div>
            <h3><span className="cr-section-num">2</span>Campaign Selection</h3>
            <p>Campaign list changes based on the selected insertion order. Select one or more.</p>
          </div>
          <span className="cr-count-pill">{form.selectedCampaigns.length} selected</span>
        </div>
        <div className="cr-section-body" style={{ padding: "14px 16px" }}>
          <CampaignDropdown io={form.io} selected={form.selectedCampaigns} onChange={(value) => set("selectedCampaigns", value)} />
        </div>
      </div>

      <div className="cr-builder-section">
        <div className="cr-section-head">
          <div>
            <h3><span className="cr-section-num">3</span>Inventory / Report Dimensions</h3>
            <p>Select what the report should be grouped by.</p>
          </div>
        </div>
        <div className="cr-section-body">
          <div className="cr-checkbox-panel">
            <div className="cr-checkbox-head">Dimensions to include</div>
            <div className="cr-checkbox-grid">
              {DIMENSIONS.map((dimension) => (
                <label key={dimension} className="cr-check">
                  <input type="checkbox" checked={form.selectedDimensions.includes(dimension)} onChange={() => toggleItem("selectedDimensions", dimension)} /> {dimension}
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="cr-builder-section">
        <div className="cr-section-head">
          <div>
            <h3><span className="cr-section-num">4</span>Metrics Selection</h3>
            <p>Select campaign metrics and performance conversion metrics separately.</p>
          </div>
        </div>
        <div className="cr-section-body">
          <div className="cr-form-grid two">
            <div className="cr-checkbox-panel">
              <div className="cr-checkbox-head">Campaign Metrics</div>
              <div className="cr-checkbox-grid two-col">
                {CAMPAIGN_METRICS.map((metric) => (
                  <label key={metric} className="cr-check">
                    <input type="checkbox" checked={form.selectedCampaignMetrics.includes(metric)} onChange={() => toggleItem("selectedCampaignMetrics", metric)} /> {metric}
                  </label>
                ))}
              </div>
            </div>
            <div className="cr-checkbox-panel">
              <div className="cr-checkbox-head">Performance Metrics</div>
              <div className="cr-checkbox-grid two-col">
                {PERF_METRICS.map((metric) => (
                  <label key={metric} className="cr-check">
                    <input type="checkbox" checked={form.selectedPerfMetrics.includes(metric)} onChange={() => toggleItem("selectedPerfMetrics", metric)} /> {metric}
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="cr-builder-section">
        <div className="cr-section-head">
          <div>
            <h3><span className="cr-section-num">5</span>Schedule &amp; Delivery</h3>
            <p>Define when and how the custom report should be delivered.</p>
          </div>
        </div>
        <div className="cr-section-body">
          <div className="cr-form-grid">
            <div>
              <label className="cr-form-label">Frequency</label>
              <select className="cr-field" value={form.frequency} onChange={(event) => set("frequency", event.target.value as Frequency)}>
                {(["Daily", "Weekly", "Monthly", "First Day of Month"] as Frequency[]).map((frequency) => <option key={frequency}>{frequency}</option>)}
              </select>
            </div>
            <div>
              <label className="cr-form-label">Send Time</label>
              <input className="cr-field" value={form.sendTime} onChange={(event) => set("sendTime", event.target.value)} />
            </div>
            <div>
              <label className="cr-form-label">Format</label>
              <select className="cr-field" disabled><option>CSV</option></select>
            </div>
            <div>
              <label className="cr-form-label">Email To</label>
              <input className="cr-field" value={form.emailTo} onChange={(event) => set("emailTo", event.target.value)} placeholder="email@company.com" />
            </div>
          </div>
        </div>
      </div>

      <div className="cr-builder-section">
        <div className="cr-section-head">
          <div>
            <h3><span className="cr-section-num">6</span>Preview Before Scheduling</h3>
            <p>Preview the selected report setup before creating the scheduled custom report.</p>
          </div>
          <button className="cr-btn soft" type="button"><IcRefresh /> Refresh Preview</button>
        </div>
        <div className="cr-section-body">
          <div className="cr-preview-card">
            <div className="cr-preview-title">Report Summary</div>
            <div className="cr-preview-list">
              {[
                ["Report", preview.report],
                ["IO", preview.io],
                ["Campaigns", preview.campaigns],
                ["Dimensions", preview.dimensions],
                ["Metrics", preview.metrics],
                ["Schedule", preview.schedule],
                ["Date Range", preview.date],
                ["Format", preview.format],
                ["Email", preview.email],
              ].map(([label, value]) => (
                <div key={label} className="cr-preview-item">
                  <span>{label}</span>
                  <b>{value}</b>
                </div>
              ))}
            </div>
          </div>
          <div className="cr-builder-actions">
            <button className="cr-btn" onClick={onCancel} type="button">Cancel</button>
            <button className="cr-btn primary" onClick={handleSave} type="button"><IcCheck /> {editReport ? "Update Report" : "Create Scheduled Custom Report"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ReportRow({
  report,
  selected,
  onSelect,
  onPreview,
  onEdit,
  onTogglePause,
  onDownload,
  onDelete,
}: {
  report: CustomReport;
  selected: boolean;
  onSelect: () => void;
  onPreview: () => void;
  onEdit: () => void;
  onTogglePause: () => void;
  onDownload: () => void;
  onDelete: () => void;
}) {
  return (
    <tr className={selected ? "cr-selected-row" : undefined}>
      <td className="cr-check-cell">
        <input className="cr-check-input" type="checkbox" checked={selected} onChange={onSelect} aria-label={`Select ${report.name}`} />
      </td>
      <td className="cr-report-name">
        <strong>{report.name}</strong>
        <span className="sub">Scheduled custom report</span>
      </td>
      <td>{report.frequency}</td>
      <td style={{ fontFamily: "'DM Mono', monospace", fontSize: 12 }}>{report.lastSent}</td>
      <td style={{ fontFamily: "'DM Mono', monospace", fontSize: 12 }}>{report.nextRun}</td>
      <td><span className={`cr-status ${report.status.toLowerCase()}`}>{report.status}</span></td>
      <td>
        <div className="cr-action-row">
          <button className="cr-btn-icon soft" data-tip="Preview" onClick={onPreview} type="button"><IcEye /></button>
          <button className="cr-btn-icon violet" data-tip="Edit" onClick={onEdit} type="button"><IcEdit /></button>
          <button className={`cr-btn-icon ${report.status === "Paused" ? "green" : "amber"}`} data-tip={report.status === "Paused" ? "Resume" : "Pause"} onClick={onTogglePause} type="button">
            {report.status === "Paused" ? <IcPlay /> : <IcPause />}
          </button>
          <button className="cr-btn-icon green" data-tip="Download" onClick={onDownload} type="button"><IcDown /></button>
          <button className="cr-btn-icon red" data-tip="Delete" onClick={onDelete} type="button"><Trash2 size={14} strokeWidth={1.9} /></button>
        </div>
      </td>
    </tr>
  );
}

export default function CreateCustomReportPage() {
  const [page, setPage] = useState<Page>("listing");
  const [reports, setReports] = useState<CustomReport[]>(INITIAL_REPORTS);
  const [editReport, setEditReport] = useState<CustomReport | null>(null);
  const [previewReport, setPreviewReport] = useState<CustomReport | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [freqFilter, setFreqFilter] = useState("");
  const [selection, setSelection] = useState<number[]>([]);
  const [actionIntent, setActionIntent] = useState<{ action: ReportAction; ids: number[]; names: string[] } | null>(null);
  const { msg: toastMsg, visible: toastVisible, show: showToast } = useToast();

  const nextId = useRef(INITIAL_REPORTS.length + 1);

  const filtered = reports.filter((report) => {
    const query = search.toLowerCase();
    const matchText = report.name.toLowerCase().includes(query) || report.io.toLowerCase().includes(query) || report.email.toLowerCase().includes(query);
    const matchStatus = !statusFilter || report.status === statusFilter;
    const matchFreq = !freqFilter || report.frequency === freqFilter;
    return matchText && matchStatus && matchFreq;
  });

  const activeScheduledCount = useMemo(() => reports.filter((report) => report.status === "Active").length, [reports]);
  const allVisibleSelected = filtered.length > 0 && filtered.every((report) => selection.includes(report.id));

  useEffect(() => {
    setSelection((current) => current.filter((id) => reports.some((report) => report.id === id)));
  }, [reports]);

  const openBuilder = (report: CustomReport | null = null) => {
    setEditReport(report);
    setPage("builder");
  };

  const toggleSelection = (id: number) => {
    setSelection((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  };

  const toggleSelectAllVisible = () => {
    setSelection((current) => {
      if (allVisibleSelected) return current.filter((id) => !filtered.some((report) => report.id === id));
      const next = new Set(current);
      filtered.forEach((report) => next.add(report.id));
      return Array.from(next);
    });
  };

  const handleSave = (data: Omit<CustomReport, "id" | "status" | "lastSent" | "nextRun">) => {
    if (editReport) {
      setReports((current) => current.map((report) => report.id === editReport.id ? { ...report, ...data } : report));
      showToast("Custom report updated");
    } else {
      const newReport: CustomReport = {
        ...data,
        id: nextId.current++,
        status: "Active",
        lastSent: "Not sent yet",
        nextRun: `Next ${data.frequency}`,
      };
      setReports((current) => [newReport, ...current]);
      showToast("Scheduled custom report created");
    }
    setEditReport(null);
    setPage("listing");
  };

  const handleTogglePause = (id: number) => {
    const target = reports.find((report) => report.id === id);
    if (!target) return;
    setActionIntent({ action: target.status === "Paused" ? "activate" : "pause", ids: [id], names: [target.name] });
  };

  const handleDelete = (id: number) => {
    const target = reports.find((report) => report.id === id);
    if (!target) return;
    setActionIntent({ action: "delete", ids: [id], names: [target.name] });
  };

  const openBulkAction = (action: ReportAction) => {
    const selectedReports = reports.filter((report) => selection.includes(report.id));
    if (!selectedReports.length) return;
    setActionIntent({ action, ids: selectedReports.map((report) => report.id), names: selectedReports.map((report) => report.name) });
  };

  const confirmAction = () => {
    if (!actionIntent) return;
    if (actionIntent.action === "delete") {
      setReports((current) => current.filter((report) => !actionIntent.ids.includes(report.id)));
      setSelection((current) => current.filter((id) => !actionIntent.ids.includes(id)));
      showToast(actionIntent.ids.length > 1 ? "Scheduled reports deleted" : "Scheduled report deleted");
    } else {
      const targetStatus: ReportStatus = actionIntent.action === "activate" ? "Active" : "Paused";
      setReports((current) => current.map((report) => actionIntent.ids.includes(report.id) ? { ...report, status: targetStatus, nextRun: targetStatus === "Active" ? `Next ${report.frequency}` : "Paused" } : report));
      showToast(actionIntent.action === "activate" ? (actionIntent.ids.length > 1 ? "Scheduled reports resumed" : "Scheduled report resumed") : (actionIntent.ids.length > 1 ? "Scheduled reports paused" : "Scheduled report paused"));
    }
    setActionIntent(null);
  };

  return (
      <div className="cr-root">
      <style>{CSS}</style>
      <div className="cr-module">
        {page === "listing" ? (
          <div className="cr-listing-shell">
                  <div className="cr-toolbar">
                    <div className="cr-toolbar-left">
                      <button className="cr-btn primary" onClick={() => openBuilder()} type="button"><IcPlus /> Create Custom Report</button>
                      <span className="cr-summary-count">{reports.length} Reports</span>
                      <span className="cr-summary-pill">{activeScheduledCount} active schedule{activeScheduledCount === 1 ? "" : "s"}</span>
                    </div>
                    <div className="cr-toolbar-right">
                      <div className="cr-search" style={{ width: "100%", maxWidth: 260 }}>
                        <span className="cr-search-icon"><IcSearch /></span>
                        <input className="cr-field" placeholder="Search by report name…" value={search} onChange={(event) => setSearch(event.target.value)} />
                      </div>
                      <select className="cr-field" style={{ width: 150 }} value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                        <option value="">All statuses</option>
                        <option>Active</option>
                        <option>Paused</option>
                        <option>Failed</option>
                      </select>
                      <select className="cr-field" style={{ width: 170 }} value={freqFilter} onChange={(event) => setFreqFilter(event.target.value)}>
                        <option value="">All frequencies</option>
                        <option>Daily</option>
                        <option>Weekly</option>
                        <option>Monthly</option>
                        <option>First Day of Month</option>
                      </select>
                    </div>
                  </div>

                <div className="cr-list-card">
                  {selection.length ? (
                    <div className="cr-bulk-bar">
                      <div className="cr-bulk-count">{selection.length} selected</div>
                      <div className="cr-bulk-actions">
                        <button className="cr-bulk-btn amber" type="button" onClick={() => openBulkAction("pause")}>Pause</button>
                        <button className="cr-bulk-btn green" type="button" onClick={() => openBulkAction("activate")}>Activate</button>
                        <button className="cr-bulk-btn red" type="button" onClick={() => openBulkAction("delete")}>Delete</button>
                        <button className="cr-bulk-btn cr-bulk-clear" type="button" onClick={() => setSelection([])}>×</button>
                      </div>
                    </div>
                  ) : null}
                  <div className="cr-table-wrap">
                    <table className="cr-table">
                      <thead>
                        <tr>
                          <th>
                            <div className="cr-check-cell">
                              <input className="cr-check-input" type="checkbox" aria-label="Select all custom reports" checked={allVisibleSelected} onChange={toggleSelectAllVisible} />
                            </div>
                          </th>
                          <th style={{ minWidth: 220 }}>Report Name</th>
                          <th>Frequency</th>
                          <th>Last Run</th>
                          <th>Next Run</th>
                          <th>Status</th>
                          <th style={{ minWidth: 160 }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.length === 0 ? (
                          <tr>
                            <td colSpan={7}>
                              <div className="cr-empty-state">
                                No custom reports yet.{" "}
                                <span style={{ color: "var(--blue)", fontWeight: 600, cursor: "pointer" }} onClick={() => openBuilder()}>
                                  Create your first report →
                                </span>
                              </div>
                            </td>
                          </tr>
                        ) : (
                          filtered.map((report) => (
                            <ReportRow
                              key={report.id}
                              report={report}
                              selected={selection.includes(report.id)}
                              onSelect={() => toggleSelection(report.id)}
                              onPreview={() => setPreviewReport(report)}
                              onEdit={() => openBuilder(report)}
                              onTogglePause={() => handleTogglePause(report.id)}
                              onDownload={() => showToast("Downloading CSV report")}
                              onDelete={() => handleDelete(report.id)}
                            />
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
          </div>
        ) : (
          <section className="cr-builder-shell">
            <div className="cr-content">
              <ReportBuilder
                editReport={editReport}
                onSave={handleSave}
                onCancel={() => { setEditReport(null); setPage("listing"); }}
              />
            </div>
          </section>
        )}
      </div>

      {previewReport ? (
        <PreviewModal
          report={previewReport}
          onClose={() => setPreviewReport(null)}
          onDownload={() => { showToast("Downloading CSV report"); setPreviewReport(null); }}
        />
      ) : null}

      {actionIntent ? (
        <div className="cr-confirm-overlay">
          <div className="cr-confirm-box">
            <h3>Confirm Action</h3>
            <p>
              {actionIntent.action === "delete"
                ? `Delete ${actionIntent.ids.length > 1 ? `${actionIntent.ids.length} selected scheduled reports` : actionIntent.names[0]}? This cannot be undone.`
                : actionIntent.action === "pause"
                  ? `Pause ${actionIntent.ids.length > 1 ? `${actionIntent.ids.length} scheduled reports` : actionIntent.names[0]}?`
                  : `Resume ${actionIntent.ids.length > 1 ? `${actionIntent.ids.length} scheduled reports` : actionIntent.names[0]}?`}
            </p>
            <div className="cr-confirm-actions">
              <button type="button" className="cr-confirm-btn" onClick={() => setActionIntent(null)}>Cancel</button>
              <button
                type="button"
                className={`cr-confirm-btn action ${actionIntent.action === "delete" ? "delete" : actionIntent.action === "pause" ? "pause" : "activate"}`}
                onClick={confirmAction}
              >
                {actionIntent.action === "delete" ? "Delete" : actionIntent.action === "pause" ? "Pause" : "Resume"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <div className={`cr-toast${toastVisible ? " show" : ""}`}>{toastMsg}</div>
    </div>
  );
}
