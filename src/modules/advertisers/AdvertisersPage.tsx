import { ChevronLeft, ChevronRight, Plus, Search, X } from "lucide-react";
import type { ReactNode } from "react";
import { Button, Card } from "../../components/ui/primitives";
import AdvertiserTableRow from "./AdvertiserTableRow";
import type {
  AdvertiserAccountRow as AdvertiserRow,
  AdvertiserActionIntent,
  AdvertiserFormState,
} from "./advertisers.types";

type AdvertisersPageProps = {
  advertiserToast: string | null;
  setAdvertiserToast: (value: string | null) => void;
  sortedAdvertiserRows: AdvertiserRow[];
  openCreateAdvertiserModal: () => void;
  advertiserSearchTerm: string;
  setAdvertiserSearchTerm: (value: string) => void;
  setAdvertiserPage: (value: number | ((current: number) => number)) => void;
  advertiserStatusFilter: string;
  setAdvertiserStatusFilter: (value: string) => void;
  advertiserSelection: string[];
  requestAdvertiserBulkAction: (action: "activate" | "pause" | "delete") => void;
  setAdvertiserSelection: (value: string[] | ((current: string[]) => string[])) => void;
  paginatedAdvertiserRows: AdvertiserRow[];
  renderAdvertiserSortHeader: (label: string, key: "id" | "name" | "category" | "status" | "currency" | "campaigns" | "spend" | "created") => ReactNode;
  advertiserCampaignCountMap: Map<string, number>;
  formatMoney: (value: number) => string;
  viewAdvertiserCampaigns: (advertiserName: string) => void;
  advertiserStatusClasses: (status: "Active" | "Paused" | "Inactive") => string;
  advertiserStatusLabel: (status: "Active" | "Paused" | "Inactive") => string;
  openEditAdvertiserModal: (row: AdvertiserRow) => void;
  requestAdvertiserAction: (row: AdvertiserRow, action: "activate" | "pause" | "delete") => void;
  normalizedAdvertiserPage: number;
  advertiserPageSize: number;
  setAdvertiserPageSize: (value: number) => void;
  advertiserTotalPages: number;
  advertiserActionIntent: AdvertiserActionIntent | null;
  setAdvertiserActionIntent: (value: AdvertiserActionIntent | null) => void;
  confirmAdvertiserAction: () => void;
  advertiserModalOpen: boolean;
  advertiserModalMode: "create" | "edit";
  closeAdvertiserModal: () => void;
  advertiserForm: AdvertiserFormState;
  handleAdvertiserFormChange: (field: keyof AdvertiserFormState, value: string) => void;
  advertiserFormErrors: Partial<Record<keyof AdvertiserFormState, string>>;
  handleSaveAdvertiser: () => void;
};

export default function AdvertisersPage(props: AdvertisersPageProps) {
  const {
    advertiserToast,
    setAdvertiserToast,
    sortedAdvertiserRows,
    openCreateAdvertiserModal,
    advertiserSearchTerm,
    setAdvertiserSearchTerm,
    setAdvertiserPage,
    advertiserStatusFilter,
    setAdvertiserStatusFilter,
    advertiserSelection,
    requestAdvertiserBulkAction,
    setAdvertiserSelection,
    paginatedAdvertiserRows,
    renderAdvertiserSortHeader,
    advertiserCampaignCountMap,
    formatMoney,
    viewAdvertiserCampaigns,
    advertiserStatusClasses,
    advertiserStatusLabel,
    openEditAdvertiserModal,
    requestAdvertiserAction,
    normalizedAdvertiserPage,
    advertiserPageSize,
    setAdvertiserPageSize,
    advertiserTotalPages,
    advertiserActionIntent,
    setAdvertiserActionIntent,
    confirmAdvertiserAction,
    advertiserModalOpen,
    advertiserModalMode,
    closeAdvertiserModal,
    advertiserForm,
    handleAdvertiserFormChange,
    advertiserFormErrors,
    handleSaveAdvertiser,
  } = props;

  return (
    <div className="mx-auto w-full max-w-[1560px] space-y-5 px-6 md:px-10">
      {advertiserToast ? (
        <div className="w-full rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-medium text-blue-700 md:w-[50%]">
          <div className="flex items-center justify-between gap-3">
            <span>{advertiserToast}</span>
            <button onClick={() => setAdvertiserToast(null)} className="text-blue-500 transition hover:text-blue-700">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : null}
      <Card className="rounded-[22px] p-4 md:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <Button className="h-11 rounded-[14px] px-4 text-[14px]" onClick={openCreateAdvertiserModal}>
              <Plus className="mr-2 h-4 w-4" />
              Create Advertiser
            </Button>
            <div className="inline-flex h-11 items-center px-1 text-[20px] font-semibold tracking-tight text-slate-950">
              {sortedAdvertiserRows.length} Advertiser
            </div>
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[12px] font-semibold text-emerald-700">
              {sortedAdvertiserRows.filter((row) => row.status === "Active").length} Active
            </span>
          </div>
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-end">
            <div className="relative w-full md:max-w-[360px]">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                value={advertiserSearchTerm}
                onChange={(event) => {
                  setAdvertiserSearchTerm(event.target.value);
                  setAdvertiserPage(1);
                }}
                placeholder="Search by advertiser name, ADV ID, domain, category, spend..."
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white pl-12 pr-4 text-[14px] text-slate-700 outline-none transition focus:border-blue-400"
              />
            </div>
            <select
              value={advertiserStatusFilter}
              onChange={(event) => {
                setAdvertiserStatusFilter(event.target.value);
                setAdvertiserPage(1);
              }}
              className="h-11 rounded-2xl border border-slate-200 bg-white px-4 text-[14px] text-slate-700 outline-none transition focus:border-blue-400 md:min-w-[150px]"
            >
              <option>All status</option>
              <option>Active</option>
              <option>Paused</option>
              <option>Inactive</option>
            </select>
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden rounded-[22px]">
        {advertiserSelection.length ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-blue-100 bg-[#f1f5ff] px-4 py-2.5">
            <div className="text-[13px] font-semibold text-[#2447a6]">{advertiserSelection.length} selected</div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" className="h-8 rounded-xl border border-amber-300 !bg-[#fff8ea] px-4 text-[13px] font-semibold !text-[#b56a0a] hover:!bg-[#fff2dc]" onClick={() => requestAdvertiserBulkAction("pause")}>Pause</Button>
              <Button variant="secondary" className="h-8 rounded-xl border border-emerald-300 !bg-[#ecfff4] px-4 text-[13px] font-semibold !text-[#1f8a4a] hover:!bg-[#dff9ea]" onClick={() => requestAdvertiserBulkAction("activate")}>Activate</Button>
              <Button variant="secondary" className="h-8 rounded-xl border border-red-300 !bg-[#fff1f1] px-4 text-[13px] font-semibold !text-[#c23a31] hover:!bg-[#ffe3e3]" onClick={() => requestAdvertiserBulkAction("delete")}>Delete</Button>
              <button type="button" onClick={() => setAdvertiserSelection([])} className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-[#f8fafc] text-slate-500 transition hover:bg-slate-100 hover:text-slate-700" aria-label="Clear selection" title="Clear selection">
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : null}
        <div className="border-b border-slate-200 bg-slate-50 px-4 py-4">
          <div className="grid grid-cols-[44px,0.88fr,1.35fr,0.95fr,0.82fr,0.82fr,0.88fr,0.86fr,0.82fr,0.82fr,0.92fr] gap-3 text-[14px] font-semibold text-slate-600">
            <div className="flex items-center">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-slate-300"
                checked={!!paginatedAdvertiserRows.length && paginatedAdvertiserRows.every((row) => advertiserSelection.includes(row.id))}
                onChange={(event) => {
                  if (event.target.checked) {
                    const merged = new Set(advertiserSelection);
                    paginatedAdvertiserRows.forEach((row) => merged.add(row.id));
                    setAdvertiserSelection(Array.from(merged));
                  } else {
                    const currentPageIds = new Set(paginatedAdvertiserRows.map((row) => row.id));
                    setAdvertiserSelection(advertiserSelection.filter((id) => !currentPageIds.has(id)));
                  }
                }}
              />
            </div>
            <div>{renderAdvertiserSortHeader("ID", "id")}</div>
            <div>{renderAdvertiserSortHeader("Advertiser", "name")}</div>
            <div>{renderAdvertiserSortHeader("Category", "category")}</div>
            <div>{renderAdvertiserSortHeader("Currency", "currency")}</div>
            <div>{renderAdvertiserSortHeader("Campaigns", "campaigns")}</div>
            <div>{renderAdvertiserSortHeader("Spend ($)", "spend")}</div>
            <div>{renderAdvertiserSortHeader("Created", "created")}</div>
            <div className="text-center text-[14px] font-semibold text-slate-500">Explore</div>
            <div>{renderAdvertiserSortHeader("Status", "status")}</div>
            <div className="text-center text-[14px] font-semibold text-slate-500">Action</div>
          </div>
        </div>
        <div>
          {paginatedAdvertiserRows.length ? paginatedAdvertiserRows.map((row) => (
            <AdvertiserTableRow
              key={row.id}
              row={row}
              advertiserSelection={advertiserSelection}
              setAdvertiserSelection={setAdvertiserSelection}
              advertiserCampaignCountMap={advertiserCampaignCountMap}
              formatMoney={formatMoney}
              viewAdvertiserCampaigns={viewAdvertiserCampaigns}
              advertiserStatusClasses={advertiserStatusClasses}
              advertiserStatusLabel={advertiserStatusLabel}
              openEditAdvertiserModal={openEditAdvertiserModal}
              requestAdvertiserAction={requestAdvertiserAction}
            />
          )) : (
            <div className="px-4 py-12 text-center text-sm text-slate-500">No advertisers match the current search and filter selection.</div>
          )}
        </div>
        <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-[13px] font-medium text-slate-500">
            {sortedAdvertiserRows.length ? `Showing ${(normalizedAdvertiserPage - 1) * advertiserPageSize + 1}-${Math.min(normalizedAdvertiserPage * advertiserPageSize, sortedAdvertiserRows.length)} of ${sortedAdvertiserRows.length} advertisers` : "Showing 0 advertisers"}
          </div>
          <div className="flex items-center gap-3 self-end">
            <select value={advertiserPageSize} onChange={(event) => { setAdvertiserPageSize(Number(event.target.value)); setAdvertiserPage(1); }} className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-700 outline-none transition focus:border-blue-400">
              <option value={10}>10</option>
              <option value={20}>20</option>
            </select>
            <button onClick={() => setAdvertiserPage((current) => Math.max(1, current - 1))} disabled={normalizedAdvertiserPage === 1} className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="text-[13px] font-medium text-slate-700">{normalizedAdvertiserPage} / {advertiserTotalPages}</div>
            <button onClick={() => setAdvertiserPage((current) => Math.min(advertiserTotalPages, current + 1))} disabled={normalizedAdvertiserPage === advertiserTotalPages} className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </Card>

      {advertiserActionIntent ? (
        <div className="fixed inset-0 z-[88] flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <h3 className="text-[20px] font-semibold tracking-tight text-slate-950">Confirm Action</h3>
            <p className="mt-2 text-[14px] leading-relaxed text-slate-600">
              {advertiserActionIntent.action === "delete"
                ? `Delete ${advertiserActionIntent.advertiserName}? This action cannot be undone.`
                : advertiserActionIntent.action === "activate"
                  ? `Activate ${advertiserActionIntent.advertiserName}? The advertiser will become available for delivery again.`
                  : `Pause ${advertiserActionIntent.advertiserName}? The advertiser will stop running until reactivated.`}
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button type="button" onClick={() => setAdvertiserActionIntent(null)} className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-4 text-[13px] font-medium text-slate-700 transition hover:bg-slate-50">Cancel</button>
              <button type="button" className={["inline-flex h-9 items-center rounded-lg px-4 text-[13px] font-semibold text-white transition", advertiserActionIntent.action === "delete" ? "bg-red-600 hover:bg-red-700" : advertiserActionIntent.action === "activate" ? "bg-emerald-600 hover:bg-emerald-700" : "bg-amber-600 hover:bg-amber-700"].join(" ")} onClick={confirmAdvertiserAction}>
                {advertiserActionIntent.action === "delete" ? "Delete" : advertiserActionIntent.action === "activate" ? "Activate" : "Pause"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {advertiserModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-sm">
          <div className="mx-3 w-full max-w-[920px] rounded-[24px] border border-slate-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.22)]">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4">
              <div>
                <h2 className="text-[20px] font-semibold tracking-tight text-slate-950">{advertiserModalMode === "edit" ? "Edit Advertiser" : "Create Advertiser"}</h2>
              </div>
              <button onClick={closeAdvertiserModal} className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"><X className="h-5 w-5" /></button>
            </div>
            <div className="max-h-[72vh] space-y-5 overflow-y-auto px-6 py-4">
              <div className="grid gap-5 md:grid-cols-2">
                <label className="space-y-2">
                  <span className="text-[15px] font-semibold text-slate-700">Name <span className="text-red-500">*</span></span>
                  <input value={advertiserForm.name} onChange={(event) => handleAdvertiserFormChange("name", event.target.value)} placeholder="Advertiser name" className={["h-12 w-full rounded-2xl border px-5 text-[15px] text-slate-800 outline-none transition focus:border-blue-400", advertiserFormErrors.name ? "border-red-300 bg-red-50/40" : "border-slate-200"].join(" ")} />
                  {advertiserFormErrors.name ? <div className="text-xs font-medium text-red-500">{advertiserFormErrors.name}</div> : null}
                </label>
                <label className="space-y-2">
                  <span className="text-sm font-medium text-slate-700">Domain <span className="text-red-500">*</span></span>
                  <input value={advertiserForm.domain} onChange={(event) => handleAdvertiserFormChange("domain", event.target.value)} placeholder="example.com" className={["h-12 w-full rounded-2xl border px-5 text-[15px] text-slate-800 outline-none transition focus:border-blue-400", advertiserFormErrors.domain ? "border-red-300 bg-red-50/40" : "border-slate-200"].join(" ")} />
                  {advertiserFormErrors.domain ? <div className="text-xs font-medium text-red-500">{advertiserFormErrors.domain}</div> : null}
                </label>
                <label className="space-y-2">
                  <span className="text-sm font-medium text-slate-700">Category</span>
                  <input value={advertiserForm.category} onChange={(event) => handleAdvertiserFormChange("category", event.target.value)} placeholder="e.g. E-commerce" className="h-12 w-full rounded-2xl border border-slate-200 px-5 text-[15px] text-slate-800 outline-none transition focus:border-blue-400" />
                </label>
                <label className="space-y-2">
                  <span className="text-sm font-medium text-slate-700">Currency <span className="text-red-500">*</span></span>
                  <select value={advertiserForm.currency} onChange={(event) => handleAdvertiserFormChange("currency", event.target.value)} className={["h-12 w-full rounded-2xl border px-5 text-[15px] text-slate-800 outline-none transition focus:border-blue-400", advertiserFormErrors.currency ? "border-red-300 bg-red-50/40" : "border-slate-200"].join(" ")}>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                  </select>
                  {advertiserFormErrors.currency ? <div className="text-xs font-medium text-red-500">{advertiserFormErrors.currency}</div> : null}
                </label>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 border-t border-slate-100 px-6 pb-6 pt-4">
              <Button variant="secondary" className="h-11 rounded-2xl px-6" onClick={closeAdvertiserModal}>Cancel</Button>
              <Button className="h-11 rounded-2xl px-6" onClick={handleSaveAdvertiser}>{advertiserModalMode === "edit" ? "Update Advertiser" : "Save Advertiser"}</Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
