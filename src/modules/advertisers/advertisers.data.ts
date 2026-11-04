import type { AdvertiserAccountRow, AdvertiserSummaryRow } from "./advertisers.types";

export const advertiserSummaryRows: AdvertiserSummaryRow[] = [
  { name: "Atlas Finance", spend: 222510, budget: 240000, impressions: 7010000, ctr: 2.19 },
  { name: "Northstar Retail", spend: 188420, budget: 215000, impressions: 6410000, ctr: 2.08 },
  { name: "Orbit Travel", spend: 171850, budget: 195000, impressions: 5480000, ctr: 2.01 },
  { name: "Nimbus Mobility", spend: 164300, budget: 182000, impressions: 5230000, ctr: 2.25 },
];

export const advertiserAccountRows: AdvertiserAccountRow[] = [
  { id: "ADV-1001", name: "TrendCart", domain: "https://trendcart.com", category: "Retail / E-commerce", status: "Active", currency: "USD", campaigns: 8, spend: 182492, created: "2025-07-12" },
  { id: "ADV-1002", name: "FinPeak", domain: "https://finpeak.io", category: "Finance", status: "Paused", currency: "USD", campaigns: 5, spend: 97130, created: "2025-08-01" },
  { id: "ADV-1003", name: "WanderMiles", domain: "https://wandermiles.travel", category: "Travel", status: "Inactive", currency: "EUR", campaigns: 6, spend: 72440, created: "2025-09-22" },
  { id: "ADV-1004", name: "Nimbus Drive", domain: "https://nimbusdrive.ai", category: "Automotive", status: "Active", currency: "USD", campaigns: 7, spend: 154870, created: "2025-05-18" },
  { id: "ADV-1005", name: "BloomWell", domain: "https://bloomwell.health", category: "Healthcare", status: "Active", currency: "USD", campaigns: 4, spend: 88420, created: "2025-10-06" },
  { id: "ADV-1006", name: "Helio Stream", domain: "https://heliostream.tv", category: "Streaming", status: "Paused", currency: "USD", campaigns: 5, spend: 119380, created: "2025-06-11" },
  { id: "ADV-1007", name: "Atlas Private Wealth", domain: "https://atlaswealth.com", category: "Finance", status: "Active", currency: "USD", campaigns: 2, spend: 214760, created: "2025-04-02" },
  { id: "ADV-1008", name: "PulseFit", domain: "https://pulsefit.app", category: "Fitness", status: "Inactive", currency: "USD", campaigns: 3, spend: 40210, created: "2025-11-14" },
  { id: "ADV-1009", name: "Vista Homes", domain: "https://vistahomes.com", category: "Real Estate", status: "Active", currency: "USD", campaigns: 4, spend: 66890, created: "2025-03-08" },
  { id: "ADV-1010", name: "Culina", domain: "https://culina.app", category: "Food Delivery", status: "Paused", currency: "USD", campaigns: 2, spend: 28430, created: "2025-01-19" },
  { id: "ADV-1011", name: "EduSpark", domain: "https://eduspark.org", category: "Education", status: "Inactive", currency: "USD", campaigns: 1, spend: 12680, created: "2025-12-01" },
  { id: "ADV-1012", name: "Sterling Air", domain: "https://sterlingair.fly", category: "Travel", status: "Active", currency: "GBP", campaigns: 6, spend: 93640, created: "2025-02-25" },
  { id: "ADV-1013", name: "Aurora Foods", domain: "https://aurorafoods.com", category: "Retail", status: "Active", currency: "USD", campaigns: 2, spend: 78210, created: "2025-12-11" },
  { id: "ADV-1014", name: "Crest Realty", domain: "https://crestrealty.com", category: "Real Estate", status: "Active", currency: "USD", campaigns: 2, spend: 68220, created: "2025-12-14" },
];
