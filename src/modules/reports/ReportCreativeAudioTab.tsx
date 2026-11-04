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
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/primitives";

type ReportCreativeAudioTabProps = {
  formatMoney: (value: number) => string;
  renderUnifiedTable: (rows: Array<Record<string, string | number>>, columns: string[]) => any;
};

export default function ReportCreativeAudioTab(props: ReportCreativeAudioTabProps) {
  const { formatMoney, renderUnifiedTable } = props;

  const audioChartRows = [
    { format: "Audio :10", spend: 820, vtr: 68 },
    { format: "Audio :15", spend: 1140, vtr: 73 },
    { format: "Audio :30", spend: 970, vtr: 64 },
    { format: "Podcast Mid-roll", spend: 1320, vtr: 77 },
  ];
  const audioPerformanceRows = [
    { Name: "Audio-10s-v1", Impressions: 182000, Start: 161000, "25%": 140000, "50%": 124000, "75%": 108000, "100%": 94000, Clicks: 372, CTR: 0.2, CPC: 2.2, CPV: 0.009, eCPM: 5.58, "Spend ($)": 820 },
    { Name: "Audio-15s-v2", Impressions: 241000, Start: 216000, "25%": 189000, "50%": 166000, "75%": 143000, "100%": 126000, Clicks: 516, CTR: 0.21, CPC: 2.21, CPV: 0.009, eCPM: 5.6, "Spend ($)": 1140 },
    { Name: "Audio-30s-v1", Impressions: 203000, Start: 178000, "25%": 149000, "50%": 127000, "75%": 106000, "100%": 92000, Clicks: 401, CTR: 0.2, CPC: 2.42, CPV: 0.011, eCPM: 5.55, "Spend ($)": 970 },
    { Name: "Podcast-Midroll-A", Impressions: 285000, Start: 258000, "25%": 233000, "50%": 209000, "75%": 186000, "100%": 164000, Clicks: 612, CTR: 0.21, CPC: 2.16, CPV: 0.008, eCPM: 5.62, "Spend ($)": 1320 },
    { Name: "MusicApp-Audio-15", Impressions: 196000, Start: 171000, "25%": 146000, "50%": 127000, "75%": 111000, "100%": 98000, Clicks: 388, CTR: 0.2, CPC: 2.27, CPV: 0.01, eCPM: 5.57, "Spend ($)": 880 },
    { Name: "RadioStream-Brand", Impressions: 176000, Start: 156000, "25%": 136000, "50%": 118000, "75%": 101000, "100%": 87000, Clicks: 341, CTR: 0.19, CPC: 2.38, CPV: 0.011, eCPM: 5.54, "Spend ($)": 810 },
    { Name: "Audio-Retarget-10", Impressions: 149000, Start: 132000, "25%": 115000, "50%": 102000, "75%": 89000, "100%": 77000, Clicks: 302, CTR: 0.2, CPC: 2.12, CPV: 0.009, eCPM: 5.59, "Spend ($)": 640 },
    { Name: "VoiceAssist-Audio", Impressions: 128000, Start: 114000, "25%": 97000, "50%": 86000, "75%": 74000, "100%": 65000, Clicks: 244, CTR: 0.19, CPC: 2.21, CPV: 0.01, eCPM: 5.53, "Spend ($)": 540 },
  ];

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden rounded-[22px] border border-slate-200 bg-white">
        <CardHeader className="border-b border-slate-200">
          <CardTitle className="text-slate-950">Audio Performance</CardTitle>
        </CardHeader>
        <CardContent className="h-[360px] p-5">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={audioChartRows}>
              <defs>
                <linearGradient id="audioSpendFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7C5CE0" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#7C5CE0" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="format" stroke="#64748b" tickLine={false} axisLine={false} />
              <YAxis yAxisId="left" stroke="#64748b" tickLine={false} axisLine={false} />
              <YAxis yAxisId="right" orientation="right" stroke="#64748b" tickLine={false} axisLine={false} domain={[0, 90]} tickFormatter={(value) => `${value}%`} />
              <Tooltip formatter={(value: number, name: string) => [name === "Spend" ? formatMoney(value) : `${value}%`, name]} />
              <Area yAxisId="left" type="monotone" dataKey="spend" name="Spend" stroke="#7C5CE0" fill="url(#audioSpendFill)" strokeWidth={2.4} />
              <Line yAxisId="right" type="monotone" dataKey="vtr" name="VTR %" stroke="#4AAE8A" strokeWidth={2.4} dot={{ r: 3 }} />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      <Card className="overflow-hidden rounded-[22px] border border-slate-200 bg-white">
        <CardHeader className="border-b border-slate-200">
          <CardTitle className="text-slate-950">Audio Performance Table</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {renderUnifiedTable(audioPerformanceRows, ["Name", "Impressions", "Start", "25%", "50%", "75%", "100%", "Clicks", "CTR", "CPC", "CPV", "eCPM", "Spend ($)"])}
        </CardContent>
      </Card>
    </div>
  );
}
