import { useEffect, useMemo, useRef, useState } from "react";
import { ListFilter, Pause, Pencil, Play, Plus, Search, Trash2, X } from "lucide-react";
import { Button, Card, Badge } from "../../components/ui/primitives";

const COUNTRY_OPTIONS: string[] = [
  "United States", "China", "India", "United Kingdom", "Germany", "France", "Canada", "Australia",
  "Japan", "Brazil", "Italy", "Spain", "Netherlands", "Mexico", "South Korea", "Turkey", "Saudi Arabia",
  "Indonesia", "United Arab Emirates", "Singapore",
  "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda", "Argentina", "Armenia",
  "Austria", "Azerbaijan", "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus",
  "Belgium", "Belize", "Benin", "Bhutan", "Bolivia", "Bosnia and Herzegovina", "Botswana",
  "Brunei", "Bulgaria", "Burkina Faso", "Burundi", "Cambodia", "Cameroon", "Canada", "Cape Verde",
  "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros", "Costa Rica", "Croatia",
  "Cuba", "Cyprus", "Czechia", "Denmark", "Djibouti", "Dominica", "Dominican Republic", "Ecuador", "Egypt",
  "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini", "Ethiopia", "Fiji", "Finland",
  "France", "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea",
  "Guinea-Bissau", "Guyana", "Haiti", "Honduras", "Hungary", "Iceland", "India", "Indonesia", "Iran",
  "Iraq", "Ireland", "Israel", "Italy", "Jamaica", "Japan", "Jordan", "Kazakhstan", "Kenya", "Kiribati",
  "Kuwait", "Kyrgyzstan", "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein",
  "Lithuania", "Luxembourg", "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands",
  "Mauritania", "Mauritius", "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco",
  "Mozambique", "Myanmar", "Namibia", "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger",
  "Nigeria", "North Korea", "North Macedonia", "Norway", "Oman", "Pakistan", "Palau", "Panama", "Papua New Guinea",
  "Paraguay", "Peru", "Philippines", "Poland", "Portugal", "Qatar", "Romania", "Russia", "Rwanda",
  "Saint Kitts and Nevis", "Saint Lucia", "Saint Vincent and the Grenadines", "Samoa", "San Marino",
  "Sao Tome and Principe", "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore",
  "Slovakia", "Slovenia", "Solomon Islands", "Somalia", "South Africa", "South Korea", "South Sudan",
  "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden", "Switzerland", "Syria", "Taiwan", "Tajikistan",
  "Tanzania", "Thailand", "Timor-Leste", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey",
  "Turkmenistan", "Tuvalu", "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", "United States",
  "Uruguay", "Uzbekistan", "Vanuatu", "Vatican City", "Venezuela", "Vietnam", "Yemen", "Zambia", "Zimbabwe",
];

type SupplyPartnersPageProps = {
  totalPartnersCount: number;
  activePartnersCount: number;
  inventoryPartnerToast: string | null;
  setInventoryPartnerToast: (value: string | null) => void;
  setInventoryPartnerEditingId: (value: string | null) => void;
  resetWizard: () => void;
  setInventoryPartnerModalOpen: (value: boolean) => void;
  inventoryPartnerSearch: string;
  setInventoryPartnerSearch: (value: string) => void;
  inventoryPartnerTypeFilter: string;
  setInventoryPartnerTypeFilter: (value: string) => void;
  inventoryPartnerStatusFilter: string;
  setInventoryPartnerStatusFilter: (value: string) => void;
  exportInventoryCsv: () => void;
  inventoryPartnerMetricsRef: any;
  inventoryPartnerMetricsOpen: boolean;
  setInventoryPartnerMetricsOpen: (value: boolean | ((current: boolean) => boolean)) => void;
  inventoryPartnerColumnSearch: string;
  setInventoryPartnerColumnSearch: (value: string) => void;
  metricOptions: Array<{ key: string; label: string; width: string }>;
  inventoryPartnerVisibleColumns: string[];
  fixedTrailColumns: string[];
  handleInventoryColumnToggle: (key: string) => void;
  inventoryPartnerSelection: string[];
  applyInventoryPartnerBulkAction: (action: "pause" | "active" | "delete") => void;
  setInventoryPartnerSelection: (value: string[] | ((current: string[]) => string[])) => void;
  paginatedInventoryRows: any[];
  toggleSelectAllInventoryPartnersOnPage: () => void;
  activeColumnConfigs: Array<{ key: string; label: string; width: string }>;
  renderInventorySortHeader: (label: string, key: string) => any;
  inventoryGridTemplate: string;
  toggleInventoryPartnerSelection: (partnerId: string) => void;
  renderInventoryCell: (row: any, key: string) => any;
  filteredRows: any[];
  normalizedInventoryPage: number;
  inventoryPartnerPageSize: number;
  setInventoryPartnerPageSize: (value: number) => void;
  setInventoryPartnerPage: (value: number | ((current: number) => number)) => void;
  inventoryTotalPages: number;
  inventoryPartnerActionIntent: any;
  setInventoryPartnerActionIntent: (value: any) => void;
  confirmInventoryPartnerAction: () => void;
  inventoryPartnerModalOpen: boolean;
  inventoryPartnerType: string;
  setInventoryPartnerType: (value: string) => void;
  inventoryPartnerName: string;
  setInventoryPartnerName: (value: string) => void;
  inventoryPartnerCode: string;
  setInventoryPartnerCode: (value: string) => void;
  inventoryPartnerEmail: string;
  setInventoryPartnerEmail: (value: string) => void;
  inventoryPartnerTechnicalEmail: string;
  setInventoryPartnerTechnicalEmail: (value: string) => void;
  inventoryPartnerCountry: string;
  setInventoryPartnerCountry: (value: string) => void;
  inventoryBillingModel: string;
  setInventoryBillingModel: (value: string) => void;
  inventoryCurrency: string;
  setInventoryCurrency: (value: string) => void;
  inventoryPaymentTerms: string;
  setInventoryPaymentTerms: (value: string) => void;
  inventoryMargin: string;
  setInventoryMargin: (value: string) => void;
  inventoryProtocol: string;
  setInventoryProtocol: (value: string) => void;
  inventoryEndpointUrl: string;
  setInventoryEndpointUrl: (value: string) => void;
  inventorySeatId: string;
  setInventorySeatId: (value: string) => void;
  inventoryQpsLimit: string;
  setInventoryQpsLimit: (value: string) => void;
  inventoryNurlSupport: string;
  setInventoryNurlSupport: (value: string) => void;
  inventoryBurlSupport: string;
  setInventoryBurlSupport: (value: string) => void;
  inventoryAdmTracking: string;
  setInventoryAdmTracking: (value: string) => void;
  inventorySupplyChannels: string[];
  setInventorySupplyChannels: (value: string[] | ((current: string[]) => string[])) => void;
  inventoryFormats: string[];
  setInventoryFormats: (value: string[] | ((current: string[]) => string[])) => void;
  inventoryAdsTxt: string;
  setInventoryAdsTxt: (value: string) => void;
  inventoryAppAdsTxt: string;
  setInventoryAppAdsTxt: (value: string) => void;
  inventorySellersJson: string;
  setInventorySellersJson: (value: string) => void;
  inventorySchain: string;
  setInventorySchain: (value: string) => void;
  inventoryPartnerOnboardingSnapshot: Record<string, unknown>;
  setInventoryPartnerOnboardingSnapshot: (value: Record<string, unknown>) => void;
  inventoryPartnerDomain: string;
  inventoryPartnerContact: string;
  inventoryPartnerStatus: string;
  inventoryPartnerEditingId: string | null;
  setInventoryPartners: (value: any) => void;
};

export default function SupplyPartnersPage(props: SupplyPartnersPageProps) {
  const {
    totalPartnersCount,
    activePartnersCount,
    inventoryPartnerToast,
    setInventoryPartnerToast,
    setInventoryPartnerEditingId,
    resetWizard,
    setInventoryPartnerModalOpen,
    inventoryPartnerSearch,
    setInventoryPartnerSearch,
    inventoryPartnerTypeFilter,
    setInventoryPartnerTypeFilter,
    inventoryPartnerStatusFilter,
    setInventoryPartnerStatusFilter,
    exportInventoryCsv,
    inventoryPartnerMetricsRef,
    inventoryPartnerMetricsOpen,
    setInventoryPartnerMetricsOpen,
    inventoryPartnerColumnSearch,
    setInventoryPartnerColumnSearch,
    metricOptions,
    inventoryPartnerVisibleColumns,
    fixedTrailColumns,
    handleInventoryColumnToggle,
    inventoryPartnerSelection,
    applyInventoryPartnerBulkAction,
    setInventoryPartnerSelection,
    paginatedInventoryRows,
    toggleSelectAllInventoryPartnersOnPage,
    activeColumnConfigs,
    renderInventorySortHeader,
    inventoryGridTemplate,
    toggleInventoryPartnerSelection,
    renderInventoryCell,
    filteredRows,
    normalizedInventoryPage,
    inventoryPartnerPageSize,
    setInventoryPartnerPageSize,
    setInventoryPartnerPage,
    inventoryTotalPages,
    inventoryPartnerActionIntent,
    setInventoryPartnerActionIntent,
    confirmInventoryPartnerAction,
    inventoryPartnerModalOpen,
    inventoryPartnerType,
    setInventoryPartnerType,
    inventoryPartnerName,
    setInventoryPartnerName,
    inventoryPartnerCode,
    setInventoryPartnerCode,
    inventoryPartnerEmail,
    setInventoryPartnerEmail,
    inventoryPartnerTechnicalEmail,
    setInventoryPartnerTechnicalEmail,
    inventoryPartnerCountry,
    setInventoryPartnerCountry,
    inventoryBillingModel,
    setInventoryBillingModel,
    inventoryCurrency,
    setInventoryCurrency,
    inventoryPaymentTerms,
    setInventoryPaymentTerms,
    inventoryMargin,
    setInventoryMargin,
    inventoryProtocol,
    setInventoryProtocol,
    inventoryEndpointUrl,
    setInventoryEndpointUrl,
    inventorySeatId,
    setInventorySeatId,
    inventoryQpsLimit,
    setInventoryQpsLimit,
    inventoryNurlSupport,
    setInventoryNurlSupport,
    inventoryBurlSupport,
    setInventoryBurlSupport,
    inventoryAdmTracking,
    setInventoryAdmTracking,
    inventorySupplyChannels,
    setInventorySupplyChannels,
    inventoryFormats,
    setInventoryFormats,
    inventoryAdsTxt,
    setInventoryAdsTxt,
    inventoryAppAdsTxt,
    setInventoryAppAdsTxt,
    inventorySellersJson,
    setInventorySellersJson,
    inventorySchain,
    setInventorySchain,
    inventoryPartnerOnboardingSnapshot,
    setInventoryPartnerOnboardingSnapshot,
    inventoryPartnerDomain,
    inventoryPartnerContact,
    inventoryPartnerStatus,
    inventoryPartnerEditingId,
    setInventoryPartners,
  } = props;
  const countryWrapRef = useRef<HTMLDivElement | null>(null);
  const onboardingFrameRef = useRef<HTMLIFrameElement | null>(null);
  const [countrySearch, setCountrySearch] = useState("");
  const [countryOpen, setCountryOpen] = useState(false);
  const onboardingHtmlUrl = "/inventory-partner-onboarding/dsp_supply_partner_wizard_v5.html";
  const visibleCountries = useMemo(() => {
    const query = countrySearch.trim().toLowerCase();
    return query ? COUNTRY_OPTIONS.filter((country) => country.toLowerCase().includes(query)) : COUNTRY_OPTIONS;
  }, [countrySearch]);
  useEffect(() => {
    const handleClickAway = (event: MouseEvent) => {
      if (countryWrapRef.current && !countryWrapRef.current.contains(event.target as Node)) {
        setCountryOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickAway);
    return () => document.removeEventListener("mousedown", handleClickAway);
  }, []);
  useEffect(() => {
    setCountrySearch(inventoryPartnerCountry);
    }, [inventoryPartnerCountry, inventoryPartnerEditingId]);

  const toggleSelection = (current: string[], value: string) => (current.includes(value) ? current.filter((entry) => entry !== value) : [...current, value]);
  const getOnboardingDocument = () => onboardingFrameRef.current?.contentDocument ?? onboardingFrameRef.current?.contentWindow?.document ?? null;
  const readSelectedText = (select: HTMLSelectElement | null) => select?.selectedOptions?.[0]?.textContent?.trim() ?? select?.value?.trim() ?? "";
  const readInputValue = (doc: Document, selector: string) => (doc.querySelector(selector) as HTMLInputElement | HTMLTextAreaElement | null)?.value.trim() || "";
  const readElementText = (doc: Document, selector: string) => (doc.querySelector(selector)?.textContent ?? "").trim();
  const setInputValue = (doc: Document, selector: string, value?: string | null) => {
    const element = doc.querySelector(selector) as HTMLInputElement | HTMLTextAreaElement | null;
    if (!element) return;
    element.value = value ?? "";
    element.dispatchEvent(new Event("input", { bubbles: true }));
    element.dispatchEvent(new Event("change", { bubbles: true }));
  };
  const readMultiSelectValues = (doc: Document, selector: string) => {
    const container = doc.querySelector(selector);
    if (!container) return [];
    return Array.from(container.querySelectorAll('input[type="checkbox"]'))
      .filter((input) => (input as HTMLInputElement).checked)
      .map((input) => (input as HTMLInputElement).value);
  };
  const setMultiSelectValues = (doc: Document, selector: string, values: string[] | string | undefined | null) => {
    const container = doc.querySelector(selector);
    if (!container) return;
    const normalized = Array.isArray(values)
      ? values
      : typeof values === "string"
        ? values.split(",").map((entry) => entry.trim()).filter(Boolean)
        : [];
    const inputs = Array.from(container.querySelectorAll('input[type="checkbox"]')) as HTMLInputElement[];
    inputs.forEach((input) => {
      const shouldCheck = normalized.some((entry) => entry.toLowerCase() === input.value.trim().toLowerCase());
      input.checked = shouldCheck;
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
  };
  const setCheckboxGroupValues = (doc: Document, selectors: string[], values: string[] | string | undefined | null) => {
    const normalized = Array.isArray(values)
      ? values
      : typeof values === "string"
        ? values.split(",").map((entry) => entry.trim()).filter(Boolean)
        : [];
    selectors.forEach((selector) => {
      const input = doc.querySelector(selector) as HTMLInputElement | null;
      if (!input) return;
      const shouldCheck = normalized.some((entry) => entry.toLowerCase() === input.value.trim().toLowerCase() || entry.toLowerCase() === selector.replace("#", "").toLowerCase());
      input.checked = shouldCheck;
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
  };
  const setCheckboxPairs = (doc: Document, pairs: Array<[string, string]>, values: string[] | string | undefined | null) => {
    const normalized = Array.isArray(values)
      ? values
      : typeof values === "string"
        ? values.split(",").map((entry) => entry.trim()).filter(Boolean)
        : [];
    pairs.forEach(([selector, value]) => {
      const input = doc.querySelector(selector) as HTMLInputElement | null;
      if (!input) return;
      const shouldCheck = normalized.some((entry) => entry.toLowerCase() === value.trim().toLowerCase());
      input.checked = shouldCheck;
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
  };
  const setSelectByText = (select: HTMLSelectElement | null, desiredText: string) => {
    if (!select || !desiredText) return;
    const lowerDesired = desiredText.trim().toLowerCase();
    const option = Array.from(select.options).find((entry) => entry.textContent?.trim().toLowerCase() === lowerDesired || entry.value.trim().toLowerCase() === lowerDesired);
    if (option) {
      select.value = option.value;
      select.dispatchEvent(new Event("change", { bubbles: true }));
    }
  };
  const setValue = (doc: Document, selector: string, value: string) => {
    const element = doc.querySelector(selector) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null;
    if (!element || typeof value !== "string") return;
    element.value = value;
    element.dispatchEvent(new Event("input", { bubbles: true }));
    element.dispatchEvent(new Event("change", { bubbles: true }));
  };
  const setChecked = (doc: Document, selector: string, checked: boolean) => {
    const element = doc.querySelector(selector) as HTMLInputElement | null;
    if (!element) return;
    element.checked = checked;
    element.dispatchEvent(new Event("change", { bubbles: true }));
  };
  const hydrateOnboardingFrame = () => {
    const doc = getOnboardingDocument();
    if (!doc) return;
    const snapshot = inventoryPartnerOnboardingSnapshot ?? {};
    const snapshotString = (key: string, fallback = "") => {
      const value = snapshot[key];
      return typeof value === "string" ? value : fallback;
    };
    const snapshotArray = (key: string, fallback: string[] = []) => {
      const value = snapshot[key];
      return Array.isArray(value) ? value.map((entry) => String(entry).trim()).filter(Boolean) : fallback;
    };
    const snapshotBoolean = (key: string, fallback = false) => {
      const value = snapshot[key];
      return typeof value === "boolean" ? value : fallback;
    };
    const looksLikeUrl = (value: unknown) => typeof value === "string" && /:\/\//.test(value);
    const snapshotUrl = (key: string, fallback = "") => {
      const value = snapshot[key];
      return typeof value === "string" && looksLikeUrl(value) ? value : fallback;
    };

    const supportedRegions = snapshotArray("supportedRegions", inventoryPartnerCountry ? inventoryPartnerCountry.split(",").map((entry) => entry.trim()).filter(Boolean) : []);
    const datacenterRegions = snapshotArray("datacenterRegions");
    const billingSignals = snapshotArray("billingSignals");
    const dealTypesSupported = snapshotArray("dealTypesSupported");
    const creativeBehavioursSupported = snapshotArray("creativeBehavioursSupported");
    const privacySignals = snapshotArray("privacySignals");
    const inventoryEnvironments = snapshotArray("inventoryEnvironments", inventorySupplyChannels);
    const inventoryTypes = snapshotArray("inventoryTypes");
    const creativeFormats = snapshotArray("creativeFormats", inventoryFormats);

    setInputValue(doc, "#partnerName", snapshotString("partnerName", inventoryPartnerName));
    setInputValue(doc, "#legalEntityName", snapshotString("legalEntityName"));
    setInputValue(doc, "#accountManager", snapshotString("accountManager"));
    setInputValue(doc, "#businessEmail", snapshotString("businessEmail", inventoryPartnerEmail));
    setInputValue(doc, "#technicalEmail", snapshotString("technicalEmail", inventoryPartnerTechnicalEmail));
    setMultiSelectValues(doc, "#supportedRegions", supportedRegions);

    setSelectByText(doc.querySelector("#partnerType") as HTMLSelectElement | null, snapshotString("partnerType", inventoryPartnerType));
    setSelectByText(doc.querySelector("#billingModel") as HTMLSelectElement | null, snapshotString("billingModel", inventoryBillingModel));
    setSelectByText(doc.querySelector("#settlementCurrency") as HTMLSelectElement | null, snapshotString("settlementCurrency", inventoryCurrency));
    setSelectByText(doc.querySelector("#paymentTerms") as HTMLSelectElement | null, snapshotString("paymentTerms", inventoryPaymentTerms));
    setSelectByText(doc.querySelector("#reconciliationWindow") as HTMLSelectElement | null, snapshotString("reconciliationWindow", "T+30 days"));

    setCheckboxPairs(doc, [
      ["#envDesktopWeb", "Desktop Web"],
      ["#envMobileWeb", "Mobile Web"],
      ["#envMobileApp", "Mobile App"],
      ["#envCtv", "CTV"],
      ["#envOtt", "OTT"],
      ["#envDooh", "DOOH"],
      ["#envAudio", "Digital Audio"],
      ["#envRetailMedia", "Retail Media"],
      ["#envGaming", "Gaming"],
    ], inventoryEnvironments);
    setCheckboxPairs(doc, [
      ["#invDisplay", "Display"],
      ["#invVideo", "Video"],
      ["#invNative", "Native"],
      ["#invAudio", "Audio"],
      ["#invRichMedia", "Rich Media"],
      ["#invInterstitial", "Interstitial"],
      ["#invRewarded", "Rewarded"],
      ["#invSponsoredContent", "Sponsored Content"],
    ], inventoryTypes);
    setCheckboxPairs(doc, [
      ["#fmtBanner", "Banner"],
      ["#fmtRichMedia", "Rich Media"],
      ["#fmtNative", "Native"],
      ["#fmtNativeVideo", "Native Video"],
      ["#fmtVideoIn", "In-Stream Video"],
      ["#fmtVideoOut", "Out-Stream Video"],
      ["#fmtInterstitial", "Interstitial"],
      ["#fmtRewarded", "Rewarded Video"],
      ["#fmtAudio", "Audio"],
      ["#fmtCtvVideo", "CTV Video"],
      ["#fmtCtvAdPod", "CTV Ad Pod"],
      ["#fmtOttVideo", "OTT Video"],
      ["#fmtOttAdPod", "OTT Ad Pod"],
    ], creativeFormats);

    setSelectByText(doc.querySelector("#openRtbVersion") as HTMLSelectElement | null, snapshotString("openRtbVersion", inventoryProtocol));
    setInputValue(doc, "#seatId", snapshotString("seatId", inventorySeatId));
    setMultiSelectValues(doc, "#datacenterRegions", datacenterRegions);
    setInputValue(doc, "#qpsLimit", snapshotString("qpsLimit", inventoryQpsLimit));
    setInputValue(doc, "#dailyQpsLimit", snapshotString("dailyQpsLimit"));
    setInputValue(doc, "#timeoutLimit", snapshotString("timeoutLimit"));
    setMultiSelectValues(doc, "#billingSignals", billingSignals);
    setMultiSelectValues(doc, "#dealTypesSupported", dealTypesSupported);
    setMultiSelectValues(doc, "#creativeBehavioursSupported", creativeBehavioursSupported);
    setSelectByText(doc.querySelector("#schainStatus") as HTMLSelectElement | null, snapshotString("schainStatus", inventorySchain));
    setSelectByText(doc.querySelector("#brandSafetyStatus") as HTMLSelectElement | null, snapshotString("brandSafetyStatus", "Select"));
    setMultiSelectValues(doc, "#privacySignals", privacySignals);

    setInputValue(doc, "#adsTxtUrl", snapshotUrl("adsTxtUrl", looksLikeUrl(inventoryAdsTxt) ? inventoryAdsTxt : ""));
    setInputValue(doc, "#appAdsTxtUrl", snapshotUrl("appAdsTxtUrl", looksLikeUrl(inventoryAppAdsTxt) ? inventoryAppAdsTxt : ""));
    setInputValue(doc, "#sellersJsonUrl", snapshotUrl("sellersJsonUrl", looksLikeUrl(inventorySellersJson) ? inventorySellersJson : ""));
    setInputValue(doc, "#grossPlatformMargin", snapshotString("grossPlatformMargin"));
    setInputValue(doc, "#grossMinimumCpm", snapshotString("grossMinimumCpm"));
    setSelectByText(doc.querySelector("#grossTaxTreatment") as HTMLSelectElement | null, snapshotString("grossTaxTreatment", "Tax Exclusive"));
    setInputValue(doc, "#operationalNotes", snapshotString("operationalNotes"));
    const contractFileName = snapshotString("contractFileName");
    const contractFileNameEl = doc.querySelector("#contractFileName") as HTMLDivElement | null;
    const contractDeleteBtn = doc.querySelector("#contractDeleteBtn") as HTMLButtonElement | null;
    if (contractFileNameEl) {
      contractFileNameEl.textContent = contractFileName;
      contractFileNameEl.hidden = !contractFileName;
    }
    if (contractDeleteBtn) {
      contractDeleteBtn.hidden = !contractFileName;
    }
    const contractInput = doc.querySelector("#contractFileInput") as HTMLInputElement | null;
    if (contractInput) {
      contractInput.value = "";
    }
  };
  const extractOnboardingValues = () => {
    const doc = getOnboardingDocument();
    if (!doc) {
      return null;
    }
    const partnerTypeSelect = doc.querySelector("#partnerType") as HTMLSelectElement | null;
    const billingModelSelect = doc.querySelector("#billingModel") as HTMLSelectElement | null;
    const currencySelect = doc.querySelector("#settlementCurrency") as HTMLSelectElement | null;
    const paymentTermsSelect = doc.querySelector("#paymentTerms") as HTMLSelectElement | null;
    const reconciliationSelect = doc.querySelector("#reconciliationWindow") as HTMLSelectElement | null;
    const protocolSelect = doc.querySelector("#openRtbVersion") as HTMLSelectElement | null;
    const qpsInput = doc.querySelector("#qpsLimit") as HTMLInputElement | null;
    const dailyQpsInput = doc.querySelector("#dailyQpsLimit") as HTMLInputElement | null;
    const timeoutInput = doc.querySelector("#timeoutLimit") as HTMLInputElement | null;
    const marginInput = doc.querySelector('#billing-gross input[placeholder="e.g. 15"]') as HTMLInputElement | null;
    const grossPlatformMarginInput = doc.querySelector("#grossPlatformMargin") as HTMLInputElement | null;
    const grossMinimumCpmInput = doc.querySelector("#grossMinimumCpm") as HTMLInputElement | null;
    const grossTaxTreatmentSelect = doc.querySelector("#grossTaxTreatment") as HTMLSelectElement | null;
    const partnerNameInput = doc.querySelector("#partnerName") as HTMLInputElement | null;
    const legalEntityInput = doc.querySelector("#legalEntityName") as HTMLInputElement | null;
    const accountManagerInput = doc.querySelector("#accountManager") as HTMLInputElement | null;
    const businessEmailInput = doc.querySelector("#businessEmail") as HTMLInputElement | null;
    const partnerCodeInput = doc.querySelector("#partnerCode") as HTMLInputElement | null;
    const technicalEmailInput = doc.querySelector("#technicalEmail") as HTMLInputElement | null;
    const seatIdInput = doc.querySelector("#seatId") as HTMLInputElement | null;
    const operationalNotesInput = doc.querySelector("#operationalNotes") as HTMLTextAreaElement | null;
    const revenueShareBasisSelect = doc.querySelector("#revenueShareBasis") as HTMLSelectElement | null;
    const partnerSharePercentInput = doc.querySelector("#partnerSharePercent") as HTMLInputElement | null;
    const platformSharePercentInput = doc.querySelector("#platformSharePercent") as HTMLInputElement | null;
    const minimumGuaranteeInput = doc.querySelector("#minimumGuarantee") as HTMLInputElement | null;
    const revenueDeductionsInput = doc.querySelector("#revenueDeductions") as HTMLTextAreaElement | null;
    const supportedRegions = readMultiSelectValues(doc, "#supportedRegions");
    const datacenterRegions = readMultiSelectValues(doc, "#datacenterRegions");
    const billingSignals = readMultiSelectValues(doc, "#billingSignals");
    const dealTypesSupported = readMultiSelectValues(doc, "#dealTypesSupported");
    const creativeBehavioursSupported = readMultiSelectValues(doc, "#creativeBehavioursSupported");
    const privacySignals = readMultiSelectValues(doc, "#privacySignals");

    const inventoryEnvironments = [
      { selector: "#envDesktopWeb", label: "Desktop Web" },
      { selector: "#envMobileWeb", label: "Mobile Web" },
      { selector: "#envMobileApp", label: "Mobile App" },
      { selector: "#envCtv", label: "CTV" },
      { selector: "#envOtt", label: "OTT" },
      { selector: "#envDooh", label: "DOOH" },
      { selector: "#envAudio", label: "Digital Audio" },
      { selector: "#envRetailMedia", label: "Retail Media" },
      { selector: "#envGaming", label: "Gaming" },
    ];
    const inventoryTypes = [
      { selector: "#invDisplay", label: "Display" },
      { selector: "#invVideo", label: "Video" },
      { selector: "#invNative", label: "Native" },
      { selector: "#invAudio", label: "Audio" },
      { selector: "#invRichMedia", label: "Rich Media" },
      { selector: "#invInterstitial", label: "Interstitial" },
      { selector: "#invRewarded", label: "Rewarded" },
      { selector: "#invSponsoredContent", label: "Sponsored Content" },
    ];
    const creativeFormats = [
      { selector: "#fmtBanner", label: "Banner" },
      { selector: "#fmtRichMedia", label: "Rich Media" },
      { selector: "#fmtNative", label: "Native" },
      { selector: "#fmtNativeVideo", label: "Native Video" },
      { selector: "#fmtVideoIn", label: "In-Stream Video" },
      { selector: "#fmtVideoOut", label: "Out-Stream Video" },
      { selector: "#fmtInterstitial", label: "Interstitial" },
      { selector: "#fmtRewarded", label: "Rewarded Video" },
      { selector: "#fmtAudio", label: "Audio" },
      { selector: "#fmtCtvVideo", label: "CTV Video" },
      { selector: "#fmtCtvAdPod", label: "CTV Ad Pod" },
      { selector: "#fmtOttVideo", label: "OTT Video" },
      { selector: "#fmtOttAdPod", label: "OTT Ad Pod" },
    ];
    const getChecked = (entry: { selector: string }) => Boolean((doc.querySelector(entry.selector) as HTMLInputElement | null)?.checked);
    const complianceSelects = {
      schain: doc.querySelector("#schainStatus") as HTMLSelectElement | null,
      brandSafety: doc.querySelector("#brandSafetyStatus") as HTMLSelectElement | null,
    };
    const adsTxtUrl = readInputValue(doc, "#adsTxtUrl");
    const appAdsTxtUrl = readInputValue(doc, "#appAdsTxtUrl");
    const sellersJsonUrl = readInputValue(doc, "#sellersJsonUrl");
    return {
      partnerType: readSelectedText(partnerTypeSelect),
      billingModel: readSelectedText(billingModelSelect),
      currency: readSelectedText(currencySelect),
      paymentTerms: readSelectedText(paymentTermsSelect),
      reconciliationWindow: readSelectedText(reconciliationSelect),
      protocol: readSelectedText(protocolSelect),
      qps: qpsInput?.value.trim() || "0",
      dailyQpsLimit: dailyQpsInput?.value.trim() || "",
      timeoutLimit: timeoutInput?.value.trim() || "",
      name: partnerNameInput?.value.trim() || inventoryPartnerName.trim() || "Untitled Partner",
      partnerName: partnerNameInput?.value.trim() || inventoryPartnerName.trim() || "",
      legalEntityName: legalEntityInput?.value.trim() || "",
      accountManager: accountManagerInput?.value.trim() || "",
      partnerCode: partnerCodeInput?.value.trim() || inventoryPartnerCode.trim() || "",
      businessEmail: businessEmailInput?.value.trim() || inventoryPartnerEmail.trim() || "",
      country: supportedRegions.length ? supportedRegions.join(", ") : inventoryPartnerCountry || "Select",
      supportedRegions,
      seatId: seatIdInput?.value.trim() || "",
      endpointUrl: "",
      technicalEmail: technicalEmailInput?.value.trim() || "",
      margin: marginInput?.value.trim() || inventoryMargin || "0",
      revenueShareBasis: readSelectedText(revenueShareBasisSelect),
      partnerSharePercent: partnerSharePercentInput?.value.trim() || "",
      platformSharePercent: platformSharePercentInput?.value.trim() || "",
      minimumGuarantee: minimumGuaranteeInput?.value.trim() || "",
      revenueDeductions: revenueDeductionsInput?.value.trim() || "",
      grossPlatformMargin: grossPlatformMarginInput?.value.trim() || "",
      grossMinimumCpm: grossMinimumCpmInput?.value.trim() || "",
      grossTaxTreatment: readSelectedText(grossTaxTreatmentSelect),
      inventoryEnvironments: inventoryEnvironments.filter(getChecked).map((entry) => entry.label),
      inventoryTypes: inventoryTypes.filter(getChecked).map((entry) => entry.label),
      creativeFormats: creativeFormats.filter(getChecked).map((entry) => entry.label),
      supplyChannels: inventoryEnvironments.filter(getChecked).map((entry) => entry.label).join(", "),
      formats: creativeFormats.filter(getChecked).map((entry) => entry.label).join(", "),
      adsTxt: adsTxtUrl,
      appAdsTxt: appAdsTxtUrl,
      sellersJson: sellersJsonUrl,
      supplyChain: readSelectedText(complianceSelects.schain),
      schainStatus: readSelectedText(complianceSelects.schain),
      brandSafetyStatus: readSelectedText(complianceSelects.brandSafety),
      datacenterRegions,
      billingSignals,
      dealTypesSupported,
      creativeBehavioursSupported,
      privacySignals,
      adsTxtUrl,
      appAdsTxtUrl,
      sellersJsonUrl,
      operationalNotes: operationalNotesInput?.value.trim() || "",
      contractFileName: readElementText(doc, "#contractFileName"),
    };
  };

  useEffect(() => {
    if (inventoryPartnerModalOpen) {
      hydrateOnboardingFrame();
    }
  }, [inventoryPartnerModalOpen, inventoryPartnerEditingId, inventoryPartnerOnboardingSnapshot]);

  return (
    <div className="mx-auto w-full max-w-[1560px] space-y-5 px-6 md:px-10">
      {inventoryPartnerToast ? (
        <div className="w-full max-w-[520px] rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-[14px] text-blue-800 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <span>{inventoryPartnerToast}</span>
            <button onClick={() => setInventoryPartnerToast(null)} className="text-blue-500 transition hover:text-blue-700"><X className="h-4 w-4" /></button>
          </div>
        </div>
      ) : null}

      <div className="rounded-[18px] border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <Button className="h-10 rounded-xl px-4 text-[14px]" onClick={() => { setInventoryPartnerEditingId(null); resetWizard(); setInventoryPartnerModalOpen(true); }}>
              <Plus className="mr-2 h-4 w-4" />
              Add Partner
            </Button>
            <div className="text-[14px] font-semibold text-slate-900">{totalPartnersCount} Partners</div>
            <div className="inline-flex h-9 items-center rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-[13px] font-semibold text-emerald-700">{activePartnersCount} Active</div>
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-3 md:flex-row md:items-center md:justify-end">
            <label className="relative min-w-0 w-full md:max-w-[250px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={inventoryPartnerSearch} onChange={(e) => setInventoryPartnerSearch(e.target.value)} placeholder="Search by partner name, domain or ID" className="h-10 w-full rounded-xl border border-slate-200 pl-10 pr-4 text-[15px] text-slate-700 outline-none transition focus:border-blue-400 placeholder:text-[15px] placeholder:text-slate-500" />
            </label>
            <select value={inventoryPartnerTypeFilter} onChange={(e) => setInventoryPartnerTypeFilter(e.target.value)} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-[15px] text-slate-700 outline-none transition focus:border-blue-400 md:w-[170px]">
              <option>All partners</option><option>SSP</option><option>Ad Exchange</option><option>Publisher Direct</option><option>Reseller</option><option>Ad Network</option><option>CTV Platform</option><option>OTT Platform</option><option>OEM</option>
            </select>
            <select value={inventoryPartnerStatusFilter} onChange={(e) => setInventoryPartnerStatusFilter(e.target.value)} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-[15px] text-slate-700 outline-none transition focus:border-blue-400 md:w-[150px]">
              <option>All status</option><option>Active</option><option>Pause</option><option>Delete</option>
            </select>
            <Button variant="secondary" className="h-10 min-w-[122px] rounded-xl px-4 text-[14px] font-normal whitespace-nowrap text-slate-600" onClick={exportInventoryCsv}>Export CSV</Button>
            <div ref={inventoryPartnerMetricsRef} className="relative">
              <button onClick={() => setInventoryPartnerMetricsOpen((v) => !v)} className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-[14px] font-normal text-slate-600 transition hover:bg-slate-50">
                <ListFilter className="h-4 w-4 text-slate-400" /> Columns
              </button>
              {inventoryPartnerMetricsOpen ? (
                <div className="absolute right-0 z-20 mt-2 w-[280px] rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
                  <div className="mb-2 text-[12px] text-slate-500">Max 12 columns visible</div>
                  <div className="mb-2">
                    <input type="text" value={inventoryPartnerColumnSearch} onChange={(e) => setInventoryPartnerColumnSearch(e.target.value)} placeholder="Search columns" className="h-9 w-full rounded-lg border border-slate-200 px-3 text-[14px] text-slate-700 outline-none placeholder:text-slate-400 focus:border-blue-400" />
                  </div>
                  <div className="max-h-56 overflow-y-auto pr-1">
                    {metricOptions.filter(({ label }) => label.toLowerCase().includes(inventoryPartnerColumnSearch.trim().toLowerCase())).map(({ key, label }) => (
                      <label key={key} className="flex items-center gap-2 py-1 text-[15px] text-slate-700">
                        <input type="checkbox" checked={inventoryPartnerVisibleColumns.includes(key)} disabled={fixedTrailColumns.includes(key)} onChange={() => handleInventoryColumnToggle(key)} />
                        {label}
                      </label>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <Card className="overflow-hidden rounded-[18px] border border-slate-200">
        {inventoryPartnerSelection.length ? (
          <div className="flex items-center justify-between border-b border-slate-200 bg-blue-50/60 px-4 py-2.5">
            <div className="text-[13px] font-medium text-blue-900">{inventoryPartnerSelection.length} selected</div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => applyInventoryPartnerBulkAction("pause")} className="inline-flex h-8 items-center rounded-lg border border-amber-200 bg-amber-50 px-3 text-[12px] font-semibold text-amber-700 transition hover:bg-amber-100">Pause</button>
              <button type="button" onClick={() => applyInventoryPartnerBulkAction("active")} className="inline-flex h-8 items-center rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-[12px] font-semibold text-emerald-700 transition hover:bg-emerald-100">Activate</button>
              <button type="button" onClick={() => applyInventoryPartnerBulkAction("delete")} className="inline-flex h-8 items-center rounded-lg border border-red-200 bg-red-50 px-3 text-[12px] font-semibold text-red-700 transition hover:bg-red-100">Delete</button>
              <button type="button" onClick={() => setInventoryPartnerSelection([])} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50"><X className="h-4 w-4" /></button>
            </div>
          </div>
        ) : null}
        <div className="overflow-x-auto">
          <div className="grid min-w-[1200px] gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 text-[15px] font-semibold text-slate-500" style={{ gridTemplateColumns: `40px ${inventoryGridTemplate}` }}>
            <div className="flex items-center">
              <input type="checkbox" aria-label="Select all inventory partners on current page" checked={paginatedInventoryRows.length > 0 && paginatedInventoryRows.every((row) => inventoryPartnerSelection.includes(row.id))} onChange={toggleSelectAllInventoryPartnersOnPage} className="h-5 w-5 rounded border-slate-300 text-blue-600" />
            </div>
            {activeColumnConfigs.map((column) => <div key={`head-${column.key}`}>{column.key !== "view" && column.key !== "actions" ? renderInventorySortHeader(column.label, column.key) : <span>{column.label}</span>}</div>)}
          </div>
          {paginatedInventoryRows.map((row) => (
            <div key={row.id} className={["grid min-w-[1200px] items-center gap-3 border-b border-slate-100 px-4 py-3 text-[14px] text-slate-700 transition last:border-b-0 hover:bg-[#edf2ff]", inventoryPartnerSelection.includes(row.id) ? "bg-blue-50/70" : "bg-white"].join(" ")} style={{ gridTemplateColumns: `40px ${inventoryGridTemplate}` }}>
              <div className="flex items-center">
                <input type="checkbox" checked={inventoryPartnerSelection.includes(row.id)} onChange={() => toggleInventoryPartnerSelection(row.id)} className="h-5 w-5 rounded border-slate-300 text-blue-600" />
              </div>
              {activeColumnConfigs.map((column) => <div key={`${row.id}-${column.key}`}>{renderInventoryCell(row, column.key)}</div>)}
            </div>
          ))}
        </div>
      </Card>

      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 md:flex-row md:items-center md:justify-between">
        <div className="text-[14px] text-slate-600">{filteredRows.length ? `Showing ${(normalizedInventoryPage - 1) * inventoryPartnerPageSize + 1}-${Math.min(normalizedInventoryPage * inventoryPartnerPageSize, filteredRows.length)} of ${filteredRows.length} partners` : "Showing 0 partners"}</div>
        <div className="flex items-center gap-2">
          <select value={inventoryPartnerPageSize} onChange={(e) => { setInventoryPartnerPageSize(Number(e.target.value)); setInventoryPartnerPage(1); }} className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-[14px] text-slate-700">
            <option value={5}>5 / page</option><option value={10}>10 / page</option><option value={20}>20 / page</option>
          </select>
          <button type="button" onClick={() => setInventoryPartnerPage((p) => Math.max(1, p - 1))} disabled={normalizedInventoryPage === 1} className="h-9 rounded-lg border border-slate-200 px-3 text-[14px] text-slate-700 disabled:cursor-not-allowed disabled:opacity-50">Prev</button>
          <span className="px-2 text-[14px] text-slate-600">{normalizedInventoryPage} / {inventoryTotalPages}</span>
          <button type="button" onClick={() => setInventoryPartnerPage((p) => Math.min(inventoryTotalPages, p + 1))} disabled={normalizedInventoryPage === inventoryTotalPages} className="h-9 rounded-lg border border-slate-200 px-3 text-[14px] text-slate-700 disabled:cursor-not-allowed disabled:opacity-50">Next</button>
        </div>
      </div>

      {inventoryPartnerActionIntent ? (
        <div className="fixed inset-0 z-[88] flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <h3 className="text-[20px] font-semibold tracking-tight text-slate-950">Confirm Action</h3>
            <p className="mt-2 text-[14px] leading-relaxed text-slate-600">{inventoryPartnerActionIntent.action === "delete" ? `Delete ${inventoryPartnerActionIntent.partnerNames[0]}? This cannot be undone.` : inventoryPartnerActionIntent.action === "pause" ? `Pause ${inventoryPartnerActionIntent.partnerNames[0]}?` : `Activate ${inventoryPartnerActionIntent.partnerNames[0]}?`}</p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button type="button" onClick={() => setInventoryPartnerActionIntent(null)} className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-4 text-[13px] font-medium text-slate-700 transition hover:bg-slate-50">Cancel</button>
              <button type="button" onClick={confirmInventoryPartnerAction} className={["inline-flex h-9 items-center rounded-lg px-4 text-[13px] font-semibold text-white transition", inventoryPartnerActionIntent.action === "delete" ? "bg-red-600 hover:bg-red-700" : inventoryPartnerActionIntent.action === "pause" ? "bg-amber-600 hover:bg-amber-700" : "bg-emerald-600 hover:bg-emerald-700"].join(" ")}>{inventoryPartnerActionIntent.action === "delete" ? "Delete" : inventoryPartnerActionIntent.action === "pause" ? "Pause" : "Activate"}</button>
            </div>
          </div>
        </div>
      ) : null}

      {inventoryPartnerModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-sm">
          <div className="w-full max-w-[1200px] overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.22)]">
            <div className="max-h-[78vh] overflow-hidden">
              <iframe
                title="Inventory Partner Onboarding"
                src={onboardingHtmlUrl}
                ref={onboardingFrameRef}
                onLoad={hydrateOnboardingFrame}
                className="h-[78vh] w-full border-0 bg-white"
              />
            </div>
            <div className="flex items-center justify-end gap-3 border-t border-slate-100 px-6 py-4">
              <Button variant="secondary" className="h-10 rounded-xl !border-red-200 !bg-red-50 px-4 !text-slate-700 hover:!border-red-300 hover:!bg-red-100 hover:!text-slate-800" onClick={() => { resetWizard(); setInventoryPartnerModalOpen(false); }}>Abort</Button>
              <Button className="h-10 rounded-xl px-4" onClick={() => {
                const extracted = extractOnboardingValues();
                if (!extracted?.name.trim()) return;
                const onboardingSnapshot = {
                  partnerName: extracted.partnerName ?? extracted.name ?? "",
                  legalEntityName: extracted.legalEntityName ?? "",
                  accountManager: extracted.accountManager ?? "",
                  businessEmail: extracted.businessEmail ?? "",
                  supportedRegions: extracted.supportedRegions ?? [],
                  partnerType: extracted.partnerType ?? "",
                  billingModel: extracted.billingModel ?? "",
                  settlementCurrency: extracted.currency ?? "",
                  paymentTerms: extracted.paymentTerms ?? "",
                  reconciliationWindow: extracted.reconciliationWindow ?? "",
                  openRtbVersion: extracted.protocol ?? "",
                  seatId: extracted.seatId ?? "",
                  qpsLimit: extracted.qps ?? "",
                  dailyQpsLimit: extracted.dailyQpsLimit ?? "",
                  timeoutLimit: extracted.timeoutLimit ?? "",
                  revenueShareBasis: extracted.revenueShareBasis ?? "",
                  partnerSharePercent: extracted.partnerSharePercent ?? "",
                  platformSharePercent: extracted.platformSharePercent ?? "",
                  minimumGuarantee: extracted.minimumGuarantee ?? "",
                  revenueDeductions: extracted.revenueDeductions ?? "",
                  grossPlatformMargin: extracted.grossPlatformMargin ?? "",
                  grossMinimumCpm: extracted.grossMinimumCpm ?? "",
                  grossTaxTreatment: extracted.grossTaxTreatment ?? "",
                  inventoryEnvironments: extracted.inventoryEnvironments ?? [],
                  inventoryTypes: extracted.inventoryTypes ?? [],
                  creativeFormats: extracted.creativeFormats ?? [],
                  billingSignals: extracted.billingSignals ?? [],
                  dealTypesSupported: extracted.dealTypesSupported ?? [],
                  creativeBehavioursSupported: extracted.creativeBehavioursSupported ?? [],
                  schainStatus: extracted.schainStatus ?? "Select",
                  brandSafetyStatus: extracted.brandSafetyStatus ?? "Select",
                  privacySignals: extracted.privacySignals ?? [],
                  adsTxtUrl: extracted.adsTxtUrl ?? "",
                  appAdsTxtUrl: extracted.appAdsTxtUrl ?? "",
                  sellersJsonUrl: extracted.sellersJsonUrl ?? "",
                  operationalNotes: extracted.operationalNotes ?? "",
                  contractFileName: extracted.contractFileName ?? "",
                };
                const payload = {
                  name: extracted.name.trim(),
                  domain: inventoryPartnerDomain.trim() || extracted.businessEmail.split("@")[1] || "-",
                  type: extracted.partnerType || inventoryPartnerType || "SSP",
                  contact: inventoryPartnerContact.trim() || "-",
                  email: extracted.businessEmail || inventoryPartnerEmail.trim() || "-",
                  status: inventoryPartnerStatus === "Submitted" ? "Pause" as const : "Active" as const,
                  protocol: extracted.protocol || inventoryProtocol,
                  qps: extracted.qps || inventoryQpsLimit || "0",
                  partnerCode: extracted.partnerCode || inventoryPartnerCode,
                  businessEmail: extracted.businessEmail || inventoryPartnerEmail,
                  technicalEmail: extracted.technicalEmail || inventoryPartnerTechnicalEmail || "",
                  country: extracted.country || inventoryPartnerCountry,
                  billingModel: extracted.billingModel || inventoryBillingModel,
                  currency: extracted.currency || inventoryCurrency,
                  paymentTerms: extracted.paymentTerms || inventoryPaymentTerms,
                  margin: extracted.margin || inventoryMargin || "0",
                  nurlSupport: inventoryNurlSupport,
                  burlSupport: inventoryBurlSupport,
                  admTracking: inventoryAdmTracking,
                  supplyChannels: extracted.supplyChannels || inventorySupplyChannels.join(", "),
                  formats: extracted.formats || inventoryFormats.join(", "),
                  adsTxt: extracted.adsTxt || "",
                  appAdsTxt: extracted.appAdsTxt || "",
                  sellersJson: extracted.sellersJson || "",
                  supplyChain: extracted.supplyChain || inventorySchain,
                  onboardingSnapshot,
                };
                setInventoryPartners((current: any[]) => {
                  if (inventoryPartnerEditingId) {
                    return current.map((item) => item.id === inventoryPartnerEditingId ? { ...item, ...payload } : item);
                  }
                  const nextId = Math.max(1000, ...current.map((item) => Number(String(item.id).replace(/^IP-/, "")) || 0)) + 1;
                  return [{ id: `IP-${nextId}`, campaigns: 0, ...payload }, ...current];
                });
                setInventoryPartnerEditingId(null);
                setInventoryPartnerModalOpen(false);
                resetWizard();
              }}>Save Partner</Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
