import type { CampaignListRow, CampaignMetricsColumnKey, CampaignSortKey } from "./campaigns.types";

export const campaignMetricsColumnOptions: {
  key: CampaignMetricsColumnKey;
  label: string;
  width: string;
  sortKey?: CampaignSortKey;
}[] = [
  { key: "id", label: "ID", width: "92px", sortKey: "id" },
  { key: "name", label: "Campaign", width: "200px", sortKey: "name" },
  { key: "advertiser", label: "Advertiser", width: "150px", sortKey: "advertiser" },
  { key: "creativeCount", label: "Creative", width: "112px", sortKey: "creativeCount" },
  { key: "dates", label: "Start - End", width: "132px", sortKey: "dates" },
  { key: "budget", label: "Budget ($)", width: "110px", sortKey: "budget" },
  { key: "pacing", label: "Pacing", width: "98px", sortKey: "pacing" },
  { key: "spend", label: "Spend ($)", width: "110px", sortKey: "spend" },
  { key: "winRate", label: "Win%", width: "84px", sortKey: "winRate" },
  { key: "impressions", label: "Impressions", width: "112px", sortKey: "impressions" },
  { key: "clicks", label: "Clicks", width: "88px", sortKey: "clicks" },
  { key: "ctr", label: "CTR", width: "74px", sortKey: "ctr" },
  { key: "ecpm", label: "eCPM", width: "84px", sortKey: "ecpm" },
  { key: "cpc", label: "CPC", width: "74px", sortKey: "cpc" },
  { key: "analytics", label: "Analytics", width: "96px", sortKey: "analytics" },
  { key: "status", label: "Status", width: "96px", sortKey: "status" },
  { key: "actions", label: "Actions", width: "96px" },
];

export const defaultCampaignMetricsColumns: CampaignMetricsColumnKey[] = [
  "id",
  "name",
  "budget",
  "impressions",
  "clicks",
  "ctr",
  "ecpm",
  "cpc",
  "winRate",
  "spend",
  "analytics",
  "status",
  "actions",
];

export const campaignListingRows: CampaignListRow[] = [
  { id: "CMP-2000", ioId: "IO-1001", name: "Spring Sale", advertiser: "TrendCart", status: "Active", startDate: "2026-01-01", endDate: "2026-06-30", budget: 5000, spend: 3200, impressions: 480000, clicks: 3840, ctr: 0.8, winRate: 25, pacing: "On track", pacingPercent: 50, biddingStrategy: "smartCPM" },
  { id: "CMP-2001", ioId: "IO-1002", name: "Brand Awareness", advertiser: "FinPeak", status: "Paused", startDate: "2026-01-01", endDate: "2026-06-30", budget: 10000, spend: 6400, impressions: 710000, clicks: 6390, ctr: 0.9, winRate: 27, pacing: "Behind", pacingPercent: 42, biddingStrategy: "cpm" },
  { id: "CMP-2002", ioId: "IO-1003", name: "Retargeting Q2", advertiser: "WanderMiles", status: "Completed", startDate: "2026-01-01", endDate: "2026-06-30", budget: 15000, spend: 9600, impressions: 950000, clicks: 9500, ctr: 1.0, winRate: 29, pacing: "Ahead", pacingPercent: 46, biddingStrategy: "cpc" },
  { id: "CMP-2003", ioId: "IO-1001", name: "Travel Escapes", advertiser: "TrendCart", status: "Active", startDate: "2026-01-01", endDate: "2026-06-30", budget: 20000, spend: 12800, impressions: 1160000, clicks: 12760, ctr: 1.1, winRate: 31, pacing: "On track", pacingPercent: 50, biddingStrategy: "cpa" },
  { id: "CMP-2004", ioId: "IO-1008", name: "Mobile App Install", advertiser: "FinPeak", status: "Active", startDate: "2026-01-01", endDate: "2026-06-30", budget: 25000, spend: 16000, impressions: 1330000, clicks: 15960, ctr: 1.2, winRate: 33, pacing: "Behind", pacingPercent: 43, biddingStrategy: "cpcv" },
  { id: "CMP-2005", ioId: "IO-1003", name: "Video Pre-roll", advertiser: "WanderMiles", status: "Active", startDate: "2026-01-01", endDate: "2026-06-30", budget: 30000, spend: 19200, impressions: 1475000, clicks: 19175, ctr: 1.3, winRate: 35, pacing: "Ahead", pacingPercent: 46, biddingStrategy: "cpm" },
  { id: "CMP-2006", ioId: "IO-1007", name: "Spring Sale Plus", advertiser: "TrendCart", status: "Paused", startDate: "2026-01-01", endDate: "2026-06-30", budget: 35000, spend: 22400, impressions: 1600000, clicks: 22400, ctr: 1.4, winRate: 37, pacing: "On track", pacingPercent: 50, biddingStrategy: "smartCPM" },
  { id: "CMP-2007", ioId: "IO-1008", name: "Brand Awareness Max", advertiser: "FinPeak", status: "Draft", startDate: "2026-01-01", endDate: "2026-06-30", budget: 40000, spend: 25600, impressions: 1710000, clicks: 25650, ctr: 1.5, winRate: 39, pacing: "Behind", pacingPercent: 42, biddingStrategy: "cpa" },
  { id: "CMP-2008", ioId: "IO-1005", name: "Retargeting Q2 Plus", advertiser: "Helio Stream", status: "Completed", startDate: "2026-01-01", endDate: "2026-06-30", budget: 45000, spend: 28800, impressions: 1800000, clicks: 28800, ctr: 1.6, winRate: 41, pacing: "Ahead", pacingPercent: 46, biddingStrategy: "cpc" },
  { id: "CMP-2009", ioId: "IO-1007", name: "Travel Escapes CTV", advertiser: "TrendCart", status: "Active", startDate: "2026-01-01", endDate: "2026-06-30", budget: 50000, spend: 32000, impressions: 1880000, clicks: 31960, ctr: 1.7, winRate: 43, pacing: "On track", pacingPercent: 50, biddingStrategy: "smartCPM" },
  { id: "CMP-2010", ioId: "IO-1004", name: "Atlas Wealth Prospecting", advertiser: "Nimbus Drive", status: "Active", startDate: "2026-02-01", endDate: "2026-07-31", budget: 38000, spend: 22750, impressions: 1420000, clicks: 16756, ctr: 1.18, winRate: 34, pacing: "On track", pacingPercent: 49, biddingStrategy: "cpcv" },
  { id: "CMP-2011", ioId: "IO-1004", name: "Premium Advisory Reach", advertiser: "Nimbus Drive", status: "Paused", startDate: "2026-02-10", endDate: "2026-08-15", budget: 26500, spend: 14120, impressions: 1090000, clicks: 11336, ctr: 1.04, winRate: 30, pacing: "Behind", pacingPercent: 41, biddingStrategy: "cpm" },
  { id: "CMP-2012", ioId: "IO-1006", name: "Wellness Habit Builder Sprint", advertiser: "BloomWell", status: "Active", startDate: "2026-03-01", endDate: "2026-07-20", budget: 22000, spend: 11850, impressions: 980000, clicks: 12152, ctr: 1.24, winRate: 36, pacing: "On track", pacingPercent: 52, biddingStrategy: "cpc" },
  { id: "CMP-2013", ioId: "IO-1005", name: "Pulse Challenge Lead Gen", advertiser: "PulseFit", status: "Active", startDate: "2026-02-15", endDate: "2026-07-30", budget: 18500, spend: 9900, impressions: 890000, clicks: 11214, ctr: 1.26, winRate: 38, pacing: "On track", pacingPercent: 54, biddingStrategy: "cpc" },
  { id: "CMP-2014", ioId: "IO-1006", name: "Vista Homes Launch Drive", advertiser: "Vista Homes", status: "Paused", startDate: "2026-03-10", endDate: "2026-08-20", budget: 21000, spend: 11650, impressions: 1010000, clicks: 11211, ctr: 1.11, winRate: 32, pacing: "Behind", pacingPercent: 44, biddingStrategy: "cpm" },
  { id: "CMP-2015", ioId: "IO-1005", name: "Culina Festival Reach", advertiser: "Culina", status: "Active", startDate: "2026-04-01", endDate: "2026-09-10", budget: 19800, spend: 12100, impressions: 905000, clicks: 12127, ctr: 1.34, winRate: 40, pacing: "Ahead", pacingPercent: 58, biddingStrategy: "smartCPM" },
  { id: "CMP-2016", ioId: "IO-1008", name: "Wealth Elite Retention", advertiser: "Atlas Private Wealth", status: "Active", startDate: "2026-03-12", endDate: "2026-08-30", budget: 24000, spend: 14950, impressions: 1185000, clicks: 14457, ctr: 1.22, winRate: 35, pacing: "On track", pacingPercent: 51, biddingStrategy: "cpa" },
  { id: "CMP-2017", ioId: "IO-1009", name: "Aurora Monsoon Push", advertiser: "Aurora Foods", status: "Active", startDate: "2026-04-01", endDate: "2026-09-30", budget: 27500, spend: 13820, impressions: 1075000, clicks: 13760, ctr: 1.28, winRate: 36, pacing: "On track", pacingPercent: 52, biddingStrategy: "cpc" },
  { id: "CMP-2018", ioId: "IO-1010", name: "Crest Prime Launch", advertiser: "Crest Realty", status: "Paused", startDate: "2026-04-10", endDate: "2026-10-01", budget: 31200, spend: 12100, impressions: 960000, clicks: 10176, ctr: 1.06, winRate: 31, pacing: "Behind", pacingPercent: 43, biddingStrategy: "cpm" },
];

export const seededCampaignSupplyPartnerMap: Record<string, string[]> = {
  "CMP-2000": ["Pubflux", "OpenX"],
  "CMP-2001": ["Magnite"],
  "CMP-2002": ["OpenX", "Index Exchange"],
  "CMP-2003": ["Pubflux"],
  "CMP-2004": ["Magnite", "InMobi Exchange"],
  "CMP-2005": ["PubMatic"],
  "CMP-2006": ["Pubflux", "Xandr Monetize"],
  "CMP-2007": ["OpenX"],
  "CMP-2008": ["Magnite", "PubMatic"],
  "CMP-2009": ["Pubflux", "Teads"],
  "CMP-2010": ["Xandr Monetize"],
  "CMP-2011": ["OpenX"],
  "CMP-2012": ["Sharethrough"],
  "CMP-2013": ["PubMatic"],
  "CMP-2014": ["Index Exchange"],
  "CMP-2015": ["TripleLift"],
  "CMP-2016": ["Magnite"],
  "CMP-2017": ["Pubflux"],
  "CMP-2018": ["OpenX"],
};
