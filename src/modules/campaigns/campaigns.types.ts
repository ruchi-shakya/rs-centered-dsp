export type CampaignListStatus = "Active" | "Paused" | "Draft" | "Completed";
export type CampaignPacingState = "On track" | "Behind" | "Ahead";

export type CampaignListRow = {
  id: string;
  ioId?: string;
  name: string;
  advertiser: string;
  status: CampaignListStatus;
  startDate: string;
  endDate: string;
  budget: number;
  spend: number;
  impressions: number;
  clicks: number;
  ctr: number;
  winRate: number;
  pacing: CampaignPacingState;
  pacingPercent: number;
  biddingStrategy: "smartCPM" | "cpm" | "cpc" | "cpa" | "cpcv";
};

export type CampaignSortKey =
  | "id"
  | "name"
  | "advertiser"
  | "status"
  | "dates"
  | "budget"
  | "impressions"
  | "clicks"
  | "cpc"
  | "ecpm"
  | "spend"
  | "pacing"
  | "creativeCount"
  | "ctr"
  | "winRate"
  | "analytics";
export type CampaignSortDirection = "asc" | "desc";

export type CampaignMetricsColumnKey =
  | "id"
  | "name"
  | "advertiser"
  | "status"
  | "dates"
  | "budget"
  | "impressions"
  | "clicks"
  | "cpc"
  | "ecpm"
  | "spend"
  | "pacing"
  | "creativeCount"
  | "ctr"
  | "winRate"
  | "analytics"
  | "actions";

export type CampaignActionIntent = {
  campaignIds: string[];
  campaignNames: string[];
  action: "activate" | "pause" | "delete";
};
