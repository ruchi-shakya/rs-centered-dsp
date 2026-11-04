import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/primitives";

type ReportSpendPlatformTabProps = {
  totalSpend: number;
  totalImpressions: number;
  totalClicks: number;
  formatMoney: (value: number) => string;
  renderUnifiedTable: (rows: Array<Record<string, string | number>>, columns: string[]) => any;
};

export default function ReportSpendPlatformTab(props: ReportSpendPlatformTabProps) {
  const { totalSpend, totalImpressions, totalClicks, formatMoney, renderUnifiedTable } = props;

  const platformSplit = [
    { platform: "Desktop", spend: Math.round(totalSpend * 0.41), impressions: Math.round(totalImpressions * 0.42), clicks: Math.round(totalClicks * 0.43), ctr: 0.39, winRate: 72 },
    { platform: "Mobile", spend: Math.round(totalSpend * 0.39), impressions: Math.round(totalImpressions * 0.45), clicks: Math.round(totalClicks * 0.49), ctr: 0.41, winRate: 65 },
    { platform: "CTV", spend: Math.round(totalSpend * 0.15), impressions: Math.round(totalImpressions * 0.11), clicks: Math.round(totalClicks * 0.06), ctr: 0.22, winRate: 81 },
    { platform: "Tablet", spend: Math.round(totalSpend * 0.05), impressions: Math.round(totalImpressions * 0.02), clicks: Math.round(totalClicks * 0.02), ctr: 0.3, winRate: 58 },
  ];
  const colors = ["#4C6EDB", "#7B57D8", "#5AA2BC", "#C58A42"];

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="overflow-hidden rounded-[22px] border border-slate-200 bg-white">
        <CardHeader className="flex flex-row items-center justify-between border-b border-slate-200">
          <CardTitle className="text-slate-950">Spend by Platform</CardTitle>
          <CardDescription className="font-mono text-slate-500">Desktop / Mobile / CTV / Tablet</CardDescription>
        </CardHeader>
        <CardContent className="h-[500px] p-4 sm:h-[520px]">
          <ResponsiveContainer width="100%" height="88%">
            <PieChart>
              <Pie data={platformSplit} dataKey="spend" nameKey="platform" cx="50%" cy="48%" innerRadius={84} outerRadius={132} paddingAngle={2}>
                {platformSplit.map((entry, index) => <Cell key={entry.platform} fill={colors[index % colors.length]} />)}
              </Pie>
              <Tooltip formatter={(value: number) => formatMoney(value)} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-6 pb-2">
            {platformSplit.map((entry, index) => <div key={entry.platform} className="flex items-center gap-2 text-[14px] text-slate-600"><span className="h-3 w-8 rounded-sm" style={{ backgroundColor: colors[index % colors.length] }} />{entry.platform}</div>)}
          </div>
        </CardContent>
      </Card>
      <Card className="overflow-hidden rounded-[22px] border border-slate-200 bg-white">
        <CardHeader className="border-b border-slate-200">
          <CardTitle className="text-slate-950">Platform Performance</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {renderUnifiedTable(
            platformSplit.map((row) => ({
              Platform: row.platform,
              Spend: row.spend,
              "Impr.": row.impressions,
              Clicks: row.clicks,
              CTR: row.ctr,
              "Win Rate": row.winRate,
            })),
            ["Platform", "Spend", "Impr.", "Clicks", "CTR", "Win Rate"],
          )}
        </CardContent>
      </Card>
    </div>
  );
}
