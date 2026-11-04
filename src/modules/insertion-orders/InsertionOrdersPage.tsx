import { Download, Pause, Pencil, Play, Plus, SlidersHorizontal, Trash2, Upload, X } from "lucide-react";
import { Badge, Button, Card } from "../../components/ui/primitives";

type InsertionOrdersPageProps = {
  ioVisibleColumns: string[];
  ioToast: string | null;
  setIoToast: (value: string | null) => void;
  openCreateIoModal: () => void;
  ioAdvertiserScopedCount: number;
  filteredIoRows: any[];
  ioSearchTerm: string;
  setIoSearchTerm: (value: string) => void;
  setIoPage: (value: number | ((current: number) => number)) => void;
  globalAdvertiser: string;
  ioStatusFilter: string;
  setIoStatusFilter: (value: string) => void;
  ioMetricsRef: any;
  ioMetricsOpen: boolean;
  setIoMetricsOpen: (value: boolean | ((current: boolean) => boolean)) => void;
  toggleIoColumn: (key: any) => void;
  ioSelection: string[];
  applyIoBulkAction: (action: "pause" | "active" | "delete") => void;
  setIoSelection: (value: string[] | ((current: string[]) => string[])) => void;
  paginatedIoRows: any[];
  toggleSelectAllIoOnPage: () => void;
  renderIoSortHeader: (label: string, key: any) => any;
  ioCampaignMap: Record<string, any[]>;
  formatDateRange: (startDate: string, endDate: string) => string;
  formatMoney: (value: number) => string;
  ioStatusClasses: (status: any) => string;
  setCampaignSupplyPartnerFilter: (value: string) => void;
  setCampaignIoScopedIds: (value: string[]) => void;
  setCampaignPage: (value: number) => void;
  setCampaignViewSourceModule: (value: any) => void;
  setSelectedModule: (value: any) => void;
  setSelectedIoId: (value: any) => void;
  setIoPreviewId: (value: string | null) => void;
  toggleIoSelection: (id: string) => void;
  openEditIoModal: () => void;
  setIoActionIntent: (value: any) => void;
  sortedIoRows: any[];
  normalizedIoPage: number;
  ioPageSize: number;
  setIoPageSize: (value: number) => void;
  ioTotalPages: number;
  ioActionIntent: any;
  confirmIoAction: () => void;
  selectedIo: any;
  ioPreviewId: string | null;
  downloadIoAttachment: (file: string) => void;
  createIoOpen: boolean;
  ioModalMode: "create" | "edit";
  closeIoModal: () => void;
  ioForm: any;
  handleIoFormChange: (field: any, value: string) => void;
  ioFormErrors: Record<string, string | undefined>;
  advertiserOptions: string[];
  triggerDatePicker: (event: any) => void;
  showIoDetails: boolean;
  setShowIoDetails: (value: boolean | ((current: boolean) => boolean)) => void;
  setIoFiles: (value: string[]) => void;
  setIoAttachmentUrls: (value: any) => void;
  ioFiles: string[];
  handleCreateIo: () => void;
};

export default function InsertionOrdersPage(props: InsertionOrdersPageProps) {
  const {
    ioVisibleColumns,
    ioToast,
    setIoToast,
    openCreateIoModal,
    ioAdvertiserScopedCount,
    filteredIoRows,
    ioSearchTerm,
    setIoSearchTerm,
    setIoPage,
    globalAdvertiser,
    ioStatusFilter,
    setIoStatusFilter,
    ioMetricsRef,
    ioMetricsOpen,
    setIoMetricsOpen,
    toggleIoColumn,
    ioSelection,
    applyIoBulkAction,
    setIoSelection,
    paginatedIoRows,
    toggleSelectAllIoOnPage,
    renderIoSortHeader,
    ioCampaignMap,
    formatDateRange,
    formatMoney,
    ioStatusClasses,
    setCampaignSupplyPartnerFilter,
    setCampaignIoScopedIds,
    setCampaignPage,
    setCampaignViewSourceModule,
    setSelectedModule,
    setSelectedIoId,
    setIoPreviewId,
    toggleIoSelection,
    openEditIoModal,
    setIoActionIntent,
    sortedIoRows,
    normalizedIoPage,
    ioPageSize,
    setIoPageSize,
    ioTotalPages,
    ioActionIntent,
    confirmIoAction,
    selectedIo,
    ioPreviewId,
    downloadIoAttachment,
    createIoOpen,
    ioModalMode,
    closeIoModal,
    ioForm,
    handleIoFormChange,
    ioFormErrors,
    advertiserOptions,
    triggerDatePicker,
    showIoDetails,
    setShowIoDetails,
    setIoFiles,
    setIoAttachmentUrls,
    ioFiles,
    handleCreateIo,
  } = props;

  const ioColumnOptions: Array<{ key: "id" | "io" | "advertiser" | "campaigns" | "dates" | "budget" | "impressions" | "clicks" | "utilization" | "status" | "preview" | "view" | "actions"; label: string; width: string; fixedEnd?: boolean }> = [
    { key: "id", label: "ID", width: "0.8fr" },
    { key: "io", label: "IO Name", width: "1.35fr" },
    { key: "advertiser", label: "Advertiser", width: "1.25fr" },
    { key: "campaigns", label: "Campaigns", width: "0.82fr" },
    { key: "dates", label: "Dates", width: "1.3fr" },
    { key: "budget", label: "Budget ($)", width: "0.95fr" },
    { key: "impressions", label: "Impressions", width: "0.95fr" },
    { key: "clicks", label: "Clicks", width: "0.82fr" },
    { key: "utilization", label: "Utilization", width: "1.05fr" },
    { key: "preview", label: "Preview", width: "0.78fr" },
    { key: "view", label: "Explore", width: "0.82fr", fixedEnd: true },
    { key: "status", label: "Status", width: "0.82fr", fixedEnd: true },
    { key: "actions", label: "Action", width: "0.92fr", fixedEnd: true },
  ];
  const ioActiveColumns = ioColumnOptions.filter((option) => ioVisibleColumns.includes(option.key) && !option.fixedEnd);
  const ioFixedEndColumns = ioColumnOptions.filter((option) => option.fixedEnd);
  const ioRenderedColumns = [...ioActiveColumns, ...ioFixedEndColumns];
  const ioGridTemplate = ioRenderedColumns.map((column) => column.width).join(" ");

  return (
    <div className="mx-auto w-full max-w-[1560px] space-y-5 px-6 md:px-10">
      {ioToast ? (
        <div className="w-full max-w-[520px] rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-[14px] text-blue-800 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <span>{ioToast}</span>
            <button onClick={() => setIoToast(null)} className="text-blue-500 transition hover:text-blue-700">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : null}
      <div className="rounded-[18px] border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <Button className="h-10 w-fit rounded-xl px-4 text-[14px]" onClick={openCreateIoModal}>
              <Plus className="mr-2 h-4 w-4" />
              Create IO
            </Button>
            <span className="text-[22px] font-bold text-slate-950">{ioAdvertiserScopedCount} IOs</span>
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[12px] font-semibold text-emerald-700">
              {filteredIoRows.filter((row) => row.status === "Active").length} active
            </span>
          </div>
          <div className="flex flex-1 flex-col gap-3 md:flex-row md:items-center md:justify-end">
            <input
              value={ioSearchTerm}
              onChange={(event) => {
                setIoSearchTerm(event.target.value);
                setIoPage(1);
              }}
              placeholder="Search by IO name, ID, Advertiser, or Budget"
              className="h-10 w-full rounded-xl border border-slate-200 px-4 text-[14px] font-medium text-slate-700 outline-none transition focus:border-blue-400 md:max-w-[220px]"
            />
            <div className="flex items-center gap-2">
              <select
                value={ioStatusFilter}
                onChange={(event) => {
                  setIoStatusFilter(event.target.value);
                  setIoPage(1);
                }}
                className="h-10 rounded-xl border border-slate-200 bg-white px-4 text-[14px] font-medium text-slate-700 outline-none transition focus:border-blue-400"
              >
                <option>Active</option>
                <option>All status</option>
                <option>Pause</option>
                <option>Completed</option>
              </select>
            </div>
            <div className="relative" ref={ioMetricsRef}>
              <button onClick={() => setIoMetricsOpen((current) => !current)} className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-[14px] font-medium text-slate-700 transition hover:bg-slate-50">
                <SlidersHorizontal className="h-4 w-4 text-slate-500" />
                Columns
              </button>
              {ioMetricsOpen ? (
                <div className="absolute right-0 top-11 z-20 w-72 rounded-xl border border-slate-200 bg-white p-3 shadow-[0_18px_45px_rgba(15,23,42,0.18)]">
                  <div className="mb-2 text-[15px] font-semibold text-slate-700">Select Columns</div>
                  <div className="space-y-1">
                    {ioColumnOptions.filter((option) => !option.fixedEnd).map((option) => (
                      <label key={option.key} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-[14px] text-slate-700 hover:bg-slate-50">
                        <input type="checkbox" checked={ioVisibleColumns.includes(option.key)} onChange={() => toggleIoColumn(option.key)} className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                        <span>{option.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4">
        <Card className="overflow-hidden">
          {ioSelection.length ? (
            <div className="flex items-center justify-between gap-3 border-b border-blue-100 bg-blue-50 px-4 py-2.5">
              <div className="text-[13px] font-medium text-blue-900">{ioSelection.length} selected</div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => applyIoBulkAction("pause")} className="inline-flex h-8 items-center rounded-lg border border-amber-200 bg-amber-50 px-3 text-[12px] font-semibold text-amber-700 transition hover:bg-amber-100">Pause</button>
                <button type="button" onClick={() => applyIoBulkAction("active")} className="inline-flex h-8 items-center rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-[12px] font-semibold text-emerald-700 transition hover:bg-emerald-100">Activate</button>
                <button type="button" onClick={() => applyIoBulkAction("delete")} className="inline-flex h-8 items-center rounded-lg border border-red-200 bg-red-50 px-3 text-[12px] font-semibold text-red-700 transition hover:bg-red-100">Delete</button>
                <button type="button" onClick={() => setIoSelection([])} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50">×</button>
              </div>
            </div>
          ) : null}
          <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
            <div className="grid items-center gap-4 text-[14px] font-semibold text-slate-500" style={{ gridTemplateColumns: `36px ${ioGridTemplate}` }}>
              <div className="flex justify-center">
                <input type="checkbox" aria-label="Select all IOs on current page" checked={paginatedIoRows.length > 0 && paginatedIoRows.every((row) => ioSelection.includes(row.id))} onChange={toggleSelectAllIoOnPage} className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
              </div>
              {ioRenderedColumns.map((column) => (
                <div key={column.key} className={column.key === "actions" ? "text-center" : column.key === "campaigns" ? "pl-0.5" : ""}>
                  {column.key === "id" ? renderIoSortHeader("ID", "id") : column.key === "io" ? renderIoSortHeader("IO Name", "name") : column.key === "advertiser" ? renderIoSortHeader("Advertiser", "advertiser") : column.key === "campaigns" ? renderIoSortHeader("Campaigns", "campaigns") : column.key === "dates" ? renderIoSortHeader("Dates", "dates") : column.key === "budget" ? renderIoSortHeader("Budget ($)", "budget") : column.key === "impressions" ? "Impressions" : column.key === "clicks" ? "Clicks" : column.key === "utilization" ? renderIoSortHeader("Utilization", "utilization") : column.key === "status" ? renderIoSortHeader("Status", "status") : column.label}
                </div>
              ))}
            </div>
          </div>
          <div>
            {paginatedIoRows.length ? paginatedIoRows.map((row) => {
              const utilization = Math.min(100, (row.spendToDate / Math.max(1, row.totalBudget)) * 100);
              const remainingBudget = Math.max(0, row.totalBudget - row.spendToDate);
              const utilizationBarClass = utilization <= 0 ? "bg-slate-300" : utilization < 80 ? "bg-emerald-500" : utilization < 85 ? "bg-amber-500" : "bg-red-500";
              return (
                <div key={row.id} className={["grid w-full items-center gap-4 border-b border-slate-200 px-4 py-3 text-left transition last:border-b-0", ioSelection.includes(row.id) ? "bg-blue-50/70" : "bg-white hover:bg-[#edf2ff]"].join(" ")} style={{ gridTemplateColumns: `36px ${ioGridTemplate}` }}>
                  <div className="flex justify-center">
                    <input type="checkbox" aria-label={`Select ${row.name}`} checked={ioSelection.includes(row.id)} onChange={() => toggleIoSelection(row.id)} className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                  </div>
                  {ioRenderedColumns.map((column) => {
                    if (column.key === "id") {
                      return <div key={column.key} className="text-[14px] font-medium text-slate-600">{row.id}</div>;
                    }
                    if (column.key === "io") {
                      const showIoTooltip = row.name.length > 10;
                      return (
                        <div key={column.key} className="relative min-w-0 group">
                          <div className="truncate text-[15px] font-semibold text-slate-950">
                            {showIoTooltip ? `${row.name.slice(0, 10)}...` : row.name}
                          </div>
                          {showIoTooltip ? <div className="pointer-events-none absolute left-0 top-full z-20 mt-1 hidden rounded-md border border-blue-200 bg-blue-50 px-2 py-1 text-[12px] font-medium text-blue-700 shadow-sm group-hover:block">{row.name}</div> : null}
                        </div>
                      );
                    }
                    if (column.key === "advertiser") {
                      const showAdvertiserTooltip = row.advertiser.length > 14;
                      return (
                        <div key={column.key} className="relative min-w-0 group">
                          <div className="truncate text-[14px] text-slate-700">{row.advertiser}</div>
                          {showAdvertiserTooltip ? <div className="pointer-events-none absolute left-0 top-full z-20 mt-1 hidden rounded-md border border-blue-200 bg-blue-50 px-2 py-1 text-[12px] font-medium text-blue-700 shadow-sm group-hover:block">{row.advertiser}</div> : null}
                        </div>
                      );
                    }
                    if (column.key === "campaigns") return <div key={column.key} className="pl-0.5 text-[14px] font-medium leading-6 text-slate-700">{ioCampaignMap[row.id]?.length ?? row.linkedCampaigns}</div>;
                    if (column.key === "dates") return <div key={column.key} className="whitespace-nowrap text-[14px] leading-5 text-slate-600">{formatDateRange(row.startDate, row.endDate)}</div>;
                    if (column.key === "budget") return <div key={column.key} className="text-[14px] font-medium text-slate-600">{formatMoney(row.totalBudget)}</div>;
                    if (column.key === "impressions") return <div key={column.key} className="text-[14px] font-medium text-slate-600">{row.impressions.toLocaleString("en-US")}</div>;
                    if (column.key === "clicks") return <div key={column.key} className="text-[14px] font-medium text-slate-600">{row.clicks.toLocaleString("en-US")}</div>;
                    if (column.key === "utilization") return (
                      <div key={column.key} className="pr-2">
                        <div className="group relative flex items-center gap-2.5">
                          <div className="h-2.5 flex-1 rounded-full bg-slate-100">
                            <div className={["h-2.5 rounded-full", utilizationBarClass].join(" ")} style={{ width: `${utilization}%` }} />
                          </div>
                          <div className="pointer-events-none absolute -top-10 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] font-medium text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100">Remaining Budget: {formatMoney(remainingBudget)}</div>
                          <span className="text-[13px] font-medium text-slate-500">{utilization.toFixed(0)}%</span>
                        </div>
                        <div className="mt-1 text-[12px] text-slate-500"><span className="font-medium text-slate-700">{formatMoney(row.spendToDate)}</span> of {formatMoney(row.totalBudget)}</div>
                      </div>
                    );
                    if (column.key === "status") return <div key={column.key}><Badge className={ioStatusClasses(row.status)}>{row.status}</Badge></div>;
                    if (column.key === "view") return <div key={column.key}><button onClick={() => { setCampaignSupplyPartnerFilter("All supply partners"); setCampaignIoScopedIds(ioCampaignMap[row.id] ?? []); setCampaignPage(1); setCampaignViewSourceModule("insertionOrders"); setSelectedModule("campaigns"); }} className="inline-flex h-8 items-center rounded-lg border border-blue-200 bg-blue-50 px-3 text-[13px] font-medium text-blue-700 transition hover:bg-blue-100">View</button></div>;
                    if (column.key === "preview") return <div key={column.key}><button onClick={() => { setSelectedIoId(row.id); setIoPreviewId(row.id); }} className="inline-flex h-8 items-center rounded-lg border border-violet-200 bg-violet-50 px-3 text-[13px] font-medium text-violet-700 transition hover:bg-violet-100">Preview</button></div>;
                    return (
                      <div key={column.key} className="flex h-full items-center justify-center gap-1.5">
                        <button title="Edit IO" onClick={() => { setSelectedIoId(row.id); openEditIoModal(); }} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-950"><Pencil className="h-4 w-4" /></button>
                        {row.status === "Active" ? (
                          <button title="Pause IO" onClick={() => setIoActionIntent({ action: "pause", ioIds: [row.id], ioNames: [row.name] })} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-700 transition hover:bg-amber-100"><Pause className="h-4 w-4" /></button>
                        ) : (
                          <button title="Activate IO" onClick={() => setIoActionIntent({ action: "activate", ioIds: [row.id], ioNames: [row.name] })} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100"><Play className="h-4 w-4" /></button>
                        )}
                        <button title="Delete IO" onClick={() => setIoActionIntent({ action: "delete", ioIds: [row.id], ioNames: [row.name] })} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600 transition hover:bg-red-100"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    );
                  })}
                </div>
              );
            }) : <div className="px-4 py-10 text-center text-sm text-slate-500">No insertion orders match the current search and filters.</div>}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white px-4 py-3">
            <div className="text-[13px] font-medium text-slate-500">
              {sortedIoRows.length ? `Showing ${(normalizedIoPage - 1) * ioPageSize + 1}-${Math.min(normalizedIoPage * ioPageSize, sortedIoRows.length)} of ${sortedIoRows.length} IOs` : "Showing 0 IOs"}
            </div>
            <div className="flex items-center gap-2">
              <select value={ioPageSize} onChange={(event) => { setIoPageSize(Number(event.target.value)); setIoPage(1); }} className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-sm text-slate-700">
                <option value={5}>5 / page</option>
                <option value={10}>10 / page</option>
                <option value={20}>20 / page</option>
              </select>
              <button onClick={() => setIoPage((current) => Math.max(1, current - 1))} disabled={normalizedIoPage === 1} className="inline-flex h-8 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50">Prev</button>
              <div className="text-sm font-medium text-slate-700">{normalizedIoPage} / {ioTotalPages}</div>
              <button onClick={() => setIoPage((current) => Math.min(ioTotalPages, current + 1))} disabled={normalizedIoPage === ioTotalPages} className="inline-flex h-8 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50">Next</button>
            </div>
          </div>
        </Card>
      </div>

      {ioActionIntent ? (
        <div className="fixed inset-0 z-[88] flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <h3 className="text-[20px] font-semibold tracking-tight text-slate-950">Confirm Action</h3>
            <p className="mt-2 text-[14px] leading-relaxed text-slate-600">
              {ioActionIntent.action === "delete" ? `Delete ${ioActionIntent.ioIds.length > 1 ? `${ioActionIntent.ioIds.length} selected IOs` : ioActionIntent.ioNames[0]}? This cannot be undone.` : ioActionIntent.action === "pause" ? `Pause ${ioActionIntent.ioIds.length > 1 ? `${ioActionIntent.ioIds.length} selected IOs` : ioActionIntent.ioNames[0]}?` : `Activate ${ioActionIntent.ioIds.length > 1 ? `${ioActionIntent.ioIds.length} selected IOs` : ioActionIntent.ioNames[0]}?`}
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button type="button" onClick={() => setIoActionIntent(null)} className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-4 text-[13px] font-medium text-slate-700 transition hover:bg-slate-50">Cancel</button>
              <button type="button" onClick={confirmIoAction} className={["inline-flex h-9 items-center rounded-lg px-4 text-[13px] font-semibold text-white transition", ioActionIntent.action === "delete" ? "bg-red-600 hover:bg-red-700" : ioActionIntent.action === "pause" ? "bg-amber-600 hover:bg-amber-700" : "bg-emerald-600 hover:bg-emerald-700"].join(" ")}>{ioActionIntent.action === "delete" ? "Delete" : ioActionIntent.action === "pause" ? "Pause" : "Activate"}</button>
            </div>
          </div>
        </div>
      ) : null}

      {ioPreviewId && selectedIo ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-sm">
          <div className="mx-3 w-full max-w-[760px] rounded-[24px] border border-slate-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.22)]">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-[20px] font-semibold tracking-tight text-slate-950">{selectedIo.name}</h2>
                <p className="mt-1 text-[13px] text-slate-500">{selectedIo.id}</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={openEditIoModal} className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-950"><Pencil className="h-4 w-4" /></button>
                <button onClick={() => setIoPreviewId(null)} className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"><X className="h-5 w-5" /></button>
              </div>
            </div>
            <div className="space-y-3 px-6 py-5 text-[14px] text-slate-600">
              <div><span className="font-medium text-slate-500">Advertiser:</span> <span className="font-semibold text-slate-950">{selectedIo.advertiser}</span></div>
              <div><span className="font-medium text-slate-500">Campaigns:</span> <span className="font-semibold text-slate-950">{selectedIo.linkedCampaigns}</span></div>
              <div><span className="font-medium text-slate-500">Date Range:</span> <span className="font-semibold text-slate-950">{formatDateRange(selectedIo.startDate, selectedIo.endDate)}</span></div>
              <div><span className="font-medium text-slate-500">Total Budget:</span> <span className="font-semibold text-slate-950">{formatMoney(selectedIo.totalBudget)}</span></div>
              <div><span className="font-medium text-slate-500">Daily Budget:</span> <span className="font-semibold text-slate-950">{formatMoney(selectedIo.dailyBudget)}</span></div>
              <div><span className="font-medium text-slate-500">Spend to Date:</span> <span className="font-semibold text-slate-950">{formatMoney(selectedIo.spendToDate)}</span></div>
              {selectedIo.kpiGoals ? <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"><div className="text-[12px] font-semibold uppercase tracking-[0.08em] text-slate-500">More Information</div><div className="mt-1 text-[14px] text-slate-700">{selectedIo.kpiGoals}</div></div> : null}
              {selectedIo.attachments?.length ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                  <div className="text-[12px] font-semibold uppercase tracking-[0.08em] text-slate-500">Attachments</div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selectedIo.attachments.map((file: string) => (
                      <button key={file} type="button" onClick={() => downloadIoAttachment(file)} className="inline-flex rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700" title={`Download ${file}`}>{file}</button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {createIoOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-sm">
          <div className="w-full max-w-[920px] rounded-[24px] border border-slate-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.22)]">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4">
              <div>
                <h2 className="text-[20px] font-semibold tracking-tight text-slate-950">{ioModalMode === "edit" ? "Edit Insertion Order" : "Create Insertion Order"}</h2>
              </div>
              <button onClick={closeIoModal} className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"><X className="h-5 w-5" /></button>
            </div>
            <div className="max-h-[72vh] space-y-4 overflow-y-auto px-6 py-4">
              <div className="grid gap-4 md:grid-cols-2">
                <label className="space-y-2">
                  <span className="text-sm font-medium text-slate-700">Name <span className="text-red-500">*</span></span>
                  <input value={ioForm.name} onChange={(event) => handleIoFormChange("name", event.target.value)} placeholder="IO name" className={["h-10 w-full rounded-xl border px-4 text-[14px] text-slate-800 outline-none transition focus:border-blue-400", ioFormErrors.name ? "border-red-300 bg-red-50/40" : "border-slate-200"].join(" ")} />
                  {ioFormErrors.name ? <div className="text-xs font-medium text-red-500">{ioFormErrors.name}</div> : null}
                </label>
                <label className="space-y-2">
                  <span className="text-[15px] font-semibold text-slate-700">Advertiser <span className="text-red-500">*</span></span>
                  <select disabled={ioModalMode === "edit" || globalAdvertiser !== "All advertisers"} value={ioForm.advertiser} onChange={(event) => handleIoFormChange("advertiser", event.target.value)} className={["h-10 w-full rounded-xl border px-4 text-[14px] text-slate-800 outline-none transition focus:border-blue-400 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500", ioFormErrors.advertiser ? "border-red-300 bg-red-50/40" : "border-slate-200"].join(" ")}>
                    {advertiserOptions.map((option) => <option key={option} value={option}>{option}</option>)}
                  </select>
                  {ioFormErrors.advertiser ? <div className="text-xs font-medium text-red-500">{ioFormErrors.advertiser}</div> : null}
                </label>
                <label className="space-y-2">
                  <span className="text-[15px] font-semibold text-slate-700">Start Date <span className="text-red-500">*</span></span>
                  <input type="date" value={ioForm.startDate} onClick={triggerDatePicker} onChange={(event) => handleIoFormChange("startDate", event.target.value)} className={["h-10 w-full cursor-pointer rounded-xl border px-4 text-[14px] text-slate-800 outline-none transition focus:border-blue-400", ioFormErrors.startDate ? "border-red-300 bg-red-50/40" : "border-slate-200"].join(" ")} />
                  {ioFormErrors.startDate ? <div className="text-xs font-medium text-red-500">{ioFormErrors.startDate}</div> : null}
                </label>
                <label className="space-y-2">
                  <span className="text-[15px] font-semibold text-slate-700">End Date <span className="text-red-500">*</span></span>
                  <input type="date" value={ioForm.endDate} onClick={triggerDatePicker} onChange={(event) => handleIoFormChange("endDate", event.target.value)} className={["h-10 w-full cursor-pointer rounded-xl border px-4 text-[14px] text-slate-800 outline-none transition focus:border-blue-400", ioFormErrors.endDate ? "border-red-300 bg-red-50/40" : "border-slate-200"].join(" ")} />
                  {ioFormErrors.endDate ? <div className="text-xs font-medium text-red-500">{ioFormErrors.endDate}</div> : null}
                </label>
                <label className="space-y-2">
                  <span className="text-[15px] font-semibold text-slate-700">Total Budget <span className="text-red-500">*</span></span>
                  <input type="number" value={ioForm.totalBudget} onChange={(event) => handleIoFormChange("totalBudget", event.target.value)} placeholder="10000" className={["h-10 w-full rounded-xl border px-4 text-[14px] text-slate-800 outline-none transition focus:border-blue-400", ioFormErrors.totalBudget ? "border-red-300 bg-red-50/40" : "border-slate-200"].join(" ")} />
                  {ioFormErrors.totalBudget ? <div className="text-xs font-medium text-red-500">{ioFormErrors.totalBudget}</div> : null}
                </label>
              </div>

              <div className="space-y-3">
                <button type="button" onClick={() => setShowIoDetails((current) => !current)} className="text-[15px] font-semibold uppercase tracking-[0.04em] text-slate-600 transition hover:text-slate-950">Add More Information</button>

                {showIoDetails ? (
                  <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
                    <label className="space-y-2">
                      <span className="text-[15px] font-semibold text-slate-700">Enter KPI/Goals</span>
                      <textarea value={ioForm.kpiGoals} onChange={(event) => handleIoFormChange("kpiGoals", event.target.value.slice(0, 600))} maxLength={600} placeholder="Enter KPI/Goals" className="min-h-[128px] w-full rounded-2xl border border-slate-200 px-4 py-3 text-[15px] text-slate-800 outline-none transition focus:border-blue-400" />
                      <div className="text-right text-xs text-slate-500">Max. 600 characters • {ioForm.kpiGoals.length}/600</div>
                    </label>

                    <div className="space-y-2">
                      <div className="text-[15px] font-semibold text-slate-700">Select Files</div>
                      <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-4 transition hover:border-blue-300 hover:bg-blue-50/30">
                        <div>
                          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                            <Upload className="h-4 w-4 text-blue-600" />
                            SELECT FILES
                          </div>
                          <div className="mt-1 text-xs text-slate-500">Supported File Types: Image, PDF, Plain Text & Word docx.</div>
                        </div>
                        <input
                          type="file"
                          multiple
                          accept="image/*,.pdf,.txt,.docx,text/plain,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                          className="hidden"
                          onChange={(event) => {
                            const pickedFiles = Array.from(event.target.files ?? []);
                            if (!pickedFiles.length) return;
                            setIoFiles(pickedFiles.map((file) => file.name));
                            setIoAttachmentUrls((current: Record<string, string>) => {
                              const next = { ...current };
                              pickedFiles.forEach((file) => {
                                next[file.name] = URL.createObjectURL(file);
                              });
                              return next;
                            });
                          }}
                        />
                      </label>
                      {ioFiles.length ? (
                        <div className="flex flex-wrap gap-2">
                          {ioFiles.map((file) => (
                            <button key={file} type="button" onClick={() => downloadIoAttachment(file)} className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700" title={`Download ${file}`}>
                              <Download className="h-3.5 w-3.5" />
                              {file}
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 px-6 pb-4">
              <Button variant="secondary" className="h-11 rounded-2xl px-6" onClick={closeIoModal}>Cancel</Button>
              <Button className="h-11 rounded-2xl px-6" onClick={handleCreateIo}>{ioModalMode === "edit" ? "Update IO" : "Save IO"}</Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
