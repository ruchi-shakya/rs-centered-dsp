type SetString = (value: string) => void;
type SetNullableStringArray = (value: string[] | null) => void;
type SetNumber = (value: number) => void;

type CampaignViewSource = "advertisers" | "insertionOrders" | "supplyPartners" | null;
type SetNullableSource = (value: CampaignViewSource) => void;

type CampaignResetOptions = {
  advertiser: string;
  supplyPartner?: string;
  searchTerm?: string;
  page?: number;
  sourceModule?: CampaignViewSource;
  ioScopedIds?: string[] | null;
};

type CampaignResetDeps = {
  setCampaignAdvertiserFilter: SetString;
  setCampaignSupplyPartnerFilter: SetString;
  setCampaignSearchTerm: SetString;
  setCampaignPage: SetNumber;
  setCampaignViewSourceModule: SetNullableSource;
  setCampaignIoScopedIds: SetNullableStringArray;
};

export function resetCampaignListingScope(deps: CampaignResetDeps, options: CampaignResetOptions) {
  deps.setCampaignIoScopedIds(options.ioScopedIds ?? null);
  deps.setCampaignAdvertiserFilter(options.advertiser);
  deps.setCampaignSupplyPartnerFilter(options.supplyPartner ?? "All supply partners");
  deps.setCampaignSearchTerm(options.searchTerm ?? "");
  deps.setCampaignPage(options.page ?? 1);
  deps.setCampaignViewSourceModule(options.sourceModule ?? null);
}

type NavigateToCampaignsByAdvertiserDeps<TModule> = CampaignResetDeps & {
  setSelectedModule: (value: TModule) => void;
};

export function navigateToCampaignsForAdvertiser<TModule>(
  deps: NavigateToCampaignsByAdvertiserDeps<TModule>,
  advertiserName: string,
  campaignsModuleKey: TModule,
) {
  resetCampaignListingScope(deps, {
    advertiser: advertiserName,
    supplyPartner: "All supply partners",
    sourceModule: "advertisers",
  });
  deps.setSelectedModule(campaignsModuleKey);
}

type NavigateToCampaignsBySupplyPartnerDeps<TModule> = CampaignResetDeps & {
  setCampaignStatusFilter: SetString;
  setSelectedModule: (value: TModule) => void;
};

export function navigateToCampaignsForSupplyPartner<TModule>(
  deps: NavigateToCampaignsBySupplyPartnerDeps<TModule>,
  supplyPartnerName: string,
  campaignsModuleKey: TModule,
) {
  deps.setCampaignStatusFilter("All status");
  resetCampaignListingScope(deps, {
    advertiser: "All advertisers",
    supplyPartner: supplyPartnerName,
    sourceModule: "supplyPartners",
  });
  deps.setSelectedModule(campaignsModuleKey);
}
