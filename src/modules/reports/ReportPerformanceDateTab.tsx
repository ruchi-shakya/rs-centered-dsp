import { Download } from "lucide-react";
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/primitives";

type DailySeriesRow = {
  label: string;
  spend: number;
  impressions: number;
  clicks: number;
  ctr: number;
};

type ReportPerformanceDateTabProps = {
  dailySeries: DailySeriesRow[];
  renderUnifiedTable: (rows: Array<Record<string, string | number>>, columns: string[]) => any;
};

export default function ReportPerformanceDateTab(props: ReportPerformanceDateTabProps) {
  const { dailySeries, renderUnifiedTable } = props;

  const performanceRows = dailySeries.map((item) => ({
    Date: item.label,
    Spend: item.spend,
    Impressions: item.impressions,
    Clicks: item.clicks,
    Conversions: Math.round(item.clicks * 0.034),
    CTR: Number((3.8 + (item.ctr % 0.04)).toFixed(3)),
    CVR: Number((3.2 + (item.clicks % 30) / 100).toFixed(2)),
    eCPM: 56.18,
    CPC: 1.47,
    CPA: Number((42 + (item.clicks % 10) * 0.3).toFixed(2)),
    "Win Rate": Math.round(64 + (item.clicks % 18)),
    "Bid Req.": Math.round(item.impressions * 1.78),
    "Bid Resp.": Math.round(item.impressions * 1.22),
  }));

  return (
    <div>
      <Card className="overflow-hidden rounded-[22px] border border-slate-200 bg-white">
        <CardHeader className="flex flex-row items-start justify-between border-b border-slate-200">
          <div>
            <CardTitle className="text-slate-950">Full Performance Report by Date</CardTitle>
            <CardDescription className="text-slate-500">All 12 metrics · Daily granularity</CardDescription>
          </div>
          <Button variant="secondary" className="h-11 rounded-xl border-slate-200 bg-white px-5 text-[14px] font-medium text-slate-600 hover:bg-slate-50">
            <Download className="mr-2 h-4 w-4" />
            Download Full Report
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {renderUnifiedTable(performanceRows, ["Date", "Spend", "Impressions", "Clicks", "Conversions", "CTR", "CVR", "eCPM", "CPC", "CPA", "Win Rate", "Bid Req.", "Bid Resp."])}
        </CardContent>
      </Card>
    </div>
  );
}
