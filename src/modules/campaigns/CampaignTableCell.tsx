import { LineChart as LineChartIcon, Pause, Pencil, Play, Trash2 } from "lucide-react";
import { Badge } from "../../components/ui/primitives";
import type { CampaignListRow, CampaignMetricsColumnKey } from "./campaigns.types";

type CampaignTableCellProps = {
  row: CampaignListRow;
  columnKey: CampaignMetricsColumnKey;
  campaignStatusClasses: (status: CampaignListRow["status"]) => string;
  formatMoney: (value: number) => string;
  creativeCountByAdvertiser: Record<string, number>;
  campaignPacingStyles: (pacing: CampaignListRow["pacing"]) => { bar: string; text: string };
  onViewAnalytics: (row: CampaignListRow) => void;
  onEdit: (row: CampaignListRow) => void;
  onRequestAction: (ids: string[], action: "pause" | "activate" | "delete") => void;
};

export default function CampaignTableCell(props: CampaignTableCellProps) {
  const {
    row,
    columnKey,
    campaignStatusClasses,
    formatMoney,
    creativeCountByAdvertiser,
    campaignPacingStyles,
    onViewAnalytics,
    onEdit,
    onRequestAction,
  } = props;

  const pacingStyles = campaignPacingStyles(row.pacing);

  if (columnKey === "id") return <div className="text-[14px] font-medium text-slate-500">{row.id}</div>;

  if (columnKey === "name") {
    const truncatedName = row.name.length > 12 ? `${row.name.slice(0, 12)}…` : row.name;
    return (
      <div className="min-w-0">
        <div className="group relative">
          <div className="truncate text-[15px] font-semibold text-slate-950">{truncatedName}</div>
          <div className="pointer-events-none absolute left-0 top-full z-20 mt-1.5 hidden max-w-[260px] rounded-lg border border-blue-100 bg-blue-50 px-2.5 py-1.5 text-[12px] font-medium text-blue-700 shadow-lg group-hover:block">
            {row.name}
          </div>
        </div>
        <div className="mt-0.5 text-[13px] text-slate-500">ID: {row.id}</div>
      </div>
    );
  }

  if (columnKey === "advertiser") {
    const truncatedAdvertiser = row.advertiser.length > 12 ? `${row.advertiser.slice(0, 12)}…` : row.advertiser;
    return (
      <div className="group relative min-w-0">
        <div className="truncate text-[14px] text-slate-700">{truncatedAdvertiser}</div>
        <div className="pointer-events-none absolute left-0 top-full z-20 mt-1.5 hidden max-w-[260px] rounded-lg border border-blue-100 bg-blue-50 px-2.5 py-1.5 text-[12px] font-medium text-blue-700 shadow-lg group-hover:block">
          {row.advertiser}
        </div>
      </div>
    );
  }

  if (columnKey === "status") return <Badge className={campaignStatusClasses(row.status)}>{row.status}</Badge>;
  if (columnKey === "dates") return <div className="text-[14px] text-slate-700">{row.startDate} - {row.endDate}</div>;

  if (columnKey === "budget") {
    const remainingBudget = Math.max(0, row.budget - row.spend);
    return (
      <div className="group relative inline-flex">
        <div className="text-[14px] font-medium text-slate-700">{formatMoney(row.budget)}</div>
        <div className="pointer-events-none absolute -top-10 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] font-medium text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
          Remaining Budget: {formatMoney(remainingBudget)}
        </div>
      </div>
    );
  }

  if (columnKey === "impressions") return <div className="text-[14px] font-medium text-slate-700">{row.impressions.toLocaleString("en-US")}</div>;
  if (columnKey === "clicks") return <div className="text-[14px] font-medium text-slate-700">{row.clicks.toLocaleString("en-US")}</div>;
  if (columnKey === "cpc") return <div className="text-[14px] text-slate-700">{formatMoney(row.spend / Math.max(1, row.clicks))}</div>;
  if (columnKey === "ecpm") return <div className="text-[14px] text-slate-700">{formatMoney((row.spend / Math.max(1, row.impressions)) * 1000)}</div>;
  if (columnKey === "spend") return <div className="text-[14px] font-medium text-slate-700">{formatMoney(row.spend)}</div>;
  if (columnKey === "creativeCount") return <div className="text-[14px] font-medium text-slate-700">{creativeCountByAdvertiser[row.advertiser] ?? 0}</div>;

  if (columnKey === "pacing") {
    return (
      <div className="flex items-center gap-3">
        <div className="h-2.5 w-24 rounded-full bg-slate-100">
          <div className={["h-2.5 rounded-full", pacingStyles.bar].join(" ")} style={{ width: `${row.pacingPercent}%` }} />
        </div>
        <span className={["text-[14px]", pacingStyles.text].join(" ")}>{row.pacing}</span>
      </div>
    );
  }

  if (columnKey === "ctr") return <div className="text-[14px] text-slate-700">{row.ctr.toFixed(1)}%</div>;
  if (columnKey === "winRate") return <div className="text-[14px] text-slate-700">{row.winRate}%</div>;

  if (columnKey === "analytics") {
    return (
      <button
        title="View campaign analytics"
        onClick={() => onViewAnalytics(row)}
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-sky-600 transition hover:bg-sky-100 hover:text-sky-700"
      >
        <LineChartIcon className="h-4 w-4" />
      </button>
    );
  }

  return (
    <div className="flex items-center gap-1.5">
      <button title="Edit campaign" onClick={() => onEdit(row)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50">
        <Pencil className="h-4 w-4" />
      </button>
      {row.status === "Active" ? (
        <button title="Pause campaign" onClick={() => onRequestAction([row.id], "pause")} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-700 transition hover:bg-amber-100">
          <Pause className="h-4 w-4" />
        </button>
      ) : (
        <button title="Activate campaign" onClick={() => onRequestAction([row.id], "activate")} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100">
          <Play className="h-4 w-4" />
        </button>
      )}
      <button title="Delete campaign" onClick={() => onRequestAction([row.id], "delete")} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600 transition hover:bg-red-100">
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
