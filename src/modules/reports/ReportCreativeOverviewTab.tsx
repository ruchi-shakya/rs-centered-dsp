import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/primitives";

type ReportCreativeRow = {
  id: string;
  name: string;
  type: string;
  dimension: string;
  impressions: number;
  clicks: number;
  ctr: number;
  status: string;
};

type ReportCreativeOverviewTabProps = {
  reportCreativeRows: ReportCreativeRow[];
  formatMoney: (value: number) => string;
  renderUnifiedTable: (rows: Array<Record<string, string | number>>, columns: string[]) => any;
};

export default function ReportCreativeOverviewTab(props: ReportCreativeOverviewTabProps) {
  const { reportCreativeRows, formatMoney, renderUnifiedTable } = props;

  const activeCreatives = reportCreativeRows.filter((row) => row.status === "Active");
  const creativeTypeMap = new Map<string, { spend: number; impressions: number; clicks: number; conversions: number; ctr: number; cvr: number; ecpm: number; cpc: number; cpa: number; winRate: number; bidReq: number; bidResp: number }>();
  activeCreatives.forEach((row) => {
    const prev = creativeTypeMap.get(row.type) ?? { spend: 0, impressions: 0, clicks: 0, conversions: 0, ctr: 0, cvr: 0, ecpm: 0, cpc: 0, cpa: 0, winRate: 0, bidReq: 0, bidResp: 0 };
    const spend = prev.spend + row.impressions * 0.003;
    const impressions = prev.impressions + row.impressions;
    const clicks = prev.clicks + row.clicks;
    const conversions = prev.conversions + Math.round(row.clicks * 0.035);
    const bidReq = prev.bidReq + Math.round(row.impressions * 1.8);
    const bidResp = prev.bidResp + Math.round(row.impressions * 1.22);
    creativeTypeMap.set(row.type, {
      spend,
      impressions,
      clicks,
      conversions,
      ctr: impressions ? (clicks / impressions) * 100 : 0,
      cvr: clicks ? (conversions / clicks) * 100 : 0,
      ecpm: impressions ? (spend / impressions) * 1000 : 0,
      cpc: clicks ? spend / clicks : 0,
      cpa: conversions ? spend / conversions : 0,
      winRate: 58 + (clicks % 18),
      bidReq,
      bidResp,
    });
  });

  const creativeTypeOrder = ["Image", "Native", "HTML5", "JS Tag", "Video", "Audio", "Category based"];
  const creativeTypeSeries = creativeTypeOrder.map((type, index) => {
    const values = creativeTypeMap.get(type);
    if (values) return { type, spend: Math.round(values.spend), impressions: values.impressions };
    const mockSpend = [3240, 1840, 1230, 680, 2100, 370, 680][index];
    const mockImpressions = [578000, 328000, 219000, 121000, 375000, 66000, 121000][index];
    return { type, spend: mockSpend, impressions: mockImpressions };
  });

  const creativePerformanceRows = activeCreatives.map((row, index) => {
    const spend = Math.round(row.impressions * 0.0056);
    const conversions = Math.round(row.clicks * 0.035);
    const cvr = row.clicks ? Number(((conversions / row.clicks) * 100).toFixed(1)) : 0;
    const ecpm = row.impressions ? Number(((spend / row.impressions) * 1000).toFixed(2)) : 0;
    const cpc = row.clicks ? Number((spend / row.clicks).toFixed(2)) : 0;
    const cpa = conversions ? Number((spend / conversions).toFixed(1)) : 0;
    const bidReq = Math.round(row.impressions * 1.78);
    const bidResp = Math.round(row.impressions * 1.23);
    const winRate = 61 + (index % 18);
    return {
      "#": `${`${index + 1}`.padStart(2, "0")}`,
      Creative: row.name,
      Type: row.type,
      Size: row.dimension,
      Spend: spend,
      Impressions: row.impressions,
      Clicks: row.clicks,
      CTR: row.ctr,
      Conversions: conversions,
      CVR: cvr,
      eCPM: ecpm,
      CPC: cpc,
      CPA: cpa,
      "Win Rate": winRate,
      "Bid Req.": bidReq,
      "Bid Resp.": bidResp,
    };
  });

  const barColors = ["#3450C5", "#7043D8", "#D9642A", "#4FA254", "#8A5A22", "#D63D56", "#6D4ED8"];
  const typePerformanceRows = creativeTypeSeries.map((row, index) => ({
    Type: row.type,
    Spend: row.spend,
    "Impr.": row.impressions,
    CTR: [0.41, 0.28, 0.52, 0.38, 0.3, 0.18, 0.3][index] ?? 0.31,
    CVR: [3.2, 4.8, 5.1, 3.5, 2.8, 2.2, 3.6][index] ?? 3.1,
    eCPM: [5.6, 5.6, 5.61, 5.61, 5.62, 5.61, 5.62][index] ?? 5.6,
    "Win Rate": [69, 74, 66, 63, 58, 71, 61][index] ?? 64,
  }));

  const extendedCreativeRows = creativePerformanceRows.length >= 12
    ? creativePerformanceRows
    : [
        ...creativePerformanceRows,
        { "#": "08", Creative: "Category-Retailing", Type: "Category based", Size: "300x250", Spend: 680, Impressions: 121000, Clicks: 365, CTR: 0.3, Conversions: 13, CVR: 3.6, eCPM: 5.62, CPC: 1.86, CPA: 52.3, "Win Rate": 61, "Bid Req.": 216000, "Bid Resp.": 132000 },
        { "#": "09", Creative: "JSTag-Interstitial", Type: "JS Tag", Size: "Full", Spend: 680, Impressions: 121000, Clicks: 363, CTR: 0.3, Conversions: 10, CVR: 2.8, eCPM: 5.62, CPC: 1.87, CPA: 68, "Win Rate": 58, "Bid Req.": 216000, "Bid Resp.": 125000 },
        { "#": "10", Creative: "Audio-30s-v1", Type: "Audio", Size: ":30 sec", Spend: 370, Impressions: 66000, Clicks: 119, CTR: 0.18, Conversions: 3, CVR: 2.5, eCPM: 5.61, CPC: 3.11, CPA: 123.3, "Win Rate": 71, "Bid Req.": 118000, "Bid Resp.": 84000 },
        { "#": "11", Creative: "Native-AppInstall", Type: "Native", Size: "Native", Spend: 800, Impressions: 143000, Clicks: 744, CTR: 0.52, Conversions: 38, CVR: 5.1, eCPM: 5.59, CPC: 1.08, CPA: 21.1, "Win Rate": 65, "Bid Req.": 255000, "Bid Resp.": 166000 },
        { "#": "12", Creative: "Banner-160x600", Type: "Image", Size: "160x600", Spend: 530, Impressions: 95000, Clicks: 390, CTR: 0.41, Conversions: 14, CVR: 3.6, eCPM: 5.58, CPC: 1.36, CPA: 37.9, "Win Rate": 66, "Bid Req.": 169000, "Bid Resp.": 112000 },
      ].slice(0, 12);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1.05fr_1fr]">
        <Card className="overflow-hidden rounded-[22px] border border-slate-200 bg-white">
          <CardHeader className="border-b border-slate-200">
            <CardTitle className="text-slate-950">Spend by Creative Type</CardTitle>
          </CardHeader>
          <CardContent className="h-[340px] p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={creativeTypeSeries} margin={{ top: 8, right: 10, left: 6, bottom: 4 }}>
                <CartesianGrid stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="type" stroke="#64748b" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                <YAxis stroke="#64748b" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} width={44} />
                <Tooltip formatter={(value: number) => formatMoney(value)} />
                <Bar dataKey="spend" radius={[6, 6, 0, 0]} barSize={30}>
                  {creativeTypeSeries.map((entry, index) => <Cell key={entry.type} fill={barColors[index % barColors.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="overflow-hidden rounded-[22px] border border-slate-200 bg-white">
          <CardHeader className="border-b border-slate-200">
            <CardTitle className="text-slate-950">Type Performance</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {renderUnifiedTable(typePerformanceRows, ["Type", "Spend", "Impr.", "CTR", "CVR", "eCPM", "Win Rate"])}
          </CardContent>
        </Card>
      </div>
      <Card className="overflow-hidden rounded-[22px] border border-slate-200 bg-white">
        <CardHeader className="border-b border-slate-200">
          <CardTitle className="text-slate-950">Creative Performance Table</CardTitle>
          <CardDescription className="text-slate-500">Full 12-metric breakdown · All active creatives</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {renderUnifiedTable(
            extendedCreativeRows.map((row) => ({ ...row, Type: row.Type })),
            ["#", "Creative", "Type", "Size", "Spend", "Impressions", "Clicks", "CTR", "Conversions", "CVR", "eCPM", "CPC", "CPA", "Win Rate", "Bid Req.", "Bid Resp."],
          )}
        </CardContent>
      </Card>
    </div>
  );
}
