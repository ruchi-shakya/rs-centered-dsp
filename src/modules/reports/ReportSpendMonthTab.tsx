import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/primitives";

type MonthlySeriesRow = {
  label: string;
  spend: number;
  impressions: number;
  clicks: number;
  ctr: number;
};

type ReportSpendMonthTabProps = {
  monthlySeries: MonthlySeriesRow[];
  avgWinRate: number;
  avgCtr: number;
  cvr: number;
  formatMoney: (value: number) => string;
  renderUnifiedTable: (rows: Array<Record<string, string | number>>, columns: string[]) => any;
};

export default function ReportSpendMonthTab(props: ReportSpendMonthTabProps) {
  const { monthlySeries, avgWinRate, avgCtr, cvr, formatMoney, renderUnifiedTable } = props;

  const momData = monthlySeries.map((item, index) => {
    if (index === 0) return { label: item.label, delta: 0 };
    const prev = monthlySeries[index - 1].spend || 1;
    return { label: item.label, delta: Number((((item.spend - prev) / prev) * 100).toFixed(1)) };
  });
  const best = monthlySeries.reduce((a, b) => (a.spend > b.spend ? a : b), monthlySeries[0]);
  const worst = monthlySeries.reduce((a, b) => (a.spend < b.spend ? a : b), monthlySeries[0]);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-[1.45fr_1fr_1fr]">
        <Card className="overflow-hidden rounded-[22px] border border-slate-200 bg-white">
          <CardHeader className="border-b border-slate-200">
            <CardTitle className="text-slate-950">Monthly Spend Trend</CardTitle>
          </CardHeader>
          <CardContent className="h-[320px] p-5">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlySeries}>
                <CartesianGrid stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" stroke="#64748b" tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" tickLine={false} axisLine={false} tickFormatter={(value) => `$${Math.round(value / 1000)}k`} />
                <Tooltip formatter={(value: number) => formatMoney(value)} />
                <Bar dataKey="spend" fill="#5667D9" radius={[6, 6, 0, 0]} />
                <Line type="monotone" dataKey="impressions" stroke="#24A3B8" strokeWidth={2.2} dot={false} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="overflow-hidden rounded-[22px] border border-slate-200 bg-white">
          <CardHeader className="border-b border-slate-200">
            <CardTitle className="text-slate-950">Month-on-Month Δ</CardTitle>
          </CardHeader>
          <CardContent className="h-[320px] p-5">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={momData}>
                <CartesianGrid stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" stroke="#64748b" tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" tickLine={false} axisLine={false} />
                <Tooltip formatter={(value: number) => `${value}%`} />
                <Bar dataKey="delta" radius={[6, 6, 0, 0]}>
                  {momData.map((entry) => <Cell key={entry.label} fill={entry.delta >= 0 ? "#58B68A" : "#DF6B67"} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-3 text-sm text-slate-600">Best month <span className="font-semibold text-blue-600">{best.label} - {formatMoney(best.spend)}</span></div>
            <div className="text-sm text-slate-600">Worst month <span className="font-semibold text-red-600">{worst.label} - {formatMoney(worst.spend)}</span></div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden rounded-[22px] border border-slate-200 bg-white">
          <CardHeader className="border-b border-slate-200">
            <CardTitle className="text-slate-950">Metric Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 p-5">
            {[
              { label: "Win Rate", value: `${avgWinRate.toFixed(1)}%`, bar: 68, color: "bg-cyan-600" },
              { label: "Bid Fill Rate", value: `${avgWinRate.toFixed(1)}%`, bar: 68, color: "bg-indigo-600" },
              { label: "CVR", value: `${cvr.toFixed(2)}%`, bar: 34, color: "bg-amber-600" },
              { label: "CTR", value: `${avgCtr.toFixed(2)}%`, bar: 38, color: "bg-fuchsia-600" },
            ].map((item) => (
              <div key={item.label}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-mono text-slate-500">{item.label}</span>
                  <span className="font-semibold text-slate-900">{item.value}</span>
                </div>
                <div className="h-2 rounded-full bg-slate-200">
                  <div className={["h-2 rounded-full", item.color].join(" ")} style={{ width: `${item.bar}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
      <Card className="overflow-hidden rounded-[22px] border border-slate-200 bg-white">
        <CardHeader className="border-b border-slate-200">
          <CardTitle className="text-slate-950">Month-by-Month Breakdown</CardTitle>
          <CardDescription className="text-slate-500">All 12 metrics · Last 6 months</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {renderUnifiedTable(
            monthlySeries.map((item) => ({
              Month: item.label,
              Spend: item.spend,
              Impressions: item.impressions,
              Clicks: item.clicks,
              Conversions: Math.round(item.clicks * 0.035),
              CTR: item.ctr,
              CVR: 3.5,
              eCPM: 5.61,
              CPC: 1.47,
              CPA: 42.1,
              "Win Rate": 68.4,
              "Bid Req.": Math.round(item.impressions * 1.8),
              "Bid Resp.": Math.round(item.impressions * 1.25),
            })),
            ["Month", "Spend", "Impressions", "Clicks", "Conversions", "CTR", "CVR", "eCPM", "CPC", "CPA", "Win Rate", "Bid Req.", "Bid Resp."],
          )}
        </CardContent>
      </Card>
    </div>
  );
}
