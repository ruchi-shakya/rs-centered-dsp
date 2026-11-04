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

type ReportSpendExchangeTabProps = {
  formatMoney: (value: number) => string;
  renderUnifiedTable: (rows: Array<Record<string, string | number>>, columns: string[]) => any;
};

export default function ReportSpendExchangeTab(props: ReportSpendExchangeTabProps) {
  const { formatMoney, renderUnifiedTable } = props;

  const exchangeSplit = [
    { exchange: "Pubflux", spend: 4100, bidReq: 1800000, bidResp: 1200000, winRate: 66.7, ecpm: 5.4 },
    { exchange: "OpenX", spend: 3200, bidReq: 1400000, bidResp: 980000, winRate: 70.0, ecpm: 5.8 },
    { exchange: "SpotX", spend: 2900, bidReq: 1200000, bidResp: 780000, winRate: 65.0, ecpm: 6.1 },
    { exchange: "AppNexus", spend: 2480, bidReq: 900000, bidResp: 648000, winRate: 72.0, ecpm: 5.6 },
    { exchange: "Rubicon", spend: 2090, bidReq: 780000, bidResp: 554000, winRate: 71.0, ecpm: 5.3 },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[1.05fr_1fr]">
      <Card className="overflow-hidden rounded-[22px] border border-slate-200 bg-white">
        <CardHeader className="border-b border-slate-200">
          <CardTitle className="text-slate-950">Spend by Exchange / SSP</CardTitle>
        </CardHeader>
        <CardContent className="h-[440px] p-5">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={exchangeSplit}>
              <CartesianGrid stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="exchange" stroke="#64748b" tickLine={false} axisLine={false} />
              <YAxis yAxisId="left" stroke="#64748b" tickLine={false} axisLine={false} />
              <YAxis yAxisId="right" orientation="right" stroke="#64748b" tickLine={false} axisLine={false} domain={[0, 80]} tickFormatter={(value) => `${value}%`} />
              <Tooltip formatter={(value: number, name: string) => [name === "Spend" ? formatMoney(value) : `${value}%`, name]} />
              <Bar yAxisId="left" dataKey="spend" name="Spend" fill="#5B79DE" radius={[8, 8, 0, 0]} />
              <Bar yAxisId="right" dataKey="winRate" name="Win Rate %" fill="#8DBAA4" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      <Card className="overflow-hidden rounded-[22px] border border-slate-200 bg-white">
        <CardHeader className="border-b border-slate-200">
          <CardTitle className="text-slate-950">Exchange Performance</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {renderUnifiedTable(
            exchangeSplit.map((row) => ({
              Exchange: row.exchange,
              Spend: row.spend,
              "Bid Req.": row.bidReq,
              "Bid Resp.": row.bidResp,
              "Win Rate": row.winRate,
              eCPM: row.ecpm,
            })),
            ["Exchange", "Spend", "Bid Req.", "Bid Resp.", "Win Rate", "eCPM"],
          )}
        </CardContent>
      </Card>
    </div>
  );
}
