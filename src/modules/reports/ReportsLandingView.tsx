import { Badge, Button, Card, CardContent, SearchableSelect } from "../../components/ui/primitives";

type ReportsLandingViewProps = {
  advertiserSearchableOptions: any[];
  globalAdvertiser: string;
  reportStep1Done: boolean;
  reportStep2Done: boolean;
  reportStep3Done: boolean;
  reportStep4Unlocked: boolean;
  reportAdvertiser: string;
  setReportAdvertiser: (value: string) => void;
  setReportAdvertiserQuery: (value: string) => void;
  setReportCampaignSelection: (value: any) => void;
  setReportCampaignStatusFilter: (value: any) => void;
  campaignRowsState: any[];
  reportCampaignSelection: string[];
  reportCampaignRows: any[];
  visibleReportCampaignRows: any[];
  campaignStatusClasses: (status: any) => string;
  formatMoney: (value: number) => string;
  reportDateFilter: string;
  campaignDateRangeOptions: readonly any[];
  handleSelectReportDatePreset: (option: any) => void;
  applyReportDateRange: () => void;
  toggleCustomReportDatePicker: (args: any) => void;
  syncDraftReportDatePicker: () => void;
  setDraftReportDateFilter: (value: any) => void;
  setReportDatePickerOpen: (value: any) => void;
  reportDatePickerOpen: boolean;
  draftReportDateFilter: any;
  draftReportStartDate: string;
  draftReportEndDate: string;
  setDraftReportStartDate: (value: string) => void;
  setDraftReportEndDate: (value: string) => void;
  reportTypeSections: any[];
  openReportTypeCard: (setters: any, tab: string) => void;
  setSelectedReportType: (value: any) => void;
  setReportsMode: (value: any) => void;
  setActiveReportTab: (value: any) => void;
  reportSummaryText: string;
  updateReportAdvertiserSelection: (setters: any, params: any) => void;
};

export default function ReportsLandingView(props: ReportsLandingViewProps) {
  const {
    advertiserSearchableOptions,
    globalAdvertiser,
    reportStep1Done,
    reportStep2Done,
    reportStep3Done,
    reportStep4Unlocked,
    reportAdvertiser,
    setReportAdvertiser,
    setReportAdvertiserQuery,
    setReportCampaignSelection,
    setReportCampaignStatusFilter,
    campaignRowsState,
    reportCampaignSelection,
    reportCampaignRows,
    visibleReportCampaignRows,
    campaignStatusClasses,
    formatMoney,
    reportDateFilter,
    campaignDateRangeOptions,
    handleSelectReportDatePreset,
    applyReportDateRange,
    toggleCustomReportDatePicker,
    syncDraftReportDatePicker,
    setDraftReportDateFilter,
    setReportDatePickerOpen,
    reportDatePickerOpen,
    draftReportDateFilter,
    draftReportStartDate,
    draftReportEndDate,
    setDraftReportStartDate,
    setDraftReportEndDate,
    reportTypeSections,
    openReportTypeCard,
    setSelectedReportType,
    setReportsMode,
    setActiveReportTab,
    reportSummaryText,
    updateReportAdvertiserSelection,
  } = props;

  return (
    <div className="space-y-5 pb-24">
      <div className="flex flex-col gap-4 rounded-[20px] border border-slate-200 bg-white px-5 py-4 md:flex-row md:items-center md:justify-end">
        <div className="flex items-center gap-8">
          <div className="text-center">
            <div className="text-[28px] font-semibold leading-none text-blue-600">{advertiserSearchableOptions.length}</div>
            <div className="mt-1 text-[11px] font-medium uppercase tracking-[0.12em] text-slate-500">Advertisers</div>
          </div>
          <div className="text-center">
            <div className="text-[28px] font-semibold leading-none text-blue-600">16</div>
            <div className="mt-1 text-[11px] font-medium uppercase tracking-[0.12em] text-slate-500">Report Types</div>
          </div>
        </div>
      </div>

      <Card className="rounded-[24px] border border-slate-200 bg-white">
        <CardContent className="space-y-2.5 p-5">
          <div className="flex items-center gap-3">
            <div className={["grid h-8 w-8 place-items-center rounded-lg text-sm font-semibold", reportStep1Done ? "bg-emerald-600 text-white" : "bg-blue-600 text-white"].join(" ")}>{reportStep1Done ? "✓" : "1"}</div>
            <div className="text-[15px] font-semibold text-slate-900">Select Advertiser</div>
            {reportStep1Done ? <div className="ml-auto rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">{reportAdvertiser}</div> : null}
          </div>
          <div className="space-y-3">
            <div className="text-[13px] font-semibold uppercase tracking-[0.14em] text-slate-500">Advertiser</div>
            <SearchableSelect
              value={reportAdvertiser}
              options={advertiserSearchableOptions}
              disabled={globalAdvertiser !== "All advertisers"}
              onChange={(nextAdvertiser) =>
                updateReportAdvertiserSelection(
                  {
                    setReportAdvertiser,
                    setReportAdvertiserQuery,
                    setReportCampaignSelection,
                    setReportCampaignStatusFilter,
                  },
                  {
                    advertiser: nextAdvertiser,
                    campaignRows: campaignRowsState,
                    resetCampaignStatusFilter: true,
                  },
                )}
              searchPlaceholder="Search advertiser or ADV ID"
              triggerClassName="h-11 rounded-[18px] px-4 text-[14px]"
            />
          </div>
        </CardContent>
      </Card>

      <Card className={["rounded-[24px] border border-slate-200", reportStep1Done ? "bg-white" : "bg-slate-50 opacity-60"].join(" ")}>
        <CardContent className="space-y-4 p-5">
          <div className="flex items-center gap-3">
            <div className={["grid h-8 w-8 place-items-center rounded-lg text-sm font-semibold", reportStep2Done ? "bg-emerald-600 text-white" : "bg-blue-600 text-white"].join(" ")}>{reportStep2Done ? "✓" : "2"}</div>
            <div className="text-[15px] font-semibold text-slate-900">Select Campaigns</div>
          </div>
          <p className="text-[13px] text-slate-500">Choose one or more campaigns to include in the report</p>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="text-[13px] font-semibold uppercase tracking-[0.14em] text-slate-500"> </div>
              <div className="text-[14px] font-medium text-slate-500">{reportCampaignSelection.length} campaigns selected</div>
            </div>
            <div className="flex items-center gap-2">
              {["all", "active", "paused", "completed"].map((status) => (
                <button key={status} type="button" onClick={() => setReportCampaignStatusFilter(status as any)} className="rounded-full border border-slate-200 px-4 py-1.5 text-[12px] font-mono text-slate-500 transition hover:bg-slate-50">
                  {status === "all" ? "All" : status.charAt(0).toUpperCase() + status.slice(1)}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-5 text-[15px]">
              <button type="button" onClick={() => setReportCampaignSelection(reportCampaignRows.map((row) => row.id))} className="font-medium text-blue-600 transition hover:text-blue-700">Select All</button>
              <button type="button" onClick={() => setReportCampaignSelection([])} className="font-medium text-blue-600 transition hover:text-blue-700">Deselect All</button>
            </div>
            <div className="space-y-2.5 max-h-[320px] overflow-auto pr-1">
              {visibleReportCampaignRows.map((row) => {
                const selected = reportCampaignSelection.includes(row.id);
                return (
                  <label key={row.id} className={["flex cursor-pointer items-center gap-3 rounded-[18px] border px-4 py-3 transition", selected ? "border-blue-300 bg-blue-50" : "border-slate-200 bg-white hover:bg-blue-50"].join(" ")}>
                    <input type="checkbox" checked={selected} onChange={() => setReportCampaignSelection((current: string[]) => current.includes(row.id) ? current.filter((id) => id !== row.id) : [...current, row.id])} className="h-4 w-4 rounded border-slate-300 text-blue-600" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[14px] font-semibold text-slate-950">{row.name}</div>
                      <div className="mt-0.5 text-[12px] text-slate-500">{row.startDate} - {row.endDate}</div>
                    </div>
                    <Badge className={campaignStatusClasses(row.status)}>{row.status}</Badge>
                    <div className="rounded-full bg-slate-100 px-3 py-1 text-[12px] font-medium text-slate-600">{row.biddingStrategy}</div>
                    <div className="text-[18px] font-semibold text-blue-600">{formatMoney(row.spend)}</div>
                  </label>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className={["rounded-[24px] border border-slate-200", reportStep2Done ? "bg-white" : "bg-slate-50 opacity-60"].join(" ")}>
        <CardContent className="space-y-4 p-5">
          <div className="flex items-center gap-3">
            <div className={["grid h-8 w-8 place-items-center rounded-lg text-sm font-semibold", reportStep3Done ? "bg-emerald-600 text-white" : "bg-blue-600 text-white"].join(" ")}>{reportStep3Done ? "✓" : "3"}</div>
            <div className="text-[15px] font-semibold text-slate-900">Select Date Range</div>
            {reportStep3Done ? <div className="ml-auto rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[12px] font-semibold text-emerald-700">✓ {reportDateFilter}</div> : null}
          </div>
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              {campaignDateRangeOptions.map((option) => (
                <button key={option} type="button" onClick={() => { handleSelectReportDatePreset(option); applyReportDateRange(); }} className={["rounded-full border px-6 py-2 text-[14px] transition", reportDateFilter === option ? "border-blue-600 bg-blue-600 font-semibold text-white" : "border-slate-200 font-medium text-slate-500 hover:bg-slate-50"].join(" ")}>
                  {option}
                </button>
              ))}
              <button
                type="button"
                onClick={() => toggleCustomReportDatePicker({ syncDraftReportDatePicker, setDraftReportDateFilter, setReportDatePickerOpen })}
                className={["rounded-full border px-6 py-2 text-[14px] transition", reportDatePickerOpen || draftReportDateFilter === "Custom range" ? "border-blue-600 bg-white font-semibold text-blue-600" : "border-slate-200 font-medium text-slate-500 hover:bg-slate-50"].join(" ")}
              >
                Custom Range
              </button>
            </div>
            {reportDatePickerOpen ? (
              <div className="rounded-[20px] border border-slate-200 bg-white p-4">
                <div className="grid gap-3 md:grid-cols-2">
                  <label className="space-y-1"><div className="text-[12px] font-medium text-slate-700">From</div><input type="date" value={draftReportStartDate} onChange={(event) => { setDraftReportStartDate(event.target.value); setDraftReportDateFilter("Custom range"); }} className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[14px] text-slate-700 outline-none transition focus:border-blue-400" /></label>
                  <label className="space-y-1"><div className="text-[12px] font-medium text-slate-700">To</div><input type="date" value={draftReportEndDate} onChange={(event) => { setDraftReportEndDate(event.target.value); setDraftReportDateFilter("Custom range"); }} className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[14px] text-slate-700 outline-none transition focus:border-blue-400" /></label>
                </div>
                <div className="mt-4 flex items-center justify-end gap-2">
                  <button type="button" onClick={() => setReportDatePickerOpen(false)} className="inline-flex h-9 items-center rounded-xl px-4 text-[13px] font-medium text-slate-600 transition hover:bg-slate-100">Cancel</button>
                  <Button className="h-9 rounded-xl px-4 text-[13px]" onClick={applyReportDateRange}>Apply</Button>
                </div>
              </div>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <Card className={["rounded-[24px] border border-slate-200", reportStep4Unlocked ? "bg-white" : "bg-slate-50 opacity-60"].join(" ")}>
        <CardContent className="space-y-4 p-5">
          <div className="flex items-center gap-3">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-blue-600 text-sm font-semibold text-white">4</div>
            <div className="text-[15px] font-semibold text-slate-900">Select Report Type</div>
          </div>
          <div className="space-y-3">
            <div className="text-[13px] text-slate-500">Click any report to open it — <span className="font-semibold">16 report types across 4 categories</span></div>
            <div className="space-y-5">
              {reportTypeSections.map((section) => (
                <div key={section.title} className="space-y-2">
                  <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500">{section.icon} {section.title}</div>
                  <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                    {section.cards.map((card: any) => {
                      const Icon = card.icon;
                      return (
                        <button
                          key={`${section.title}-${card.title}`}
                          type="button"
                          onClick={() => openReportTypeCard({ setSelectedReportType, setReportsMode, setActiveReportTab }, card.tab)}
                          className="group rounded-[16px] border border-slate-200 bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50/40"
                        >
                          <div className="mb-2 flex items-start justify-between">
                            <Icon className="h-5 w-5 text-slate-500 transition group-hover:text-blue-600" />
                            <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-blue-600">{card.badge}</span>
                          </div>
                          <div className="text-[15px] font-semibold text-slate-950">{card.title}</div>
                          <div className="mt-1 text-[12px] leading-5 text-slate-500">{card.description}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-slate-950 px-5 py-3">
        <div className="mx-auto flex max-w-[1200px] items-center gap-3">
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-semibold text-white">Report Context</div>
            <div className="truncate font-mono text-[11px] text-slate-400">{reportSummaryText || "Select an advertiser to begin ->"}</div>
          </div>
          <button type="button" disabled={!reportStep4Unlocked} className={["h-9 rounded-xl px-3 text-[12px] font-semibold transition", reportStep4Unlocked ? "bg-emerald-600 text-white hover:bg-emerald-500" : "cursor-not-allowed bg-slate-700 text-slate-500"].join(" ")}>Export XLS</button>
          <button type="button" disabled={!reportStep4Unlocked} className={["h-9 rounded-xl px-3 text-[12px] font-semibold transition", reportStep4Unlocked ? "bg-red-600 text-white hover:bg-red-500" : "cursor-not-allowed bg-slate-700 text-slate-500"].join(" ")}>Export PDF</button>
        </div>
      </div>
    </div>
  );
}
