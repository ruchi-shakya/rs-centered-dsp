import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/primitives";

type ReportCreativeVideoTabProps = {
  formatMoney: (value: number) => string;
  formatCompact: (value: number) => string;
  renderUnifiedTable: (rows: Array<Record<string, string | number>>, columns: string[]) => any;
};

export default function ReportCreativeVideoTab(props: ReportCreativeVideoTabProps) {
  const { formatMoney, formatCompact, renderUnifiedTable } = props;

  const videoChartRows = [
    { label: "W1", spend: 1080, impressions: 182000, vtr: 86, ctr: 0.29 },
    { label: "W2", spend: 1460, impressions: 244000, vtr: 79, ctr: 0.27 },
    { label: "W3", spend: 1780, impressions: 301000, vtr: 72, ctr: 0.25 },
    { label: "W4", spend: 1210, impressions: 211000, vtr: 61, ctr: 0.23 },
  ];
  const videoPerformanceRows = [
    { Name: "ShopNow-Video-06s", Impressions: 325000, Start: 282000, "25%": 236000, "50%": 202000, "75%": 168000, "100%": 141000, Clicks: 940, CTR: 0.29, CPC: 1.15, CPV: 0.008, eCPM: 5.6, "Spend ($)": 1820 },
    { Name: "ShopNow-Video-15s", Impressions: 412000, Start: 364000, "25%": 301000, "50%": 248000, "75%": 206000, "100%": 168000, Clicks: 1050, CTR: 0.25, CPC: 1.47, CPV: 0.009, eCPM: 5.61, "Spend ($)": 2312 },
    { Name: "ShopNow-Video-30s", Impressions: 375000, Start: 329000, "25%": 258000, "50%": 211000, "75%": 174000, "100%": 147000, Clicks: 873, CTR: 0.23, CPC: 1.59, CPV: 0.01, eCPM: 5.58, "Spend ($)": 2094 },
    { Name: "Travel-CityBreak-15s", Impressions: 289000, Start: 247000, "25%": 202000, "50%": 170000, "75%": 143000, "100%": 119000, Clicks: 744, CTR: 0.26, CPC: 1.36, CPV: 0.009, eCPM: 5.62, "Spend ($)": 1740 },
    { Name: "FinPeak-CTV-PreRoll", Impressions: 441000, Start: 389000, "25%": 332000, "50%": 278000, "75%": 236000, "100%": 201000, Clicks: 982, CTR: 0.22, CPC: 1.74, CPV: 0.01, eCPM: 5.57, "Spend ($)": 2547 },
    { Name: "Nimbus-AppInstall-06s", Impressions: 198000, Start: 176000, "25%": 150000, "50%": 132000, "75%": 111000, "100%": 94000, Clicks: 615, CTR: 0.31, CPC: 1.03, CPV: 0.007, eCPM: 5.64, "Spend ($)": 1215 },
    { Name: "Helio-Streaming-15s", Impressions: 264000, Start: 231000, "25%": 190000, "50%": 161000, "75%": 132000, "100%": 108000, Clicks: 701, CTR: 0.27, CPC: 1.42, CPV: 0.009, eCPM: 5.6, "Spend ($)": 1598 },
    { Name: "PulseFit-BrandLift-30s", Impressions: 223000, Start: 193000, "25%": 154000, "50%": 129000, "75%": 103000, "100%": 82000, Clicks: 544, CTR: 0.24, CPC: 1.51, CPV: 0.011, eCPM: 5.55, "Spend ($)": 1238 },
  ];

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden rounded-[22px] border border-slate-200 bg-white">
        <CardHeader className="border-b border-slate-200">
          <CardTitle className="text-slate-950">Video Performance</CardTitle>
        </CardHeader>
        <CardContent className="h-[300px] p-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={videoChartRows} margin={{ top: 8, right: 12, left: 8, bottom: 2 }}>
              <CartesianGrid stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="label" stroke="#64748b" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
              <YAxis yAxisId="left" stroke="#64748b" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
              <YAxis yAxisId="right" orientation="right" stroke="#64748b" tickLine={false} axisLine={false} domain={[0, 90]} tickFormatter={(value) => `${value}%`} tick={{ fontSize: 12 }} />
              <Tooltip formatter={(value: number, name: string) => [name === "Spend ($)" ? formatMoney(value) : name === "Impressions" ? formatCompact(value) : `${value}%`, name]} />
              <Bar yAxisId="left" dataKey="spend" name="Spend ($)" fill="#8A62DD" radius={[6, 6, 0, 0]} barSize={22} />
              <Bar yAxisId="left" dataKey="impressions" name="Impressions" fill="#88B8CD" radius={[6, 6, 0, 0]} barSize={22} />
              <Line yAxisId="right" type="monotone" dataKey="vtr" name="VTR %" stroke="#68B586" strokeWidth={2.2} dot={{ r: 2 }} />
              <Line yAxisId="right" type="monotone" dataKey="ctr" name="CTR %" stroke="#3B82F6" strokeWidth={2.2} dot={{ r: 2 }} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      <Card className="overflow-hidden rounded-[22px] border border-slate-200 bg-white">
        <CardHeader className="border-b border-slate-200">
          <CardTitle className="text-slate-950">Video Performance Table</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {renderUnifiedTable(videoPerformanceRows, ["Name", "Impressions", "Start", "25%", "50%", "75%", "100%", "Clicks", "CTR", "CPC", "CPV", "eCPM", "Spend ($)"])}
        </CardContent>
      </Card>
    </div>
  );
}
