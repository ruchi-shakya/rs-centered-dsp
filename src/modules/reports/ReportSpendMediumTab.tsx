import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/primitives";

type ReportSpendMediumTabProps = {
  totalSpend: number;
  totalImpressions: number;
  totalClicks: number;
  formatMoney: (value: number) => string;
  formatCompact: (value: number) => string;
  renderUnifiedTable: (rows: Array<Record<string, string | number>>, columns: string[]) => any;
};

export default function ReportSpendMediumTab(props: ReportSpendMediumTabProps) {
  const { totalSpend, totalImpressions, totalClicks, formatMoney, formatCompact, renderUnifiedTable } = props;

  const mediumSplit = [
    { medium: "Web", spend: Math.round(totalSpend * 0.57), impressions: Math.round(totalImpressions * 0.57), clicks: Math.round(totalClicks * 0.57), ctr: 0.38, ecpm: 5.6, winRate: 70 },
    { medium: "App", spend: Math.round(totalSpend * 0.43), impressions: Math.round(totalImpressions * 0.43), clicks: Math.round(totalClicks * 0.43), ctr: 0.38, ecpm: 5.59, winRate: 66 },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[1.05fr_1fr]">
      <Card className="overflow-hidden rounded-[22px] border border-slate-200 bg-white">
        <CardHeader className="border-b border-slate-200">
          <CardTitle className="text-slate-950">Web vs App Spend Split</CardTitle>
        </CardHeader>
        <CardContent className="h-[440px] p-5">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={mediumSplit}>
              <CartesianGrid stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="medium" stroke="#64748b" tickLine={false} axisLine={false} />
              <YAxis yAxisId="left" stroke="#64748b" tickLine={false} axisLine={false} />
              <YAxis yAxisId="right" orientation="right" stroke="#94a3b8" tickLine={false} axisLine={false} />
              <Tooltip formatter={(value: number, name: string) => [name === "Spend" ? formatMoney(value) : formatCompact(value), name]} />
              <Bar yAxisId="left" dataKey="spend" name="Spend" fill="#5B79DE" radius={[8, 8, 0, 0]} />
              <Bar yAxisId="right" dataKey="impressions" name="Impressions" fill="#8CB9CB" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      <Card className="overflow-hidden rounded-[22px] border border-slate-200 bg-white">
        <CardHeader className="border-b border-slate-200">
          <CardTitle className="text-slate-950">Medium Performance</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {renderUnifiedTable(
            mediumSplit.map((row) => ({
              Medium: row.medium,
              Spend: row.spend,
              "Impr.": row.impressions,
              Clicks: row.clicks,
              CTR: row.ctr,
              eCPM: row.ecpm,
              "Win Rate": row.winRate,
            })),
            ["Medium", "Spend", "Impr.", "Clicks", "CTR", "eCPM", "Win Rate"],
          )}
        </CardContent>
      </Card>
    </div>
  );
}
