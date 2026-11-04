import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, SearchableSelect } from "../../components/ui/primitives";

type ReportsDetailViewProps = {
  setReportsMode: (value: any) => void;
  reportAdvertiser: string;
  unifiedReportTabs: Array<{ key: string; label: string }>;
  activeReportTab: string;
  selectedReportCampaignRows: any[];
  formatWidgetTriggerDateLabel: (value: string) => string;
  appliedReportDateRange: { start: string; end: string };
  advertiserSearchableOptions: any[];
  globalAdvertiser: string;
  updateReportAdvertiserSelection: (setters: any, params: any) => void;
  setReportAdvertiser: (value: string) => void;
  setReportAdvertiserQuery: (value: string) => void;
  setReportCampaignSelection: (value: any) => void;
  campaignRowsState: any[];
  reportCampaignRows: any[];
  reportChartsCollapsed: boolean;
  setReportChartsCollapsed: (value: any) => void;
  toggleCustomReportDatePicker: (args: any) => void;
  syncDraftReportDatePicker: () => void;
  setDraftReportDateFilter: (value: any) => void;
  setReportDatePickerOpen: (value: any) => void;
  reportDatePickerOpen: boolean;
  draftReportStartDate: string;
  draftReportEndDate: string;
  setDraftReportStartDate: (value: string) => void;
  setDraftReportEndDate: (value: string) => void;
  applyReportDateRange: () => void;
  setActiveReportTab: (value: any) => void;
  totalSpend: number;
  totalImpressions: number;
  totalClicks: number;
  avgCtr: number;
  ecpm: number;
  avgWinRate: number;
  conversions: number;
  cvr: number;
  cpc: number;
  cpa: number;
  bidRequests: number;
  bidResponses: number;
  formatMoney: (value: number) => string;
  formatCompact: (value: number) => string;
  reportReady: boolean;
  renderUnifiedTable: (rows: Array<Record<string, string | number>>, columns: string[]) => any;
  renderReportContent: () => any;
  updateReportCampaignSelection: (setter: any, params: any) => void;
};

export default function ReportsDetailView(props: ReportsDetailViewProps) {
  const {
    setReportsMode,
    reportAdvertiser,
    unifiedReportTabs,
    activeReportTab,
    selectedReportCampaignRows,
    formatWidgetTriggerDateLabel,
    appliedReportDateRange,
    advertiserSearchableOptions,
    globalAdvertiser,
    updateReportAdvertiserSelection,
    setReportAdvertiser,
    setReportAdvertiserQuery,
    setReportCampaignSelection,
    campaignRowsState,
    reportCampaignRows,
    reportChartsCollapsed,
    setReportChartsCollapsed,
    toggleCustomReportDatePicker,
    syncDraftReportDatePicker,
    setDraftReportDateFilter,
    setReportDatePickerOpen,
    reportDatePickerOpen,
    draftReportStartDate,
    draftReportEndDate,
    setDraftReportStartDate,
    setDraftReportEndDate,
    applyReportDateRange,
    setActiveReportTab,
    totalSpend,
    totalImpressions,
    totalClicks,
    avgCtr,
    ecpm,
    avgWinRate,
    conversions,
    cvr,
    cpc,
    cpa,
    bidRequests,
    bidResponses,
    formatMoney,
    formatCompact,
    reportReady,
    renderUnifiedTable,
    renderReportContent,
    updateReportCampaignSelection,
  } = props;

  return (
    <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-slate-50 text-slate-900">
      <div className="border-b border-slate-200 bg-white px-6 py-6 lg:px-8">
        <button type="button" onClick={() => setReportsMode("landing")} className="mb-3 inline-flex items-center rounded-xl border border-blue-300 bg-blue-100 px-3.5 py-1.5 text-[12px] font-bold text-blue-700 transition hover:bg-blue-200">← Back to Reports</button>
        <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500">Dashboard / Reports / {reportAdvertiser} / {unifiedReportTabs.find((tab) => tab.key === activeReportTab)?.label}</div>
        <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-[34px] font-semibold tracking-tight text-slate-950">{unifiedReportTabs.find((tab) => tab.key === activeReportTab)?.label ?? "Spend by Time"}</h1>
            <div className="mt-2 text-[13px] text-slate-400">{selectedReportCampaignRows.length} campaigns • {formatWidgetTriggerDateLabel(appliedReportDateRange.start)} - {formatWidgetTriggerDateLabel(appliedReportDateRange.end)}</div>
            <div className="mt-2 text-[12px] font-medium text-slate-500">Advertiser: <span className="font-semibold text-slate-700">{reportAdvertiser}</span> · Campaigns: <span className="font-semibold text-slate-700">{selectedReportCampaignRows.map((row) => row.name).slice(0, 2).join(", ")}{selectedReportCampaignRows.length > 2 ? ` +${selectedReportCampaignRows.length - 2}` : ""}</span></div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <SearchableSelect
              value={reportAdvertiser}
              options={advertiserSearchableOptions}
              disabled={globalAdvertiser !== "All advertisers"}
              onChange={(nextAdvertiser) =>
                updateReportAdvertiserSelection(
                  { setReportAdvertiser, setReportAdvertiserQuery, setReportCampaignSelection },
                  { advertiser: nextAdvertiser, campaignRows: campaignRowsState },
                )}
              searchPlaceholder="Search advertiser or ADV ID"
              triggerClassName="h-9 min-w-[220px] px-3 text-[12px]"
            />
            <select
              value={selectedReportCampaignRows.length === 1 ? selectedReportCampaignRows[0].id : "ALL"}
              onChange={(event) =>
                updateReportCampaignSelection(setReportCampaignSelection, {
                  value: event.target.value,
                  allCampaignIds: reportCampaignRows.map((row) => row.id),
                })}
              className="h-9 max-w-[230px] rounded-xl border border-slate-200 bg-white px-3 text-[12px] text-slate-700"
            >
              <option value="ALL">All Campaigns</option>
              {reportCampaignRows.map((row) => <option key={row.id} value={row.id}>{row.name}</option>)}
            </select>
            <button
              type="button"
              onClick={() => setReportChartsCollapsed((current: boolean) => !current)}
              className={["h-9 rounded-xl border px-3 text-[12px] font-semibold transition", reportChartsCollapsed ? "border-violet-300 bg-violet-100 text-violet-700 hover:bg-violet-200" : "border-violet-200 bg-violet-50 text-violet-700 hover:bg-violet-100"].join(" ")}
            >
              {reportChartsCollapsed ? "Expand Graphs" : "Collapse Graphs"}
            </button>
            <button
              type="button"
              onClick={() => toggleCustomReportDatePicker({ syncDraftReportDatePicker, setDraftReportDateFilter, setReportDatePickerOpen })}
              className={["h-9 rounded-xl border px-3 text-[12px] font-semibold transition", reportDatePickerOpen ? "border-indigo-500 bg-indigo-50 text-indigo-700 shadow-[0_0_0_2px_rgba(99,102,241,0.14)]" : "border-indigo-200 bg-indigo-50/70 text-indigo-700 hover:bg-indigo-100"].join(" ")}
            >
              Date
            </button>
            <Button variant="secondary" className="h-9 rounded-xl border-emerald-200 bg-emerald-50 px-3 text-[12px] font-semibold text-emerald-700 hover:bg-emerald-100">CSV</Button>
            <Button variant="secondary" className="h-9 rounded-xl border-rose-200 bg-rose-50 px-3 text-[12px] font-semibold text-rose-700 hover:bg-rose-100">PDF</Button>
            <Button variant="secondary" className="h-9 rounded-xl border-amber-200 bg-amber-50 px-3 text-[12px] font-semibold text-amber-700 hover:bg-amber-100">XLS</Button>
          </div>
        </div>
        {reportDatePickerOpen ? (
          <div className="mt-4 rounded-[16px] border border-slate-200 bg-slate-50 p-3">
            <div className="grid gap-3 md:grid-cols-2">
              <label className="space-y-1"><div className="text-[12px] font-medium text-slate-700">From</div><input type="date" value={draftReportStartDate} onChange={(event) => { setDraftReportStartDate(event.target.value); setDraftReportDateFilter("Custom range"); }} className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-700 outline-none transition focus:border-blue-400" /></label>
              <label className="space-y-1"><div className="text-[12px] font-medium text-slate-700">To</div><input type="date" value={draftReportEndDate} onChange={(event) => { setDraftReportEndDate(event.target.value); setDraftReportDateFilter("Custom range"); }} className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-700 outline-none transition focus:border-blue-400" /></label>
            </div>
            <div className="mt-3 flex items-center justify-end gap-2">
              <button type="button" onClick={() => setReportDatePickerOpen(false)} className="inline-flex h-8 items-center rounded-xl px-3 text-[12px] font-medium text-slate-600 transition hover:bg-slate-200">Cancel</button>
              <Button className="h-8 rounded-xl px-3 text-[12px]" onClick={applyReportDateRange}>Apply</Button>
            </div>
          </div>
        ) : null}
      </div>
      <div className="overflow-x-auto border-y border-slate-200 bg-white px-2 lg:px-5">
        <div className="flex min-w-max gap-2">
          {unifiedReportTabs.map((tab) => (
            <button key={tab.key} type="button" onClick={() => setActiveReportTab(tab.key)} className={["relative -mb-px whitespace-nowrap border-b-[3px] px-5 py-3.5 text-[15px] leading-none transition", activeReportTab === tab.key ? "border-blue-500 font-semibold text-blue-600" : "border-transparent font-medium text-slate-500 hover:border-slate-300 hover:text-slate-700"].join(" ")}>
              {tab.label}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-px bg-slate-200 sm:grid-cols-2 xl:grid-cols-6">
        {[
          { label: "Total Spend", value: formatMoney(totalSpend), delta: "↑ 18.4%" },
          { label: "Impressions", value: formatCompact(totalImpressions), delta: "↑ 22.1%" },
          { label: "Clicks", value: formatCompact(totalClicks), delta: "↑ 9.7%" },
          { label: "CTR", value: `${avgCtr.toFixed(2)}%`, delta: "↓ 0.02%" },
          { label: "eCPM", value: formatMoney(ecpm), delta: "↑ 3.2%" },
          { label: "Win Rate", value: `${avgWinRate.toFixed(1)}%`, delta: "↑ 4.1%" },
          { label: "Conversions", value: formatCompact(conversions), delta: "↑ 31.0%" },
          { label: "CVR", value: `${cvr.toFixed(2)}%`, delta: "↑ 0.8%" },
          { label: "CPC", value: formatMoney(cpc), delta: "↑ $0.12" },
          { label: "CPA", value: formatMoney(cpa), delta: "↓ $2.10" },
          { label: "Bid Requests", value: formatCompact(bidRequests), delta: "↑ 15.0%" },
          { label: "Bid Responses", value: formatCompact(bidResponses), delta: "↑ 12.8%" },
        ].map((item) => (
          <div key={item.label} className="bg-white px-4 py-3">
            <div className="font-mono text-[10px] uppercase tracking-[0.15em] text-slate-500">{item.label}</div>
            <div className="mt-1.5 text-[20px] font-semibold text-slate-950">{item.value}</div>
            <div className={["mt-1 font-mono text-[11px]", item.delta.includes("↓") ? "text-red-600" : "text-emerald-600"].join(" ")}>{item.delta}</div>
          </div>
        ))}
      </div>
      <div className="p-4 lg:p-8">
        {!reportReady ? (
          <Card className="rounded-[22px] border border-slate-200 bg-white"><CardContent className="p-8 text-center text-sm text-slate-500">Select at least one campaign from the report landing page to view the unified report.</CardContent></Card>
        ) : reportChartsCollapsed ? (
          <Card className="overflow-hidden rounded-[22px] border border-slate-200 bg-white">
            <CardHeader className="border-b border-slate-200">
              <CardTitle className="text-slate-950">Report Table View</CardTitle>
              <CardDescription className="text-slate-500">Graphical section is collapsed. Click "Expand Graphs" to view charts again.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {renderUnifiedTable(
                selectedReportCampaignRows.map((row) => ({
                  Campaign: row.name,
                  Spend: row.spend,
                  Impressions: Math.round(row.budget * 48),
                  Clicks: Math.round(row.budget * 48 * (row.ctr / 100)),
                  CTR: row.ctr,
                  CVR: Number((row.ctr * 0.038).toFixed(2)),
                  "Win Rate": row.winRate,
                })),
                ["Campaign", "Spend", "Impressions", "Clicks", "CTR", "CVR", "Win Rate"],
              )}
            </CardContent>
          </Card>
        ) : (
          renderReportContent()
        )}
      </div>
    </div>
  );
}
