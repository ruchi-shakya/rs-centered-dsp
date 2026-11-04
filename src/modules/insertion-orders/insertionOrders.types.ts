export type InsertionOrderStatus = "Active" | "Paused" | "Completed" | "Delivered";

export type InsertionOrderRow = {
  id: string;
  name: string;
  advertiser: string;
  startDate: string;
  endDate: string;
  totalBudget: number;
  dailyBudget: number;
  spendToDate: number;
  impressions: number;
  clicks: number;
  status: InsertionOrderStatus;
  linkedCampaigns: number;
  kpiGoals?: string;
  attachments?: string[];
};

export type CreateIoForm = {
  name: string;
  advertiser: string;
  startDate: string;
  endDate: string;
  totalBudget: string;
  dailyBudget: string;
  kpiGoals: string;
};

export type IoFormErrors = Partial<Record<keyof Omit<CreateIoForm, "kpiGoals">, string>>;

export type IoSortKey = "name" | "advertiser" | "campaigns" | "dates" | "budget" | "utilization" | "status";
export type IoSortDirection = "asc" | "desc";

export type IoActionIntent = {
  ioIds: string[];
  ioNames: string[];
  action: "activate" | "pause" | "delete";
};
