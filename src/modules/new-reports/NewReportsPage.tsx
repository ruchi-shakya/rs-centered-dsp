import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type CampaignStatus = "Active" | "Paused" | "Complete";

type Campaign = {
  name: string;
  tag: string;
  advertiser: string;
  imp: string;
  clicks: string;
  spend: string;
  spendValue: number;
  budget: number;
  width: number;
  ctr: string;
  cpc: string;
  win: string;
  status: CampaignStatus;
};

type ReportConfig = {
  title: string;
  by: string;
  placeholder: string;
  fixed?: string[];
};

type ReportKey = keyof typeof REPORTS;
export type NewReportsEntryContext = {
  advertiser?: string;
  advertiserOptions?: string[];
  sourceModule?: "campaigns" | "creatives" | "advertisers" | "insertionOrders" | "supplyPartners";
  reportKey?: ReportKey;
  autoOpenFirstCampaign?: boolean;
  selectedCampaignId?: string | null;
  campaignItems?: Array<{
    id: string;
    name: string;
    tag: string;
    advertiser: string;
    imp: string;
    clicks: string;
    spend: string;
    spendValue: number;
    budget: number;
    width: number;
    ctr: string;
    cpc: string;
    win: string;
    status: "Active" | "Paused" | "Complete";
  }>;
  listingMode?: "campaign" | "creative";
  creativeItems?: Array<{
    id: string;
    name: string;
    advertiser: string;
    type: string;
    dimension: string;
    impressions: number;
    clicks: number;
    ctr: number;
    spendValue?: number;
    budget?: number;
    winRate?: number;
    status: "Active" | "Paused" | "Complete";
  }>;
};

const PAGE_CSS = `
.nrm-root{--bg:#f0f4fc;--surface:#fff;--surface-2:#f7f9fe;--surface-3:#eef3fb;--border:#dce5f5;--border-2:#c9d8f0;--text:#0c1a35;--text-2:#3d5278;--muted:#6b7fa3;--muted-2:#8a9fc0;--blue:#1754d9;--blue-hover:#1246c0;--blue-soft:#e8f0fd;--blue-mid:#c0d4f8;--green:#0fa968;--green-dark:#0b8a55;--green-soft:#e7f8f1;--green-mid:#9fe6c8;--amber-soft:#fef3cd;--amber-mid:#f5d38a;--shadow-sm:0 1px 3px rgba(15,30,70,.06),0 1px 2px rgba(15,30,70,.04);--shadow-md:0 4px 16px rgba(15,30,70,.08),0 1px 4px rgba(15,30,70,.04);--shadow-lg:0 12px 40px rgba(15,30,70,.10),0 2px 8px rgba(15,30,70,.05);--radius-sm:8px;--radius:12px;--radius-lg:16px;--radius-pill:999px;--font:'DM Sans',system-ui,sans-serif;--mono:'DM Mono','Menlo',monospace;--t:150ms cubic-bezier(.4,0,.2,1);font-family:var(--font)}
.nrm-root *,.nrm-root *::before,.nrm-root *::after{box-sizing:border-box}
.nrm-page-header{display:flex;align-items:flex-start;justify-content:space-between;gap:20px;margin-bottom:22px}
.nrm-page-header h1{font-size:24px;font-weight:700;letter-spacing:-.025em;line-height:1.2;color:var(--text)}
.nrm-page-header p{margin-top:6px;color:var(--muted);font-size:13.5px;line-height:1.55;max-width:560px}
.nrm-panel{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius-lg);box-shadow:var(--shadow-md);overflow:hidden}
.nrm-filters{display:grid;grid-template-columns:minmax(260px,1fr) 185px 185px 170px 170px auto;gap:10px;padding:16px;border-bottom:1px solid var(--border);align-items:center;background:var(--surface)}
.nrm-custom-date{display:grid;grid-template-columns:175px 175px 1fr;gap:10px;align-items:end;padding:0 16px 16px;border-bottom:1px solid var(--border);background:var(--surface-2);animation:nrm-slideDown .2s ease}
@keyframes nrm-slideDown{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:translateY(0)}}
@keyframes nrm-fadeIn{from{opacity:0}to{opacity:1}}
@keyframes nrm-popIn{from{opacity:0;transform:translateY(-6px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}
.nrm-date-hint{font-size:12px;color:var(--muted);font-weight:500;padding-bottom:8px;line-height:1.4}
.nrm-field{height:38px;border:1.5px solid var(--border);border-radius:var(--radius-sm);background:var(--surface);font-family:var(--font);font-size:13.5px;color:var(--text-2);padding:0 12px;width:100%;outline:none;transition:border-color var(--t),box-shadow var(--t);appearance:none;-webkit-appearance:none}
.nrm-field:focus{border-color:var(--blue);box-shadow:0 0 0 3px rgba(23,84,217,.12);color:var(--text)}
.nrm-field select,.nrm-field option{font-family:var(--font)}
select.nrm-field{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%236b7fa3' stroke-width='1.5' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 12px center;padding-right:32px;cursor:pointer}
select.nrm-field:hover{border-color:var(--blue-mid)}
.nrm-search{position:relative}
.nrm-search-icon{position:absolute;left:12px;top:50%;transform:translateY(-50%);color:var(--muted-2);pointer-events:none;display:flex}
.nrm-search input{padding-left:38px}
.nrm-btn{height:38px;border:1.5px solid var(--border);border-radius:var(--radius-sm);background:var(--surface);font-family:var(--font);font-size:13.5px;font-weight:600;color:var(--text-2);padding:0 14px;display:inline-flex;align-items:center;justify-content:center;gap:7px;cursor:pointer;white-space:nowrap;transition:background var(--t),border-color var(--t),color var(--t),box-shadow var(--t),transform var(--t);letter-spacing:-.01em}
.nrm-btn:hover{background:var(--surface-2);border-color:var(--border-2)}
.nrm-btn:active{transform:scale(.98)}
.nrm-btn.primary{background:var(--blue);border-color:var(--blue);color:#fff;box-shadow:0 2px 8px rgba(23,84,217,.25)}
.nrm-btn.primary:hover{background:var(--blue-hover);border-color:var(--blue-hover);box-shadow:0 4px 14px rgba(23,84,217,.30)}
.nrm-btn.soft{background:var(--blue-soft);border-color:var(--blue-mid);color:var(--blue)}
.nrm-btn.soft:hover{background:#dde8fc;border-color:var(--blue)}
.nrm-btn.green{background:var(--green-soft);border-color:var(--green-mid);color:var(--green-dark)}
.nrm-btn.green:hover{background:#d4f4e8;border-color:var(--green)}
.nrm-btn.mini{height:30px;font-size:12.5px;padding:0 11px;border-radius:7px;font-weight:600}
.nrm-table-wrap{overflow-x:auto}
table.nrm-table{width:100%;border-collapse:collapse}
table.nrm-table thead tr{background:var(--surface-2)}
table.nrm-table th{color:var(--muted);font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;text-align:left;padding:11px 14px;border-bottom:1px solid var(--border);white-space:nowrap}
table.nrm-table th:first-child{padding-left:18px}
table.nrm-table td{padding:13px 14px;border-bottom:1px solid var(--border);color:var(--text-2);font-size:13.5px;vertical-align:middle}
table.nrm-table td:first-child{padding-left:18px}
.nrm-campaign-row{transition:background var(--t)}
.nrm-campaign-row:hover td{background:var(--surface-2)}
.nrm-campaign-row.active td{background:#f0f6ff;border-bottom-color:var(--blue-mid)}
.nrm-campaign-name strong{display:block;font-size:14px;font-weight:600;color:var(--text);letter-spacing:-.01em}
.nrm-campaign-name span{display:block;margin-top:3px;color:var(--muted);font-size:12px}
.nrm-progress{width:110px;height:6px;border-radius:var(--radius-pill);background:var(--surface-3);overflow:hidden;margin-bottom:5px}
.nrm-progress-bar{display:block;height:100%;border-radius:var(--radius-pill);background:linear-gradient(90deg,var(--green) 0%,#14c97c 100%)}
.nrm-small{font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums}
.nrm-status{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:var(--radius-pill);font-size:11.5px;font-weight:700;letter-spacing:.02em}
.nrm-status::before{content:'';width:5px;height:5px;border-radius:50%;background:currentColor;opacity:.8}
.nrm-status.active{background:var(--green-soft);color:#087a4e;border:1px solid var(--green-mid)}
.nrm-status.paused{background:var(--amber-soft);color:#92520b;border:1px solid var(--amber-mid)}
.nrm-status.complete{background:var(--blue-soft);color:var(--blue);border:1px solid var(--blue-mid)}
.nrm-drawer-cell{padding:0!important}
.nrm-drawer{background:var(--surface-2);border-top:2px solid var(--blue-mid);animation:nrm-fadeIn .2s ease}
.nrm-report-main{padding:20px 20px 16px}
.nrm-report-top{display:flex;justify-content:space-between;gap:16px;align-items:flex-start;margin-bottom:16px}
.nrm-report-top h2{font-size:18px;font-weight:700;letter-spacing:-.02em;color:var(--text)}
.nrm-report-top p{margin-top:4px;color:var(--muted);font-size:13px}
.nrm-range{display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end}
.nrm-pill{height:28px;border:1.5px solid var(--border);background:var(--surface);border-radius:var(--radius-pill);padding:0 12px;color:var(--muted);font-weight:600;font-size:12px;cursor:pointer;font-family:var(--font);transition:all var(--t)}
.nrm-pill:hover{border-color:var(--blue-mid);color:var(--blue);background:var(--blue-soft)}
.nrm-pill.active{background:var(--blue);border-color:var(--blue);color:#fff;box-shadow:0 2px 6px rgba(23,84,217,.20)}
.nrm-report-selector{display:flex;justify-content:space-between;gap:12px;align-items:flex-end;padding:14px;background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);margin-bottom:14px;box-shadow:var(--shadow-sm)}
.nrm-report-left{display:flex;gap:10px;align-items:flex-end;min-width:280px}
.nrm-report-left>div{width:250px}
.nrm-report-actions{display:flex;gap:8px;align-items:flex-end;justify-content:flex-end;flex-wrap:wrap}
.nrm-report-selector label,.nrm-form-block label{font-size:11.5px;color:var(--muted);font-weight:700;text-transform:uppercase;letter-spacing:.06em;display:block;margin-bottom:6px}
.nrm-report-table-card{border:1px solid var(--border);border-radius:var(--radius);overflow:hidden;background:var(--surface);box-shadow:var(--shadow-sm)}
.nrm-report-tools{display:grid;grid-template-columns:minmax(240px,45%) 1fr;gap:10px;align-items:center;padding:11px 14px;background:var(--surface-2);border-bottom:1px solid var(--border)}
.nrm-dropdown{position:relative;display:inline-flex}
.nrm-menu{position:absolute;right:0;top:calc(100% + 8px);background:var(--surface);border:1.5px solid var(--border);border-radius:var(--radius);box-shadow:var(--shadow-lg);width:360px;padding:10px;z-index:100;max-height:440px;overflow-y:auto;animation:nrm-popIn .15s ease}
.nrm-menu.wide{width:460px}
.nrm-menu h4{font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:var(--muted);margin:4px 8px 10px}
.nrm-check{display:flex;align-items:center;gap:8px;padding:7px 8px;font-size:13px;color:var(--text-2);border-radius:6px;cursor:pointer;transition:background var(--t)}
.nrm-check:hover{background:var(--surface-2)}
.nrm-check.muted{color:var(--muted)}
.nrm-metric-section{border-top:1px solid var(--border);margin-top:8px;padding-top:8px}
.nrm-metric-subtitle{font-size:10.5px;color:var(--muted-2);text-transform:uppercase;letter-spacing:.09em;font-weight:700;margin:6px 8px 8px}
.nrm-download-check{display:flex;align-items:center;gap:8px;padding:7px 8px;font-size:13px;color:var(--text-2);border-radius:6px;cursor:pointer;transition:background var(--t)}
.nrm-download-check:hover{background:var(--blue-soft);color:var(--blue)}
.nrm-schedule-form{border:1.5px solid var(--blue-mid);background:#f3f8ff;border-radius:var(--radius);padding:14px;margin-bottom:14px;display:grid;grid-template-columns:repeat(5,1fr) auto;gap:10px;align-items:end;animation:nrm-slideDown .2s ease}
.nrm-form-block .nrm-field{height:36px;border-radius:var(--radius-sm);font-size:13px}
.nrm-report-pagination{display:flex;align-items:center;justify-content:space-between;gap:12px;border-top:1px solid var(--border);background:var(--surface);padding:16px 18px}
.nrm-report-count{font-size:13px;font-weight:500;color:var(--muted)}
.nrm-report-pagination-controls{display:flex;align-items:center;gap:12px}
.nrm-page-size{height:32px;min-width:86px;border-radius:10px;font-size:13px;padding:0 10px}
.nrm-page-btn{height:32px;border-radius:10px;font-size:13px;padding:0 12px}
.nrm-report-page-indicator{min-width:48px;text-align:center;font-size:14px;font-weight:600;color:var(--text-2)}
.nrm-num{font-variant-numeric:tabular-nums;font-family:var(--mono);font-size:13px;color:var(--text-2)}
.nrm-root input[type="checkbox"]{width:15px;height:15px;border-radius:4px;accent-color:var(--blue);cursor:pointer}
@media(max-width:1180px){.nrm-filters,.nrm-schedule-form{grid-template-columns:1fr 1fr}.nrm-report-selector{align-items:stretch;flex-direction:column}.nrm-report-left,.nrm-report-actions{justify-content:flex-start}.nrm-report-pagination{flex-direction:column;align-items:flex-start}.nrm-report-pagination-controls{width:100%}}
@media(max-width:700px){.nrm-page-header,.nrm-report-top{flex-direction:column}.nrm-filters,.nrm-schedule-form,.nrm-custom-date{grid-template-columns:1fr}.nrm-report-left,.nrm-report-actions{flex-direction:column;align-items:stretch}.nrm-report-left>div{width:100%}.nrm-menu{width:300px!important}}
`;

const CAMPAIGNS: Record<string, Campaign> = {
  video: { name: "Pubflux_Video_Test", tag: "Video / OpenRTB campaign", advertiser: "Pubflix", imp: "27,701", clicks: "1,327", spend: "$57.32 of $100", spendValue: 57.32, budget: 100, width: 57, ctr: "4.79%", cpc: "$0.043", win: "21.4%", status: "Active" },
  banner: { name: "BannerTest", tag: "Banner / Display campaign", advertiser: "Atlas Private Wealth", imp: "40,281", clicks: "35", spend: "$22.36 of $50", spendValue: 22.36, budget: 50, width: 44, ctr: "0.087%", cpc: "$0.639", win: "18.7%", status: "Paused" },
  end: { name: "Pubflux-End-to-End", tag: "QA / Full journey campaign", advertiser: "Open Ads", imp: "269", clicks: "36", spend: "$0.151 of $100", spendValue: 0.151, budget: 100, width: 1, ctr: "13.38%", cpc: "$0.004", win: "12.8%", status: "Complete" },
  stable: { name: "Stable Money", tag: "Finance / India campaign", advertiser: "Pubflix", imp: "598", clicks: "6", spend: "$0.267 of $100", spendValue: 0.267, budget: 100, width: 2, ctr: "1.00%", cpc: "$0.045", win: "10.9%", status: "Active" },
};

const REPORTS: Record<string, ReportConfig> = {
  month: { title: "Month Performance", by: "Month", placeholder: "Search month performance..." },
  day: { title: "Day Performance", by: "Date", placeholder: "Search day performance..." },
  creative: { title: "Creative Performance", by: "Creative", placeholder: "Search creative..." },
  platform: { title: "Platform Performance", by: "Platform", placeholder: "Search platform..." },
  channel: { title: "Channel Performance", by: "Channel", placeholder: "Search channel..." },
  geo: { title: "Geo Performance", by: "Country", placeholder: "Search geo..." },
  region: { title: "Region Performance", by: "Region", placeholder: "Search region..." },
  city: { title: "City Performance", by: "City", placeholder: "Search city..." },
  os: { title: "OS Performance", by: "OS", placeholder: "Search OS..." },
  device: { title: "Device Performance", by: "Device", placeholder: "Search device..." },
  browser: { title: "Browser Performance", by: "Browser", placeholder: "Search browser..." },
  carrier: { title: "Carrier Performance", by: "Carrier", placeholder: "Search carrier..." },
  adsize: { title: "Ad Size Performance", by: "Ad Size", placeholder: "Search ad size..." },
  site: { title: "Site Performance", by: "Site", placeholder: "Search site..." },
  app: { title: "App Performance", by: "App", placeholder: "Search app..." },
  format: { title: "Creative Format Performance", by: "Format", placeholder: "Search format..." },
  video: { title: "Video Performance", by: "Campaign", placeholder: "Search video performance...", fixed: ["Impressions", "Video Start", "25% View", "50% View", "75% View", "100% Complete", "Clicks", "CTR", "CPC", "CPV", "CPM", "Spend"] },
  audio: { title: "Audio Performance", by: "Campaign", placeholder: "Search audio performance...", fixed: ["Impressions", "Audio Start", "25% Listen", "50% Listen", "75% Listen", "Audio Complete", "Clicks", "CTR", "CPC", "CPM", "Spend"] },
  category: { title: "Creative Category Performance", by: "Category", placeholder: "Search category..." },
  conversion: { title: "Conversion Performance", by: "Event", placeholder: "Search conversion event...", fixed: ["Impressions", "Clicks", "CTR", "Installs", "Conversions", "CPA", "CPC", "CPM", "CPI", "Spend", "Purchase / Order Place", "Registration", "Add To Cart"] },
  exchange: { title: "Exchange Performance", by: "Exchange", placeholder: "Search exchange..." },
};

const DIMENSION_VALUES: Record<string, string[]> = {
  month: ["May 2026", "April 2026", "March 2026", "February 2026"],
  day: ["29 May 2026", "28 May 2026", "27 May 2026", "26 May 2026"],
  creative: ["Video_15s_Amazon", "Banner_Static_320x50", "Video_30s_Test", "Native_Card_01"],
  platform: ["App", "Web", "CTV", "Mobile Web"],
  channel: ["OpenRTB", "Direct SSP", "PMP", "Programmatic Guaranteed"],
  geo: ["India", "Australia", "UAE", "United States"],
  region: ["Maharashtra", "Delhi NCR", "Victoria", "California"],
  city: ["Mumbai", "Delhi", "Melbourne", "San Francisco"],
  os: ["Android", "iOS", "Windows", "Tizen"],
  device: ["Mobile", "Desktop", "Tablet", "CTV"],
  browser: ["Chrome", "Safari", "Edge", "Samsung Browser"],
  carrier: ["Jio", "Airtel", "Vi", "Telstra"],
  adsize: ["320x50", "300x250", "728x90", "1920x1080"],
  site: ["newsdaily.com", "sportsworld.in", "techbuzz.io", "financehub.in"],
  app: ["Bouncemasters", "Puzzle Game Pro", "Weather Now", "Music Stream"],
  format: ["Banner", "Video", "Native", "Audio"],
  video: ["Pubflux_Video_Test", "Video_30s_Test", "CTV_Video_Amazon", "Rewarded_Video"],
  audio: ["Audio_15s_Test", "Music_App_Audio", "Podcast_Audio", "Streaming_Audio"],
  category: ["Shopping", "Finance", "Gaming", "Entertainment"],
  conversion: ["Install", "Purchase / Order Place", "Registration", "Add To Cart"],
  exchange: ["Google Supply", "PubMatic", "Direct SSP", "Equativ"],
};

const DEFAULT_METRICS = ["Requests", "Impressions", "Clicks", "CTR", "Installs", "Conversions", "CPA", "CPC", "CPM", "ICP", "CPI", "Spend"];
const CAMPAIGN_METRICS = ["Requests", "Bid Requests", "Eligible Requests", "Bid Responses", "Wins", "Win Rate", "No-Bid Count", "Impressions", "Clicks", "CTR", "Installs", "Conversions", "CPA", "CPC", "CPM", "eCPM", "ICP", "CPI", "Spend", "Bid Price Avg", "Floor Price Avg", "Clearing Price Avg", "Reach", "Frequency"];
const SUPPLY_METRICS = ["Exchange", "Site", "App", "Bundle ID", "Publisher", "Supply Partner", "Fill Rate", "Bid Price Avg", "Floor Price Avg", "Clearing Price Avg", "Revenue", "ROAS"];
const VIDEO_METRICS = ["Video Start", "25% View", "50% View", "75% View", "100% Complete", "VTR", "CPV", "CPCV"];
const AUDIO_METRICS = ["Audio Start", "25% Listen", "50% Listen", "75% Listen", "Audio Complete", "Listen Completion Rate"];
const PERFORMANCE_METRICS = ["Install", "Registration", "Search", "Purchase / Order Place", "Add To Cart", "Listen Song", "Ask Question", "Video Watch", "Login", "Successful Reply", "Tap Call", "Tap SMS", "Home Page / Open App", "Share", "Notification", "Tutorial Complete", "Fill In Form", "First Trip", "Load Money", "Product View", "Product Removed From Cart", "Subscription", "Product List Page", "Product Click", "Valid Install", "International Flight Booking", "Domestic Flight Booking", "Cancel Order", "Retention", "Fraud", "Others"];
const GLOBAL_METRICS = ["Impressions", "Clicks", "CTR", "CPC", "Win Rate", "Spend ($)"];
const RANGES = ["Today", "Yesterday", "7 Days", "This Month", "Lifetime", "Custom"] as const;

const METRIC_VALUES: Record<string, string[]> = {
  Requests: ["356,820", "312,440", "221,880", "198,410"],
  "Bid Requests": ["356,820", "312,440", "221,880", "198,410"],
  "Eligible Requests": ["310,402", "288,110", "201,812", "170,500"],
  "Bid Responses": ["123,440", "110,210", "90,210", "71,820"],
  Wins: ["39,120", "35,820", "20,920", "16,720"],
  "Win Rate": ["21.4%", "20.1%", "18.8%", "17.4%"],
  "No-Bid Count": ["11,220", "9,880", "8,440", "7,120"],
  Impressions: ["27,701", "21,440", "18,012", "14,880"],
  Clicks: ["1,327", "1,110", "810", "602"],
  CTR: ["4.79%", "5.18%", "4.49%", "4.05%"],
  Installs: ["218", "190", "144", "110"],
  Conversions: ["274", "240", "176", "130"],
  CPA: ["0.209", "0.224", "0.258", "0.301"],
  CPC: ["0.043", "0.046", "0.052", "0.059"],
  CPM: ["2.07", "2.21", "2.42", "2.61"],
  eCPM: ["2.07", "2.21", "2.42", "2.61"],
  ICP: ["0.99%", "1.12%", "0.98%", "0.87%"],
  CPI: ["0.263", "0.281", "0.310", "0.356"],
  Spend: ["57.32", "51.08", "42.10", "35.70"],
  "Bid Price Avg": ["0.84", "0.79", "0.73", "0.69"],
  "Floor Price Avg": ["0.42", "0.39", "0.37", "0.35"],
  "Clearing Price Avg": ["0.61", "0.58", "0.54", "0.50"],
  Reach: ["24,100", "19,880", "16,010", "12,990"],
  Frequency: ["1.15", "1.08", "1.12", "1.14"],
  Exchange: ["Google Supply", "PubMatic", "Direct SSP", "Equativ"],
  Site: ["newsdaily.com", "sportsworld.in", "techbuzz.io", "financehub.in"],
  App: ["Bouncemasters", "Puzzle Game Pro", "Weather Now", "Music Stream"],
  "Bundle ID": ["com.playgendary.sportmasters", "com.game.puzzle", "com.weather.now", "com.music.stream"],
  Publisher: ["News Daily", "Sports World", "Tech Buzz", "Music House"],
  "Supply Partner": ["Google", "PubMatic", "Pubflux Direct", "Equativ"],
  "Fill Rate": ["7.76%", "6.86%", "8.12%", "7.50%"],
  Revenue: ["112.40", "96.20", "78.10", "60.55"],
  ROAS: ["1.96x", "1.88x", "1.85x", "1.69x"],
  "Video Start": ["25,910", "20,221", "16,880", "13,120"],
  "25% View": ["20,881", "16,410", "12,920", "10,101"],
  "50% View": ["16,440", "12,100", "9,880", "7,900"],
  "75% View": ["12,770", "9,940", "7,100", "5,880"],
  "100% Complete": ["10,240", "8,110", "6,602", "4,910"],
  VTR: ["36.96%", "37.83%", "36.65%", "33.00%"],
  CPV: ["0.0044", "0.0048", "0.0051", "0.0058"],
  CPCV: ["0.0056", "0.0062", "0.0068", "0.0072"],
  "Audio Start": ["8,110", "6,982", "5,721", "4,610"],
  "25% Listen": ["6,982", "5,881", "4,720", "3,891"],
  "50% Listen": ["5,721", "4,610", "3,801", "3,110"],
  "75% Listen": ["4,610", "3,801", "3,110", "2,650"],
  "Audio Complete": ["3,982", "3,110", "2,650", "2,102"],
  "Listen Completion Rate": ["49.10%", "44.54%", "46.32%", "45.60%"],
};

function getMetricValue(metric: string, index: number): string {
  if (PERFORMANCE_METRICS.includes(metric)) return ["218", "39", "64", "12"][index % 4];
  return (METRIC_VALUES[metric] ?? ["-", "-", "-", "-"])[index % 4];
}

function defaultMetricsFor(reportKey: string): string[] {
  return REPORTS[reportKey]?.fixed ?? DEFAULT_METRICS;
}

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="6.5" cy="6.5" r="5" stroke="currentColor" strokeWidth="1.5" />
      <path d="m10.5 10.5 3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function FilterIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d="M1 3h10M3 6h6M5 9h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <rect x="1" y="2" width="10" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
      <path d="M4 1v2M8 1v2M1 5h10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d="M6 1v7M3 5.5 6 8.5 9 5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M1 10h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function FileIcon({ color }: { color: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M2 2h10v10H2z" stroke={color} strokeWidth="1.4" />
      <path d="M5 5h4M5 7h4M5 9h2" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

function Dropdown({
  trigger,
  children,
  wide = false,
}: {
  trigger: React.ReactNode;
  children: React.ReactNode;
  wide?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseDown = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handleMouseDown);
    return () => document.removeEventListener("mousedown", handleMouseDown);
  }, []);

  return (
    <div className="nrm-dropdown" ref={ref}>
      <div onClick={() => setOpen((value) => !value)}>{trigger}</div>
      {open ? <div className={`nrm-menu${wide ? " wide" : ""}`}>{children}</div> : null}
    </div>
  );
}

function ReportDrawer({ campaign, initialRange, initialReportKey = "month" }: { campaign: Campaign; initialRange: string; initialReportKey?: ReportKey }) {
  const [reportKey, setReportKey] = useState<ReportKey>(initialReportKey);
  const [range, setRange] = useState<string>(initialRange);
  const [customRange, setCustomRange] = useState(initialRange === "Custom");
  const [metrics, setMetrics] = useState<string[]>(() => defaultMetricsFor("month"));
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    setRange(initialRange);
    setCustomRange(initialRange === "Custom");
  }, [initialRange]);

  useEffect(() => {
    setReportKey(initialReportKey);
    setMetrics(defaultMetricsFor(initialReportKey));
    setSearch("");
  }, [initialReportKey]);

  const report = REPORTS[reportKey];
  const dimensions = DIMENSION_VALUES[reportKey] ?? ["Row 1", "Row 2", "Row 3"];
  const filteredDimensions = dimensions.filter((dimension) => dimension.toLowerCase().includes(search.toLowerCase()));
  const allMenuMetrics = [...new Set([...defaultMetricsFor(reportKey), ...CAMPAIGN_METRICS, ...SUPPLY_METRICS, ...VIDEO_METRICS, ...AUDIO_METRICS])];

  const toggleMetric = (metric: string, checked: boolean) => {
    setMetrics((current) => checked ? (current.includes(metric) ? current : [...current, metric]) : current.filter((value) => value !== metric));
  };

  const handleReportChange = (nextKey: ReportKey) => {
    setReportKey(nextKey);
    setMetrics(defaultMetricsFor(nextKey));
    setSearch("");
  };

  const handleRangeSelect = (nextRange: string) => {
    setRange(nextRange);
    setCustomRange(nextRange === "Custom");
  };

  return (
    <div className="nrm-drawer">
      <div className="nrm-report-main">
        <div className="nrm-report-top">
          <div>
            <h2>{report.title}</h2>
            <p>{campaign.name} · {range}</p>
          </div>
          <div className="nrm-range">
            {RANGES.map((option) => (
              <button key={option} className={`nrm-pill${range === option ? " active" : ""}`} onClick={() => handleRangeSelect(option)} type="button">
                {option}
              </button>
            ))}
          </div>
        </div>

        {customRange ? (
          <div className="nrm-custom-date" style={{ marginBottom: 14 }}>
            <div className="nrm-form-block">
              <label>Start Date</label>
              <input type="date" className="nrm-field" />
            </div>
            <div className="nrm-form-block">
              <label>End Date</label>
              <input type="date" className="nrm-field" />
            </div>
            <p className="nrm-date-hint">Custom date range applies to this report view.</p>
          </div>
        ) : null}

        <div className="nrm-report-selector">
          <div className="nrm-report-left">
            <div>
              <label>Report By</label>
              <select className="nrm-field" value={reportKey} onChange={(event) => handleReportChange(event.target.value as ReportKey)}>
                {Object.entries(REPORTS).map(([key, value]) => (
                  <option key={key} value={key}>
                    {value.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="nrm-report-actions">
            <Dropdown
              wide
              trigger={
                <button className="nrm-btn soft mini" type="button">
                  <FilterIcon /> Metrics
                </button>
              }
            >
              <div className="nrm-metric-section" style={{ borderTop: 0, marginTop: 0, paddingTop: 0 }}>
                <div className="nrm-metric-subtitle">Campaign Metrics</div>
                {allMenuMetrics.map((metric) => (
                  <label key={metric} className="nrm-check">
                    <input type="checkbox" checked={metrics.includes(metric)} onChange={(event) => toggleMetric(metric, event.target.checked)} /> {metric}
                  </label>
                ))}
              </div>
              <div className="nrm-metric-section">
                <div className="nrm-metric-subtitle">Performance Metrics</div>
                {PERFORMANCE_METRICS.map((metric) => (
                  <label key={metric} className="nrm-check muted">
                    <input type="checkbox" checked={metrics.includes(metric)} onChange={(event) => toggleMetric(metric, event.target.checked)} /> {metric}
                  </label>
                ))}
              </div>
            </Dropdown>

            <button className="nrm-btn green mini" onClick={() => setScheduleOpen((value) => !value)} type="button">
              <CalendarIcon /> Schedule
            </button>

            <Dropdown
              trigger={
                <button className="nrm-btn soft mini" type="button">
                  <DownloadIcon /> Download
                </button>
              }
            >
              <h4>Download {report.title}</h4>
              {[
                { label: "CSV File", color: "#6b7fa3" },
                { label: "Excel File", color: "#0fa968" },
                { label: "PDF File", color: "#ee0033" },
              ].map((file) => (
                <div key={file.label} className="nrm-download-check">
                  <FileIcon color={file.color} />
                  {file.label}
                </div>
              ))}
            </Dropdown>
          </div>
        </div>

        {scheduleOpen ? (
          <div className="nrm-schedule-form">
            {[
              { label: "Frequency", options: ["Daily", "Weekly", "Monthly", "First Day of Month"] },
              { label: "Time Unit", options: ["Date-wise", "Hourly-wise", "Month-wise"] },
              { label: "Date Range", options: ["Today", "Yesterday", "Last 3 Days", "Last 7 Days", "This Month", "Custom"] },
              { label: "Send Time", options: ["09:00 AM", "12:00 PM", "06:00 PM"] },
              { label: "Format", options: ["CSV", "Excel", "PDF"] },
            ].map((field) => (
              <div key={field.label} className="nrm-form-block">
                <label>{field.label}</label>
                <select className="nrm-field">{field.options.map((option) => <option key={option}>{option}</option>)}</select>
              </div>
            ))}
            <div className="nrm-form-block">
              <label>Email To</label>
              <input className="nrm-field" defaultValue="finance@company.com" />
            </div>
            <button className="nrm-btn primary mini" type="button">Save</button>
          </div>
        ) : null}

        <div className="nrm-report-table-card">
          <div className="nrm-report-tools">
            <div className="nrm-search">
              <span className="nrm-search-icon"><SearchIcon /></span>
              <input className="nrm-field" style={{ paddingLeft: 38 }} placeholder={report.placeholder} value={search} onChange={(event) => setSearch(event.target.value)} />
            </div>
            <span />
          </div>
          <div className="nrm-table-wrap">
            <table className="nrm-table">
              <thead>
                <tr>
                  <th>{report.by}</th>
                  {metrics.map((metric) => <th key={metric}>{metric}</th>)}
                </tr>
              </thead>
              <tbody>
                {filteredDimensions.map((dimension, index) => (
                  <tr key={dimension}>
                    <td>{dimension}</td>
                    {metrics.map((metric) => <td key={metric} className="nrm-num">{getMetricValue(metric, index)}</td>)}
                  </tr>
                ))}
                {filteredDimensions.length === 0 ? (
                  <tr>
                    <td colSpan={metrics.length + 1} style={{ textAlign: "center", padding: "24px", color: "var(--muted)" }}>
                      No results found.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function CampaignRow({
  campaignKey,
  campaign,
  isActive,
  onToggle,
  initialRange,
  initialReportKey,
}: {
  campaignKey: string;
  campaign: Campaign;
  isActive: boolean;
  onToggle: () => void;
  initialRange: string;
  initialReportKey?: ReportKey;
}) {
  return (
    <>
      <tr
        className={`nrm-campaign-row${isActive ? " active" : ""}`}
        onClick={(event) => {
          const target = event.target as HTMLElement;
          if (target.tagName !== "BUTTON" && target.tagName !== "INPUT") onToggle();
        }}
      >
        <td><input type="checkbox" onClick={(event) => event.stopPropagation()} /></td>
        <td className="nrm-campaign-name">
          <strong>{campaign.name}</strong>
          <span>{campaign.tag}</span>
        </td>
        <td className="nrm-num">{campaign.imp}</td>
        <td className="nrm-num">{campaign.clicks}</td>
        <td>
          <div className="nrm-progress"><span className="nrm-progress-bar" style={{ width: `${campaign.width}%` }} /></div>
          <span className="nrm-small">{campaign.spend}</span>
        </td>
        <td className="nrm-num">{campaign.ctr}</td>
        <td className="nrm-num">{campaign.cpc}</td>
        <td className="nrm-num">{campaign.win}</td>
        <td><span className={`nrm-status ${campaign.status.toLowerCase()}`}>{campaign.status}</span></td>
        <td>
          <button className={`nrm-btn${isActive ? " primary" : " soft"} mini`} onClick={(event) => { event.stopPropagation(); onToggle(); }} type="button">
            {isActive ? "Close" : "Analyze"}
          </button>
        </td>
      </tr>
      {isActive ? (
        <tr>
          <td colSpan={10} className="nrm-drawer-cell">
            <ReportDrawer campaign={campaign} initialRange={initialRange} initialReportKey={initialReportKey} />
          </td>
        </tr>
      ) : null}
    </>
  );
}

export default function NewReportsPage({ entryContext }: { entryContext?: NewReportsEntryContext }) {
  const [selectedCampaign, setSelectedCampaign] = useState<string | null>(null);
  const [reportPage, setReportPage] = useState(1);
  const [reportPageSize, setReportPageSize] = useState(10);
  const [statusFilter, setStatusFilter] = useState("All campaign status");
  const [dateRange, setDateRange] = useState("Lifetime");
  const [globalMetric, setGlobalMetric] = useState("Impressions");
  const [campaignSearch, setCampaignSearch] = useState("");
  const [advertiserFilter, setAdvertiserFilter] = useState(entryContext?.advertiser ?? "All advertisers");
  const [showCustomDate, setShowCustomDate] = useState(false);
  const listingMode = entryContext?.listingMode ?? "campaign";
  const advertiserOptions = entryContext?.advertiserOptions ?? ["All advertisers", "Pubflix", "Atlas Private Wealth", "Open Ads"];

  const creativeCampaigns = useMemo<Record<string, Campaign>>(() => {
    if (listingMode !== "creative" || !entryContext?.creativeItems?.length) return {};
    return entryContext.creativeItems.reduce<Record<string, Campaign>>((acc, creative) => {
      const spendValue = typeof creative.spendValue === "number" ? creative.spendValue : Math.max(creative.clicks * 0.043, 0.151);
      const budget = typeof creative.budget === "number" ? creative.budget : 100;
      const winRate = typeof creative.winRate === "number" ? creative.winRate : 12.8;
      acc[creative.id] = {
        name: creative.name,
        tag: `${creative.type} / ${creative.dimension}`,
        advertiser: creative.advertiser,
        imp: creative.impressions.toLocaleString("en-US"),
        clicks: creative.clicks.toLocaleString("en-US"),
        spend: `$${spendValue.toFixed(2)} of $${budget.toFixed(0)}`,
        spendValue,
        budget,
        width: Math.min(100, Math.max(1, Math.round((spendValue / Math.max(1, budget)) * 100))),
        ctr: `${creative.ctr.toFixed(2)}%`,
        cpc: creative.clicks ? `$${(spendValue / creative.clicks).toFixed(3)}` : "$0.000",
        win: `${winRate.toFixed(1)}%`,
        status: creative.status,
      };
      return acc;
    }, {});
  }, [entryContext?.creativeItems, listingMode]);

  const listingCampaigns = useMemo<Record<string, Campaign>>(() => {
    if (entryContext?.campaignItems?.length) {
      return entryContext.campaignItems.reduce<Record<string, Campaign>>((acc, campaign) => {
        acc[campaign.id] = campaign;
        return acc;
      }, {});
    }
    return listingMode === "creative" ? creativeCampaigns : CAMPAIGNS;
  }, [creativeCampaigns, entryContext?.campaignItems, listingMode]);

  const handleToggleCampaign = useCallback((key: string) => {
    setSelectedCampaign((current) => current === key ? null : key);
  }, []);

  const handleDateChange = (value: string) => {
    setDateRange(value);
    setShowCustomDate(value === "Custom");
  };

  const filteredCampaigns = useMemo(
    () => Object.entries(listingCampaigns).filter(([, campaign]) => {
      const matchesStatus = statusFilter === "All campaign status" || campaign.status === statusFilter;
      const matchesAdvertiser = advertiserFilter === "All advertisers" || campaign.advertiser === advertiserFilter;
      const term = campaignSearch.toLowerCase();
      const matchesSearch = campaign.name.toLowerCase().includes(term) || campaign.tag.toLowerCase().includes(term);
      return matchesStatus && matchesAdvertiser && matchesSearch;
    }),
    [advertiserFilter, campaignSearch, listingCampaigns, statusFilter],
  );

  const reportTotalPages = Math.max(1, Math.ceil(filteredCampaigns.length / reportPageSize));
  const normalizedReportPage = Math.min(reportPage, reportTotalPages);
  const paginatedCampaigns = useMemo(() => {
    const start = (normalizedReportPage - 1) * reportPageSize;
    return filteredCampaigns.slice(start, start + reportPageSize);
  }, [filteredCampaigns, normalizedReportPage, reportPageSize]);

  useEffect(() => {
    setAdvertiserFilter(entryContext?.advertiser ?? "All advertisers");
  }, [entryContext?.advertiser]);

  useEffect(() => {
    setReportPage(1);
  }, [advertiserFilter, campaignSearch, listingMode, statusFilter]);

  useEffect(() => {
    if (entryContext?.selectedCampaignId && filteredCampaigns.some(([key]) => key === entryContext.selectedCampaignId)) {
      setSelectedCampaign(entryContext.selectedCampaignId);
      return;
    }
    if (entryContext?.autoOpenFirstCampaign && filteredCampaigns.length > 0) {
      setSelectedCampaign(filteredCampaigns[0][0]);
      return;
    }
    setSelectedCampaign(null);
  }, [entryContext?.autoOpenFirstCampaign, entryContext?.selectedCampaignId, filteredCampaigns]);

  return (
    <div className="mx-auto w-full max-w-[1560px] space-y-5 px-6 md:px-10">
      <style>{PAGE_CSS}</style>

      <div className="nrm-root">
        <div className="nrm-panel">
          <div className="nrm-filters">
            <div className="nrm-search">
              <span className="nrm-search-icon"><SearchIcon /></span>
              <input className="nrm-field" style={{ paddingLeft: 38 }} placeholder={listingMode === "creative" ? "Search by creative name or tag..." : "Search by campaign name or tag..."} value={campaignSearch} onChange={(event) => setCampaignSearch(event.target.value)} />
            </div>
            <select className="nrm-field" value={advertiserFilter} onChange={(event) => { setAdvertiserFilter(event.target.value); setSelectedCampaign(null); }}>
              {advertiserOptions.map((advertiser) => <option key={advertiser}>{advertiser}</option>)}
            </select>
            <select className="nrm-field" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setSelectedCampaign(null); }}>
              <option>All campaign status</option>
              <option>Active</option>
              <option>Paused</option>
              <option>Complete</option>
            </select>
            <select className="nrm-field" value={dateRange} onChange={(event) => handleDateChange(event.target.value)}>
              <option>Lifetime</option>
              <option>This Month</option>
              <option>Today</option>
              <option>Yesterday</option>
              <option>7 Days</option>
              <option>Custom</option>
            </select>
            <select className="nrm-field" value={globalMetric} onChange={(event) => setGlobalMetric(event.target.value)}>
              {GLOBAL_METRICS.map((metric) => <option key={metric}>{metric}</option>)}
            </select>
            <button className="nrm-btn" type="button">
              <DownloadIcon /> Export
            </button>
          </div>

          {showCustomDate ? (
            <div className="nrm-custom-date">
              <div className="nrm-form-block">
                <label>Start Date</label>
                <input type="date" className="nrm-field" />
              </div>
              <div className="nrm-form-block">
                <label>End Date</label>
                <input type="date" className="nrm-field" />
              </div>
              <p className="nrm-date-hint">Custom date range will apply to the campaign list and all Analyze views.</p>
            </div>
          ) : null}

          <div className="nrm-table-wrap">
            <table className="nrm-table">
              <thead>
                <tr>
                  <th style={{ width: 40 }}><input type="checkbox" /></th>
                  <th style={{ minWidth: 240 }}>{listingMode === "creative" ? "Creative" : "Campaign"}</th>
                  <th>Impressions</th>
                  <th>Clicks</th>
                  <th>Spend ($)</th>
                  <th>CTR</th>
                  <th>CPC</th>
                  <th>Win Rate</th>
                  <th>Status</th>
                  <th style={{ minWidth: 100 }}>Report</th>
                </tr>
              </thead>
              <tbody>
                {paginatedCampaigns.length > 0 ? (
                  paginatedCampaigns.map(([key, campaign]) => (
                    <CampaignRow
                      key={key}
                      campaignKey={key}
                      campaign={campaign}
                      isActive={selectedCampaign === key}
                      onToggle={() => handleToggleCampaign(key)}
                      initialRange={dateRange}
                      initialReportKey={entryContext?.reportKey}
                    />
                  ))
                ) : (
                  <tr>
                    <td colSpan={10} style={{ textAlign: "center", color: "var(--muted)", padding: "32px", fontSize: "13.5px" }}>
                      No campaigns match the selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="nrm-report-pagination">
            <div className="nrm-report-count">
              {filteredCampaigns.length
                ? `Showing ${(normalizedReportPage - 1) * reportPageSize + 1}-${Math.min(normalizedReportPage * reportPageSize, filteredCampaigns.length)} of ${filteredCampaigns.length} ${listingMode === "creative" ? "creatives" : "campaigns"}`
                : `Showing 0 ${listingMode === "creative" ? "creatives" : "campaigns"}`}
            </div>
            <div className="nrm-report-pagination-controls">
              <select
                className="nrm-field nrm-page-size"
                value={reportPageSize}
                onChange={(event) => {
                  setReportPageSize(Number(event.target.value));
                  setReportPage(1);
                }}
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>
              <button
                type="button"
                className="nrm-btn nrm-page-btn"
                onClick={() => setReportPage((current) => Math.max(1, current - 1))}
                disabled={normalizedReportPage === 1}
              >
                Prev
              </button>
              <div className="nrm-report-page-indicator">{normalizedReportPage} / {reportTotalPages}</div>
              <button
                type="button"
                className="nrm-btn nrm-page-btn"
                onClick={() => setReportPage((current) => Math.min(reportTotalPages, current + 1))}
                disabled={normalizedReportPage === reportTotalPages}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
