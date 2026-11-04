import { Pause, Pencil, Play, Trash2 } from "lucide-react";
import { Badge } from "../../components/ui/primitives";
import type { AdvertiserAccountRow } from "./advertisers.types";

type AdvertiserTableRowProps = {
  row: AdvertiserAccountRow;
  advertiserSelection: string[];
  setAdvertiserSelection: (value: string[] | ((current: string[]) => string[])) => void;
  advertiserCampaignCountMap: Map<string, number>;
  formatMoney: (value: number) => string;
  viewAdvertiserCampaigns: (advertiserName: string) => void;
  advertiserStatusClasses: (status: AdvertiserAccountRow["status"]) => string;
  advertiserStatusLabel: (status: AdvertiserAccountRow["status"]) => string;
  openEditAdvertiserModal: (row: AdvertiserAccountRow) => void;
  requestAdvertiserAction: (row: AdvertiserAccountRow, action: "activate" | "pause" | "delete") => void;
};

export default function AdvertiserTableRow(props: AdvertiserTableRowProps) {
  const {
    row,
    advertiserSelection,
    setAdvertiserSelection,
    advertiserCampaignCountMap,
    formatMoney,
    viewAdvertiserCampaigns,
    advertiserStatusClasses,
    advertiserStatusLabel,
    openEditAdvertiserModal,
    requestAdvertiserAction,
  } = props;

  const spendLabel = row.currency === "EUR"
    ? new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(row.spend)
    : row.currency === "GBP"
      ? new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 }).format(row.spend)
      : formatMoney(row.spend);

  return (
    <div className="grid grid-cols-[44px,0.88fr,1.35fr,0.95fr,0.82fr,0.82fr,0.88fr,0.86fr,0.82fr,0.82fr,0.92fr] items-center gap-3 border-b border-slate-200 px-4 py-3.5 transition hover:bg-blue-50/80 last:border-b-0">
      <div className="flex items-center">
        <input
          type="checkbox"
          className="h-4 w-4 rounded border-slate-300"
          checked={advertiserSelection.includes(row.id)}
          onChange={(event) => {
            if (event.target.checked) {
              setAdvertiserSelection((current) => [...current, row.id]);
            } else {
              setAdvertiserSelection((current) => current.filter((id) => id !== row.id));
            }
          }}
        />
      </div>
      <div className="text-[14px] text-slate-600">{row.id}</div>
      <div className="min-w-0">
        <div className="group relative">
          <div className="truncate text-[15px] font-semibold text-slate-950">
            {row.name.length > 10 ? `${row.name.slice(0, 10)}...` : row.name}
          </div>
          {row.name.length > 10 ? (
            <div className="pointer-events-none absolute left-0 top-full z-20 mt-1 hidden rounded-md border border-blue-200 bg-blue-50 px-2 py-1 text-[12px] font-medium text-blue-700 shadow-sm group-hover:block">{row.name}</div>
          ) : null}
        </div>
        <div className="mt-0.5 truncate text-[13px] text-slate-500">{row.domain}</div>
      </div>
      <div className="min-w-0">
        <div className="group relative">
          <div className="truncate text-[14px] text-slate-700">
            {row.category.length > 10 ? `${row.category.slice(0, 10)}...` : row.category}
          </div>
          {row.category.length > 10 ? (
            <div className="pointer-events-none absolute left-0 top-full z-20 mt-1 hidden rounded-md border border-blue-200 bg-blue-50 px-2 py-1 text-[12px] font-medium text-blue-700 shadow-sm group-hover:block">{row.category}</div>
          ) : null}
        </div>
      </div>
      <div className="text-[14px] text-slate-700">{row.currency}</div>
      <div className="text-[14px] text-slate-700">{advertiserCampaignCountMap.get(row.name) ?? 0}</div>
      <div className="text-[14px] text-slate-700">{spendLabel}</div>
      <div className="text-[14px] text-slate-500">{row.created}</div>
      <div className="flex justify-center">
        <button onClick={() => viewAdvertiserCampaigns(row.name)} className="inline-flex h-8 items-center rounded-lg border border-blue-200 bg-blue-50 px-3 text-[13px] font-medium text-blue-700 transition hover:bg-blue-100">View</button>
      </div>
      <div><Badge className={advertiserStatusClasses(row.status)}>{advertiserStatusLabel(row.status)}</Badge></div>
      <div className="flex items-center justify-center gap-1.5">
        <button title="Edit advertiser" onClick={() => openEditAdvertiserModal(row)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-950"><Pencil className="h-4 w-4" /></button>
        {row.status === "Active" ? (
          <button title="Pause advertiser" onClick={() => requestAdvertiserAction(row, "pause")} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-700 transition hover:bg-amber-100"><Pause className="h-4 w-4" /></button>
        ) : (
          <button title="Activate advertiser" onClick={() => requestAdvertiserAction(row, "activate")} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100"><Play className="h-4 w-4" /></button>
        )}
        <button title="Delete advertiser" onClick={() => requestAdvertiserAction(row, "delete")} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600 transition hover:bg-red-100"><Trash2 className="h-4 w-4" /></button>
      </div>
    </div>
  );
}
