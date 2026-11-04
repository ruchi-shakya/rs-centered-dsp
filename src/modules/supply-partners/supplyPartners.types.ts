export type InventoryPartnerStatus = "Active" | "Pause";

export type InventoryPartnerRow = {
  id: string;
  name: string;
  domain: string;
  type: string;
  contact: string;
  email: string;
  status: InventoryPartnerStatus;
  margin: string;
  protocol: string;
  qps: string;
  campaigns: number;
  partnerCode: string;
  businessEmail: string;
  technicalEmail: string;
  country: string;
  billingModel: string;
  currency: string;
  paymentTerms: string;
  nurlSupport: string;
  burlSupport: string;
  admTracking: string;
  supplyChannels: string;
  formats: string;
  adsTxt: string;
  appAdsTxt: string;
  sellersJson: string;
  supplyChain: string;
  onboardingSnapshot?: Record<string, unknown>;
};

export type InventoryPartnerActionIntent = {
  partnerIds: string[];
  partnerNames: string[];
  action: "activate" | "pause" | "delete";
};
