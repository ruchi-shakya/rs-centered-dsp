import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Plus, Search, Trash2, Upload, X } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  SearchableSelect,
  type SearchableSelectOption,
} from "../../components/ui/primitives";
import CoreSetupStep from "./builder/CoreSetupStep";
import CoreDeliveryStep from "./builder/CoreDeliveryStep";
import CreativesStep from "./builder/CreativesStep";
import PreviewStep from "./builder/PreviewStep";
import TargetingDeliveryStep from "./builder/TargetingDeliveryStep";
import TargetingSetupStep from "./builder/TargetingSetupStep";

type CampaignListStatus = "Active" | "Paused" | "Draft" | "Completed";
type CampaignPacingState = "On track" | "Behind" | "Ahead";

type CampaignListRow = {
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

type AdvertiserOption = {
  id: string;
  name: string;
  domain: string;
  category: string;
  currency: string;
  status: string;
};

type CampaignBuilderProps = {
  advertisers: AdvertiserOption[];
  creativeRows?: Array<{
    id: string;
    advertiser: string;
    name: string;
    dimension: string;
    type: string;
    previewUrl?: string;
    tag?: string;
    domain?: string;
    thumbLabel?: string;
    thumbTone?: string;
  }>;
  insertionOrders: Array<{
    id: string;
    advertiser: string;
    name: string;
    startDate: string;
    endDate: string;
    totalBudget: number;
    dailyBudget: number;
  }>;
  initialCampaign?: CampaignListRow | null;
  nextCampaignId: string;
  onCancel: () => void;
  onSave: (campaign: CampaignListRow, message: string, snapshot: CampaignBuilderSnapshot) => void;
  initialSnapshot?: CampaignBuilderSnapshot | null;
  onCreateIo?: (io: { id: string; name: string; advertiser: string; startDate: string; endDate: string; totalBudget: number; dailyBudget: number }) => void;
  globalAdvertiser?: string;
  lockAdvertiser?: boolean;
  supplyPartnerOptions?: string[];
};

type BuilderStep = "core" | "targeting" | "optimization" | "creatives" | "preview";
type BiddingStrategy = "" | "smartCPM" | "CPM" | "CPC" | "CPA" | "CPCV";
type PixelType = "URL" | "JS";
type PixelLabel = "Impression Pixel" | "Click Pixel";
type RuleAction = "include" | "exclude" | "na";
type HyperlocalMode = "text" | "coordinates";

type PixelRow = {
  id: string;
  label: PixelLabel;
  type: PixelType;
  value: string;
};

type HyperlocalEntry = {
  id: string;
  label: string;
  radius: string;
  latitude?: string;
  longitude?: string;
};

type DeviceBrandConfig = {
  models: string[];
  pricing: string;
};

type BuilderForm = {
  advertiser: string;
  insertionOrderId: string;
  campaignName: string;
  campaignTag: string;
  startDate: string;
  endDate: string;
  timezone: string;
  biddingStrategy: BiddingStrategy;
  pricingBidValues: Record<Exclude<BiddingStrategy, "">, string>;
  totalBudget: string;
  dailyBudget: string;
  impressionTotalCap: string;
  impressionDailyCap: string;
  pacing: "" | "ASAP" | "Even";
  frequencyCapMode: "system" | "custom";
  frequencyCapHourEnabled: boolean;
  frequencyCapHourCount: string;
  frequencyCapDayEnabled: boolean;
  frequencyCapDayCount: string;
  frequencyCapWeekEnabled: boolean;
  frequencyCapWeekCount: string;
  frequencyCapLifetimeEnabled: boolean;
  frequencyCapLifetimeCount: string;
  scheduleMode: "24/7" | "Custom";
  selectedDays: string[];
  dayParting: string[];
  hourlySchedule: string[];
  sspMode: "" | "system" | "custom";
  selectedSsps: string[];
  supplyPartnerBudgets: Record<string, string>;
  dealMappings: Array<{ id: string; exchange: string; dealType: string; dealId: string; dealFloorPrice: string }>;
  platformTargeting: string[];
  creativeTypes: string[];
  mediums: string[];
  videoDeliveryPosition: string[];
  videoDeliveryPlacement: string[];
  videoDeliveryRewardType: string[];
  videoDeliverySkippability: string[];
  videoDeliveryPlayback: string[];
  osSelectionModes: Record<string, boolean>;
  osSelections: Record<string, string[]>;
  deviceBrandMode: "system" | "custom";
  deviceBrands: string[];
  pendingDeviceBrand: string;
  deviceBrandConfigs: Record<string, DeviceBrandConfig>;
  deviceModels: string;
  connections: string[];
  browsers: string[];
  adPositions: string[];
  carrierWhitelist: string[];
  carrierBlacklist: string[];
  iabWhitelist: string[];
  iabBlacklist: string[];
  languageWhitelist: string[];
  languageBlacklist: string[];
  locationWhitelist: string[];
  locationBlacklist: string[];
  hyperlocalMode: HyperlocalMode;
  hyperlocalEntries: HyperlocalEntry[];
  segmentations: string[];
  pixels: PixelRow[];
  listActions: Record<string, RuleAction>;
  audienceActions: Record<string, RuleAction>;
  cohortActions: Record<string, RuleAction>;
  selectedCreativeIds: string[];
};

type BuilderErrors = Partial<Record<"advertiser" | "insertionOrderId" | "campaignName" | "startDate" | "endDate" | "pricingBidValue" | "totalBudget" | "dailyBudget" | "impressionTotalCap" | "impressionDailyCap" | "sspDailyBudget", string>>;
export type CampaignBuilderSnapshot = {
  form: BuilderForm;
  targetEntryModes: Record<string, "whitelist" | "blacklist">;
  uploadedTargetFiles: Record<string, { name: string; csvText: string }>;
};

type CreativeLibraryRow = {
  id: string;
  advertiser: string;
  name: string;
  tag: string;
  dimension: string;
  domain: string;
  type: string;
  thumbLabel: string;
  thumbTone: string;
  previewUrl?: string;
};

type CreativeInventoryRow = CreativeLibraryRow & {
  tag?: string;
  domain?: string;
  thumbLabel?: string;
  thumbTone?: string;
};

type ListLibraryRow = {
  id: string;
  name: string;
  type: string;
};

type AudienceLibraryRow = {
  id: string;
  name: string;
  source: string;
  reach: string;
};

const steps: Array<{ key: BuilderStep; label: string; index: number }> = [
  { key: "core", label: "Core Settings", index: 1 },
  { key: "targeting", label: "Targeting", index: 2 },
  { key: "optimization", label: "Optimization", index: 3 },
  { key: "creatives", label: "Creatives", index: 4 },
  { key: "preview", label: "Preview", index: 5 },
];

const CAMPAIGN_BUILDER_STEP_STORAGE_KEY = "dsp_campaign_builder_step_v1";

function readStoredCampaignBuilderStep(): BuilderStep {
  if (typeof window === "undefined") return "core";
  const stored = window.sessionStorage.getItem(CAMPAIGN_BUILDER_STEP_STORAGE_KEY);
  return stored === "core" || stored === "targeting" || stored === "optimization" || stored === "creatives" || stored === "preview" ? stored : "core";
}

const builderIoCatalog = [
  { id: "IO-CMP-1001", advertiser: "TrendCart", name: "Q3 Retail Growth", budget: 125000, dailyBudget: 1800, startDate: "2026-05-15", endDate: "2026-09-30" },
  { id: "IO-CMP-1002", advertiser: "TrendCart", name: "Holiday Promo Burst", budget: 98000, dailyBudget: 1450, startDate: "2026-08-01", endDate: "2026-11-15" },
  { id: "IO-CMP-1003", advertiser: "FinPeak", name: "Finance Lead Engine", budget: 142000, dailyBudget: 1900, startDate: "2026-05-20", endDate: "2026-10-31" },
  { id: "IO-CMP-1004", advertiser: "FinPeak", name: "Card Upgrade Funnel", budget: 88000, dailyBudget: 1200, startDate: "2026-06-01", endDate: "2026-09-15" },
  { id: "IO-CMP-1005", advertiser: "WanderMiles", name: "Summer City Breaks", budget: 119000, dailyBudget: 1650, startDate: "2026-05-10", endDate: "2026-08-31" },
  { id: "IO-CMP-1006", advertiser: "WanderMiles", name: "CTV Inspiration Reach", budget: 76000, dailyBudget: 980, startDate: "2026-06-08", endDate: "2026-10-10" },
  { id: "IO-CMP-1007", advertiser: "Nimbus Drive", name: "EV App Install Sprint", budget: 134000, dailyBudget: 2100, startDate: "2026-05-18", endDate: "2026-09-05" },
  { id: "IO-CMP-1008", advertiser: "Helio Stream", name: "Premium CTV Reach", budget: 91000, dailyBudget: 1300, startDate: "2026-05-25", endDate: "2026-08-22" },
];

const platformOptions = ["Desktop", "Tablet", "Mobile", "CTV", "DOOH"];
const creativeTypeOptions = ["Banner", "Native", "Video", "Audio"];
const mediumOptions = ["Web", "App"];
const deviceBrandOptions = [
  "Apple",
  "Samsung",
  "Google",
  "OnePlus",
  "Xiaomi",
  "Sony",
  "Motorola",
  "Huawei",
  "Oppo",
  "Vivo",
  "Realme",
  "Honor",
  "Asus",
  "Nothing",
  "Nokia",
  "Lenovo",
  "Roku",
  "Vizio",
  "LG",
  "Amazon Fire TV",
  "Apple TV",
  "Google TV",
  "Hisense",
  "Philips",
];
const devicePricingOptions = ["Budget Devices", "Mid-Range Devices", "Upper Mid Devices", "Premium Devices", "Flagship Devices"];
const deviceBrandModelLibrary: Record<string, string[]> = {
  Apple: ["iPhone 11","iPhone 11 Pro","iPhone 11 Pro Max","iPhone 12","iPhone 12 Mini","iPhone 12 Pro","iPhone 12 Pro Max","iPhone 13","iPhone 13 Mini","iPhone 13 Pro","iPhone 13 Pro Max","iPhone 14","iPhone 14 Plus","iPhone 14 Pro","iPhone 14 Pro Max","iPhone 15","iPhone 15 Plus","iPhone 15 Pro","iPhone 15 Pro Max","iPhone 16","iPhone 16 Plus","iPhone 16 Pro","iPhone 16 Pro Max","iPad Air","iPad Pro","iPad Mini"],
  Samsung: ["Galaxy A03","Galaxy A04","Galaxy A05","Galaxy A06","Galaxy A13","Galaxy A14","Galaxy A15","Galaxy A24","Galaxy A34","Galaxy A54","Galaxy S21","Galaxy S22","Galaxy S23","Galaxy S24","Galaxy Z Flip5","Galaxy Z Fold5"],
  Google: ["Pixel 4","Pixel 4a","Pixel 5","Pixel 5a","Pixel 6","Pixel 6a","Pixel 6 Pro","Pixel 7","Pixel 7a","Pixel 7 Pro","Pixel 8","Pixel 8a","Pixel 8 Pro","Pixel 9","Pixel 9 Pro","Pixel 9 Pro XL","Pixel Fold","Pixel Tablet"],
  OnePlus: ["OnePlus Nord","OnePlus Nord CE","OnePlus Nord CE 2","OnePlus Nord CE 3","OnePlus Nord 2","OnePlus Nord 2T","OnePlus Nord 3","OnePlus 8","OnePlus 8T","OnePlus 8 Pro","OnePlus 9","OnePlus 9 Pro","OnePlus 10","OnePlus 10 Pro","OnePlus 10T","OnePlus 11","OnePlus 12","OnePlus 12R"],
  Xiaomi: ["Redmi 9","Redmi 10","Redmi 12","Redmi Note 10","Redmi Note 11","Redmi Note 12","Redmi Note 13","Redmi Note 13 Pro","Mi 10","Mi 11","Mi 11X","Xiaomi 12","Xiaomi 12T","Xiaomi 13","Xiaomi 13T","Xiaomi 14","POCO X4","POCO X5","POCO F4","POCO F5"],
  Sony: ["Xperia 1 III","Xperia 1 IV","Xperia 1 V","Xperia 5 III","Xperia 5 IV","Xperia 5 V","Xperia 10 IV","Xperia 10 V","Xperia Pro-I"],
  Motorola: ["Moto G13","Moto G23","Moto G53","Moto G54","Moto G73","Moto G84","Moto Edge 40","Moto Edge 40 Pro","Moto Edge 50","Moto Edge 50 Pro","Moto Razr 40","Moto Razr 40 Ultra","Moto Razr (2024)","Moto Razr+ (2024)","Moto E13","Moto E14"],
  Huawei: ["P30","P30 Pro","P40","P40 Pro","P50","P50 Pro","P60","P60 Pro","Mate 30","Mate 40","Mate 50","Mate 50 Pro","Mate 60","Mate 60 Pro","Nova 9","Nova 10","Nova 11"],
  Oppo: ["Reno8","Reno9","Reno10","Reno10 Pro","Reno11","A17","A57","A78","A98","Find X5","Find X6","Find X7","Find N2","Find N3","F21 Pro","F23"],
  Vivo: ["V27","V29","V30","Y17s","Y36","Y100","X90","X100","X Fold3","X Flip"],
  Realme: ["Realme 10","Realme 11","Realme 12","Realme 12 Pro","GT Neo5","GT Neo6","GT3","Narzo 60","Narzo 70","C55","C67","C75","9 Pro","9 Pro+","10 Pro","11 Pro"],
  Honor: ["Honor 70","Honor 80","Honor 90","Honor 90 Lite","Honor 100","Honor Magic5","Honor Magic5 Pro","Honor Magic6","Honor X8b","Honor X9b","Honor Play 8T"],
  Asus: ["ROG Phone 7","ROG Phone 8","ROG Phone 8 Pro","Zenfone 9","Zenfone 10","Zenfone 11 Ultra"],
  Nothing: ["Phone (1)","Phone (2)","Phone (2a)","Phone (2a) Plus","Phone (3a)"],
  Nokia: ["Nokia C32","Nokia G22","Nokia G42","Nokia X30","Nokia XR21","Nokia 8210 4G","Nokia 110"],
  Lenovo: ["Tab M10","Tab M11","Tab P11","Tab P12","Legion Y700","Legion Y900","K14 Plus"],
  Roku: [],
  Vizio: [],
  LG: [],
  "Amazon Fire TV": [],
  "Apple TV": [],
  "Google TV": [],
  Hisense: [],
  Philips: [],
};
const connectionOptions = ["WiFi", "Data", "Ethernet"];
const browserOptions = ["Chrome", "Safari", "Firefox", "Edge", "Opera", "Samsung Internet", "Unknown"];
const adPositionOptions = ["AboveFold", "BelowFold", "Header", "Footer", "Sidebar", "Fullscreen", "Unknown"];
const segmentationOptions = ["High Intent", "Cart Abandoners", "Loyalty Members", "Lookalike 3%", "In-market Auto", "Frequent Travelers"];
const dayOptions = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const hourOptions = ["00:00-06:00", "06:00-12:00", "12:00-18:00", "18:00-24:00"];
const schedulingDayOptions = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const schedulingHourOptions = Array.from({ length: 24 }, (_, index) => `${`${index}`.padStart(2, "0")}:00`);
const defaultExchangeOptions = ["PubMatic", "OpenX", "Magnite", "Xandr"];
const desktopMobileTabletPlatforms = ["Desktop", "Mobile", "Tablet"];
const osGroupByName: Record<string, "mobile" | "desktop" | "ctv" | "other"> = {
  Android: "mobile",
  iOS: "mobile",
  iPadOS: "mobile",
  KaiOS: "mobile",
  HarmonyOS: "mobile",
  "Windows Phone": "mobile",
  BlackBerry: "mobile",
  Windows: "desktop",
  "Mac OS": "desktop",
  "Chrome OS": "desktop",
  Linux: "desktop",
  tvOS: "ctv",
  "Android TV": "ctv",
  "Fire OS": "ctv",
  "Roku OS": "ctv",
  Tizen: "ctv",
  webOS: "ctv",
  Other: "other",
};
const osCatalog: Array<{ name: string; iconPath: string; versions: string[] }> = [
  { name: "Android", iconPath: "/os-icons/android.svg", versions: ["5", "5.1", "6", "7", "7.1", "8", "8.1", "9", "10", "11", "12", "12L", "13", "14", "15+"] },
  { name: "iOS", iconPath: "/os-icons/ios.svg", versions: ["10", "11", "12", "13", "14", "15", "16", "17", "18+"] },
  { name: "iPadOS", iconPath: "/os-icons/ios.svg", versions: ["13", "14", "15", "16", "17", "18+"] },
  { name: "KaiOS", iconPath: "/os-icons/android.svg", versions: ["2", "2.5", "3+"] },
  { name: "HarmonyOS", iconPath: "/os-icons/android.svg", versions: ["2", "3", "4+"] },
  { name: "Windows Phone", iconPath: "/os-icons/windows-phone.svg", versions: ["7.0", "7.5", "8.0", "8.1", "10+"] },
  { name: "BlackBerry", iconPath: "/os-icons/windows-phone.svg", versions: ["7", "10+"] },
  { name: "Windows", iconPath: "/os-icons/windows.svg", versions: ["Windows XP", "Windows Vista", "Windows 7", "Windows 8", "Windows 8.1", "Windows 10", "Windows 11"] },
  { name: "Mac OS", iconPath: "/os-icons/macos.svg", versions: ["10.13", "10.14", "10.15", "11", "12", "13", "14", "15+"] },
  { name: "Chrome OS", iconPath: "/os-icons/macos.svg", versions: [] },
  { name: "Linux", iconPath: "/os-icons/linux.svg", versions: ["Fedora", "Mint", "Slackware", "Ubuntu"] },
  { name: "tvOS", iconPath: "/os-icons/ios.svg", versions: ["13", "14", "15", "16", "17", "18+"] },
  { name: "Android TV", iconPath: "/os-icons/android.svg", versions: ["9", "10", "11", "12", "13", "14+"] },
  { name: "Fire OS", iconPath: "/os-icons/android.svg", versions: ["5", "6", "7", "8+"] },
  { name: "Roku OS", iconPath: "/os-icons/windows.svg", versions: ["9", "10", "11", "12", "13+"] },
  { name: "Tizen", iconPath: "/os-icons/macos.svg", versions: ["3", "4", "5", "6", "7", "8+"] },
  { name: "webOS", iconPath: "/os-icons/macos.svg", versions: ["4", "5", "6", "22", "23", "24+"] },
  { name: "Other", iconPath: "/os-icons/windows.svg", versions: [] },
];

const defaultGeoAnchor = { lat: 12.9716, lng: 77.5946 };
const pricingModelOptions: Array<{ value: Exclude<BiddingStrategy, "">; label: string }> = [
  { value: "smartCPM", label: "Smart CPM" },
  { value: "CPM", label: "CPM" },
  { value: "CPC", label: "CPC" },
  { value: "CPA", label: "CPA" },
  { value: "CPCV", label: "CPCV" },
];

const creativeLibrary: CreativeLibraryRow[] = [
  { id: "CRT-3001", advertiser: "TrendCart", name: "TrendCart Hero 300x250", tag: "Prospecting", dimension: "300x250", domain: "trendcart.com", type: "Banner", thumbLabel: "Prime Boost", thumbTone: "from-orange-500 to-amber-300" },
  { id: "CRT-3002", advertiser: "TrendCart", name: "TrendCart CTV 30s", tag: "CTV", dimension: "1920x1080", domain: "trendcart.com", type: "Video", thumbLabel: "Q3 Story", thumbTone: "from-blue-600 to-cyan-400" },
  { id: "CRT-3003", advertiser: "FinPeak", name: "Finance Native Tile", tag: "Lead Gen", dimension: "1200x627", domain: "finpeak.io", type: "Native", thumbLabel: "Secure Wealth", thumbTone: "from-emerald-600 to-teal-300" },
  { id: "CRT-3004", advertiser: "Helio Stream", name: "Audio Reach 15s", tag: "Awareness", dimension: "Audio", domain: "heliostream.tv", type: "Audio", thumbLabel: "Sonic Ad", thumbTone: "from-fuchsia-600 to-purple-300" },
  { id: "CRT-3005", advertiser: "WanderMiles", name: "Travel Dynamic Hero", tag: "Retargeting", dimension: "728x90", domain: "wandermiles.travel", type: "Banner", thumbLabel: "City Break", thumbTone: "from-sky-500 to-indigo-400" },
  { id: "CRT-3006", advertiser: "Nimbus Drive", name: "App Install Carousel", tag: "Install", dimension: "1080x1080", domain: "nimbusdrive.ai", type: "Video", thumbLabel: "Install Now", thumbTone: "from-lime-500 to-green-300" },
  { id: "CRT-3007", advertiser: "TrendCart", name: "Offer Reminder Banner", tag: "Conversion", dimension: "160x600", domain: "trendcart.com", type: "Banner", thumbLabel: "Last Call", thumbTone: "from-slate-700 to-slate-400" },
  { id: "CRT-3008", advertiser: "PulseFit", name: "Mobile Native Card", tag: "Retention", dimension: "320x50", domain: "pulsefit.app", type: "Native", thumbLabel: "Daily Habit", thumbTone: "from-pink-500 to-rose-300" },
];

const listLibrary: ListLibraryRow[] = [
  { id: "LST-1101", name: "Premium App Bundle List", type: "Site App" },
  { id: "LST-1102", name: "News Keyword Safety", type: "Keyword" },
  { id: "LST-1103", name: "High Value Site List", type: "Site App" },
  { id: "LST-1104", name: "CTV Exclusion Domains", type: "Site App" },
  { id: "LST-1105", name: "Competitive Terms", type: "Keyword" },
];

const audienceLibrary: AudienceLibraryRow[] = [
  { id: "AUD-5101", name: "Retail Intenders", source: "Platform Audience", reach: "2.4M" },
  { id: "AUD-5102", name: "Luxury Travelers", source: "Audience Cohort", reach: "1.2M" },
  { id: "AUD-5103", name: "Finance Upgraders", source: "Platform Audience", reach: "980K" },
  { id: "AUD-5104", name: "Repeat Purchasers", source: "Audience", reach: "640K" },
  { id: "AUD-5105", name: "CTV Sports Fans", source: "Audience Cohort", reach: "1.8M" },
];

const cohortLibrary: AudienceLibraryRow[] = [
  { id: "COH-6101", name: "Holiday Shoppers 30D", source: "Audience Cohort", reach: "440K" },
  { id: "COH-6102", name: "Dormant App Users", source: "Audience Cohort", reach: "290K" },
  { id: "COH-6103", name: "Frequent Streamers", source: "Audience Cohort", reach: "1.1M" },
];

const statusClassName = (status: CampaignListStatus) => {
  if (status === "Paused") return "border border-amber-200 bg-amber-50 text-amber-700";
  if (status === "Completed") return "border border-indigo-200 bg-indigo-50 text-indigo-700";
  if (status === "Draft") return "border border-violet-200 bg-violet-50 text-violet-700";
  return "border border-blue-200 bg-blue-50 text-blue-700";
};

const emptyForm = (advertiserName: string, ioId: string, initialCampaign?: CampaignListRow | null): BuilderForm => ({
  advertiser: initialCampaign?.advertiser ?? advertiserName,
  insertionOrderId: ioId,
  campaignName: initialCampaign?.name ?? "",
  campaignTag: initialCampaign ? `${initialCampaign.name} Tag` : "",
  startDate: initialCampaign?.startDate ?? "",
  endDate: initialCampaign?.endDate ?? "",
  timezone: "GMT",
  biddingStrategy: "smartCPM",
  pricingBidValues: {
    smartCPM: "",
    CPM: "",
    CPC: "",
    CPA: "",
    CPCV: "",
  },
  totalBudget: initialCampaign ? String(initialCampaign.budget) : "",
  dailyBudget: initialCampaign ? String(Math.max(500, Math.round(initialCampaign.budget / 30))) : "",
  impressionTotalCap: "",
  impressionDailyCap: "",
  pacing: "ASAP",
  frequencyCapMode: "system",
  frequencyCapHourEnabled: false,
  frequencyCapHourCount: "0",
  frequencyCapDayEnabled: false,
  frequencyCapDayCount: "0",
  frequencyCapWeekEnabled: false,
  frequencyCapWeekCount: "0",
  frequencyCapLifetimeEnabled: false,
  frequencyCapLifetimeCount: "0",
  scheduleMode: "24/7",
  selectedDays: [],
  dayParting: [],
  hourlySchedule: [],
  sspMode: "system",
  selectedSsps: [],
  supplyPartnerBudgets: {},
  dealMappings: [],
  platformTargeting: [],
  creativeTypes: [],
  mediums: [],
  videoDeliveryPosition: [],
  videoDeliveryPlacement: [],
  videoDeliveryRewardType: [],
  videoDeliverySkippability: [],
  videoDeliveryPlayback: [],
  osSelectionModes: {},
  osSelections: {},
  deviceBrandMode: "system",
  deviceBrands: [],
  pendingDeviceBrand: "",
  deviceBrandConfigs: {},
  deviceModels: "",
  connections: [],
  browsers: [],
  adPositions: [],
  carrierWhitelist: [],
  carrierBlacklist: [],
  iabWhitelist: [],
  iabBlacklist: ["Sensitive Social Issues"],
  languageWhitelist: [],
  languageBlacklist: [],
  locationWhitelist: [],
  locationBlacklist: [],
  hyperlocalMode: "text",
  hyperlocalEntries: [],
  segmentations: [],
  pixels: [{ id: "px-default", label: "Impression Pixel", type: "URL", value: "" }],
  listActions: {},
  audienceActions: {},
  cohortActions: {},
  selectedCreativeIds: [],
});

const formatMoney = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);

const formatDateRange = (startDate: string, endDate: string) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const startLabel = Number.isNaN(start.getTime()) ? startDate : start.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  const endLabel = Number.isNaN(end.getTime()) ? endDate : end.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  return `${startLabel} - ${endLabel}`;
};

function SectionCard({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <Card className="rounded-[18px] border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <CardHeader className="pb-2.5">
        <CardTitle className="text-[14px] font-semibold uppercase tracking-[0.12em] text-slate-600">{title}</CardTitle>
        {description ? <CardDescription className="text-[13px] font-normal text-slate-500">{description}</CardDescription> : null}
      </CardHeader>
      <CardContent className="pt-0">{children}</CardContent>
    </Card>
  );
}

function SelectionPill({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "inline-flex h-10 items-center justify-center rounded-xl border px-4 text-sm font-medium transition",
        active ? "border-blue-300 bg-blue-50 text-blue-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-blue-50",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

function RuleSelector({ value, onChange }: { value: RuleAction; onChange: (next: RuleAction) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {(["include", "exclude", "na"] as RuleAction[]).map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => onChange(option)}
          className={[
            "inline-flex h-9 min-w-[82px] items-center justify-center rounded-xl border px-3 text-sm font-medium capitalize transition",
            value === option
              ? option === "include"
                ? "border-blue-200 bg-blue-50 text-blue-700"
                : option === "exclude"
                  ? "border-red-200 bg-red-50 text-red-600"
                  : "border-slate-300 bg-slate-100 text-slate-600"
              : "border-slate-200 bg-white text-slate-500 hover:bg-blue-50",
          ].join(" ")}
        >
          {option === "na" ? "NA" : option}
        </button>
      ))}
    </div>
  );
}

function ToggleCheckbox({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <button type="button" onClick={onChange} className="inline-flex items-center gap-3 text-left">
      <span className={["flex h-6 w-6 items-center justify-center rounded-[8px] border transition", checked ? "border-slate-500 bg-slate-500" : "border-slate-300 bg-white"].join(" ")}>
        <span className={["h-3 w-3 rounded-[4px]", checked ? "bg-white" : "bg-transparent"].join(" ")} />
      </span>
      <span className="text-[15px] font-medium text-slate-700">{label}</span>
    </button>
  );
}

export default function CampaignBuilder({ advertisers, creativeRows = creativeLibrary, insertionOrders, initialCampaign = null, nextCampaignId, onCancel, onSave, onCreateIo, initialSnapshot = null, globalAdvertiser = "All advertisers", lockAdvertiser = false, supplyPartnerOptions = [] }: CampaignBuilderProps) {
  const exchangeOptions = useMemo(() => {
    const cleaned = supplyPartnerOptions
      .map((name) => name.trim())
      .filter(Boolean);
    return cleaned.length > 0 ? cleaned : defaultExchangeOptions;
  }, [supplyPartnerOptions]);

  const scopedAdvertiser = lockAdvertiser && globalAdvertiser !== "All advertisers" ? globalAdvertiser : null;
  const defaultAdvertiser = initialCampaign?.advertiser ?? scopedAdvertiser ?? "";
  const defaultIo = defaultAdvertiser ? (insertionOrders.find((row) => row.advertiser === defaultAdvertiser)?.id ?? "") : "";
  const [step, setStep] = useState<BuilderStep>(() => readStoredCampaignBuilderStep());
  const [form, setForm] = useState<BuilderForm>(() => emptyForm(defaultAdvertiser, defaultIo, initialCampaign));
  const [errors, setErrors] = useState<BuilderErrors>({});
  const [builderMessage, setBuilderMessage] = useState<string | null>(null);
  const [isScheduleDragging, setIsScheduleDragging] = useState(false);
  const [scheduleDragSelectValue, setScheduleDragSelectValue] = useState<boolean>(false);
  const [carrierInput, setCarrierInput] = useState("");
  const [iabInput, setIabInput] = useState("");
  const [languageInput, setLanguageInput] = useState("");
  const [locationInput, setLocationInput] = useState("");
  const [targetingErrors, setTargetingErrors] = useState<Record<string, string>>({});
  const [targetEntryModes, setTargetEntryModes] = useState<Record<string, "whitelist" | "blacklist">>({});
  const [uploadedTargetFiles, setUploadedTargetFiles] = useState<Record<string, { name: string; url: string; csvText: string }>>({});
  const [pendingTargetFiles, setPendingTargetFiles] = useState<Record<string, { name: string; url: string; csvText: string }>>({});
  const [brandDropdownOpen, setBrandDropdownOpen] = useState(false);
  const [openModelDropdownForBrand, setOpenModelDropdownForBrand] = useState<string | null>(null);
  const [segmentationInput, setSegmentationInput] = useState("");
  const [hyperlocalPlaceInput, setHyperlocalPlaceInput] = useState("");
  const [hyperlocalRadiusInput, setHyperlocalRadiusInput] = useState("");
  const [hyperlocalCoordinateInput, setHyperlocalCoordinateInput] = useState("");
  const [hyperlocalCoordinateRadiusInput, setHyperlocalCoordinateRadiusInput] = useState("");
  const [listSearch, setListSearch] = useState("");
  const [listTypeFilter, setListTypeFilter] = useState("All");
  const [creativeSearch, setCreativeSearch] = useState("");
  const [creativeTypeFilter, setCreativeTypeFilter] = useState("All");
  const [creativeAttachmentFilter, setCreativeAttachmentFilter] = useState<"all" | "attached" | "unattached">(initialCampaign ? "attached" : "all");
  const [creativePage, setCreativePage] = useState(1);
  const [creativePageSize, setCreativePageSize] = useState(5);
  const [expandedCreativeId, setExpandedCreativeId] = useState<string | null>(null);
  const [pendingSupplyPartner, setPendingSupplyPartner] = useState(exchangeOptions[0] ?? "");
  const [createIoOpen, setCreateIoOpen] = useState(false);
  const [newIoForm, setNewIoForm] = useState({ name: "", advertiser: "", startDate: "", endDate: "", totalBudget: "", dailyBudget: "", kpiGoals: "" });
  const [newIoFormErrors, setNewIoFormErrors] = useState<Partial<Record<"name" | "advertiser" | "startDate" | "endDate" | "totalBudget" | "dailyBudget", string>>>({});
  const builderHydratedRef = useRef(false);

  const resetBuilderState = () => {
    const baseForm = {
      ...emptyForm(defaultAdvertiser, defaultIo, initialCampaign),
      ...(initialSnapshot?.form ?? {}),
    };
    setStep("core");
    setErrors({});
    setBuilderMessage(null);
    setForm(baseForm);
    setCarrierInput("");
    setIabInput("");
    setLanguageInput("");
    setLocationInput("");
    setSegmentationInput("");
    setHyperlocalPlaceInput("");
    setHyperlocalRadiusInput("");
    setHyperlocalCoordinateInput("");
    setHyperlocalCoordinateRadiusInput("");
    setListSearch("");
    setListTypeFilter("All");
    setCreativeSearch("");
    setCreativeTypeFilter("All");
    setCreativeAttachmentFilter(initialCampaign ? "attached" : "all");
    setCreativePage(1);
    setCreativePageSize(5);
    setPendingSupplyPartner(exchangeOptions[0] ?? "");
    setCreateIoOpen(false);
    setNewIoForm({ name: "", advertiser: baseForm.advertiser || "", startDate: "", endDate: "", totalBudget: "", dailyBudget: "", kpiGoals: "" });
    setNewIoFormErrors({});
    setTargetingErrors({});
    setTargetEntryModes(initialSnapshot?.targetEntryModes ?? {});
    setUploadedTargetFiles((current) => {
      Object.values(current).forEach((entry) => {
        if (entry?.url) URL.revokeObjectURL(entry.url);
      });
      if (!initialSnapshot?.uploadedTargetFiles) return {};
      const restored: Record<string, { name: string; url: string; csvText: string }> = {};
      Object.entries(initialSnapshot.uploadedTargetFiles).forEach(([key, value]) => {
        if (!value?.csvText) return;
        restored[key] = {
          name: value.name,
          csvText: value.csvText,
          url: URL.createObjectURL(new Blob([value.csvText], { type: "text/csv" })),
        };
      });
      return restored;
    });
    setPendingTargetFiles({});
  };

  useEffect(() => {
    if (!builderHydratedRef.current) {
      builderHydratedRef.current = true;
      return;
    }
    resetBuilderState();
  }, [defaultAdvertiser, defaultIo, initialCampaign, initialSnapshot, nextCampaignId]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.sessionStorage.setItem(CAMPAIGN_BUILDER_STEP_STORAGE_KEY, step);
  }, [step]);

  const availableIoOptions = useMemo(() => {
    if (!form.advertiser) return [];
    return insertionOrders
      .filter((row) => row.advertiser === form.advertiser)
      .map((row) => ({
        id: row.id,
        advertiser: row.advertiser,
        name: row.name,
        startDate: row.startDate,
        endDate: row.endDate,
        budget: row.totalBudget,
        dailyBudget: row.dailyBudget,
      }));
  }, [form.advertiser, insertionOrders]);
  const advertiserLocked = Boolean(initialCampaign) || Boolean(scopedAdvertiser);

  useEffect(() => {
    if (!form.advertiser) {
      if (form.insertionOrderId) setForm((current) => ({ ...current, insertionOrderId: "" }));
      return;
    }
    if (!availableIoOptions.some((option) => option.id === form.insertionOrderId)) {
      setForm((current) => ({ ...current, insertionOrderId: advertiserLocked ? (availableIoOptions[0]?.id ?? "") : "" }));
    }
  }, [advertiserLocked, availableIoOptions, form.advertiser, form.insertionOrderId]);

  const selectedIo = availableIoOptions.find((row) => row.id === form.insertionOrderId);
  const availableSupplyPartners = useMemo(
    () => exchangeOptions.filter((ssp) => !form.selectedSsps.includes(ssp)),
    [exchangeOptions, form.selectedSsps],
  );
  const availableSupplyPartnerOptions = useMemo<SearchableSelectOption[]>(
    () => availableSupplyPartners.map((ssp) => ({ value: ssp, label: ssp, searchText: ssp })),
    [availableSupplyPartners],
  );
  const totalSupplyBudget = useMemo(
    () => form.selectedSsps.reduce((sum, ssp) => sum + (Number(form.supplyPartnerBudgets[ssp] ?? "0") || 0), 0),
    [form.selectedSsps, form.supplyPartnerBudgets],
  );

  const creativeInventory = useMemo<CreativeInventoryRow[]>(
    () =>
      creativeRows.map((row, index) => ({
        ...row,
        domain: row.domain ?? row.advertiser,
        tag: row.tag ?? row.type,
        thumbLabel: row.thumbLabel ?? row.name,
        thumbTone: row.thumbTone ?? (index % 2 === 0 ? "from-blue-600 to-cyan-400" : "from-emerald-600 to-teal-300"),
      })),
    [creativeRows],
  );

  useEffect(() => {
    if (!availableSupplyPartners.length) return;
    if (!availableSupplyPartners.includes(pendingSupplyPartner)) {
      setPendingSupplyPartner(availableSupplyPartners[0]);
    }
  }, [availableSupplyPartners, pendingSupplyPartner]);

  const filteredLists = useMemo(() => listLibrary.filter((row) => {
    const matchesSearch = !listSearch.trim() || row.name.toLowerCase().includes(listSearch.trim().toLowerCase()) || row.id.toLowerCase().includes(listSearch.trim().toLowerCase());
    const matchesType = listTypeFilter === "All" || row.type === listTypeFilter;
    return matchesSearch && matchesType;
  }), [listSearch, listTypeFilter]);

  const filteredCreatives = useMemo(() => creativeInventory.filter((row) => {
    const query = creativeSearch.trim().toLowerCase();
    const matchesSearch = !query || row.name.toLowerCase().includes(query) || row.id.toLowerCase().includes(query) || row.domain.toLowerCase().includes(query);
    const matchesType = creativeTypeFilter === "All" || row.type === creativeTypeFilter;
    const isAttached = form.selectedCreativeIds.includes(row.id);
    const matchesAttachment = creativeAttachmentFilter === "all" || (creativeAttachmentFilter === "attached" ? isAttached : !isAttached);
    const matchesAdvertiser = row.advertiser === form.advertiser;
    return matchesAdvertiser && matchesSearch && matchesType && matchesAttachment;
  }), [creativeAttachmentFilter, creativeInventory, creativeSearch, creativeTypeFilter, form.advertiser, form.selectedCreativeIds]);

  const creativeTotalPages = Math.max(1, Math.ceil(filteredCreatives.length / creativePageSize));
  const normalizedCreativePage = Math.min(creativePage, creativeTotalPages);
  const paginatedCreatives = useMemo(() => {
    const start = (normalizedCreativePage - 1) * creativePageSize;
    return filteredCreatives.slice(start, start + creativePageSize);
  }, [creativePageSize, filteredCreatives, normalizedCreativePage]);

  const selectedCreativeRows = creativeInventory.filter((row) => form.selectedCreativeIds.includes(row.id));
  const selectedAudienceRows = audienceLibrary.filter((row) => form.audienceActions[row.id] && form.audienceActions[row.id] !== "na");
  const selectedCohortRows = cohortLibrary.filter((row) => form.cohortActions[row.id] && form.cohortActions[row.id] !== "na");
  const hasPlatformSelection = form.platformTargeting.length > 0;
  const hasCreativeTypeSelection = form.creativeTypes.length > 0;

  const updateField = <K extends keyof BuilderForm>(key: K, value: BuilderForm[K]) => {
    setForm((current) => {
      if (key === "advertiser") {
        return { ...current, advertiser: value as string, insertionOrderId: "", selectedCreativeIds: [] };
      }
      return { ...current, [key]: value };
    });
    if (key in errors) {
      setErrors((current) => ({ ...current, [key]: undefined }));
    }
  };

  const toggleArrayValue = (key: keyof BuilderForm, value: string) => {
    if (key === "platformTargeting") {
      const conflictingDesktopMobileTablet = ["Desktop", "Mobile", "Tablet"];
      let nextError = "";
      setForm((current) => {
        const currentValues = current[key] as string[];
        const hasCtv = currentValues.includes("CTV");
        const hasDesktopMobileTablet = currentValues.some((item) => conflictingDesktopMobileTablet.includes(item));
        const isSelectingCtv = value === "CTV";
        const isSelectingDesktopMobileTablet = conflictingDesktopMobileTablet.includes(value);

        if (isSelectingCtv && hasDesktopMobileTablet && !hasCtv) {
          nextError = "CTV cannot be selected when Desktop, Mobile, or Tablet targeting is already selected.";
          return current;
        }

        if (isSelectingDesktopMobileTablet && hasCtv && !currentValues.includes(value)) {
          nextError = `${value} cannot be selected when CTV targeting is enabled.`;
          return current;
        }

        const nextValues = currentValues.includes(value)
          ? currentValues.filter((item) => item !== value)
          : isSelectingCtv
            ? ["CTV"]
            : currentValues.filter((item) => item !== "CTV").concat(value);
        return { ...current, [key]: nextValues };
      });
      setTargetingErrors((prev) => ({ ...prev, platformTargeting: nextError }));
      if (!nextError) {
        setTargetingErrors((prev) => ({ ...prev, osVersions: "" }));
        setForm((current) => {
          const hasCtv = value === "CTV" || current.platformTargeting.includes("CTV");
          const hasDesktopMobileTablet = desktopMobileTabletPlatforms.some((item) => value === item || current.platformTargeting.includes(item));
          const nextOsSelectionModes = { ...current.osSelectionModes };
          const nextOsSelections = { ...current.osSelections };

          if (hasCtv && !hasDesktopMobileTablet) {
            Object.keys(nextOsSelections).forEach((osName) => {
              if (osGroupByName[osName] !== "ctv") {
                nextOsSelectionModes[osName] = false;
                nextOsSelections[osName] = [];
              }
            });
          }

          if (hasDesktopMobileTablet && !hasCtv) {
            Object.keys(nextOsSelections).forEach((osName) => {
              if (osGroupByName[osName] === "ctv") {
                nextOsSelectionModes[osName] = false;
                nextOsSelections[osName] = [];
              }
            });
          }

          return { ...current, osSelectionModes: nextOsSelectionModes, osSelections: nextOsSelections };
        });
      }
      return;
    }
    if (key === "creativeTypes") {
      setTargetingErrors((prev) => ({ ...prev, creativeTypes: "" }));
    }
    setForm((current) => {
      const currentValues = current[key] as string[];
      return { ...current, [key]: currentValues.includes(value) ? currentValues.filter((item) => item !== value) : [...currentValues, value] };
    });
  };

  const toggleHourlySchedule = (day: string, hour: string) => {
    const cellId = `${day}-${hour}`;
    setForm((current) => ({
      ...current,
      hourlySchedule: current.hourlySchedule.includes(cellId)
        ? current.hourlySchedule.filter((item) => item !== cellId)
        : [...current.hourlySchedule, cellId],
    }));
  };

  const setHourlyScheduleCell = (day: string, hour: string, shouldSelect: boolean) => {
    const cellId = `${day}-${hour}`;
    setForm((current) => {
      const hasCell = current.hourlySchedule.includes(cellId);
      if (shouldSelect && !hasCell) {
        return { ...current, hourlySchedule: [...current.hourlySchedule, cellId] };
      }
      if (!shouldSelect && hasCell) {
        return { ...current, hourlySchedule: current.hourlySchedule.filter((item) => item !== cellId) };
      }
      return current;
    });
  };

  const toggleSchedulingDay = (day: string) => {
    const rowCells = schedulingHourOptions.map((hour) => `${day}-${hour}`);
    setForm((current) => {
      const allSelected = rowCells.every((cell) => current.hourlySchedule.includes(cell));
      const nextHourlySchedule = allSelected
        ? current.hourlySchedule.filter((cell) => !rowCells.includes(cell))
        : Array.from(new Set([...current.hourlySchedule, ...rowCells]));
      const nextSelectedDays = schedulingDayOptions.filter((dayName) =>
        schedulingHourOptions.some((hour) => nextHourlySchedule.includes(`${dayName}-${hour}`)),
      );
      return {
        ...current,
        selectedDays: nextSelectedDays,
        hourlySchedule: nextHourlySchedule,
      };
    });
  };

  const toggleSchedulingHourColumn = (hour: string) => {
    const columnCells = schedulingDayOptions.map((day) => `${day}-${hour}`);
    setForm((current) => {
      const allSelected = columnCells.every((cell) => current.hourlySchedule.includes(cell));
      const nextHourlySchedule = allSelected
        ? current.hourlySchedule.filter((cell) => !columnCells.includes(cell))
        : Array.from(new Set([...current.hourlySchedule, ...columnCells]));
      const nextSelectedDays = schedulingDayOptions.filter((dayName) =>
        schedulingHourOptions.some((hourValue) => nextHourlySchedule.includes(`${dayName}-${hourValue}`)),
      );
      return {
        ...current,
        selectedDays: nextSelectedDays,
        hourlySchedule: nextHourlySchedule,
      };
    });
  };

  const toggleOsVersion = (osName: string, version: string) => {
    const osGroup = osGroupByName[osName];
    const platformMode = osPlatformMode;
    const osGroupLabel = osGroup === "desktop" ? "Desktop" : osGroup === "other" ? "Others" : osGroup === "ctv" ? "Connected TV" : "Mobile & Tablet";

    if (platformMode === "ctv" && osGroup !== "ctv") {
      setTargetingErrors((prev) => ({ ...prev, osVersions: `${osGroupLabel} cannot be selected when Connected TV targeting is enabled.` }));
      return;
    }

    if (platformMode === "device" && osGroup === "ctv") {
      setTargetingErrors((prev) => ({ ...prev, osVersions: "Connected TV cannot be selected when Desktop, Mobile, or Tablet targeting is already selected." }));
      return;
    }

    setTargetingErrors((prev) => ({ ...prev, osVersions: "" }));
    setForm((current) => {
      const currentValues = current.osSelections[osName] ?? [];
      const nextValues = currentValues.includes(version) ? currentValues.filter((item) => item !== version) : [...currentValues, version];
      return { ...current, osSelectionModes: { ...current.osSelectionModes, [osName]: true }, osSelections: { ...current.osSelections, [osName]: nextValues } };
    });
  };

  const osPlatformMode = form.platformTargeting.includes("CTV")
    ? "ctv"
    : form.platformTargeting.some((item) => desktopMobileTabletPlatforms.includes(item))
      ? "device"
      : "all";

  const pushTag = (key: "carrierWhitelist" | "carrierBlacklist" | "iabWhitelist" | "iabBlacklist" | "languageWhitelist" | "languageBlacklist" | "locationWhitelist" | "locationBlacklist" | "segmentations", value: string) => {
    const tokens = value
      .split(/[\n,*]+/)
      .map((item) => item.trim())
      .filter(Boolean);
    if (!tokens.length) return;

    setForm((current) => {
      const oppositeKeyMap: Partial<Record<typeof key, typeof key>> = {
        carrierWhitelist: "carrierBlacklist",
        carrierBlacklist: "carrierWhitelist",
        iabWhitelist: "iabBlacklist",
        iabBlacklist: "iabWhitelist",
        languageWhitelist: "languageBlacklist",
        languageBlacklist: "languageWhitelist",
        locationWhitelist: "locationBlacklist",
        locationBlacklist: "locationWhitelist",
      };

      const oppositeKey = oppositeKeyMap[key];
      const oppositeValues = oppositeKey ? current[oppositeKey] : [];
      const filtered = tokens.filter((token) => !oppositeValues.includes(token));
      const conflicts = tokens.filter((token) => oppositeValues.includes(token));
      if (key !== "segmentations") {
        setTargetingErrors((prev) => ({
          ...prev,
          [key]:
            conflicts.length > 0
              ? `Conflict: ${conflicts.slice(0, 4).join(", ")} ${conflicts.length > 4 ? "..." : ""} already exists in ${String(oppositeKey).replace(/([A-Z])/g, " $1").toLowerCase()}.`
              : "",
        }));
      }
      if (!filtered.length) return current;

      const next = [...current[key]];
      filtered.forEach((token) => {
        if (!next.includes(token)) next.push(token);
      });

      return { ...current, [key]: next };
    });
  };

  const removeTag = (key: "carrierWhitelist" | "carrierBlacklist" | "iabWhitelist" | "iabBlacklist" | "languageWhitelist" | "languageBlacklist" | "locationWhitelist" | "locationBlacklist" | "segmentations", value: string) => {
    setForm((current) => ({ ...current, [key]: current[key].filter((item) => item !== value) }));
  };

  const uploadPendingTargetCsv = (
    sectionTitle: string,
    file: File | null,
  ) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setTargetingErrors((prev) => ({ ...prev, [sectionTitle]: "File size must be 10MB or less." }));
      return;
    }
    setPendingTargetFiles((current) => {
      const previous = current[sectionTitle];
      if (previous?.url) URL.revokeObjectURL(previous.url);
      return { ...current, [sectionTitle]: { name: file.name, url: URL.createObjectURL(file), csvText: "" } };
    });
    const reader = new FileReader();
    reader.onload = () => {
      const csvText = String(reader.result ?? "");
      setPendingTargetFiles((current) => {
        const existing = current[sectionTitle];
        if (!existing) return current;
        return { ...current, [sectionTitle]: { ...existing, csvText } };
      });
      setTargetingErrors((prev) => ({ ...prev, [sectionTitle]: "" }));
    };
    reader.readAsText(file);
  };

  const applyPendingTargetCsv = (
    sectionTitle: string,
    key: "carrierWhitelist" | "carrierBlacklist" | "iabWhitelist" | "iabBlacklist" | "languageWhitelist" | "languageBlacklist" | "locationWhitelist" | "locationBlacklist",
  ) => {
    const pendingFile = pendingTargetFiles[sectionTitle];
    if (!pendingFile?.csvText) return;
    pushTag(key, pendingFile.csvText);
    setUploadedTargetFiles((current) => {
      const previous = current[key];
      if (previous?.url) URL.revokeObjectURL(previous.url);
      return { ...current, [key]: { name: pendingFile.name, url: pendingFile.url, csvText: pendingFile.csvText } };
    });
    setPendingTargetFiles((current) => {
      const next = { ...current };
      delete next[sectionTitle];
      return next;
    });
  };

  const clearUploadedTargetFile = (
    key: "carrierWhitelist" | "carrierBlacklist" | "iabWhitelist" | "iabBlacklist" | "languageWhitelist" | "languageBlacklist" | "locationWhitelist" | "locationBlacklist",
  ) => {
    setUploadedTargetFiles((current) => {
      const entry = current[key];
      if (entry?.url) URL.revokeObjectURL(entry.url);
      const next = { ...current };
      delete next[key];
      return next;
    });
    setForm((current) => ({ ...current, [key]: [] }));
  };

  const clearPendingTargetFile = (sectionTitle: string) => {
    setPendingTargetFiles((current) => {
      const entry = current[sectionTitle];
      if (entry?.url) URL.revokeObjectURL(entry.url);
      const next = { ...current };
      delete next[sectionTitle];
      return next;
    });
    setTargetingErrors((prev) => ({ ...prev, [sectionTitle]: "" }));
  };

  const addPixel = () => {
    setForm((current) => ({
      ...current,
      pixels: [...current.pixels, { id: `px-${Date.now()}`, label: "Impression Pixel", type: "URL", value: "" }],
    }));
  };

  const updatePixel = (id: string, patch: Partial<PixelRow>) => {
    setForm((current) => ({ ...current, pixels: current.pixels.map((row) => row.id === id ? { ...row, ...patch } : row) }));
  };

  const removePixel = (id: string) => {
    setForm((current) => ({ ...current, pixels: current.pixels.filter((row) => row.id !== id) }));
  };

  const addHyperlocalEntry = () => {
    setForm((current) => ({
      ...current,
      hyperlocalEntries: [...current.hyperlocalEntries, { id: `geo-${Date.now()}`, label: "", radius: "", latitude: "", longitude: "" }],
    }));
  };

  const updateHyperlocalEntry = (id: string, patch: Partial<HyperlocalEntry>) => {
    setForm((current) => ({ ...current, hyperlocalEntries: current.hyperlocalEntries.map((entry) => entry.id === id ? { ...entry, ...patch } : entry) }));
  };

  const removeHyperlocalEntry = (id: string) => {
    setForm((current) => ({ ...current, hyperlocalEntries: current.hyperlocalEntries.filter((entry) => entry.id !== id) }));
  };

  const addHyperlocalPlace = () => {
    const radius = form.hyperlocalMode === "text" ? hyperlocalRadiusInput.trim() : hyperlocalCoordinateRadiusInput.trim();
    const radiusValue = Number(radius);
    if (!Number.isFinite(radiusValue) || radiusValue < 0.1 || radiusValue > 100) return;

    if (form.hyperlocalMode === "text") {
      const place = hyperlocalPlaceInput.trim();
      if (!place) return;
      setForm((current) => ({
        ...current,
        hyperlocalEntries: [...current.hyperlocalEntries, { id: `geo-${Date.now()}`, label: place, radius }],
      }));
      setHyperlocalPlaceInput("");
      setHyperlocalRadiusInput("");
      return;
    }

    const coordinate = hyperlocalCoordinateInput.trim();
    const [latitude = "", longitude = ""] = coordinate.split(",");
    if (!latitude.trim() || !longitude.trim()) return;
    setForm((current) => ({
      ...current,
      hyperlocalEntries: [...current.hyperlocalEntries, { id: `geo-${Date.now()}`, label: coordinate, radius, latitude: latitude.trim(), longitude: longitude.trim() }],
    }));
    setHyperlocalCoordinateInput("");
    setHyperlocalCoordinateRadiusInput("");
  };

  const addDealMapping = () => {
    setForm((current) => ({
      ...current,
      dealMappings: [...current.dealMappings, { id: `deal-${Date.now()}`, exchange: exchangeOptions[0], dealType: "PD", dealId: "", dealFloorPrice: "" }],
    }));
  };

  const updateDealMapping = (id: string, patch: Partial<{ exchange: string; dealType: string; dealId: string; dealFloorPrice: string }>) => {
    setForm((current) => ({ ...current, dealMappings: current.dealMappings.map((entry) => entry.id === id ? { ...entry, ...patch } : entry) }));
  };

  const removeDealMapping = (id: string) => {
    setForm((current) => ({ ...current, dealMappings: current.dealMappings.filter((entry) => entry.id !== id) }));
  };

  const addDeviceBrand = (brand: string) => {
    if (!brand || form.deviceBrands.includes(brand)) return;
    setForm((current) => ({
      ...current,
      deviceBrands: [...current.deviceBrands, brand],
      pendingDeviceBrand: deviceBrandOptions.find((item) => item !== brand && !current.deviceBrands.includes(item)) ?? brand,
      deviceBrandConfigs: {
        ...current.deviceBrandConfigs,
        [brand]: {
          models: [],
          pricing: devicePricingOptions[0],
        },
      },
    }));
  };

  const toggleDeviceBrand = (brand: string) => {
    if (form.deviceBrands.includes(brand)) {
      removeDeviceBrand(brand);
      return;
    }
    addDeviceBrand(brand);
  };

  const removeDeviceBrand = (brand: string) => {
    setForm((current) => {
      const nextConfigs = { ...current.deviceBrandConfigs };
      delete nextConfigs[brand];
      return {
        ...current,
        deviceBrands: current.deviceBrands.filter((item) => item !== brand),
        deviceBrandConfigs: nextConfigs,
      };
    });
  };

  const updateDeviceBrandConfig = (brand: string, patch: Partial<DeviceBrandConfig>) => {
    setForm((current) => ({
      ...current,
      deviceBrandConfigs: {
        ...current.deviceBrandConfigs,
        [brand]: {
          models: current.deviceBrandConfigs[brand]?.models ?? [],
          pricing: current.deviceBrandConfigs[brand]?.pricing ?? "",
          ...patch,
        },
      },
    }));
  };

  const addSupplyPartner = () => {
    if (!pendingSupplyPartner || form.selectedSsps.includes(pendingSupplyPartner)) return;
    setForm((current) => ({
      ...current,
      selectedSsps: [...current.selectedSsps, pendingSupplyPartner],
      supplyPartnerBudgets: {
        ...current.supplyPartnerBudgets,
        [pendingSupplyPartner]: current.supplyPartnerBudgets[pendingSupplyPartner] ?? "0",
      },
    }));
  };

  const hyperlocalMapPoints = useMemo(() => {
    return form.hyperlocalEntries
      .filter((entry) => entry.label || entry.latitude || entry.longitude)
      .map((entry, index) => {
        const lat = Number(entry.latitude);
        const lng = Number(entry.longitude);
        const hasCoordinates = Number.isFinite(lat) && Number.isFinite(lng);
        const radiusKm = Number(entry.radius);
        const normalizedRadiusKm = Number.isFinite(radiusKm) ? Math.max(radiusKm, 0.1) : 1;
        return {
          id: entry.id,
          label: entry.label || `Place ${index + 1}`,
          lat: hasCoordinates ? lat : defaultGeoAnchor.lat + (index - 2) * 0.018,
          lng: hasCoordinates ? lng : defaultGeoAnchor.lng + (index - 2) * 0.021,
          radiusMeters: normalizedRadiusKm * 1000,
        };
      });
  }, [form.hyperlocalEntries]);

  const updateSupplyPartnerBudget = (ssp: string, value: string) => {
    setForm((current) => ({
      ...current,
      supplyPartnerBudgets: { ...current.supplyPartnerBudgets, [ssp]: value },
    }));
  };

  const removeSupplyPartner = (ssp: string) => {
    setForm((current) => {
      const nextBudgets = { ...current.supplyPartnerBudgets };
      delete nextBudgets[ssp];
      return {
        ...current,
        selectedSsps: current.selectedSsps.filter((item) => item !== ssp),
        supplyPartnerBudgets: nextBudgets,
      };
    });
  };

  const toggleCreativeSelection = (id: string) => {
    setForm((current) => ({
      ...current,
      selectedCreativeIds: current.selectedCreativeIds.includes(id)
        ? current.selectedCreativeIds.filter((item) => item !== id)
        : [...current.selectedCreativeIds, id],
    }));
  };

  const updateFrequencyCapCount = (key: "hour" | "day" | "week" | "lifetime", value: string) => {
    const numeric = Math.max(0, Number(value || 0));
    const next = String(Number.isFinite(numeric) ? Math.floor(numeric) : 0);
    if (key === "hour") updateField("frequencyCapHourCount", next);
    if (key === "day") updateField("frequencyCapDayCount", next);
    if (key === "week") updateField("frequencyCapWeekCount", next);
    if (key === "lifetime") updateField("frequencyCapLifetimeCount", next);
  };

  const nudgeFrequencyCapCount = (key: "hour" | "day" | "week" | "lifetime", delta: number, currentValue: string) => {
    const base = Math.max(0, Number(currentValue || 0));
    const next = Math.max(0, Math.floor(base + delta));
    updateFrequencyCapCount(key, String(next));
  };

  useEffect(() => {
    if (form.platformTargeting.length === 0 && form.creativeTypes.length > 0) {
      setForm((current) => ({ ...current, creativeTypes: [], mediums: [] }));
    }
  }, [form.creativeTypes.length, form.platformTargeting.length]);

  useEffect(() => {
    if (form.creativeTypes.length === 0 && form.mediums.length > 0) {
      setForm((current) => ({ ...current, mediums: [] }));
    }
  }, [form.creativeTypes.length, form.mediums.length]);

  const validateCore = () => {
    const nextErrors: BuilderErrors = {};
    const decimalPattern = /^\d+(\.\d+)?$/;
    if (!form.advertiser) nextErrors.advertiser = "Select an advertiser.";
    if (!form.insertionOrderId) nextErrors.insertionOrderId = "Select an insertion order.";
    if (!form.campaignName.trim()) nextErrors.campaignName = "Campaign name is required.";
    if (!form.startDate) nextErrors.startDate = "Start date is required.";
    if (!form.endDate) nextErrors.endDate = "End date is required.";
    const selectedPricingKey = (form.biddingStrategy || "smartCPM") as Exclude<BiddingStrategy, "">;
    const selectedStrategyValue = String(form.pricingBidValues?.[selectedPricingKey] ?? "").trim();
    if (!selectedStrategyValue) {
      nextErrors.pricingBidValue = `${selectedPricingKey === "smartCPM" ? "Smart CPM" : selectedPricingKey} Value is required.`;
    } else if (!decimalPattern.test(selectedStrategyValue) || Number(selectedStrategyValue) <= 0) {
      nextErrors.pricingBidValue = `${selectedPricingKey === "smartCPM" ? "Smart CPM" : selectedPricingKey} Value must be greater than 0.`;
    }
    if (!form.totalBudget.trim()) nextErrors.totalBudget = "Total budget is required.";
    
    if (form.totalBudget.trim() && (!decimalPattern.test(form.totalBudget.trim()) || Number(form.totalBudget) <= 0)) {
      nextErrors.totalBudget = "Total budget must be an greater than 0.";
    }
    if (form.dailyBudget.trim() && (!decimalPattern.test(form.dailyBudget.trim()) || Number(form.dailyBudget) <= 0)) {
      nextErrors.dailyBudget = "Daily budget must be an greater than 0.";
    }
    if (form.impressionTotalCap.trim() && (!decimalPattern.test(form.impressionTotalCap.trim()) || Number(form.impressionTotalCap) <= 0)) {
      nextErrors.impressionTotalCap = "Impression total cap must be greater than 0.";
    }
    if (form.impressionDailyCap.trim() && (!decimalPattern.test(form.impressionDailyCap.trim()) || Number(form.impressionDailyCap) <= 0)) {
      nextErrors.impressionDailyCap = "Impression daily cap must be greater than 0.";
    }
    const invalidSspBudget = form.selectedSsps.some((ssp) => {
      const value = String(form.supplyPartnerBudgets[ssp] ?? "").trim();
      return value.length === 0 || !decimalPattern.test(value) || Number(value) <= 0;
    });
    if (invalidSspBudget) nextErrors.sspDailyBudget = "Each SSP daily budget must be greater than 0.";
    const dealIdPattern = /^[a-zA-Z0-9_-]+$/;
    const invalidDealId = form.dealMappings.some((entry) => {
      const id = entry.dealId.trim();
      return id.length > 0 && !dealIdPattern.test(id);
    });
    if (invalidDealId) nextErrors.campaignName = "Deal ID must be alphanumeric (letters, numbers, _ or -).";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const buildCampaignRow = (status: CampaignListStatus): CampaignListRow => {
    const budget = Number(form.totalBudget) || 0;
    const dailyBudget = Number(form.dailyBudget) || 0;
    const pacingPercent = Math.max(24, Math.min(92, Math.round((dailyBudget / Math.max(1, budget / 30)) * 50 + (form.pacing === "Even" ? 8 : -3))));
    const pacing: CampaignPacingState = pacingPercent > 60 ? "Ahead" : pacingPercent < 45 ? "Behind" : "On track";
    const attachedCount = Math.max(1, form.selectedCreativeIds.length);
    const impressions = Math.max(25000, Math.round(budget * 42));
    const clicks = Math.max(120, Math.round(impressions * (0.0072 + attachedCount * 0.0006 + (form.platformTargeting.includes("CTV") ? 0.0003 : 0))));
    const ctr = Number((0.72 + attachedCount * 0.14 + (form.platformTargeting.includes("CTV") ? 0.08 : 0)).toFixed(1));
    const winRate = Math.max(22, Math.min(64, 24 + form.selectedSsps.length * 4 + form.dealMappings.filter((entry) => entry.dealId.trim()).length * 3));
    return {
      id: initialCampaign?.id ?? nextCampaignId,
      ioId: form.insertionOrderId,
      name: form.campaignName.trim(),
      advertiser: initialCampaign?.advertiser ?? scopedAdvertiser ?? form.advertiser,
      status,
      startDate: form.startDate,
      endDate: form.endDate,
      budget,
      spend: Math.round(budget * 0.34),
      impressions,
      clicks,
      ctr,
      winRate,
      pacing,
      pacingPercent,
      biddingStrategy: form.biddingStrategy === "CPM"
        ? "cpm"
        : form.biddingStrategy === "CPC"
          ? "cpc"
          : form.biddingStrategy === "CPA"
            ? "cpa"
            : form.biddingStrategy === "CPCV"
              ? "cpcv"
              : "smartCPM",
    };
  };

  const handleSave = (status: CampaignListStatus) => {
    if (!validateCore()) {
      setStep("core");
      setBuilderMessage("Please complete the required core settings before saving the campaign.");
      return;
    }
    const row = buildCampaignRow(status);
    const snapshot: CampaignBuilderSnapshot = {
      form,
      targetEntryModes,
      uploadedTargetFiles: Object.fromEntries(
        Object.entries(uploadedTargetFiles).map(([key, value]) => [key, { name: value.name, csvText: value.csvText }]),
      ),
    };
    onSave(row, initialCampaign ? `${row.name} updated successfully.` : `${row.name} created successfully.`, snapshot);
  };

  const stepIndex = steps.findIndex((item) => item.key === step);
  const isCoreComplete = useMemo(() => {
    if (!form.advertiser || !form.insertionOrderId || !form.campaignName.trim() || !form.startDate || !form.endDate || !form.totalBudget) return false;
    const start = new Date(form.startDate).getTime();
    const end = new Date(form.endDate).getTime();
    if (Number.isNaN(start) || Number.isNaN(end) || end < start) return false;
    return true;
  }, [form.advertiser, form.insertionOrderId, form.campaignName, form.startDate, form.endDate, form.totalBudget]);

  const goNext = () => {
    if (step === "core" && !validateCore()) {
      setBuilderMessage("Core settings still need a few required fields.");
      return;
    }
    if (step === "targeting" && !hasCreativeTypeSelection) {
      setTargetingErrors((current) => ({ ...current, creativeTypes: "Creative Type is required." }));
      return;
    }
    const next = steps[stepIndex + 1];
    if (next) setStep(next.key);
  };

  const goPrevious = () => {
    const previous = steps[stepIndex - 1];
    if (previous) setStep(previous.key);
  };

  const saveInlineIo = () => {
    const nextErrors: Partial<Record<"name" | "advertiser" | "startDate" | "endDate" | "totalBudget" | "dailyBudget", string>> = {};
    if (!newIoForm.name.trim()) nextErrors.name = "IO name is required.";
    if (!newIoForm.advertiser.trim()) nextErrors.advertiser = "Advertiser is required.";
    if (!newIoForm.startDate) nextErrors.startDate = "Start date is required.";
    if (!newIoForm.endDate) nextErrors.endDate = "End date is required.";
    if (!newIoForm.totalBudget || Number(newIoForm.totalBudget) <= 0) nextErrors.totalBudget = "Enter a valid total budget.";
    if (!newIoForm.dailyBudget || Number(newIoForm.dailyBudget) <= 0) nextErrors.dailyBudget = "Enter a valid daily budget.";
    if (Object.keys(nextErrors).length) {
      setNewIoFormErrors(nextErrors);
      return;
    }
    setNewIoFormErrors({});
    const id = `IO-${1011 + insertionOrders.length}`;
    const nextIo = {
      id,
      advertiser: newIoForm.advertiser,
      name: newIoForm.name,
      startDate: newIoForm.startDate,
      endDate: newIoForm.endDate,
      budget: Number(newIoForm.totalBudget),
      dailyBudget: Number(newIoForm.dailyBudget),
    };
    updateField("insertionOrderId", id);
    onCreateIo?.({
      id,
      name: nextIo.name,
      advertiser: nextIo.advertiser,
      startDate: nextIo.startDate,
      endDate: nextIo.endDate,
      totalBudget: nextIo.budget,
      dailyBudget: nextIo.dailyBudget,
    });
    setCreateIoOpen(false);
    setNewIoForm({ name: "", advertiser: form.advertiser, startDate: "", endDate: "", totalBudget: "", dailyBudget: "", kpiGoals: "" });
  };

  const previewActionBadge = (value: RuleAction | undefined) => value && value !== "na" ? <Badge className={value === "include" ? "border border-emerald-200 bg-emerald-50 text-emerald-700" : "border border-red-200 bg-red-50 text-red-600"}>{value}</Badge> : <Badge className="border border-slate-200 bg-slate-100 text-slate-500">NA</Badge>;

  useEffect(() => {
    if (!builderMessage) return;
    const timer = window.setTimeout(() => setBuilderMessage(null), 9000);
    return () => window.clearTimeout(timer);
  }, [builderMessage]);

  useEffect(() => {
    const activeKeys = Object.keys(targetingErrors).filter((key) => targetingErrors[key]);
    if (!activeKeys.length) return;
    const timer = window.setTimeout(() => {
      setTargetingErrors((current) => {
        const next = { ...current };
        activeKeys.forEach((key) => {
          next[key] = "";
        });
        return next;
      });
    }, 15000);
    return () => window.clearTimeout(timer);
  }, [targetingErrors]);

  return (
    <div className="mx-auto w-full max-w-[1160px] space-y-3 pt-2">
      {builderMessage ? (
        <div className="w-full max-w-[560px] rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          <div className="flex items-center justify-between gap-3">
            <span>{builderMessage}</span>
            <button onClick={() => setBuilderMessage(null)} className="text-red-500 transition hover:text-red-700"><X className="h-4 w-4" /></button>
          </div>
        </div>
      ) : null}

      <Card className="rounded-[18px] border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <CardContent className="p-4">
          <div className="grid gap-2.5 lg:grid-cols-5">
            {steps.map((item) => {
              const isActive = item.key === step;
              const isComplete = stepIndex > steps.findIndex((stepItem) => stepItem.key === item.key);
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    if (item.key !== "core" && !isCoreComplete) {
                      setBuilderMessage("Please complete Core Settings first to unlock the next tabs.");
                      setStep("core");
                      return;
                    }
                    if (item.key !== "core" && !validateCore()) {
                      setBuilderMessage("Please complete Core Settings first to unlock the next tabs.");
                      setStep("core");
                      return;
                    }
                    setStep(item.key);
                  }}
                  className={[
                    "flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition",
                    isActive ? "border-blue-200 bg-blue-50 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]" : "border-slate-200 bg-white hover:bg-blue-50",
                  ].join(" ")}
                >
                  <div className={[
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold",
                    isActive || isComplete ? "bg-gradient-to-br from-[#0066cc] to-[#1e40af] text-white" : "bg-slate-100 text-slate-500",
                  ].join(" ")}>{item.index}</div>
                  <div>
                  <div className={["text-[14.5px] font-extrabold uppercase tracking-[0.12em]", isActive ? "text-slate-950" : "text-slate-700"].join(" ")}>{item.label}</div>
                  <div className="text-[13px] font-normal text-slate-500">{item.key === "core" ? "Setup" : item.key === "targeting" ? "Rules" : item.key === "optimization" ? "Controls" : item.key === "creatives" ? "Assets" : "Review"}</div>
                </div>
              </button>
            );
            })}
          </div>
        </CardContent>
      </Card>

      {step === "core" ? (
        <div className="grid gap-4">
          <CoreSetupStep
            advertiserLocked={advertiserLocked}
            form={form}
            updateField={updateField}
            errors={errors}
            advertisers={advertisers}
            initialCampaign={initialCampaign}
            availableIoOptions={availableIoOptions}
            defaultAdvertiser={defaultAdvertiser}
            setNewIoForm={setNewIoForm}
            setNewIoFormErrors={setNewIoFormErrors}
            setCreateIoOpen={setCreateIoOpen}
            selectedIo={selectedIo}
            formatDateRange={formatDateRange}
            formatMoney={formatMoney}
          />

          <CoreDeliveryStep
            form={form}
            updateField={updateField}
            updateFrequencyCapCount={updateFrequencyCapCount}
            nudgeFrequencyCapCount={nudgeFrequencyCapCount}
            dayOptions={dayOptions}
            toggleArrayValue={toggleArrayValue}
            schedulingDayOptions={schedulingDayOptions}
            schedulingHourOptions={schedulingHourOptions}
            toggleSchedulingDay={toggleSchedulingDay}
            toggleSchedulingHourColumn={toggleSchedulingHourColumn}
            isScheduleDragging={isScheduleDragging}
            setIsScheduleDragging={setIsScheduleDragging}
            scheduleDragSelectValue={scheduleDragSelectValue}
            setScheduleDragSelectValue={setScheduleDragSelectValue}
            setForm={setForm}
            setHourlyScheduleCell={setHourlyScheduleCell}
            toggleHourlySchedule={toggleHourlySchedule}
            pendingSupplyPartner={pendingSupplyPartner}
            availableSupplyPartnerOptions={availableSupplyPartnerOptions}
            setPendingSupplyPartner={setPendingSupplyPartner}
            availableSupplyPartners={availableSupplyPartners}
            addSupplyPartner={addSupplyPartner}
            totalSupplyBudget={totalSupplyBudget}
            updateSupplyPartnerBudget={updateSupplyPartnerBudget}
            removeSupplyPartner={removeSupplyPartner}
            errors={errors}
            addDealMapping={addDealMapping}
            updateDealMapping={updateDealMapping}
            exchangeOptions={exchangeOptions}
            removeDealMapping={removeDealMapping}
          />
        </div>
      ) : null}

      {step === "targeting" ? (
        <div className="grid gap-4">
          <TargetingSetupStep
            hasPlatformSelection={hasPlatformSelection}
            hasCreativeTypeSelection={hasCreativeTypeSelection}
            form={form}
            targetingErrors={targetingErrors}
            toggleArrayValue={toggleArrayValue}
            platformOptions={platformOptions}
            creativeTypeOptions={creativeTypeOptions}
            mediumOptions={mediumOptions}
            osCatalog={osCatalog}
            toggleOsVersion={toggleOsVersion}
            setForm={setForm}
            platformTargeting={form.platformTargeting}
            setTargetingErrors={setTargetingErrors}
            updateField={updateField}
            brandDropdownOpen={brandDropdownOpen}
            setBrandDropdownOpen={setBrandDropdownOpen}
            deviceBrandOptions={deviceBrandOptions}
            toggleDeviceBrand={toggleDeviceBrand}
            deviceBrandModelLibrary={deviceBrandModelLibrary}
            removeDeviceBrand={removeDeviceBrand}
            openModelDropdownForBrand={openModelDropdownForBrand}
            setOpenModelDropdownForBrand={setOpenModelDropdownForBrand}
            updateDeviceBrandConfig={updateDeviceBrandConfig}
            devicePricingOptions={devicePricingOptions}
          />
          <TargetingDeliveryStep
            form={form}
            connectionOptions={connectionOptions}
            browserOptions={browserOptions}
            adPositionOptions={adPositionOptions}
            toggleArrayValue={toggleArrayValue}
            carrierInput={carrierInput}
            setCarrierInput={setCarrierInput}
            iabInput={iabInput}
            setIabInput={setIabInput}
            languageInput={languageInput}
            setLanguageInput={setLanguageInput}
            locationInput={locationInput}
            setLocationInput={setLocationInput}
            setTargetEntryModes={setTargetEntryModes}
            applyPendingTargetCsv={applyPendingTargetCsv}
            pushTag={pushTag}
            uploadPendingTargetCsv={uploadPendingTargetCsv}
            pendingTargetFiles={pendingTargetFiles}
            clearPendingTargetFile={clearPendingTargetFile}
            uploadedTargetFiles={uploadedTargetFiles}
            clearUploadedTargetFile={clearUploadedTargetFile}
            targetingErrors={targetingErrors}
            setForm={setForm}
            removeTag={removeTag}
            updateField={updateField}
            hyperlocalPlaceInput={hyperlocalPlaceInput}
            setHyperlocalPlaceInput={setHyperlocalPlaceInput}
            hyperlocalRadiusInput={hyperlocalRadiusInput}
            setHyperlocalRadiusInput={setHyperlocalRadiusInput}
            hyperlocalCoordinateInput={hyperlocalCoordinateInput}
            setHyperlocalCoordinateInput={setHyperlocalCoordinateInput}
            hyperlocalCoordinateRadiusInput={hyperlocalCoordinateRadiusInput}
            setHyperlocalCoordinateRadiusInput={setHyperlocalCoordinateRadiusInput}
            addHyperlocalPlace={addHyperlocalPlace}
            hyperlocalMapPoints={hyperlocalMapPoints}
            defaultGeoAnchor={defaultGeoAnchor}
            removeHyperlocalEntry={removeHyperlocalEntry}
            addPixel={addPixel}
            updatePixel={updatePixel}
            removePixel={removePixel}
          />
        </div>
      ) : null}

      {step === "optimization" ? (
        <div className="grid gap-4">
          <SectionCard title="Optimization">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-[14px] text-slate-600">
              This section will roll out soon.
            </div>
          </SectionCard>
        </div>
      ) : null}

      {step === "creatives" ? (
        <CreativesStep
          creativeSearch={creativeSearch}
          setCreativeSearch={setCreativeSearch}
          setCreativePage={setCreativePage}
          creativeAttachmentFilter={creativeAttachmentFilter}
          setCreativeAttachmentFilter={setCreativeAttachmentFilter}
          creativeTypeFilter={creativeTypeFilter}
          setCreativeTypeFilter={setCreativeTypeFilter}
          paginatedCreatives={paginatedCreatives}
          form={form}
          toggleCreativeSelection={toggleCreativeSelection}
          updateField={updateField}
          creativePageSize={creativePageSize}
          setCreativePageSize={setCreativePageSize}
          normalizedCreativePage={normalizedCreativePage}
          creativeTotalPages={creativeTotalPages}
          advertiserCreativeIds={creativeInventory.filter((row) => row.advertiser === form.advertiser).map((row) => row.id)}
          selectedCreativeCount={form.selectedCreativeIds.length}
          onAddAllCreatives={() => {
            const allIds = creativeInventory.filter((row) => row.advertiser === form.advertiser).map((row) => row.id);
            updateField("selectedCreativeIds", Array.from(new Set(allIds)));
          }}
        />
      ) : null}

      {step === "preview" ? (
        <PreviewStep
          form={form}
          selectedIo={selectedIo}
          formatDateRange={formatDateRange}
          formatMoney={formatMoney}
          totalSupplyBudget={totalSupplyBudget}
          setStep={setStep}
          selectedCreativeRows={selectedCreativeRows}
          expandedCreativeId={expandedCreativeId}
          setExpandedCreativeId={setExpandedCreativeId}
        />
      ) : null}

      <div className="flex flex-col gap-2.5 rounded-[18px] border border-slate-200 bg-white px-4 py-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:flex-row sm:items-center sm:justify-between">
        <div className="text-[13px] font-normal text-slate-500">Step {stepIndex + 1} of {steps.length}</div>
        <div className="flex flex-wrap items-center justify-end gap-3">
          {initialCampaign ? (
            <>
              <Button variant="secondary" className="h-10 rounded-[18px] px-4 text-[14px] font-medium text-red-700 !border-red-200 !bg-red-50 hover:!bg-red-100" onClick={() => { resetBuilderState(); onCancel(); }}>Abort</Button>
              <button type="button" onClick={goNext} disabled={stepIndex === steps.length - 1} className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-[13px] font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50">Next</button>
              <Button className="h-10 rounded-2xl px-5" onClick={() => handleSave(initialCampaign?.status ?? "Active")}>Save & Exit</Button>
            </>
          ) : (
            <>
              <Button variant="secondary" className="h-10 rounded-[18px] px-4 text-[14px] font-medium text-red-700 !border-red-200 !bg-red-50 hover:!bg-red-100" onClick={() => { resetBuilderState(); onCancel(); }}>Abort</Button>
              <Button variant="secondary" className="h-10 rounded-xl border-amber-200 bg-amber-50 px-4 text-[13px] font-semibold text-amber-700 hover:bg-amber-100" onClick={() => handleSave("Draft")}>Save Draft</Button>
              <Button className="h-10 rounded-2xl px-5" onClick={step === "preview" ? () => handleSave("Active") : goNext}>Save & Next</Button>
            </>
          )}
        </div>
      </div>

      {createIoOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-sm">
          <div className="w-full max-w-[920px] overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.22)]">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4">
              <h3 className="text-[20px] font-semibold tracking-tight text-slate-950">Create Insertion Order</h3>
              <button
                onClick={() => setCreateIoOpen(false)}
                className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="max-h-[72vh] overflow-y-auto px-6 py-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-[15px] font-semibold text-slate-700">Name <span className="text-red-500">*</span></label>
                  <input value={newIoForm.name} onChange={(e) => setNewIoForm((c) => ({ ...c, name: e.target.value }))} placeholder="IO name" className={["h-10 w-full rounded-xl border px-4 text-[14px] text-slate-800 outline-none transition focus:border-blue-400", newIoFormErrors.name ? "border-red-300 bg-red-50/40" : "border-slate-200"].join(" ")} />
                  {newIoFormErrors.name ? <div className="text-xs font-medium text-red-500">{newIoFormErrors.name}</div> : null}
                </div>
                <div className="space-y-2">
                  <label className="text-[15px] font-semibold text-slate-700">Advertiser <span className="text-red-500">*</span></label>
                  <select disabled value={newIoForm.advertiser || form.advertiser} className={["h-10 w-full rounded-xl border px-4 text-[14px] outline-none", newIoFormErrors.advertiser ? "border-red-300 bg-red-50/40 text-slate-800" : "border-slate-200 bg-slate-100 text-slate-500"].join(" ")}>
                    <option>{newIoForm.advertiser || form.advertiser || "Select Advertiser"}</option>
                  </select>
                  {newIoFormErrors.advertiser ? <div className="text-xs font-medium text-red-500">{newIoFormErrors.advertiser}</div> : null}
                </div>
                <div className="space-y-2">
                  <label className="text-[15px] font-semibold text-slate-700">Start Date <span className="text-red-500">*</span></label>
                  <input type="date" value={newIoForm.startDate} onChange={(e) => setNewIoForm((c) => ({ ...c, startDate: e.target.value }))} className={["h-10 w-full rounded-xl border px-4 text-[14px] text-slate-800 outline-none transition focus:border-blue-400", newIoFormErrors.startDate ? "border-red-300 bg-red-50/40" : "border-slate-200"].join(" ")} />
                  {newIoFormErrors.startDate ? <div className="text-xs font-medium text-red-500">{newIoFormErrors.startDate}</div> : null}
                </div>
                <div className="space-y-2">
                  <label className="text-[15px] font-semibold text-slate-700">End Date <span className="text-red-500">*</span></label>
                  <input type="date" value={newIoForm.endDate} onChange={(e) => setNewIoForm((c) => ({ ...c, endDate: e.target.value }))} className={["h-10 w-full rounded-xl border px-4 text-[14px] text-slate-800 outline-none transition focus:border-blue-400", newIoFormErrors.endDate ? "border-red-300 bg-red-50/40" : "border-slate-200"].join(" ")} />
                  {newIoFormErrors.endDate ? <div className="text-xs font-medium text-red-500">{newIoFormErrors.endDate}</div> : null}
                </div>
                <div className="space-y-2">
                  <label className="text-[15px] font-semibold text-slate-700">Total Budget <span className="text-red-500">*</span></label>
                  <input type="number" value={newIoForm.totalBudget} onChange={(e) => setNewIoForm((c) => ({ ...c, totalBudget: e.target.value }))} placeholder="10000" className={["h-10 w-full rounded-xl border px-4 text-[14px] text-slate-800 outline-none transition focus:border-blue-400", newIoFormErrors.totalBudget ? "border-red-300 bg-red-50/40" : "border-slate-200"].join(" ")} />
                  {newIoFormErrors.totalBudget ? <div className="text-xs font-medium text-red-500">{newIoFormErrors.totalBudget}</div> : null}
                </div>
                <div className="space-y-2">
                  <label className="text-[15px] font-semibold text-slate-700">Daily Budget <span className="text-red-500">*</span></label>
                  <input type="number" value={newIoForm.dailyBudget} onChange={(e) => setNewIoForm((c) => ({ ...c, dailyBudget: e.target.value }))} placeholder="500" className={["h-10 w-full rounded-xl border px-4 text-[14px] text-slate-800 outline-none transition focus:border-blue-400", newIoFormErrors.dailyBudget ? "border-red-300 bg-red-50/40" : "border-slate-200"].join(" ")} />
                  {newIoFormErrors.dailyBudget ? <div className="text-xs font-medium text-red-500">{newIoFormErrors.dailyBudget}</div> : null}
                </div>
              </div>
              <div className="mt-4 space-y-3">
                <button type="button" className="text-[15px] font-semibold uppercase tracking-[0.04em] text-slate-600">
                  Add More Information
                </button>
                <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
                  <label className="space-y-2">
                    <span className="text-[15px] font-semibold text-slate-700">Enter KPI/Goals</span>
                    <textarea value={newIoForm.kpiGoals} onChange={(e) => setNewIoForm((c) => ({ ...c, kpiGoals: e.target.value.slice(0, 600) }))} placeholder="Enter KPI/Goals" className="min-h-[128px] w-full rounded-2xl border border-slate-200 px-4 py-3 text-[15px] text-slate-800 outline-none transition focus:border-blue-400" />
                    <div className="text-right text-xs text-slate-500">Max. 600 characters • {newIoForm.kpiGoals.length}/600</div>
                  </label>
                </div>
                <div className="space-y-2">
                  <div className="text-[15px] font-semibold text-slate-700">Select Files</div>
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-4">
                    <div className="text-sm font-semibold text-slate-800">SELECT FILES</div>
                    <div className="mt-1 text-xs text-slate-500">Supported File Types: Image, PDF, Plain Text &amp; Word docx.</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 border-t border-slate-100 px-6 py-4">
              <Button variant="secondary" className="h-11 rounded-2xl px-6" onClick={() => setCreateIoOpen(false)}>Cancel</Button>
              <Button className="h-11 rounded-2xl px-6" onClick={saveInlineIo}>Save IO</Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
