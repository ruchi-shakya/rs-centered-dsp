import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../components/ui/primitives";

type ReportSpendOsTabProps = {
  formatMoney: (value: number) => string;
  renderUnifiedTable: (rows: Array<Record<string, string | number>>, columns: string[]) => any;
};

export default function ReportSpendOsTab(props: ReportSpendOsTabProps) {
  const { formatMoney, renderUnifiedTable } = props;

  const osBreakdown = [
    { os: "Android", spend: 4920, impressions: 880000, clicks: 3344, ctr: 0.38, cvr: 3.1, ecpm: 5.59, winRate: 63 },
    { os: "iOS", spend: 4410, impressions: 788000, clicks: 3002, ctr: 0.38, cvr: 3.8, ecpm: 5.6, winRate: 68 },
    { os: "Windows", spend: 3180, impressions: 568000, clicks: 2217, ctr: 0.39, cvr: 3.5, ecpm: 5.6, winRate: 74 },
    { os: "macOS", spend: 1680, impressions: 300000, clicks: 1170, ctr: 0.39, cvr: 3.6, ecpm: 5.6, winRate: 76 },
    { os: "Linux", spend: 580, impressions: 104000, clicks: 240, ctr: 0.23, cvr: 2.2, ecpm: 5.58, winRate: 55 },
  ];

  const osSeries = osBreakdown.map((item) => ({ os: item.os, spend: item.spend }));

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden rounded-[22px] border border-slate-200 bg-white">
        <CardHeader className="flex flex-row items-center justify-between border-b border-slate-200">
          <CardTitle className="text-slate-950">Spend by Operating System</CardTitle>
          <CardDescription className="font-mono text-slate-500">Android · iOS · Windows · macOS · Linux</CardDescription>
        </CardHeader>
        <CardContent className="h-[340px] p-5">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={osSeries} layout="vertical" margin={{ top: 8, right: 24, left: 0, bottom: 8 }}>
              <CartesianGrid stroke="#e2e8f0" horizontal={false} />
              <XAxis type="number" stroke="#94a3b8" tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
              <YAxis type="category" dataKey="os" stroke="#64748b" tickLine={false} axisLine={false} width={88} />
              <Tooltip formatter={(value: number) => formatMoney(value)} />
              <Bar dataKey="spend" fill="#5B79DE" radius={[0, 8, 8, 0]} barSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      <Card className="overflow-hidden rounded-[22px] border border-slate-200 bg-white">
        <CardHeader className="border-b border-slate-200">
          <CardTitle className="text-slate-950">OS Breakdown Table</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {renderUnifiedTable(
            osBreakdown.map((row) => ({
              OS: row.os,
              Spend: row.spend,
              "Impr.": row.impressions,
              Clicks: row.clicks,
              CTR: row.ctr,
              CVR: row.cvr,
              eCPM: row.ecpm,
              "Win Rate": row.winRate,
            })),
            ["OS", "Spend", "Impr.", "Clicks", "CTR", "CVR", "eCPM", "Win Rate"],
          )}
        </CardContent>
      </Card>
    </div>
  );
}
