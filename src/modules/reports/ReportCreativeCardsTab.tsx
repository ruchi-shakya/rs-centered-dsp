import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/primitives";

type CreativeCardRow = {
  id: string;
  name: string;
  dimension: string;
  ctr: number;
};

type ReportCreativeCardsTabProps = {
  reportCreativeRows: CreativeCardRow[];
  totalSpend: number;
  formatMoney: (value: number) => string;
  title: string;
  renderUnifiedTable: (rows: Array<Record<string, string | number>>, columns: string[]) => any;
};

export default function ReportCreativeCardsTab(props: ReportCreativeCardsTabProps) {
  const { reportCreativeRows, totalSpend, formatMoney, title, renderUnifiedTable } = props;

  const creativeCards = reportCreativeRows.map((row, index) => ({
    ...row,
    spend: Math.round((totalSpend / Math.max(1, reportCreativeRows.length)) * (0.82 + index * 0.06)),
  }));

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {creativeCards.map((row, index) => (
          <Card key={row.id} className="overflow-hidden rounded-[20px] border border-slate-200 bg-white">
            <div className="flex h-[120px] items-center justify-center bg-slate-100 text-4xl text-slate-500">{index === 0 ? "🖼️" : index === 1 ? "🎬" : index === 2 ? "📱" : "🔊"}</div>
            <CardContent className="space-y-2 p-4">
              <div className="text-[14px] font-semibold text-slate-950">{row.name}</div>
              <div className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 font-mono text-[10px] text-slate-500">{row.dimension}</div>
              <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] font-mono text-slate-400">
                <div>Spend <span className="block text-[12px] font-semibold text-slate-950">{formatMoney(row.spend)}</span></div>
                <div>CTR <span className="block text-[12px] font-semibold text-slate-950">{row.ctr.toFixed(2)}%</span></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card className="overflow-hidden rounded-[22px] border border-slate-200 bg-white">
        <CardHeader className="border-b border-slate-200">
          <CardTitle className="text-slate-950">{title}</CardTitle>
          <CardDescription className="text-slate-500">Creative-level performance using the unified report shell.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {renderUnifiedTable(
            creativeCards.map((row) => ({
              Creative: row.name,
              Spend: row.spend,
              CTR: row.ctr,
            })),
            ["Creative", "Spend", "CTR"],
          )}
        </CardContent>
      </Card>
    </div>
  );
}
