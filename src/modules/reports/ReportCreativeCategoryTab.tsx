import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/primitives";

type ReportCreativeCategoryTabProps = {
  formatMoney: (value: number) => string;
  formatCompact: (value: number) => string;
};

export default function ReportCreativeCategoryTab(props: ReportCreativeCategoryTabProps) {
  const { formatMoney, formatCompact } = props;

  const iabRows = [
    { category: "IAB-19 · Technology & Computing", spend: 3480, impressions: 620000, clicks: 2542, ctr: 0.41, cvr: 3.5, ecpm: 5.61, cpa: 41.9, winRate: 68 },
    { category: "IAB-18 · Shopping", spend: 3200, impressions: 570000, clicks: 2337, ctr: 0.41, cvr: 3.4, ecpm: 5.61, cpa: 43.2, winRate: 67 },
    { category: "IAB-22 · Travel", spend: 2100, impressions: 374000, clicks: 1534, ctr: 0.41, cvr: 3.2, ecpm: 5.61, cpa: 45.6, winRate: 66 },
    { category: "IAB-13 · Personal Finance", spend: 1890, impressions: 337000, clicks: 1382, ctr: 0.41, cvr: 3.6, ecpm: 5.61, cpa: 40.1, winRate: 69 },
    { category: "IAB-09 · Food & Drink", spend: 1440, impressions: 257000, clicks: 1054, ctr: 0.41, cvr: 3.5, ecpm: 5.61, cpa: 42.4, winRate: 65 },
    { category: "IAB-07 · Health & Fitness", spend: 1200, impressions: 214000, clicks: 878, ctr: 0.41, cvr: 3.3, ecpm: 5.61, cpa: 44.4, winRate: 64 },
    { category: "IAB-01 · Arts & Entertainment", spend: 860, impressions: 153000, clicks: 628, ctr: 0.41, cvr: 3.5, ecpm: 5.62, cpa: 42.0, winRate: 63 },
    { category: "IAB-04 · Automotive", spend: 600, impressions: 107000, clicks: 439, ctr: 0.41, cvr: 3.5, ecpm: 5.61, cpa: 42.0, winRate: 63 },
  ];

  return (
    <Card className="overflow-hidden rounded-[22px] border border-slate-200 bg-white">
      <CardHeader className="border-b border-slate-200">
        <CardTitle className="text-slate-950">Spend by IAB Category</CardTitle>
      </CardHeader>
      <CardContent className="overflow-x-auto p-0">
        <table className="min-w-full text-[13px]">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr className="font-mono text-[11px] uppercase tracking-[0.12em] text-slate-500">
              <th className="px-5 py-3 text-left">IAB Category</th>
              <th className="px-5 py-3 text-right">Spend ($)</th>
              <th className="px-5 py-3 text-right">Impressions</th>
              <th className="px-5 py-3 text-right">Clicks</th>
              <th className="px-5 py-3 text-right">CTR</th>
              <th className="px-5 py-3 text-right">CVR</th>
              <th className="px-5 py-3 text-right">eCPM</th>
              <th className="px-5 py-3 text-right">CPA</th>
              <th className="px-5 py-3 text-right">Win Rate</th>
            </tr>
          </thead>
          <tbody>
            {iabRows.map((row) => (
              <tr key={row.category} className="border-b border-slate-200 last:border-b-0">
                <td className="px-5 py-4 text-[14px] font-medium text-slate-800">{row.category}</td>
                <td className="px-5 py-4 text-right text-[14px] font-semibold text-blue-600">{formatMoney(row.spend)}</td>
                <td className="px-5 py-4 text-right text-[14px] text-slate-700">{formatCompact(row.impressions)}</td>
                <td className="px-5 py-4 text-right text-[14px] text-slate-700">{row.clicks.toLocaleString("en-US")}</td>
                <td className="px-5 py-4 text-right text-[14px] font-semibold text-emerald-600">{row.ctr.toFixed(2)}%</td>
                <td className="px-5 py-4 text-right text-[14px] text-slate-700">{row.cvr.toFixed(1)}%</td>
                <td className="px-5 py-4 text-right text-[14px] text-slate-700">${row.ecpm.toFixed(2)}</td>
                <td className="px-5 py-4 text-right text-[14px] text-slate-700">${row.cpa.toFixed(1)}</td>
                <td className={["px-5 py-4 text-right text-[14px] font-semibold", row.winRate >= 68 ? "text-emerald-600" : row.winRate >= 65 ? "text-emerald-500" : "text-emerald-400"].join(" ")}>{row.winRate}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
