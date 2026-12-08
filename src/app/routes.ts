export type ModuleKey =
  | "dashboard"
  | "dashboardPhase1"
  | "insertionOrders"
  | "advertisers"
  | "demandAccounts"
  | "campaigns"
  | "creatives"
  | "lists"
  | "audiences"
  | "reports"
  | "newReports"
  | "reportingPhase1"
  | "createCustomReport"
  | "supplyPartners"
  | "supplyCatalogue"
  | "accounting"
  | "accountingPhase1"
  | "users"
  | "usersPhase1";

export const moduleLabels: Record<ModuleKey, string> = {
  dashboard: "Dashboard",
  dashboardPhase1: "Dashboard – Phase 1",
  insertionOrders: "Insertion Orders",
  advertisers: "Advertisers",
  demandAccounts: "Demand Accounts",
  campaigns: "Campaigns",
  creatives: "Creatives",
  lists: "Lists",
  audiences: "Audiences",
  reports: "Reports",
  newReports: "Reports",
  reportingPhase1: "Reporting – Phase 1",
  createCustomReport: "Schedule Report",
  supplyPartners: "Inventory Partners",
  supplyCatalogue: "Supply Catalogue",
  accounting: "Accounting",
  accountingPhase1: "Accounting – Phase 1",
  users: "Users & RBAC",
  usersPhase1: "User – Phase 1",
};

export const sidebarGroups: Array<{ label: string; keys: ModuleKey[] }> = [
  { label: "Overview", keys: ["dashboard", "dashboardPhase1"] },
  { label: "Partners", keys: ["advertisers", "demandAccounts"] },
  { label: "Planning", keys: ["insertionOrders", "campaigns"] },
  { label: "Assets", keys: ["creatives", "lists", "audiences"] },
  { label: "Supply Partners", keys: ["supplyPartners", "supplyCatalogue"] },
  { label: "Analytics", keys: ["newReports", "reportingPhase1", "createCustomReport"] },
  { label: "Finance", keys: ["accounting", "accountingPhase1"] },
  { label: "Admin", keys: ["users", "usersPhase1"] },
];
