import type { InventoryPartnerRow } from "./supplyPartners.types";

export type InventoryPartnerEditorState = {
  inventoryPartnerEditingId: string | null;
  inventoryPartnerName: string;
  inventoryPartnerDomain: string;
  inventoryPartnerContact: string;
  inventoryPartnerEmail: string;
  inventoryPartnerType: string;
  inventoryPartnerStatus: "Draft" | "Submitted";
  inventoryPartnerCode: string;
  inventoryPartnerTechnicalEmail: string;
  inventoryPartnerCountry: string;
  inventoryBillingModel: string;
  inventoryCurrency: string;
  inventoryPaymentTerms: string;
  inventoryMargin: string;
  inventoryProtocol: string;
  inventoryQpsLimit: string;
  inventoryNurlSupport: string;
  inventoryBurlSupport: string;
  inventoryAdmTracking: string;
  inventoryAdsTxt: string;
  inventoryAppAdsTxt: string;
  inventorySellersJson: string;
  inventorySchain: string;
  inventorySupplyChannels: string[];
  inventoryFormats: string[];
  inventoryEndpointUrl: string;
  inventorySeatId: string;
  inventoryPartnerOnboardingSnapshot?: Record<string, unknown>;
};

export function createInventoryPartnerEditorState(row: InventoryPartnerRow): InventoryPartnerEditorState {
  const snapshot = row.onboardingSnapshot ?? {};
  const normalizeDirectValue = (value?: string) => (typeof value === "string" && /:\/\//.test(value) ? value : "");
  const normalizeSchain = (value?: string) => (value === "Supported" || value === "Not Supported" ? value : "Select");
  return {
    inventoryPartnerEditingId: row.id,
    inventoryPartnerName: row.name,
    inventoryPartnerDomain: row.domain === "-" ? "" : row.domain,
    inventoryPartnerContact: row.contact === "-" ? "" : row.contact,
    inventoryPartnerEmail: row.businessEmail || (row.email === "-" ? "" : row.email),
    inventoryPartnerType: row.type,
    inventoryPartnerStatus: row.status === "Pause" ? "Submitted" : "Draft",
    inventoryPartnerCode: row.partnerCode || "",
    inventoryPartnerTechnicalEmail: row.technicalEmail || "",
    inventoryPartnerCountry: row.country || "Select",
    inventoryBillingModel: row.billingModel || "Net Media Cost",
    inventoryCurrency: row.currency || "USD",
    inventoryPaymentTerms: row.paymentTerms || "Net 30",
    inventoryMargin: row.margin || "",
    inventoryProtocol: row.protocol || "OpenRTB 2.6",
    inventoryQpsLimit: row.qps || "",
    inventoryNurlSupport: row.nurlSupport || "Yes",
    inventoryBurlSupport: row.burlSupport || "Yes",
    inventoryAdmTracking: row.admTracking || "Required",
    inventoryAdsTxt: normalizeDirectValue(row.adsTxt),
    inventoryAppAdsTxt: normalizeDirectValue(row.appAdsTxt),
    inventorySellersJson: normalizeDirectValue(row.sellersJson),
    inventorySchain: normalizeSchain(row.supplyChain),
    inventorySupplyChannels: row.supplyChannels ? row.supplyChannels.split(",").map((item) => item.trim()).filter(Boolean) : [],
    inventoryFormats: row.formats ? row.formats.split(",").map((item) => item.trim()).filter(Boolean) : [],
    inventoryEndpointUrl: "",
    inventorySeatId: "",
    inventoryPartnerOnboardingSnapshot: snapshot,
  };
}
