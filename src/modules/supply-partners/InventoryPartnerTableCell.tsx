import { Pause, Pencil, Play, Trash2 } from "lucide-react";
import { Badge } from "../../components/ui/primitives";
import type { InventoryPartnerRow } from "./supplyPartners.types";

type InventoryPartnerTableCellProps = {
  row: InventoryPartnerRow;
  columnKey: string;
  onEdit: (row: InventoryPartnerRow) => void;
  onRequestAction: (action: "activate" | "pause" | "delete", row: InventoryPartnerRow) => void;
};

export default function InventoryPartnerTableCell(props: InventoryPartnerTableCellProps) {
  const { row, columnKey, onEdit, onRequestAction } = props;

  if (columnKey === "id") return <span className="font-medium text-slate-500">{row.id}</span>;
  if (columnKey === "name") return <span className="font-semibold text-slate-900">{row.name}</span>;
  if (columnKey === "type") return row.type;
  if (columnKey === "margin") return `${row.margin}%`;
  if (columnKey === "protocol") return row.protocol;
  if (columnKey === "qps") return row.qps;
  if (columnKey === "country") return row.country;
  if (columnKey === "billingModel") return row.billingModel;
  if (columnKey === "currency") return row.currency;
  if (columnKey === "paymentTerms") return row.paymentTerms;
  if (columnKey === "nurlSupport") return row.nurlSupport;
  if (columnKey === "burlSupport") return row.burlSupport;
  if (columnKey === "admTracking") return row.admTracking;
  if (columnKey === "adsTxt") return row.adsTxt;
  if (columnKey === "appAdsTxt") return row.appAdsTxt;
  if (columnKey === "sellersJson") return row.sellersJson;
  if (columnKey === "supplyChain") return row.supplyChain;
  if (columnKey === "domain") return <span className="block truncate">{row.domain}</span>;
  if (columnKey === "contact") return <span className="block truncate">{row.contact}</span>;
  if (columnKey === "email") return <span className="block truncate">{row.email}</span>;

  if (columnKey === "status") {
    return <Badge className={row.status === "Active" ? "border border-emerald-200 bg-emerald-50 text-emerald-700" : "border border-amber-200 bg-amber-50 text-amber-700"}>{row.status}</Badge>;
  }

  if (columnKey !== "actions") return null;

  return (
    <div className="flex items-center gap-1.5">
      <button
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
        title="Edit partner"
        onClick={() => onEdit(row)}
      >
        <Pencil className="h-4 w-4" />
      </button>
      {row.status === "Active" ? (
        <button
          title="Pause partner"
          onClick={() => onRequestAction("pause", row)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-700 transition hover:bg-amber-100"
        >
          <Pause className="h-4 w-4" />
        </button>
      ) : (
        <button
          title="Activate partner"
          onClick={() => onRequestAction("activate", row)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100"
        >
          <Play className="h-4 w-4" />
        </button>
      )}
      <button
        title="Delete partner"
        onClick={() => onRequestAction("delete", row)}
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600 transition hover:bg-red-100"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
