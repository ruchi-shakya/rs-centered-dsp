type ReportCampaignLikeRow = {
  name: string;
  spend: number;
  budget: number;
  ctr: number;
  winRate: number;
};

type ReportCreativeLikeRow = {
  dimension: string;
  ctr: number;
};

export function buildReportProgressState(params: {
  reportAdvertiser: string;
  reportCampaignSelection: string[];
  reportDateFilter: string;
}) {
  const reportStep1Done = Boolean(params.reportAdvertiser);
  const reportStep2Done = params.reportCampaignSelection.length > 0;
  const reportStep3Done = Boolean(params.reportDateFilter);
  const reportStep4Unlocked = reportStep1Done && reportStep2Done && reportStep3Done;

  return { reportStep1Done, reportStep2Done, reportStep3Done, reportStep4Unlocked };
}

export function buildReportSummaryText(params: {
  reportAdvertiser: string;
  selectedReportCampaignRows: Array<Pick<ReportCampaignLikeRow, "name">>;
  reportDateFilter: string;
}) {
  return [
    params.reportAdvertiser || "",
    params.selectedReportCampaignRows.length
      ? params.selectedReportCampaignRows.map((row) => row.name).slice(0, 2).join(", ") + (params.selectedReportCampaignRows.length > 2 ? ` +${params.selectedReportCampaignRows.length - 2}` : "")
      : "",
    params.reportDateFilter || "",
  ].filter(Boolean).join(" · ");
}

export function buildReportAggregateMetrics(params: {
  selectedReportCampaignRows: ReportCampaignLikeRow[];
  reportCreativeRows: ReportCreativeLikeRow[];
  appliedReportDateRange: { start: string; end: string };
}) {
  const totalSpend = params.selectedReportCampaignRows.reduce((sum, row) => sum + row.spend, 0);
  const totalImpressions = params.selectedReportCampaignRows.reduce((sum, row) => sum + row.budget * 48, 0);
  const totalClicks = params.selectedReportCampaignRows.reduce((sum, row) => sum + Math.round((row.budget * 48 * row.ctr) / 100), 0);
  const avgCtr = totalImpressions ? (totalClicks / totalImpressions) * 100 : 0;
  const avgWinRate = params.selectedReportCampaignRows.length
    ? params.selectedReportCampaignRows.reduce((sum, row) => sum + row.winRate, 0) / params.selectedReportCampaignRows.length
    : 0;
  const conversions = Math.round(totalClicks * 0.034);
  const cvr = totalClicks ? (conversions / totalClicks) * 100 : 0;
  const ecpm = totalImpressions ? (totalSpend / totalImpressions) * 1000 : 0;
  const cpc = totalClicks ? totalSpend / totalClicks : 0;
  const cpa = conversions ? totalSpend / conversions : 0;
  const bidRequests = Math.round(totalImpressions * 1.58);
  const bidResponses = Math.round(bidRequests * 0.69);

  const monthlySeries = [
    { label: "Jan", spend: totalSpend * 0.12, impressions: totalImpressions * 0.11, clicks: totalClicks * 0.1 },
    { label: "Feb", spend: totalSpend * 0.14, impressions: totalImpressions * 0.13, clicks: totalClicks * 0.12 },
    { label: "Mar", spend: totalSpend * 0.16, impressions: totalImpressions * 0.16, clicks: totalClicks * 0.14 },
    { label: "Apr", spend: totalSpend * 0.27, impressions: totalImpressions * 0.28, clicks: totalClicks * 0.29 },
    { label: "May", spend: totalSpend * 0.31, impressions: totalImpressions * 0.32, clicks: totalClicks * 0.35 },
  ].map((row) => ({
    ...row,
    spend: Math.round(row.spend),
    impressions: Math.round(row.impressions),
    clicks: Math.round(row.clicks),
    ctr: row.impressions ? Number(((row.clicks / row.impressions) * 100).toFixed(2)) : 0,
  }));

  const dailySeries = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(params.appliedReportDateRange.end);
    date.setDate(date.getDate() - (6 - index));
    const label = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const factor = 0.85 + index * 0.04;
    const impressions = Math.round((totalImpressions / 7) * factor);
    const clicks = Math.round((totalClicks / 7) * factor);
    const spend = Math.round((totalSpend / 7) * factor);
    return { label, spend, impressions, clicks, ctr: impressions ? Number(((clicks / impressions) * 100).toFixed(2)) : 0 };
  });

  const creativeDimensionRows = params.reportCreativeRows.map((row) => ({
    label: row.dimension,
    spend: Math.round(totalSpend / Math.max(1, params.reportCreativeRows.length) * (0.82 + row.ctr / 10)),
    ctr: row.ctr,
  }));

  return {
    totalSpend,
    totalImpressions,
    totalClicks,
    avgCtr,
    avgWinRate,
    conversions,
    cvr,
    ecpm,
    cpc,
    cpa,
    bidRequests,
    bidResponses,
    monthlySeries,
    dailySeries,
    creativeDimensionRows,
  };
}
