export type AdvertiserSummaryRow = {
  name: string;
  spend: number;
  budget: number;
  impressions: number;
  ctr: number;
};

export type AdvertiserStatus = "Active" | "Paused" | "Inactive";

export type AdvertiserAccountRow = {
  id: string;
  name: string;
  domain: string;
  category: string;
  status: AdvertiserStatus;
  currency: string;
  campaigns: number;
  spend: number;
  created: string;
};

export type AdvertiserFormState = {
  name: string;
  domain: string;
  category: string;
  currency: string;
};

export type AdvertiserFormErrors = Partial<Record<"name" | "domain" | "currency", string>>;

export type AdvertiserSortKey = "id" | "name" | "category" | "status" | "currency" | "campaigns" | "spend" | "created";
export type AdvertiserSortDirection = "asc" | "desc";

export type AdvertiserActionIntent = {
  advertiserId: string;
  advertiserName: string;
  action: "activate" | "pause" | "delete";
};
