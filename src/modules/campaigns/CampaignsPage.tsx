import {
  CalendarRange,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  ListFilter,
  Plus,
  Search,
  X,
} from "lucide-react";
import { Button, Card, SearchableSelect } from "../../components/ui/primitives";
import {
  applyDraftDateRange,
  selectCalendarDateRange,
  selectDateRangePreset,
  syncDraftDateRange,
} from "../../shared/utils/dateRangeControls";

type CampaignsPageProps = {
  paginatedCampaignRows: any[];
  campaignSelection: string[];
  campaignBuilderMode: string;
  campaignToast: string | null;
  setCampaignToast: (value: string | null) => void;
  campaignViewSourceModule: any;
  setCampaignIoScopedIds: (value: any) => void;
  setCampaignSearchTerm: (value: string) => void;
  setCampaignPage: (value: number | ((current: number) => number)) => void;
  setSelectedModule: (value: any) => void;
  setCampaignViewSourceModule: (value: any) => void;
  openCreateCampaignBuilder: () => void;
  filteredCampaignRows: any[];
  campaignSearchTerm: string;
  campaignDatePickerRef: any;
  campaignDatePickerOpen: boolean;
  setCampaignDatePickerOpen: (value: boolean | ((current: boolean) => boolean)) => void;
  setCampaignMetricsOpen: (value: boolean | ((current: boolean) => boolean)) => void;
  campaignTimeFilter: string;
  appliedCampaignDateRange: { start: string; end: string };
  setAppliedCampaignDateRange: (value: { start: string; end: string }) => void;
  formatWidgetTriggerDateLabel: (value: string) => string;
  getPresetDateRange: (option: any) => { start: string; end: string };
  setCampaignTimeFilter: (value: any) => void;
  setDraftCampaignTimeFilter: (value: any) => void;
  setDraftCampaignStartDate: (value: string) => void;
  setDraftCampaignEndDate: (value: string) => void;
  setCampaignCalendarMonth: (value: string | ((current: string) => string)) => void;
  campaignDateRangeOptions: readonly any[];
  draftCampaignTimeFilter: any;
  draftCampaignStartDate: string;
  draftCampaignEndDate: string;
  campaignCalendarMonth: string;
  shiftMonth: (month: string, offset: number) => string;
  buildCalendarDays: (month: string) => any[];
  campaignSupplyPartnerFilter: string;
  campaignSupplyPartnerSearchableOptions: any[];
  setCampaignSupplyPartnerFilter: (value: string) => void;
  campaignStatusFilter: string;
  setCampaignStatusFilter: (value: string) => void;
  exportCampaignCsv: () => void;
  campaignMetricsRef: any;
  campaignMetricsOpen: boolean;
  campaignVisibleColumns: string[];
  campaignMetricsColumnOptions: Array<{ key: string; label: string; width: string; sortKey?: any }>;
  setCampaignVisibleColumns: (value: any) => void;
  defaultCampaignMetricsColumns: string[];
  toggleCampaignVisibleColumn: (key: any) => void;
  requestCampaignAction: (ids: string[], action: "pause" | "activate" | "delete") => void;
  setCampaignSelection: (value: string[]) => void;
  campaignTableGridTemplate: string;
  toggleSelectAllCampaignsOnPage: () => void;
  visibleCampaignColumnConfigs: Array<{ key: string; label: string; width: string; sortKey?: any }>;
  renderCampaignSortHeader: (label: string, key: any) => any;
  toggleCampaignSelection: (id: string) => void;
  renderCampaignCell: (row: any, columnKey: any) => any;
  sortedCampaignRows: any[];
  normalizedCampaignPage: number;
  campaignPageSize: number;
  setCampaignPageSize: (value: number) => void;
  campaignTotalPages: number;
  campaignActionIntent: any;
  setCampaignActionIntent: (value: any) => void;
  confirmCampaignAction: () => void;
  monthStartValue: (value: string) => string;
};

export default function CampaignsPage(props: CampaignsPageProps) {
  const {
    paginatedCampaignRows,
    campaignSelection,
    campaignToast,
    setCampaignToast,
    campaignViewSourceModule,
    setCampaignIoScopedIds,
    setCampaignSearchTerm,
    setCampaignPage,
    setSelectedModule,
    setCampaignViewSourceModule,
    openCreateCampaignBuilder,
    filteredCampaignRows,
    campaignSearchTerm,
    campaignDatePickerRef,
    campaignDatePickerOpen,
    setCampaignDatePickerOpen,
    setCampaignMetricsOpen,
    campaignTimeFilter,
    appliedCampaignDateRange,
    formatWidgetTriggerDateLabel,
    getPresetDateRange,
    setCampaignTimeFilter,
    setDraftCampaignTimeFilter,
    setDraftCampaignStartDate,
    setDraftCampaignEndDate,
    setCampaignCalendarMonth,
    campaignDateRangeOptions,
    draftCampaignTimeFilter,
    draftCampaignStartDate,
    draftCampaignEndDate,
    shiftMonth,
    buildCalendarDays,
    campaignSupplyPartnerFilter,
    campaignSupplyPartnerSearchableOptions,
    setCampaignSupplyPartnerFilter,
    campaignStatusFilter,
    setCampaignStatusFilter,
    exportCampaignCsv,
    campaignMetricsRef,
    campaignMetricsOpen,
    campaignVisibleColumns,
    campaignMetricsColumnOptions,
    setCampaignVisibleColumns,
    defaultCampaignMetricsColumns,
    toggleCampaignVisibleColumn,
    requestCampaignAction,
    setCampaignSelection,
    campaignTableGridTemplate,
    toggleSelectAllCampaignsOnPage,
    visibleCampaignColumnConfigs,
    renderCampaignSortHeader,
    toggleCampaignSelection,
    renderCampaignCell,
    sortedCampaignRows,
    normalizedCampaignPage,
    campaignPageSize,
    setCampaignPageSize,
    campaignTotalPages,
    campaignActionIntent,
    setCampaignActionIntent,
    confirmCampaignAction,
    monthStartValue,
  } = props;

  const pageIds = paginatedCampaignRows.map((row) => row.id);
  const allSelectedOnPage = pageIds.length > 0 && pageIds.every((id) => campaignSelection.includes(id));
  const compactCampaignDateLabel = new Date(appliedCampaignDateRange.start).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
  const campaignFixedLeftKeys = ["id"];
  const campaignFixedRightKeys = ["status", "actions"];
  const campaignScrollableKeys = campaignVisibleColumns.filter((key) => !campaignFixedLeftKeys.includes(key) && !campaignFixedRightKeys.includes(key));
  const campaignFixedLeftColumnConfigs = campaignMetricsColumnOptions.filter((column) => campaignFixedLeftKeys.includes(column.key));
  const campaignScrollableColumnConfigs = campaignMetricsColumnOptions.filter((column) => campaignScrollableKeys.includes(column.key));
  const campaignFixedRightColumnConfigs = campaignMetricsColumnOptions.filter((column) => campaignFixedRightKeys.includes(column.key));
  const campaignFixedLeftGridTemplate = ["56px", ...campaignFixedLeftColumnConfigs.map((column) => column.width)].join(" ");
  const campaignScrollableGridTemplate = campaignScrollableColumnConfigs.length ? campaignScrollableColumnConfigs.map((column) => column.width).join(" ") : "1px";
  const campaignFixedRightGridTemplate = campaignFixedRightColumnConfigs.map((column) => column.width).join(" ");
  const campaignTableGridColumns = [
    ...campaignFixedLeftColumnConfigs.map((column) => column.width),
    ...campaignScrollableColumnConfigs.map((column) => column.width),
    ...campaignFixedRightColumnConfigs.map((column) => column.width),
  ];
  const campaignRightStickyOffset = `calc(${campaignFixedRightColumnConfigs[1]?.width ?? "0px"} + 1rem)`;

  const syncDraftCampaignDatePicker = () => {
    syncDraftDateRange(
      {
        setDraftFilter: setDraftCampaignTimeFilter,
        setDraftStartDate: setDraftCampaignStartDate,
        setDraftEndDate: setDraftCampaignEndDate,
        setCalendarMonth: setCampaignCalendarMonth,
      },
      {
        appliedFilter: campaignTimeFilter,
        appliedDateRange: appliedCampaignDateRange,
        monthStartValue,
      },
    );
  };

  const handleSelectCampaignDatePreset = (option: any) => {
    selectDateRangePreset(
      {
        setDraftFilter: setDraftCampaignTimeFilter,
        setDraftStartDate: setDraftCampaignStartDate,
        setDraftEndDate: setDraftCampaignEndDate,
        setCalendarMonth: setCampaignCalendarMonth,
      },
      {
        option,
        getPresetDateRange,
        monthStartValue,
      },
    );
  };

  const handleCampaignCalendarSelect = (dateValue: string) => {
    selectCalendarDateRange(
      {
        setDraftFilter: setDraftCampaignTimeFilter,
        setDraftStartDate: setDraftCampaignStartDate,
        setDraftEndDate: setDraftCampaignEndDate,
      },
      {
        draftFilter: draftCampaignTimeFilter,
        draftStartDate: draftCampaignStartDate,
        draftEndDate: draftCampaignEndDate,
        dateValue,
      },
    );
  };

  const applyCampaignDateRange = () => {
    applyDraftDateRange(
      {
        setAppliedFilter: setCampaignTimeFilter,
        setAppliedDateRange: props.setAppliedCampaignDateRange,
        setDatePickerOpen: setCampaignDatePickerOpen,
      },
      {
        draftFilter: draftCampaignTimeFilter,
        draftStartDate: draftCampaignStartDate,
        draftEndDate: draftCampaignEndDate,
      },
    );
  };

  const calendarMonths = [props.campaignCalendarMonth, shiftMonth(props.campaignCalendarMonth, 1)];

  return (
    <div className="space-y-3.5 px-3 md:px-5 xl:px-7">
      {campaignToast ? (
        <div className="w-full max-w-[50vw] min-w-[320px] rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-medium text-blue-700">
          <div className="flex items-center justify-between gap-3">
            <span>{campaignToast}</span>
            <button onClick={() => setCampaignToast(null)} className="text-blue-500 transition hover:text-blue-700">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : null}

      <div className="rounded-[18px] border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <Button className="h-10 w-fit rounded-xl px-4 text-[14px]" onClick={openCreateCampaignBuilder}>
            <Plus className="mr-2 h-4 w-4" />
            Campaign
          </Button>
          <div className="text-[22px] font-bold text-slate-950">{filteredCampaignRows.length} Campaigns</div>
          <span className="inline-flex h-8 items-center rounded-xl border border-emerald-200 bg-emerald-50 px-3 text-[13px] font-semibold text-emerald-700">
            {filteredCampaignRows.filter((row) => row.status === "Active").length} Active
          </span>
        </div>
        <div className="flex flex-col gap-3">
          <div className="flex min-w-0 flex-1 flex-col gap-2.5 md:flex-row md:flex-nowrap md:items-center">
            <div className="relative min-w-0 md:w-[240px]">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={campaignSearchTerm}
                onChange={(event) => {
                  setCampaignSearchTerm(event.target.value);
                  setCampaignPage(1);
                }}
                placeholder="Search by campaign name or ID"
                className="h-10 w-full rounded-[18px] border border-slate-200 bg-white pl-10 pr-3.5 text-[14px] font-medium text-slate-700 placeholder:text-[14px] placeholder:font-medium placeholder:text-slate-500 outline-none transition focus:border-blue-400"
              />
            </div>

            <div className="relative min-w-[170px] md:w-[185px]" ref={campaignDatePickerRef}>
              <div className="flex h-10 items-center gap-2.5 rounded-[18px] border border-slate-200 bg-white px-3.5 text-[14px] text-slate-700 transition hover:border-blue-300">
                <button
                  type="button"
                  onClick={() => {
                    if (!campaignDatePickerOpen) syncDraftCampaignDatePicker();
                    setCampaignDatePickerOpen((current) => !current);
                    setCampaignMetricsOpen(false);
                  }}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                >
                  <CalendarRange className="h-4 w-4 text-slate-500" />
                  <div className="min-w-0 flex-1 truncate">
                    <span className="mr-1.5 text-[13px] font-medium text-slate-700">Date</span>
                    <span className="text-[13px] font-medium text-[#4663ff]">
                      {compactCampaignDateLabel}...
                    </span>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const resetRange = getPresetDateRange("Last 7 Days & Today");
                    setCampaignTimeFilter("Last 7 Days & Today");
                    props.setAppliedCampaignDateRange(resetRange);
                    setDraftCampaignTimeFilter("Last 7 Days & Today");
                    setDraftCampaignStartDate(resetRange.start);
                    setDraftCampaignEndDate(resetRange.end);
                    setCampaignDatePickerOpen(false);
                  }}
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              {campaignDatePickerOpen ? (
                <div className="absolute right-0 top-12 z-30 grid w-[520px] grid-cols-[136px_1fr] overflow-hidden rounded-[18px] border border-slate-200 bg-white shadow-[0_20px_44px_rgba(15,23,42,0.14)]">
                  <div className="border-r border-slate-200 bg-white p-2.5">
                    <div className="space-y-1">
                      {campaignDateRangeOptions.map((option) => (
                        <button key={option} type="button" onClick={() => handleSelectCampaignDatePreset(option)} className={["flex w-full items-center rounded-xl px-2.5 py-1.5 text-left text-[12px] transition", draftCampaignTimeFilter === option ? "bg-[#eef0ff] font-semibold text-[#4663ff]" : "text-slate-700 hover:bg-blue-50"].join(" ")}>
                          {option}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex min-h-[320px] flex-col">
                    <div className="grid gap-2 border-b border-slate-200 p-3 md:grid-cols-2">
                      <label className="space-y-2">
                        <div className="text-sm font-medium text-slate-700">From</div>
                        <input type="date" value={draftCampaignStartDate} onChange={(event) => { setDraftCampaignStartDate(event.target.value); setDraftCampaignTimeFilter("Custom range"); }} className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[14px] text-slate-700 outline-none transition focus:border-blue-400" />
                      </label>
                      <label className="space-y-2">
                        <div className="text-sm font-medium text-slate-700">To</div>
                        <input type="date" value={draftCampaignEndDate} onChange={(event) => { setDraftCampaignEndDate(event.target.value); setDraftCampaignTimeFilter("Custom range"); }} className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[14px] text-slate-700 outline-none transition focus:border-blue-400" />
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
                                <button type="button" onClick={() => setCampaignCalendarMonth((current) => shiftMonth(current, -1))} className="inline-flex h-9 w-9 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">
                                  {monthIndex === 0 ? <ChevronLeft className="h-5 w-5" /> : <span className="h-5 w-5" />}
                                </button>
                                <div className="text-[14px] font-medium text-slate-900">{monthLabel}</div>
                                <button type="button" onClick={() => setCampaignCalendarMonth((current) => shiftMonth(current, 1))} className="inline-flex h-9 w-9 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">
                                  {monthIndex === 1 ? <ChevronRight className="h-5 w-5" /> : <span className="h-5 w-5" />}
                                </button>
                              </div>
                              <div className="grid grid-cols-7 gap-y-1.5 text-center text-[11px] text-slate-500">
                                {["M", "T", "W", "T", "F", "S", "S"].map((day) => <div key={`${monthValue}-${day}`} className="pb-2">{day}</div>)}
                                {monthDays.map((cell) => {
                                  const isStart = cell.value === draftCampaignStartDate;
                                  const isEnd = cell.value === draftCampaignEndDate;
                                  const isInRange = cell.value >= draftCampaignStartDate && cell.value <= draftCampaignEndDate;
                                  return (
                                    <button key={cell.value} type="button" onClick={() => handleCampaignCalendarSelect(cell.value)} className={["mx-auto flex h-8 w-8 items-center justify-center rounded-full text-[13px] transition", cell.inMonth ? "text-slate-800" : "text-slate-300", isInRange && !isStart && !isEnd ? "bg-[#eef0ff]" : "", isStart || isEnd ? "border-2 border-[#4663ff] text-[#4663ff]" : "hover:bg-slate-100"].join(" ")}>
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
                    <div className="flex items-center justify-end gap-3 border-t border-slate-200 p-5">
                      <button type="button" onClick={() => { syncDraftCampaignDatePicker(); setCampaignDatePickerOpen(false); }} className="inline-flex h-11 items-center rounded-2xl px-5 text-[15px] font-medium text-slate-600 transition hover:bg-slate-100">Cancel</button>
                      <Button className="h-11 rounded-2xl px-5" onClick={applyCampaignDateRange}>Apply</Button>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
            <SearchableSelect value={campaignSupplyPartnerFilter} options={campaignSupplyPartnerSearchableOptions} onChange={(nextValue) => { setCampaignSupplyPartnerFilter(nextValue); setCampaignPage(1); }} searchPlaceholder="Search supply partner" className="md:w-[185px]" triggerClassName="h-10 rounded-[18px] px-3 text-[14px] font-medium" />
            <select value={campaignStatusFilter} onChange={(event) => { setCampaignStatusFilter(event.target.value); setCampaignPage(1); }} className="h-10 rounded-[18px] border border-slate-200 bg-white px-3 text-[14px] font-medium text-slate-700 outline-none transition focus:border-blue-400 md:w-[126px]">
              <option>All status</option>
              <option>Active</option>
              <option>Pause</option>
              <option>Completed</option>
              <option>Draft</option>
            </select>
            <Button variant="secondary" className="h-10 shrink-0 rounded-[18px] px-3.5 text-[14px] font-medium text-slate-700 md:w-[118px]" onClick={exportCampaignCsv}>
              <Download className="mr-2 h-4 w-4" />
              Export CSV
            </Button>
            <div className="relative min-w-0 md:w-[118px]" ref={campaignMetricsRef}>
              <button type="button" onClick={() => { setCampaignMetricsOpen((current) => !current); setCampaignDatePickerOpen(false); }} className="inline-flex h-10 w-full items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-[14px] font-medium text-slate-700 outline-none transition hover:bg-slate-50">
                <ListFilter className="h-4 w-4 text-slate-400" />
                <span className="min-w-0 flex-1 text-left">Columns</span>
                <ChevronDown className="h-4 w-4 text-slate-400" />
              </button>
              {campaignMetricsOpen ? (
                <div className="absolute right-0 top-12 z-20 w-[260px] rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                  <div className="mb-1 px-1 text-[12px] font-medium text-slate-500">Max 12 columns</div>
                  <label className="mb-1 flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-[14px] leading-5 text-slate-700 transition hover:bg-blue-50">
                    <input
                      type="checkbox"
                      checked={campaignVisibleColumns.length === campaignMetricsColumnOptions.length}
                      onChange={() => {
                        if (campaignVisibleColumns.length === campaignMetricsColumnOptions.length) {
                          setCampaignVisibleColumns(defaultCampaignMetricsColumns);
                        } else {
                          setCampaignVisibleColumns(campaignMetricsColumnOptions.map((column) => column.key));
                        }
                      }}
                      className="h-4 w-4 rounded border-slate-300 text-blue-600"
                    />
                    <span>Select All</span>
                  </label>
                  <div className="max-h-80 space-y-1 overflow-auto">
                    {campaignMetricsColumnOptions.map((column) => {
                      const selected = campaignVisibleColumns.includes(column.key);
                      return (
                        <label key={column.key} className={["flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-[14px] leading-5 transition", selected ? "bg-blue-50 text-blue-700" : "text-slate-700 hover:bg-blue-50"].join(" ")}>
                          <input type="checkbox" checked={selected} onChange={() => toggleCampaignVisibleColumn(column.key)} className="h-4 w-4 rounded border-slate-300 text-blue-600" />
                          <span>{column.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
        {campaignSupplyPartnerFilter !== "All supply partners" ? (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex h-8 items-center rounded-xl border border-blue-200 bg-blue-50 px-3 text-[13px] font-medium text-blue-700">
              Supply Partner: {campaignSupplyPartnerFilter}
            </span>
            <button type="button" onClick={() => { setCampaignSupplyPartnerFilter("All supply partners"); setCampaignPage(1); }} className="inline-flex h-8 items-center rounded-xl border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition hover:bg-slate-50">
              Clear filter
            </button>
          </div>
        ) : null}
      </div>

      {campaignSelection.length ? (
        <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm">
          <span className="font-semibold text-blue-800">{campaignSelection.length} selected</span>
          <div className="ml-auto flex items-center gap-3">
            <button type="button" onClick={() => requestCampaignAction(campaignSelection, "pause")} className="inline-flex h-8 items-center rounded-lg border border-amber-300 bg-amber-50 px-3 text-[12px] font-semibold text-amber-700 transition hover:bg-amber-100">Pause</button>
            <button type="button" onClick={() => requestCampaignAction(campaignSelection, "activate")} className="inline-flex h-8 items-center rounded-lg border border-emerald-300 bg-emerald-50 px-3 text-[12px] font-semibold text-emerald-700 transition hover:bg-emerald-100">Activate</button>
            <button type="button" onClick={() => requestCampaignAction(campaignSelection, "delete")} className="inline-flex h-8 items-center rounded-lg border border-red-300 bg-red-50 px-3 text-[12px] font-semibold text-red-700 transition hover:bg-red-100">Delete</button>
          </div>
          <button onClick={() => setCampaignSelection([])} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 transition hover:bg-slate-50 hover:text-slate-600">
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      <Card className="overflow-hidden rounded-[22px]">
        <div className="overflow-x-auto">
          <div className="min-w-max">
            <div
              className="grid items-center border-b border-slate-200 bg-slate-50 px-4 py-4 text-[14px] font-semibold text-slate-500"
              style={{ gridTemplateColumns: ["56px", ...campaignTableGridColumns].join(" ") }}
            >
              <div className="sticky left-0 z-20 bg-slate-50 pr-4">
                <input type="checkbox" checked={allSelectedOnPage} onChange={toggleSelectAllCampaignsOnPage} className="h-4 w-4 rounded border-slate-300 text-blue-600" />
              </div>
              {campaignFixedLeftColumnConfigs.map((column) => (
                <div key={column.key} className="sticky z-20 bg-slate-50 pr-4" style={{ left: "56px" }}>
                  {column.sortKey ? renderCampaignSortHeader(column.label, column.sortKey) : column.label}
                </div>
              ))}
              {campaignScrollableColumnConfigs.map((column) => (
                <div key={column.key}>{column.sortKey ? renderCampaignSortHeader(column.label, column.sortKey) : column.label}</div>
              ))}
              {campaignFixedRightColumnConfigs.map((column, index) => (
                <div
                  key={column.key}
                  className="sticky z-20 bg-slate-50 pl-4 text-right"
                  style={{ right: index === 0 ? "96px" : "0px" }}
                >
                  {column.sortKey ? renderCampaignSortHeader(column.label, column.sortKey) : column.label}
                </div>
              ))}
            </div>
            <div>
              {paginatedCampaignRows.length ? paginatedCampaignRows.map((row) => {
                const isSelected = campaignSelection.includes(row.id);
                return (
                  <div
                    key={row.id}
                    className={["grid items-center border-b border-slate-200 transition last:border-b-0", isSelected ? "bg-blue-50/70" : "bg-white hover:bg-blue-50/80"].join(" ")}
                    style={{ gridTemplateColumns: ["56px", ...campaignTableGridColumns].join(" ") }}
                  >
                    <div className="sticky left-0 z-10 flex items-start bg-white px-4 py-3.5 pr-4 pt-4">
                      <input type="checkbox" checked={isSelected} onChange={() => toggleCampaignSelection(row.id)} className="h-4 w-4 rounded border-slate-300 text-blue-600" />
                    </div>
                    {campaignFixedLeftColumnConfigs.map((column) => (
                      <div
                        key={`${row.id}-${column.key}`}
                        className="sticky z-10 min-w-0 self-center bg-white px-4 py-3.5 pr-4"
                        style={{ left: "56px" }}
                      >
                        {renderCampaignCell(row, column.key)}
                      </div>
                    ))}
                    {campaignScrollableColumnConfigs.map((column) => (
                      <div key={`${row.id}-${column.key}`} className="min-w-0 self-center px-4 py-3.5">
                        {renderCampaignCell(row, column.key)}
                      </div>
                    ))}
                    {campaignFixedRightColumnConfigs.map((column, index) => (
                      <div
                        key={`${row.id}-${column.key}`}
                        className="sticky z-10 min-w-0 self-center bg-inherit px-4 py-3.5 pl-4 text-right"
                        style={{ right: index === 0 ? "96px" : "0px" }}
                      >
                        {renderCampaignCell(row, column.key)}
                      </div>
                    ))}
                  </div>
                );
              }) : <div className="px-4 py-12 text-center text-sm text-slate-500">No campaigns match the current search and advertiser selection.</div>}
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-[13px] font-medium text-slate-500">
            {sortedCampaignRows.length ? `Showing ${(normalizedCampaignPage - 1) * campaignPageSize + 1}-${Math.min(normalizedCampaignPage * campaignPageSize, sortedCampaignRows.length)} of ${sortedCampaignRows.length} campaigns` : "Showing 0 campaigns"}
          </div>
          <div className="flex items-center gap-3 self-end">
            <select value={campaignPageSize} onChange={(event) => { setCampaignPageSize(Number(event.target.value)); setCampaignPage(1); }} className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400">
              <option value={10}>10</option>
              <option value={20}>20</option>
            </select>
            <button onClick={() => setCampaignPage((current) => Math.max(1, current - 1))} disabled={normalizedCampaignPage === 1} className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="text-[13px] font-medium text-slate-700">{normalizedCampaignPage} / {campaignTotalPages}</div>
            <button onClick={() => setCampaignPage((current) => Math.min(campaignTotalPages, current + 1))} disabled={normalizedCampaignPage === campaignTotalPages} className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </Card>

      {campaignActionIntent ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-sm">
          <div className="w-full max-w-[460px] rounded-[24px] border border-slate-200 bg-white p-6 shadow-[0_24px_80px_rgba(15,23,42,0.22)]">
            <h3 className="text-[20px] font-semibold tracking-tight text-slate-950">Confirm Action</h3>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              {campaignActionIntent.action === "delete" ? `Delete ${campaignActionIntent.campaignIds.length > 1 ? `${campaignActionIntent.campaignIds.length} campaigns` : campaignActionIntent.campaignNames[0]}? This action cannot be undone.` : campaignActionIntent.action === "activate" ? `Activate ${campaignActionIntent.campaignIds.length > 1 ? `${campaignActionIntent.campaignIds.length} campaigns` : campaignActionIntent.campaignNames[0]}?` : `Pause ${campaignActionIntent.campaignIds.length > 1 ? `${campaignActionIntent.campaignIds.length} campaigns` : campaignActionIntent.campaignNames[0]}?`}
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button type="button" onClick={() => setCampaignActionIntent(null)} className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-4 text-[13px] font-medium text-slate-700 transition hover:bg-slate-50">Cancel</button>
              <button type="button" onClick={confirmCampaignAction} className={["inline-flex h-9 items-center rounded-lg px-4 text-[13px] font-semibold text-white transition", campaignActionIntent.action === "delete" ? "bg-red-600 hover:bg-red-700" : campaignActionIntent.action === "pause" ? "bg-amber-600 hover:bg-amber-700" : "bg-emerald-600 hover:bg-emerald-700"].join(" ")}>
                {campaignActionIntent.action === "delete" ? "Delete" : campaignActionIntent.action === "pause" ? "Pause" : "Activate"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
