import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/primitives";

type ReportCreativeDimensionTabProps = {
  formatMoney: (value: number) => string;
  renderUnifiedTable: (rows: Array<Record<string, string | number>>, columns: string[]) => any;
};

export default function ReportCreativeDimensionTab(props: ReportCreativeDimensionTabProps) {
  const { formatMoney, renderUnifiedTable } = props;

  const dimensionRows = [
    { dimension: "300x250", spend: 3770, impressions: 672000, clicks: 2757, ctr: 0.41, ecpm: 5.61, winRate: 69, bidReq: 20000 },
    { dimension: "728x90", spend: 2200, impressions: 392000, clicks: 1607, ctr: 0.41, ecpm: 5.61, winRate: 67, bidReq: 12000 },
    { dimension: "320x50", spend: 1630, impressions: 291000, clicks: 1194, ctr: 0.41, ecpm: 5.6, winRate: 65, bidReq: 9000 },
    { dimension: "320x480", spend: 1440, impressions: 257000, clicks: 1054, ctr: 0.41, ecpm: 5.6, winRate: 67, bidReq: 8000 },
    { dimension: "160x600", spend: 1120, impressions: 200000, clicks: 820, ctr: 0.41, ecpm: 5.6, winRate: 66, bidReq: 6000 },
    { dimension: "Native", spend: 2640, impressions: 471000, clicks: 2450, ctr: 0.52, ecpm: 5.61, winRate: 66, bidReq: 14000 },
    { dimension: ":15 sec", spend: 2100, impressions: 375000, clicks: 1050, ctr: 0.28, ecpm: 5.6, winRate: 74, bidReq: 11000 },
    { dimension: ":30 sec", spend: 980, impressions: 175000, clicks: 473, ctr: 0.27, ecpm: 5.6, winRate: 72, bidReq: 5000 },
  ];
  const maxSpend = Math.max(...dimensionRows.map((row) => row.spend));
  const distColors = ["#3450C5", "#6C3FD6", "#3E8AA9", "#4CA355", "#C2812A", "#D9642A", "#CF3655", "#4C92D2"];

  return (
    <div className="grid gap-6 lg:grid-cols-[1.05fr_1fr]">
      <Card className="overflow-hidden rounded-[22px] border border-slate-200 bg-white">
        <CardHeader className="border-b border-slate-200">
          <CardTitle className="text-slate-950">Spend by Ad Dimension (Size)</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {renderUnifiedTable(
            dimensionRows.map((row) => ({
              Dimension: row.dimension,
              Spend: row.spend,
              Impressions: row.impressions,
              Clicks: row.clicks,
              CTR: row.ctr,
              eCPM: row.ecpm,
              "Win Rate": row.winRate,
              "Bid Req.": row.bidReq,
            })),
            ["Dimension", "Spend", "Impressions", "Clicks", "CTR", "eCPM", "Win Rate", "Bid Req."],
          )}
        </CardContent>
      </Card>
      <Card className="overflow-hidden rounded-[22px] border border-slate-200 bg-white">
        <CardHeader className="border-b border-slate-200">
          <CardTitle className="text-slate-950">Size Distribution</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 p-5">
          {dimensionRows.map((row) => (
            <div key={row.dimension} className="grid grid-cols-[120px_1fr_auto] items-center gap-3">
              <div className="font-mono text-[13px] text-slate-700">{row.dimension}</div>
              <div className="h-2 rounded-full bg-slate-200">
                <div className="h-2 rounded-full bg-blue-600" style={{ width: `${Math.max(10, (row.spend / maxSpend) * 100)}%` }} />
              </div>
              <div className="w-[72px] text-right font-mono text-[13px] text-slate-900">{formatMoney(row.spend)}</div>
            </div>
          ))}
          <div className="h-[260px] pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={dimensionRows} dataKey="spend" nameKey="dimension" innerRadius={55} outerRadius={95} paddingAngle={1}>
                  {dimensionRows.map((row, index) => <Cell key={row.dimension} fill={distColors[index % distColors.length]} />)}
                </Pie>
                <Tooltip formatter={(value: number) => formatMoney(value)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4 pb-1">
            {dimensionRows.map((row, index) => (
              <div key={`${row.dimension}-legend`} className="flex items-center gap-2 text-[12px] text-slate-600">
                <span className="h-2.5 w-8 rounded-sm" style={{ backgroundColor: distColors[index % distColors.length] }} />
                {row.dimension}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
