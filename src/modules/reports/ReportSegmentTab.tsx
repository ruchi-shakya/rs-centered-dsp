import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/primitives";

type SegmentRow = {
  label: string;
  spend: number;
  impressions?: number;
  ctr?: number;
  winRate?: number;
  requests?: number;
};

type ReportSegmentTabProps = {
  title: string;
  rows: SegmentRow[];
  formatMoney: (value: number) => string;
  renderUnifiedTable: (rows: Array<Record<string, string | number>>, columns: string[]) => any;
};

export default function ReportSegmentTab(props: ReportSegmentTabProps) {
  const { title, rows, formatMoney, renderUnifiedTable } = props;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
      <Card className="overflow-hidden rounded-[22px] border border-slate-200 bg-white">
        <CardHeader className="border-b border-slate-200">
          <CardTitle className="text-slate-950">{title}</CardTitle>
          <CardDescription className="text-slate-500">Spend distribution across the selected report dimension.</CardDescription>
        </CardHeader>
        <CardContent className="h-[320px] p-5">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows.map((row) => ({ name: row.label, spend: row.spend }))} layout="vertical">
              <CartesianGrid stroke="#e2e8f0" horizontal={false} />
              <XAxis type="number" stroke="#64748b" tickLine={false} axisLine={false} tickFormatter={(value) => `$${Math.round(value / 1000)}k`} />
              <YAxis type="category" dataKey="name" stroke="#64748b" tickLine={false} axisLine={false} width={120} />
              <Tooltip formatter={(value: number) => formatMoney(value)} />
              <Bar dataKey="spend" fill="#3B82F6" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      <Card className="overflow-hidden rounded-[22px] border border-slate-200 bg-white">
        <CardHeader className="border-b border-slate-200">
          <CardTitle className="text-slate-950">Performance Table</CardTitle>
          <CardDescription className="text-slate-500">Side-by-side detail for the selected grouping.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {renderUnifiedTable(
            rows.map((row) => {
              const nextRow: Record<string, string | number> = { Segment: row.label, Spend: row.spend };
              if (typeof row.impressions === "number") nextRow.Impressions = row.impressions;
              if (typeof row.ctr === "number") nextRow.CTR = row.ctr;
              if (typeof row.winRate === "number") nextRow["Win Rate"] = row.winRate;
              if (typeof row.requests === "number") nextRow.Requests = row.requests;
              return nextRow;
            }),
            Object.keys(rows[0] ?? {}).map((key) => key === "label" ? "Segment" : key === "winRate" ? "Win Rate" : key.charAt(0).toUpperCase() + key.slice(1)),
          )}
        </CardContent>
      </Card>
    </div>
  );
}
