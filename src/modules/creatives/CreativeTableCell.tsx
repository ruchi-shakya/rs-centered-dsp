import { ChevronDown, ChevronUp, FileClock, LineChart as LineChartIcon, Pause, Pencil, Play, Trash2 } from "lucide-react";
import { Badge } from "../../components/ui/primitives";
import type { CreativeColumnKey, CreativeListRow } from "./creatives.types";

type CreativeTableCellProps = {
  row: CreativeListRow;
  columnKey: CreativeColumnKey;
  campaignCountByAdvertiser: Record<string, number>;
  formatCompact: (value: number) => string;
  creativeStatusClasses: (status: CreativeListRow["status"]) => string;
  onViewAnalytics: (row: CreativeListRow) => void;
  onEdit: (row: CreativeListRow) => void;
  onRequestAction: (ids: string[], action: "pause" | "activate" | "delete") => void;
};

export default function CreativeTableCell(props: CreativeTableCellProps) {
  const {
    row,
    columnKey,
    campaignCountByAdvertiser,
    formatCompact,
    creativeStatusClasses,
    onViewAnalytics,
    onEdit,
    onRequestAction,
  } = props;
  const safeCtr = typeof row.ctr === "number" && Number.isFinite(row.ctr) ? row.ctr : 0;
  const safeImpressions = typeof row.impressions === "number" && Number.isFinite(row.impressions) ? row.impressions : 0;
  const safeClicks = typeof row.clicks === "number" && Number.isFinite(row.clicks) ? row.clicks : 0;
  const safeCampaigns = typeof row.linkedCampaigns === "number" && Number.isFinite(row.linkedCampaigns) ? row.linkedCampaigns : 0;
  const safeDimension = row.dimension?.trim()
    || (row.selectedDimension === "Custom"
      ? [row.customWidth?.trim(), row.customHeight?.trim()].filter(Boolean).join("x")
      : row.selectedDimension?.trim())
    || "—";

  if (columnKey === "id") return <div className="text-[14px] font-medium text-slate-500">{row.id}</div>;
  if (columnKey === "name") {
    const truncatedName = row.name.length > 12 ? `${row.name.slice(0, 12)}…` : row.name;
    return (
      <div className="group relative min-w-0">
        <div className="truncate text-[15px] font-semibold text-slate-950">{truncatedName}</div>
        {row.name.length > 12 ? (
          <div className="pointer-events-none absolute left-0 top-full z-20 mt-1.5 hidden max-w-[260px] rounded-lg border border-blue-100 bg-blue-50 px-2.5 py-1.5 text-[12px] font-medium text-blue-700 shadow-lg group-hover:block">
            {row.name}
          </div>
        ) : null}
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

  if (columnKey === "campaigns") return <div className="text-[14px] font-medium text-slate-700">{safeCampaigns}</div>;
  if (columnKey === "dates") return <div className="text-[14px] text-slate-700">{row.startDate} - {row.endDate}</div>;
  if (columnKey === "dimension") return <div className="text-[14px] text-slate-700">{safeDimension}</div>;
  if (columnKey === "type") return <div className="text-[14px] text-slate-700">{row.type}</div>;
  if (columnKey === "impressions") return <div className="text-[14px] font-medium text-emerald-600">{formatCompact(safeImpressions)}</div>;
  if (columnKey === "clicks") return <div className="text-[14px] text-slate-700">{formatCompact(safeClicks)}</div>;

  if (columnKey === "ctr") {
    return (
      <div className={["inline-flex items-center gap-1 text-[14px] font-medium", safeCtr >= 1 ? "text-emerald-600" : "text-red-600"].join(" ")}>
        {safeCtr >= 1 ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        {safeCtr.toFixed(2)}%
      </div>
    );
  }

  if (columnKey === "status") return <Badge className={creativeStatusClasses(row.status)}>{row.status}</Badge>;

  if (columnKey === "analytics") {
    return (
      <button
        title="View creative analytics"
        onClick={() => onViewAnalytics(row)}
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-sky-600 transition hover:bg-sky-100 hover:text-sky-700"
      >
        <LineChartIcon className="h-4 w-4" />
      </button>
    );
  }

  return (
    <div className="flex items-center gap-1.5">
      <button title="Edit creative" onClick={() => onEdit(row)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50">
        <Pencil className="h-4 w-4" />
      </button>
      {row.status === "Draft" ? (
        <span title="Draft creative" className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-violet-200 bg-violet-50 text-violet-700">
          <FileClock className="h-4 w-4" />
        </span>
      ) : row.status === "Active" ? (
        <button title="Pause creative" onClick={() => onRequestAction([row.id], "pause")} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-700 transition hover:bg-amber-100">
          <Pause className="h-4 w-4" />
        </button>
      ) : (
        <button title="Activate creative" onClick={() => onRequestAction([row.id], "activate")} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100">
          <Play className="h-4 w-4" />
        </button>
      )}
      <button title="Delete creative" onClick={() => onRequestAction([row.id], "delete")} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600 transition hover:bg-red-100">
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
