import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/primitives";

type ReportSpendDateTabProps = {
  dailySeries: Array<{ label: string; spend: number; impressions: number; clicks: number; ctr: number }>;
  reportDailyMetricView: "spend" | "impressions" | "ctr" | "ecpm";
  setReportDailyMetricView: (value: "spend" | "impressions" | "ctr" | "ecpm") => void;
  formatMoney: (value: number) => string;
  formatCompact: (value: number) => string;
  renderUnifiedTable: (rows: Array<Record<string, string | number>>, columns: string[]) => any;
};

export default function ReportSpendDateTab(props: ReportSpendDateTabProps) {
  const { dailySeries, reportDailyMetricView, setReportDailyMetricView, formatMoney, formatCompact, renderUnifiedTable } = props;

  const rollingSeries = dailySeries.map((item, index) => {
    const window = dailySeries.slice(Math.max(0, index - 6), index + 1);
    const avg = window.reduce((sum, row) => sum + row.spend, 0) / Math.max(1, window.length);
    return { ...item, rollingSpend: Math.round(avg) };
  });

  const metricKey = reportDailyMetricView === "spend"
    ? "spend"
    : reportDailyMetricView === "impressions"
      ? "impressions"
      : reportDailyMetricView === "ctr"
        ? "ctr"
        : "ecpm";

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden rounded-[22px] border border-slate-200 bg-white">
        <CardHeader className="flex flex-row items-start justify-between border-b border-slate-200">
          <div>
            <CardTitle className="text-slate-950">Daily Spend Trend</CardTitle>
            <CardDescription className="text-slate-500">Day-by-day spend with 7-day rolling average</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            {[
              { key: "spend" as const, label: "Spend" },
              { key: "impressions" as const, label: "Impressions" },
              { key: "ctr" as const, label: "CTR" },
              { key: "ecpm" as const, label: "eCPM" },
            ].map((metric) => (
              <button
                key={metric.key}
                type="button"
                onClick={() => setReportDailyMetricView(metric.key)}
                className={["rounded-xl border px-4 py-1.5 text-[12px] font-medium transition", reportDailyMetricView === metric.key ? "border-blue-300 bg-blue-100 text-blue-700" : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"].join(" ")}
              >
                {metric.label}
              </button>
            ))}
          </div>
        </CardHeader>
        <CardContent className="h-[420px] p-5">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={rollingSeries}>
              <defs>
                <linearGradient id="dailyFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4B66F0" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#4B66F0" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#e2e8f0" />
              <XAxis dataKey="label" stroke="#64748b" tickLine={false} axisLine={false} />
              <YAxis stroke="#64748b" tickLine={false} axisLine={false} />
              <Tooltip formatter={(value: number, name: string) => [name === "spend" || name === "rollingSpend" ? formatMoney(value) : name === "impressions" ? formatCompact(value) : name === "ecpm" ? `$${value}` : `${value}%`, name]} />
              <Area type="monotone" dataKey={metricKey} stroke="#3B82F6" fill="url(#dailyFill)" strokeWidth={2.5} />
              <Line type="monotone" dataKey="rollingSpend" stroke="#4FB6D6" strokeWidth={2.4} dot={false} strokeDasharray="5 6" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      <Card className="overflow-hidden rounded-[22px] border border-slate-200 bg-white">
        <CardHeader className="border-b border-slate-200">
          <CardTitle className="text-slate-950">Daily Breakdown Table</CardTitle>
          <CardDescription className="text-slate-500">Full 12-metric table · Each day</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {renderUnifiedTable(
            dailySeries.map((item) => ({
              Date: item.label,
              Spend: item.spend,
              Impressions: item.impressions,
              Clicks: item.clicks,
              Conversions: Math.round(item.clicks * 0.034),
              CTR: item.ctr,
              CVR: 3.4,
              eCPM: Number(((item.spend / Math.max(1, item.impressions)) * 1000).toFixed(2)),
              CPC: Number((item.spend / Math.max(1, item.clicks)).toFixed(2)),
              CPA: 43.2,
              "Win Rate": Number((62 + (item.ctr % 8)).toFixed(1)),
              "Bid Req.": Math.round(item.impressions * 1.8),
              "Bid Resp.": Math.round(item.impressions * 1.22),
            })),
            ["Date", "Spend", "Impressions", "Clicks", "Conversions", "CTR", "CVR", "eCPM", "CPC", "CPA", "Win Rate", "Bid Req.", "Bid Resp."],
          )}
        </CardContent>
      </Card>
    </div>
  );
}
