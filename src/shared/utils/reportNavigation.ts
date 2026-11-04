type ReportDetailNavigationSetters = {
  setReportAdvertiser: (value: string) => void;
  setReportAdvertiserQuery: (value: string) => void;
  setReportCampaignSelection: (value: string[]) => void;
  setReportDateFilter: (value: any) => void;
  setDraftReportDateFilter: (value: any) => void;
  setAppliedReportDateRange: (value: { start: string; end: string }) => void;
  setDraftReportStartDate: (value: string) => void;
  setDraftReportEndDate: (value: string) => void;
  setReportCalendarMonth: (value: string) => void;
  setSelectedReportType: (value: any) => void;
  setActiveReportTab: (value: any) => void;
  setReportsMode: (value: any) => void;
  setSelectedModule: (value: any) => void;
  setSelectedReportCampaignId?: (value: string | null) => void;
};

type OpenReportDetailParams = {
  advertiser: string;
  campaignIds: string[];
  reportType: string;
  activeTab: string;
  presetLabel: string;
  dateRange: { start: string; end: string };
  calendarMonth: string;
  selectedCampaignId?: string | null;
};

export function openReportDetailView(setters: ReportDetailNavigationSetters, params: OpenReportDetailParams) {
  const {
    advertiser,
    campaignIds,
    reportType,
    activeTab,
    presetLabel,
    dateRange,
    calendarMonth,
    selectedCampaignId = null,
  } = params;

  setters.setSelectedReportCampaignId?.(selectedCampaignId);
  setters.setReportAdvertiser(advertiser);
  setters.setReportAdvertiserQuery(advertiser);
  setters.setReportCampaignSelection(campaignIds);
  setters.setReportDateFilter(presetLabel);
  setters.setDraftReportDateFilter(presetLabel);
  setters.setAppliedReportDateRange(dateRange);
  setters.setDraftReportStartDate(dateRange.start);
  setters.setDraftReportEndDate(dateRange.end);
  setters.setReportCalendarMonth(calendarMonth);
  setters.setSelectedReportType(reportType);
  setters.setActiveReportTab(activeTab);
  setters.setReportsMode("detail");
  setters.setSelectedModule("reports");
}

type ReportAdvertiserScopeSetters = {
  setReportAdvertiser: (value: string) => void;
  setReportAdvertiserQuery: (value: string) => void;
  setReportCampaignSelection: (value: string[]) => void;
};

type ReportCampaignRow = {
  id: string;
  advertiser: string;
};

export function syncReportAdvertiserScope(
  setters: ReportAdvertiserScopeSetters,
  params: {
    advertiser: string;
    fallbackAdvertiser: string;
    campaignRows: ReportCampaignRow[];
  },
) {
  const { advertiser, fallbackAdvertiser, campaignRows } = params;
  const effectiveAdvertiser = advertiser === "All advertisers" ? fallbackAdvertiser : advertiser;
  const campaignIds = advertiser === "All advertisers"
    ? campaignRows.map((row) => row.id)
    : campaignRows.filter((row) => row.advertiser === advertiser).map((row) => row.id);

  setters.setReportAdvertiser(effectiveAdvertiser);
  setters.setReportAdvertiserQuery(effectiveAdvertiser);
  setters.setReportCampaignSelection(campaignIds);
}

export function updateReportAdvertiserSelection(
  setters: ReportAdvertiserScopeSetters & { setReportCampaignStatusFilter?: (value: any) => void },
  params: {
    advertiser: string;
    campaignRows: ReportCampaignRow[];
    resetCampaignStatusFilter?: boolean;
  },
) {
  const { advertiser, campaignRows, resetCampaignStatusFilter = false } = params;
  const advertiserCampaignIds = advertiser === "All advertisers"
    ? campaignRows.map((row) => row.id)
    : campaignRows.filter((row) => row.advertiser === advertiser).map((row) => row.id);

  setters.setReportAdvertiser(advertiser);
  setters.setReportAdvertiserQuery(advertiser);
  setters.setReportCampaignSelection(advertiserCampaignIds);
  if (resetCampaignStatusFilter) setters.setReportCampaignStatusFilter?.("all");
}

export function updateReportCampaignSelection(
  setReportCampaignSelection: (value: string[]) => void,
  params: {
    value: string;
    allCampaignIds: string[];
  },
) {
  if (params.value === "ALL") {
    setReportCampaignSelection(params.allCampaignIds);
  } else {
    setReportCampaignSelection([params.value]);
  }
}

export function toggleCustomReportDatePicker(setters: {
  syncDraftReportDatePicker: () => void;
  setDraftReportDateFilter: (value: any) => void;
  setReportDatePickerOpen: (value: any) => void;
}) {
  setters.syncDraftReportDatePicker();
  setters.setDraftReportDateFilter("Custom range");
  setters.setReportDatePickerOpen((current: boolean) => !current);
}

export function openReportTypeCard(setters: {
  setSelectedReportType: (value: any) => void;
  setReportsMode: (value: any) => void;
  setActiveReportTab: (value: any) => void;
}, tab: string) {
  const reportType =
    tab.startsWith("creative")
      ? "creative"
      : tab === "spendExchange"
        ? "exchange"
        : tab === "spendPlatform" || tab === "spendMedium" || tab === "spendOs"
          ? "platform"
          : "spendTime";

  setters.setSelectedReportType(reportType);
  setters.setReportsMode("detail");
  setters.setActiveReportTab(tab);
}
