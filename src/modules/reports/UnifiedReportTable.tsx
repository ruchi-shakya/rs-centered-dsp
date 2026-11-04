import { ChevronDown, ChevronUp } from "lucide-react";

type UnifiedReportTableProps = {
  rows: Array<Record<string, string | number>>;
  columns: string[];
  formatMoney: (value: number) => string;
  formatCompact: (value: number) => string;
};

export default function UnifiedReportTable(props: UnifiedReportTableProps) {
  const { rows, columns, formatMoney, formatCompact } = props;

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border-collapse">
        <thead>
          <tr className="border-b border-slate-200 text-left">
            {columns.map((column, index) => <th key={column} className={["px-4 py-3 text-[14px] font-semibold text-slate-600", index === 0 ? "" : "text-right"].join(" ")}>{column}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={`${rowIndex}-${String(row[columns[0]])}`} className="border-b border-slate-200 transition hover:bg-slate-50">
              {columns.map((column, index) => {
                const normalizedColumn = column.toLowerCase();
                const isImpressionColumn = normalizedColumn.includes("impr");
                const isCtrColumn = normalizedColumn.includes("ctr");
                const isCvrColumn = normalizedColumn.includes("cvr");
                const numericValue = typeof row[column] === "number" ? Number(row[column]) : Number.NaN;
                if ((isCtrColumn || isCvrColumn) && Number.isFinite(numericValue)) {
                  const isPositive = isCtrColumn ? numericValue >= 1 : numericValue >= 3;
                  return (
                    <td key={column} className={["px-4 py-3 text-[13px]", index === 0 ? "font-medium text-slate-900" : "text-right font-mono text-[12px]"].join(" ")}>
                      <span className={["inline-flex items-center gap-1 font-semibold", isPositive ? "text-emerald-600" : "text-red-600"].join(" ")}>
                        {isPositive ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                        {`${numericValue.toFixed(2)}%`}
                      </span>
                    </td>
                  );
                }
                return (
                  <td key={column} className={["px-4 py-3 text-[13px]", index === 0 ? "font-medium text-slate-900" : ["text-right font-mono text-[12px]", isImpressionColumn ? "font-semibold text-emerald-600" : "text-slate-600"].join(" ")].join(" ")}>
                    {typeof row[column] === "number"
                      ? normalizedColumn.includes("spend") || normalizedColumn.includes("cpc") || normalizedColumn.includes("cpa") || normalizedColumn.includes("ecpm")
                        ? formatMoney(Number(row[column]))
                        : normalizedColumn.includes("win")
                          ? `${Number(row[column]).toFixed(1)}%`
                          : formatCompact(Number(row[column]))
                      : String(row[column])}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
