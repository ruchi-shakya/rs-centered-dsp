import JSZip from "jszip";
import { useEffect, useState, useCallback, useRef } from "react";
import { IAB_CATEGORY_OPTIONS, IAB_TAXONOMY } from "./iabTaxonomy";
import type { CreativeTrackerRows } from "./creatives.types";

type CreativeType = "Image" | "Native" | "HTML5" | "JS Tag" | "Video" | "Audio" | "Category Based";
type StepState = "pending" | "active" | "done";
interface TrackerRow { id: number; value: string; }
type TrackerMode = "url" | "js";
const TRACKER_MODE_PREFIX: Record<TrackerMode, string> = { url: "__trk_url__", js: "__trk_js__" };
const CREATIVE_PREVIEW_STORAGE_KEY = "dsp_creative_preview_v1";
function getTrackerMode(value: unknown): TrackerMode {
  const normalized = typeof value === "string" ? value : value == null ? "" : String(value);
  if (normalized.startsWith(TRACKER_MODE_PREFIX.js)) return "js";
  if (normalized.startsWith(TRACKER_MODE_PREFIX.url)) return "url";
  const trimmed = normalized.trim();
  if (!trimmed) return "url";
  if (/^<script\b/i.test(trimmed) || /<\/?[a-z][\s\S]*>/i.test(trimmed) && !/^https?:\/\//i.test(trimmed)) return "js";
  return "url";
}
function stripTrackerModePrefix(value: unknown) {
  const normalized = typeof value === "string" ? value : value == null ? "" : String(value);
  if (normalized.startsWith(TRACKER_MODE_PREFIX.js)) return normalized.slice(TRACKER_MODE_PREFIX.js.length);
  if (normalized.startsWith(TRACKER_MODE_PREFIX.url)) return normalized.slice(TRACKER_MODE_PREFIX.url.length);
  return normalized;
}
function encodeTrackerValue(value: unknown, mode: TrackerMode) {
  return `${TRACKER_MODE_PREFIX[mode]}${stripTrackerModePrefix(value)}`;
}
function trackerVisibleValue(value: unknown) {
  return stripTrackerModePrefix(value);
}
function readStoredCreativePreview(fileName?: string) {
  if (typeof window === "undefined" || !fileName) return "";
  try {
    return window.localStorage.getItem(`${CREATIVE_PREVIEW_STORAGE_KEY}:file:${fileName}`) ?? "";
  } catch {
    return "";
  }
}
interface CreativeAssetRow {
  id: number;
  creativeName: string;
  fileName: string;
  fileType: string;
  previewUrl: string;
  clickUrl: string;
  dimension: string;
  jsTag?: string;
  creativeTags?: string;
  iabCategories?: string[];
  trackers?: CreativeTrackerRows;
  measurementTrackers?: Record<string, string[]>;
  backupFileName?: string;
  backupPreviewUrl?: string;
}
interface BuilderForm {
  creativeType: CreativeType;
  imgName: string; imgClickUrl: string; imgDimension: string; imgWidth: string; imgHeight: string; imgAltText: string;
  natName: string; natCta: string; natTitle: string; natBrand: string; natDesc: string; natDesc2: string; natRating: string; natLikeCount: string; natDownloadCount: string; natPrice: string; natSalePrice: string; natDisplayUrl: string; natPhone: string; natAddress: string; natClickUrl: string;
  natTemplate: string; natPlacementType: string; natContextType: string; natVersion: string; natIabCategory: string; natLanguage: string;
  natUniversalAdId: string; natCreativeId: string; natCampaign: string; natStatus: string;
  natMainImageName: string; natIconImageName: string; natLogoImageName: string;
  natMainImagePreviewUrl: string; natIconImagePreviewUrl: string; natLogoImagePreviewUrl: string;
  natMainImageUrl: string; natIconImageUrl: string; natLogoImageUrl: string;
  natMainImageWidth: string; natMainImageHeight: string; natMainImageAspectRatio: string;
  natIconImageWidth: string; natIconImageHeight: string; natIconImageAspectRatio: string;
  natLogoImageWidth: string; natLogoImageHeight: string; natLogoImageAspectRatio: string;
  natVideoUrl: string; natVideoFileName: string; natVideoPreviewUrl: string; natVideoDuration: string; natVideoWidth: string; natVideoHeight: string; natVideoAspectRatio: string; natVideoFileSize: string; natVideoMinDuration: string; natVideoMaxDuration: string;
  natVastWidth: string; natVastHeight: string; natVastDuration: string; natVastAspectRatio: string;
  natVideoProtocols: string[]; natVideoMimeTypes: string[];
  natClickDeepLink: string; natFallbackUrl: string; natClickOverride: string; natClickTrackers: string;
  natEventImpression: string[]; natEventJsImpression: string; natEventView50: string[]; natEventView100: string[]; natEventViewVideo50: string[];
  natMeasurementVendor: string; natMeasurementIntegration: string; natMeasurementTagType: string; natMeasurementTag: string;
  natPrivacyUrl: string; natPrivacyText: string; natGdprConsent: string; natUsPrivacy: string; natCoppa: string; natAdDisclosure: string;
  h5Name: string; h5ClickTag: string; h5Dimension: string; h5ClickUrl: string;
  jsName: string; jsDimension: string; jsTag: string; jsSecure: string; jsValidation: string;
  vidSource: "" | "file" | "url" | "xml"; vidAdType: string;
  vidName: string; vidAssetType: string; vidDuration: string; vidSkippable: string; vidClickUrl: string;
  vidFileName: string; vidFileType: string; vidResolution: string; vidAspectRatio: string; vidFileSize: string; vidBitrate: string; vidMimeType: string;
  vidCodec: string; vidAudioTrack: string; vidDelivery: string;
  vidVastUrl: string; vidMaxWrapperDepth: string; vidWrapperTimeout: string; vidVastVersion: string; vidAdSystem: string; vidUniversalAdId: string; vidMediaFileUrl: string; vidWrapperCount: string; vidContainsVpaid: string;
  vidVastProtocols: string; vidApiFrameworks: string; vidStartDelay: string; vidStartDelaySeconds: string; vidLinearity: string; vidSkipAllowed: string;
  vidVastXml: string; vidSchemaCheck: string; vidAdTitle: string; vidSequence: string; vidMezzanineFile: string;
  vidPlacement: string; vidSkipOffset: string; vidSecureDelivery: string; vidInteractiveApiFramework: string; vidAdPodPosition: string; vidConditionalAd: string;
  vidClickOverride: string; vidClickTrackingUrls: string;
  vidMeasurementVendor: string; vidIntegrationMethod: string; vidVerificationTag: string;
  vidMeasurementTags: TrackerRow[];
  measurementVendor: string;
  measurementTags: TrackerRow[];
  measurementVendors: string[];
  measurementTagsByVendor: Record<string, TrackerRow[]>;
  measurementTrackers?: Record<string, string[]>;
  vidAdDomain: string; vidIabCategory: string; vidLanguage: string;
  vidCompanionAttach: string; vidCompanionSize: string; vidCompanionWidth: string; vidCompanionHeight: string; vidCompanionImageName: string; vidCompanionClickUrl: string;
  vidCtvCertified: string; vidLetterbox: string; vidServerToServerTracking: string; vidQrCodePresent: string;
  videotrackerImpression: string; videotrackerCreativeView: string; videotrackerStart: string; videotrackerFirstQuartile: string; videotrackerMidpoint: string; videotrackerThirdQuartile: string; videotrackerComplete: string; videotrackerSkipClose: string; videotrackerMuteUnmute: string; videotrackerError: string;
  audSource: "" | "file" | "url" | "xml"; audAssetType: string;
  audName: string; audClickUrl: string; audProtocol: string; audApiFrameworks: string; audVastProtocols: string; audDuration: string; audMimeType: string; audBitrate: string; audSampleRate: string; audChannels: string; audSkippable: string; audSkipOffset: string; audFileName: string; audFileType: string; audFileSize: string; audResolution: string; audAspectRatio: string; audVastUrl: string; audVastXml: string; audVastVersion: string; audMediaFileUrl: string;
  audStartDelay: string; audStartDelaySeconds: string; audLinearity: string; audSkipAllowed: string;
  audCompanionAttach: string; audCompanionSize: string; audCompanionWidth: string; audCompanionHeight: string; audCompanionImageName: string; audCompanionClickUrl: string;
  audiotrackerImpression: string; audiotrackerCreativeView: string; audiotrackerClick: string; audiotrackerStart: string; audiotrackerFirstQuartile: string; audiotrackerMidpoint: string; audiotrackerThirdQuartile: string; audiotrackerComplete: string; audiotrackerError: string; audiotrackerMute: string; audiotrackerUnmute: string; audiotrackerPause: string; audiotrackerResume: string; audiotrackerSkip: string; audiotrackerClose: string;
  catName: string; catCategory: string; catTemplate: string; catClickUrl: string;
  previewUrl?: string;
  fileName?: string;
  fileType?: string;
  backupFileName?: string;
  backupPreviewUrl?: string;
  brandSafetyEnabled: boolean;
  creativeTags: string;
  iabCategories: string[];
  trackingPerAsset: boolean;
  measurementTrackingPerAsset: boolean;
  clickUrlPerAsset: boolean;
  assets: CreativeAssetRow[];
  impTrackers: TrackerRow[]; clickTrackers: TrackerRow[]; viewabilityTags: TrackerRow[];
}
type SetFn = <K extends keyof BuilderForm>(key: K, val: BuilderForm[K]) => void;
type VideoFieldErrors = {
  advertiser: string;
  adomain: string;
  source: string;
  file: string;
  clickUrl: string;
  name: string;
  dimension: string;
  protocols: string;
  apiFrameworks: string;
  startDelay: string;
  linearity: string;
  skipAllowed: string;
  skipOffset: string;
  companionAttach: string;
  companionSize: string;
  companionWidth: string;
  companionHeight: string;
  companionImage: string;
  companionClickUrl: string;
};
type TrackerSectionErrors = {
  common: {
    impTrackers: string[];
    clickTrackers: string[];
    viewabilityTags: string[];
    measurementTagsByVendor: Record<string, string[]>;
  };
  assets: {
    trackers: Record<number, { impression: string[]; click: string[]; viewability: string[] }>;
    measurement: Record<number, Record<string, string[]>>;
  };
  events: Record<string, string>;
};

const RAIL_ITEMS: { type: CreativeType; desc: string; icon: JSX.Element; accent: { bg: string; fg: string; border: string } }[] = [
  { type: "Image", desc: "Static banner creative", accent: { bg: "#eaf2ff", fg: "#2f66e3", border: "#c9dcff" }, icon: <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1" y="1" width="14" height="14" rx="3" stroke="currentColor" strokeWidth="1.5"/><path d="M1 10l3.5-3.5 2.5 2.5 2.5-2.5L15 11" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/><circle cx="5.5" cy="5.5" r="1.2" fill="currentColor"/></svg> },
  { type: "Native", desc: "Title, body, CTA, image", accent: { bg: "#eaf7ef", fg: "#2c9a5e", border: "#c6ead6" }, icon: <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1" y="1" width="14" height="14" rx="3" stroke="currentColor" strokeWidth="1.5"/><path d="M3 5h5M3 8h10M3 11h7" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg> },
  { type: "HTML5", desc: "Rich media ZIP creative", accent: { bg: "#efeaff", fg: "#7c55e6", border: "#ddd3ff" }, icon: <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M4 2 2 8l2 6M12 2l2 6-2 6M9.5 3.5l-3 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg> },
  { type: "JS Tag", desc: "Third-party hosted tag", accent: { bg: "#fff2e7", fg: "#d97706", border: "#f6d3b0" }, icon: <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1" y="1" width="14" height="14" rx="3" stroke="currentColor" strokeWidth="1.5"/><path d="M6 5.5 3.5 8 6 10.5M10 5.5 12.5 8 10 10.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg> },
  { type: "Video", desc: "VAST, CTV, video", accent: { bg: "#fdecec", fg: "#d9534f", border: "#f6c8c8" }, icon: <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.5"/><polygon points="6.5,5.5 11,8 6.5,10.5" fill="currentColor"/></svg> },
  { type: "Audio", desc: "Audio file, audio tag", accent: { bg: "#e6fbf8", fg: "#1aa6a0", border: "#c7f0eb" }, icon: <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.5"/><path d="M6.4 5.5 11 8l-4.6 2.5V5.5Z" fill="currentColor"/></svg> },
  { type: "Category Based", desc: "Template-based creative", accent: { bg: "#eef0f4", fg: "#56657f", border: "#d8dfe7" }, icon: <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1" y="1" width="6.5" height="6.5" rx="1.5" stroke="currentColor" strokeWidth="1.5"/><rect x="8.5" y="1" width="6.5" height="6.5" rx="1.5" stroke="currentColor" strokeWidth="1.5"/><rect x="1" y="8.5" width="6.5" height="6.5" rx="1.5" stroke="currentColor" strokeWidth="1.5"/><rect x="8.5" y="8.5" width="6.5" height="6.5" rx="1.5" stroke="currentColor" strokeWidth="1.5"/></svg> },
];
const VIDEO_VAST_PROTOCOL_OPTIONS = [
  { value: "2", label: "VAST 2.0 (2)" },
  { value: "3", label: "VAST 3.0 (3)" },
  { value: "5", label: "VAST 2.0 Wrapper (5)" },
  { value: "6", label: "VAST 3.0 Wrapper (6)" },
  { value: "7", label: "VAST 4.0 (7)" },
  { value: "8", label: "VAST 4.0 Wrapper (8)" },
  { value: "11", label: "VAST 4.1 (11)" },
  { value: "12", label: "VAST 4.1 Wrapper (12)" },
  { value: "13", label: "VAST 4.2 (13)" },
  { value: "14", label: "VAST 4.2 Wrapper (14)" },
];
const VIDEO_API_FRAMEWORK_OPTIONS = [
  { value: "1", label: "VPAID 1.0 (1)" },
  { value: "2", label: "VPAID 2.0 (2)" },
  { value: "3", label: "MRAID 1.0 (3)" },
  { value: "4", label: "ORMMA (4)" },
  { value: "5", label: "MRAID 2.0 (5)" },
  { value: "6", label: "MRAID 3.0 (6)" },
  { value: "7", label: "OMID 1.0 (7)" },
  { value: "8", label: "SIMID 1.0 (8)" },
  { value: "9", label: "SIMID 1.1 (9)" },
];
const VIDEO_START_DELAY_OPTIONS = [
  { value: "0", label: "0 — Pre-roll" },
  { value: "-1", label: "-1 — Generic Mid-roll" },
  { value: "-2", label: "-2 — Generic Post-roll" },
  { value: "positive", label: ">0 — Mid-roll, value indicates start delay in seconds" },
];
const VIDEO_LINEARITY_OPTIONS = [
  { value: "1", label: "1 — Linear (In-stream)" },
  { value: "2", label: "2 — Non-linear (Overlay)" },
];
const VIDEO_SKIP_ALLOWED_OPTIONS = [
  { value: "0", label: "0 — No, Non-skippable" },
  { value: "1", label: "1 — Yes, User can skip" },
];
const AUDIO_DAAST_PROTOCOL_OPTIONS = [
  { value: "VAST 4.1", label: "VAST 4.1" },
  { value: "VAST 4.2", label: "VAST 4.2" },
  { value: "VAST 4.3", label: "VAST 4.3" },
  { value: "DAAST 1.0", label: "DAAST 1.0" },
  { value: "DAAST 1.1", label: "DAAST 1.1" },
  { value: "VAST 3.0", label: "VAST 3.0" },
];
const AUDIO_API_FRAMEWORK_OPTIONS = [
  { value: "7", label: "OMID 1.0 (7)" },
  { value: "8", label: "SIMID 1.0 (8)" },
  { value: "9", label: "SIMID 1.1 (9)" },
];
const AUDIO_START_DELAY_OPTIONS = [
  { value: "0", label: "Pre-Roll (0)" },
  { value: "-1", label: "Generic Mid-Roll (-1)" },
  { value: "-2", label: "Generic Post-roll (-2)" },
];
const AUDIO_SKIP_ALLOWED_OPTIONS = [
  { value: "0", label: "0 — No, Non-skippable" },
  { value: "1", label: "1 — Yes, User can skip" },
];
const VIDEO_COMPANION_DIMENSION_OPTIONS = [
  { value: "300×250", label: "300×250" },
  { value: "320×50", label: "320×50" },
  { value: "728×90", label: "728×90" },
  { value: "300×600", label: "300×600" },
  { value: "160×600", label: "160×600" },
  { value: "970×250", label: "970×250" },
  { value: "Custom", label: "Custom" },
];
function getCompanionBannerDimensions(size: string) {
  const normalized = size.replace(/×/g, "x");
  const [width = "", height = ""] = normalized.split("x");
  return { width, height };
}
const STEPS = [{ label: "Choose Type", sub: "Select creative format" }, { label: "Configure", sub: "Upload & setup" }, { label: "Tracking", sub: "Pixels & macros" }, { label: "Preview", sub: "Review creative" }];
let _trackerId = 3;
const mkTracker = (v = ""): TrackerRow => ({ id: _trackerId++, value: v });
function createTrackerRows(values?: string[], tabbed = false) {
  return (values?.length ? values : [""]).map((value, index) => ({
    id: index + 1,
    value: tabbed ? encodeTrackerValue(value, getTrackerMode(value)) : value,
  }));
}
function cloneTrackerRows(rows?: CreativeTrackerRows): CreativeTrackerRows | undefined {
  if (!rows) return undefined;
  return {
    impression: [...rows.impression],
    click: [...rows.click],
    viewability: [...rows.viewability],
  };
}
function cloneMeasurementTrackerMap(rows?: Record<string, string[]>): Record<string, string[]> | undefined {
  if (!rows) return undefined;
  return Object.fromEntries(Object.entries(rows).map(([vendor, values]) => [vendor, [...values]]));
}
function snapshotTrackerRows(rows: { id: number; value: string }[]): string[] {
  return rows.map((row) => row.value);
}
type OptionItem = { value: string; label: string };
function parseSelectedOptionValues(value: string) {
  return value.split(",").map((item) => item.trim()).filter(Boolean);
}
function summarizeSelectedOptions(selectedValues: string[], options: OptionItem[], placeholder: string) {
  if (!selectedValues.length) return placeholder;
  const labels = selectedValues.map((value) => options.find((option) => option.value === value)?.label ?? value).filter(Boolean);
  return labels.length > 2 ? `${labels.slice(0, 2).join(", ")}, +${labels.length - 2} more` : labels.join(", ");
}
const INITIAL_FORM: BuilderForm = {
  creativeType: "Image",
  imgName: "", imgClickUrl: "", imgDimension: "", imgWidth: "", imgHeight: "", imgAltText: "",
  natName: "", natCta: "", natTitle: "", natBrand: "", natDesc: "", natDesc2: "", natRating: "", natLikeCount: "", natDownloadCount: "", natPrice: "", natSalePrice: "", natDisplayUrl: "", natPhone: "", natAddress: "", natClickUrl: "",
  natTemplate: "", natPlacementType: "1 — In-feed / In-stream", natContextType: "1 — Content-centric (article, news, video)", natVersion: "1.2", natIabCategory: "IAB1 — Arts & Entertainment", natLanguage: "en — English",
  natUniversalAdId: "", natCreativeId: "", natCampaign: "", natStatus: "Draft",
  natMainImageName: "", natIconImageName: "", natLogoImageName: "",
  natMainImagePreviewUrl: "", natIconImagePreviewUrl: "", natLogoImagePreviewUrl: "",
  natMainImageUrl: "", natIconImageUrl: "", natLogoImageUrl: "",
  natMainImageWidth: "", natMainImageHeight: "", natMainImageAspectRatio: "",
  natIconImageWidth: "", natIconImageHeight: "", natIconImageAspectRatio: "",
  natLogoImageWidth: "", natLogoImageHeight: "", natLogoImageAspectRatio: "",
  natVideoUrl: "", natVideoFileName: "", natVideoPreviewUrl: "", natVideoDuration: "", natVideoWidth: "", natVideoHeight: "", natVideoAspectRatio: "", natVideoFileSize: "", natVideoMinDuration: "", natVideoMaxDuration: "",
  natVastWidth: "", natVastHeight: "", natVastDuration: "", natVastAspectRatio: "",
  natVideoProtocols: ["VAST 2.0", "VAST 3.0", "VAST 4.0", "VAST 4.2"],
  natVideoMimeTypes: ["video/mp4"],
  natClickDeepLink: "", natFallbackUrl: "", natClickOverride: "No override — use link URL", natClickTrackers: "",
  natEventImpression: [""], natEventJsImpression: "", natEventView50: [""], natEventView100: [""], natEventViewVideo50: [""],
  natMeasurementVendor: "None", natMeasurementIntegration: "JS Tag (native friendly)", natMeasurementTagType: "JavaScript", natMeasurementTag: "",
  natPrivacyUrl: "", natPrivacyText: "", natGdprConsent: "Auto (detect from bid request regs.gdpr)", natUsPrivacy: "Auto (detect from regs.ext.us_privacy)", natCoppa: "No — not directed at children", natAdDisclosure: "Sponsored",
  h5Name: "", h5ClickTag: "clickTag", h5Dimension: "", h5ClickUrl: "",
  jsName: "", jsDimension: "300x250", jsTag: "", jsSecure: "HTTPS only", jsValidation: "Validate on Save",
  vidSource: "", vidAdType: "Video — Linear",
  vidName: "", vidAssetType: "Video File", vidDuration: "15 sec", vidSkippable: "No", vidClickUrl: "",
  vidFileName: "", vidFileType: "", vidResolution: "", vidAspectRatio: "", vidFileSize: "", vidBitrate: "", vidMimeType: "",
  vidCodec: "H.264 (AVC)", vidAudioTrack: "AAC", vidDelivery: "Progressive",
  vidVastUrl: "", vidMaxWrapperDepth: "3 — recommended ceiling", vidWrapperTimeout: "",
  vidVastVersion: "", vidAdSystem: "", vidUniversalAdId: "", vidMediaFileUrl: "", vidWrapperCount: "", vidContainsVpaid: "",
  vidVastProtocols: "", vidApiFrameworks: "", vidStartDelay: "", vidStartDelaySeconds: "", vidLinearity: "1 — Linear (In-stream)", vidSkipAllowed: "0 — No, Non-skippable",
  vidVastXml: "", vidSchemaCheck: "", vidAdTitle: "", vidSequence: "", vidMezzanineFile: "",
  vidPlacement: "In-stream", vidSkipOffset: "", vidSecureDelivery: "Required", vidInteractiveApiFramework: "None", vidAdPodPosition: "Standalone", vidConditionalAd: "No",
  vidClickOverride: "No Override", vidClickTrackingUrls: "",
  vidMeasurementVendor: "None", vidIntegrationMethod: "Open Measurement (OM SDK)", vidVerificationTag: "",
  vidMeasurementTags: [{ id: 4, value: "" }],
  measurementVendor: "None",
  measurementTags: [{ id: 5, value: "" }],
  measurementVendors: [],
  measurementTagsByVendor: {},
  vidAdDomain: "", vidIabCategory: "", vidLanguage: "en-US",
  vidCompanionAttach: "No", vidCompanionSize: "", vidCompanionWidth: "", vidCompanionHeight: "", vidCompanionImageName: "", vidCompanionClickUrl: "",
  vidCtvCertified: "No", vidLetterbox: "None — Full Frame", vidServerToServerTracking: "Yes", vidQrCodePresent: "No",
  videotrackerImpression: "", videotrackerCreativeView: "", videotrackerStart: "", videotrackerFirstQuartile: "", videotrackerMidpoint: "", videotrackerThirdQuartile: "", videotrackerComplete: "", videotrackerSkipClose: "", videotrackerMuteUnmute: "", videotrackerError: "",
  audSource: "", audAssetType: "Audio File",
  audName: "", audClickUrl: "", audProtocol: "", audApiFrameworks: "", audVastProtocols: "", audDuration: "15 sec", audMimeType: "", audBitrate: "", audSampleRate: "", audChannels: "", audSkippable: "No", audSkipOffset: "", audFileName: "", audFileType: "", audFileSize: "", audResolution: "", audAspectRatio: "", audVastUrl: "", audVastXml: "", audVastVersion: "", audMediaFileUrl: "", audStartDelay: "", audStartDelaySeconds: "", audLinearity: "", audSkipAllowed: "0", audCompanionAttach: "No", audCompanionSize: "", audCompanionWidth: "", audCompanionHeight: "", audCompanionImageName: "", audCompanionClickUrl: "",
  audiotrackerImpression: "", audiotrackerCreativeView: "", audiotrackerClick: "", audiotrackerStart: "", audiotrackerFirstQuartile: "", audiotrackerMidpoint: "", audiotrackerThirdQuartile: "", audiotrackerComplete: "", audiotrackerError: "", audiotrackerMute: "", audiotrackerUnmute: "", audiotrackerPause: "", audiotrackerResume: "", audiotrackerSkip: "", audiotrackerClose: "",
  catName: "", catCategory: "E-commerce", catTemplate: "Offer Card", catClickUrl: "",
  brandSafetyEnabled: false,
  creativeTags: "",
  iabCategories: [],
  trackingPerAsset: false,
  measurementTrackingPerAsset: false,
  clickUrlPerAsset: false,
  assets: [],
  impTrackers: [{ id: 1, value: "" }], clickTrackers: [{ id: 2, value: "" }], viewabilityTags: [{ id: 3, value: "" }],
};
const CB_CSS = `@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=DM+Mono:wght@400;500&display=swap');:root{--bg:#f4f6f9;--surface:#fff;--surface-2:#fafafa;--surface-3:#f5f5f5;--border:#e4e8ef;--border-2:#cdd5e0;--text:#0b1830;--text-2:#344060;--muted:#6578a0;--muted-2:#8a9bbf;--blue:#1754d9;--blue-dark:#0f42b3;--blue-hover:#1246c0;--blue-soft:#e8f0fd;--blue-mid:#bed0f7;--green:#0da868;--green-dark:#0a8a55;--green-soft:#e5f8f0;--green-mid:#9fe3c5;--amber:#c47a15;--amber-soft:#fef5e7;--amber-mid:#f5d08a;--red:#d42020;--red-soft:#fff0f0;--red-mid:#fcc;--sh-xs:0 1px 2px rgba(10,20,50,.05);--sh-sm:0 2px 8px rgba(10,20,50,.07),0 1px 3px rgba(10,20,50,.04);--sh-md:0 6px 20px rgba(10,20,50,.09),0 2px 6px rgba(10,20,50,.05);--sh-lg:0 14px 40px rgba(10,20,50,.11),0 3px 10px rgba(10,20,50,.06);--sh-blue:0 4px 16px rgba(23,84,217,.28);--r-xs:6px;--r-sm:9px;--r:13px;--r-lg:17px;--r-xl:22px;--r-pill:999px;--t:160ms cubic-bezier(.4,0,.2,1);--font:'DM Sans',-apple-system,sans-serif;--mono:'DM Mono','Menlo',monospace}*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}.cb-root{background:transparent;font-family:var(--font);color:var(--text);font-size:14px;line-height:1.55;min-height:100vh}.cb-module{padding:18px 26px 44px}.cb-page-header{display:flex;justify-content:space-between;align-items:flex-start;gap:20px;margin-bottom:12px}.cb-page-header h1{font-size:20px;font-weight:600}.cb-page-header p{margin-top:6px;color:var(--muted);font-size:13.5px}.cb-adv-chip{display:flex;gap:10px;align-items:center;background:var(--surface);border:1px solid var(--border);border-radius:var(--r);padding:9px 12px;box-shadow:var(--sh-sm)}.cb-av{width:34px;height:34px;border-radius:var(--r-sm);display:grid;place-items:center;background:var(--blue-soft);color:var(--blue);font-weight:700}.cb-av-label b{display:block;font-size:12.5px;font-weight:600;color:var(--text-2)}.cb-av-label small{display:block;color:var(--muted);font-size:11.5px}.cb-panel{background:var(--surface);border:1px solid var(--border);border-radius:var(--r-xl);box-shadow:var(--sh-md);overflow:hidden}.cb-steps{display:grid;grid-template-columns:repeat(4,1fr);border-bottom:1px solid var(--border);background:var(--surface-2)}.cb-step{display:flex;gap:11px;align-items:center;padding:16px 18px;position:relative;border-right:1px solid var(--border);width:100%;border-top:0;border-left:0;border-bottom:0;background:transparent;text-align:left;cursor:pointer;font:inherit}.cb-step:last-child{border-right:none}.cb-step:hover,.cb-step:focus-visible{background:#f4f8ff;outline:none}.cb-step.active{background:#edf4ff}.cb-step-num{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;font-weight:700;font-size:13px;border:1.5px solid var(--border-2);background:var(--surface);color:var(--muted-2)}.cb-step.active .cb-step-num{background:var(--blue);border-color:var(--blue);color:#fff}.cb-step.done .cb-step-num{background:var(--green-soft);border-color:var(--green-mid);color:var(--green-dark)}.cb-step-label b{display:block;font-size:12.5px;font-weight:700;color:var(--muted)}.cb-step.active .cb-step-label b{color:var(--blue)}.cb-step-label span{display:block;margin-top:2px;color:var(--muted-2);font-size:11.5px}.cb-split{display:grid;grid-template-columns:280px minmax(0,1fr);min-height:640px}.cb-split.edit-mode{grid-template-columns:minmax(0,1fr)}.cb-rail{border-right:1px solid var(--border);background:var(--surface-2);padding:16px 12px;display:flex;flex-direction:column}.cb-rail-heading{padding:4px 6px 12px;border-bottom:1px solid var(--border);margin-bottom:10px}.cb-rail-heading h3{font-size:13px;font-weight:700;color:var(--text-2)}.cb-rail-heading p{margin-top:3px;color:var(--muted);font-size:12px}.cb-type-row{width:100%;border:1.5px solid transparent;background:var(--surface);border-radius:var(--r);padding:11px 12px;margin-bottom:4px;display:flex;gap:11px;align-items:center;cursor:pointer;text-align:left;position:relative;box-shadow:none;transition:border-color var(--t),box-shadow var(--t),transform var(--t),background var(--t)}.cb-type-row:hover{background:var(--surface);border-color:var(--blue-mid);box-shadow:var(--sh-sm);transform:translateY(-1px)}.cb-type-row.active{background:var(--surface);border-color:var(--blue-mid);box-shadow:var(--sh-md);transform:translateY(-1px)}.cb-type-icon{width:36px;height:36px;border-radius:11px;display:grid;place-items:center;background:var(--surface-3);color:var(--muted);border:1px solid transparent;flex:0 0 auto}.cb-type-row.active .cb-type-icon,.cb-type-row:hover .cb-type-icon{box-shadow:inset 0 0 0 1px rgba(255,255,255,.28)}.cb-type-name{display:block;font-size:13px;font-weight:600;color:var(--text)}.cb-type-row.active .cb-type-name{color:var(--blue)}.cb-type-desc{display:block;margin-top:2px;font-size:11.5px;color:var(--muted)}.cb-type-check{position:absolute;top:10px;right:10px;width:18px;height:18px;border-radius:50%;display:grid;place-items:center;background:var(--blue-soft);color:var(--blue);border:1px solid var(--blue-mid);box-shadow:0 1px 2px rgba(23,84,217,.12)}.cb-type-check svg{width:12px;height:12px}.cb-main{padding:18px 20px;overflow-y:auto}.cb-section-head{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:14px}.cb-section-head h2{font-size:18px;font-weight:700}.cb-section-head p{margin-top:4px;color:var(--muted);font-size:13px}.cb-badge{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 11px;background:var(--blue-soft);border:1px solid var(--blue-mid);border-radius:var(--r-pill);color:var(--blue);font-size:12px;font-weight:700}.cb-badge::before{content:'';width:6px;height:6px;border-radius:50%;background:var(--blue)}.spec-tag{display:inline-flex;align-items:center;height:22px;padding:0 10px;border-radius:999px;background:#fef3c7;color:#c65b0a;font-size:10.5px;font-weight:700;line-height:1;white-space:nowrap}.spec-tag.rec{background:#fef3c7;color:#c65b0a}.spec-tag.opt{background:#f1f5f9;color:#64748b;height:20px;padding:0 8px;font-size:9.75px}.cb-meta-strip{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:0 auto 16px;max-width:960px}.cb-meta-card{border:1px solid var(--border);border-radius:var(--r);background:var(--surface);padding:11px 13px}.cb-meta-label{display:block;color:var(--muted);font-size:10.5px;font-weight:700;text-transform:uppercase}.cb-meta-val{display:block;margin-top:5px;font-size:13px;font-weight:600;color:var(--text)}.cb-meta-val.ok{color:var(--green-dark)}.cb-meta-val.error{color:var(--red)}.cb-status-dot{display:inline-flex;align-items:center;gap:5px;font-size:12.5px;font-weight:600;color:var(--amber)}.cb-status-dot::before{content:'';width:7px;height:7px;border-radius:50%;background:var(--amber)}.cb-form-section{border:1px solid var(--border);border-radius:var(--r);background:var(--surface);margin-bottom:13px}.cb-edit-top-summary{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0;overflow:hidden;border:1px solid var(--border);border-radius:var(--r-xl);background:var(--surface);box-shadow:var(--sh-md);margin:0 auto 16px;max-width:100%}.cb-edit-top-card{min-width:0;padding:12px 26px 12px;display:flex;flex-direction:column;justify-content:center;gap:4px;min-height:76px}.cb-edit-top-card + .cb-edit-top-card{border-left:1px solid var(--border)}.cb-edit-top-card .cb-meta-label{font-size:12px;letter-spacing:.04em}.cb-edit-top-card .cb-meta-val{margin-top:0;font-size:16px;line-height:1.35}.cb-edit-top-card .cb-field{height:44px;font-size:15px}.cb-fs-title{padding:11px 14px;background:var(--surface-2);border-bottom:1px solid var(--border);font-size:12.5px;font-weight:700;color:var(--text-2);display:flex;justify-content:space-between;align-items:center}.cb-fs-body{padding:14px 16px}.cb-label{display:block;margin-bottom:6px;color:var(--muted);font-size:11.5px;font-weight:700;text-transform:uppercase}.cb-label-row{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:11px;font-weight:700;line-height:1.2;color:inherit;letter-spacing:.03em}.cb-label-main{font-size:11px;font-weight:700;line-height:1.2;text-transform:inherit;letter-spacing:inherit}.cb-required-star{color:var(--red)}.cb-data-type-chip{display:inline-flex;align-items:center;height:18px;padding:0 8px;border-radius:999px;background:#fef3c7;color:#c4001d;font-size:10px;font-weight:700;line-height:1;white-space:nowrap}.cb-field-error{margin-top:4px;color:var(--red);font-size:11.5px;line-height:1.45}.cb-field{height:38px;border:1.5px solid var(--border);border-radius:var(--r-sm);background:var(--surface);padding:0 12px;width:100%;color:var(--text-2);font-family:var(--font);font-size:13.5px;outline:none}.cb-field.error{border-color:var(--red-mid);background:var(--red-soft)}.cb-textarea{height:80px;padding:10px 12px!important;resize:vertical}.cb-tracker-textarea{min-height:96px;resize:both;overflow:auto;padding-top:16px!important;padding-bottom:16px!important;line-height:1.45}.cb-tracker-textarea::placeholder{display:block;white-space:normal;line-height:1.45;padding-top:24px}.cb-grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.cb-grid-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.cb-grid-4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.cb-span2{grid-column:1/-1}.cb-upload{border:2px dashed var(--blue-mid);background:linear-gradient(135deg,#f4f9ff,#eef4ff);border-radius:var(--r);padding:28px 20px;text-align:center;margin-bottom:14px;cursor:pointer}.cb-upload.error{border-color:var(--red-mid);background:var(--red-soft)}.cb-upload-icon{width:44px;height:44px;border-radius:var(--r);background:var(--blue-soft);border:1.5px solid var(--blue-mid);display:grid;place-items:center;margin:0 auto 12px;color:var(--blue)}.cb-upload b{display:block;font-size:14px;font-weight:700;color:var(--text);margin-bottom:5px}.cb-upload-desc{font-size:12.5px;color:var(--muted);line-height:1.5;max-width:340px;display:block;margin:0 auto}.cb-upload-hint{display:inline-flex;align-items:center;gap:5px;margin-top:10px;font-size:11.5px;font-weight:600;color:var(--blue);background:var(--blue-soft);border:1px solid var(--blue-mid);border-radius:var(--r-pill);padding:4px 11px}.help-icon{position:relative;display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:50%;background:var(--blue-soft);border:1px solid var(--blue-mid);color:var(--blue);font-size:11px;font-weight:700;line-height:1;flex:0 0 auto;cursor:help;vertical-align:middle;top:-1px}.help-icon-sm{width:14px;height:14px;font-size:8px;line-height:1}.native-help-icon{width:12px;height:12px;font-size:7px;line-height:1;border-width:1px;top:-1px}.native-help-icon .tooltip{min-width:220px;max-width:260px}.native-native-layout .help-icon .tooltip{z-index:9999}.help-icon-left .tooltip{left:auto;right:calc(100% + 12px);top:50%;bottom:auto;transform:translateY(-50%);max-width:280px}.help-icon-left .tooltip::before{right:18px;left:auto;top:50%;bottom:auto;border-top-color:transparent;border-bottom-color:transparent;border-left-color:#0d1726;border-right-color:transparent;transform:translateY(-50%)}.help-icon-right .tooltip{left:calc(100% + 12px);right:auto;top:50%;bottom:auto;transform:translateY(-50%);max-width:280px}.help-icon-right .tooltip::before{left:18px;right:auto;top:50%;bottom:auto;border-top-color:transparent;border-bottom-color:transparent;border-left-color:transparent;border-right-color:#0d1726;transform:translateY(-50%)}.help-icon.force-right .tooltip{left:calc(100% + 12px);right:auto;top:50%;bottom:auto;transform:translateY(-50%);max-width:280px}.help-icon.force-right .tooltip::before{left:18px;right:auto;top:50%;bottom:auto;border-top-color:transparent;border-bottom-color:transparent;border-left-color:transparent;border-right-color:#0d1726;transform:translateY(-50%)}.cb-panel:has(.native-native-layout),.cb-main:has(.native-native-layout){overflow:visible}.native-native-layout,.native-native-layout .cb-form-section,.native-native-layout .cb-fs-body{overflow:visible}.help-icon .tooltip{display:none;position:absolute;top:50%;bottom:auto;right:0;left:auto;transform:translateY(-50%);min-width:250px;max-width:320px;background:var(--surface);color:var(--text-2);border-radius:var(--r-sm);padding:12px 14px;font-size:12px;font-weight:500;line-height:1.55;text-transform:none;letter-spacing:0;z-index:20;border:1px solid var(--border);box-shadow:var(--sh-md);text-align:left;white-space:normal}.help-icon .tooltip::before{content:'';position:absolute;top:50%;right:18px;transform:translateY(-50%);border:6px solid transparent;border-left-color:var(--surface)}.help-icon:hover .tooltip,.help-icon.open .tooltip{display:block}.fmt-note{display:flex;gap:8px;align-items:flex-start;background:#eaf1ff;border:1.5px solid #bdd0fb;border-radius:var(--r);padding:10px 14px;color:#2a4fbf}.fmt-note > span:first-child{flex:0 0 auto;width:18px;height:18px;border-radius:50%;display:grid;place-items:center;background:#2d5bd5;color:#fff;font-size:12px;font-weight:700;line-height:1;margin-top:2px}.fmt-note b{display:block;font-size:13.5px;font-weight:700;color:#2448b2;margin-bottom:3px}.fmt-note span span{display:block;font-size:12.5px;line-height:1.45;color:#2a4fbf}.native-rec-list{display:grid;gap:8px}.asset-block{border-radius:14px;padding:15px 16px;margin-bottom:12px;border:1px solid var(--border);background:#fff}.asset-block.highlight{border-color:#bfdbfe;background:#f7faff}.asset-block-head{display:flex;align-items:center;gap:8px;margin-bottom:10px}.asset-block-head strong{font-size:13px;font-weight:700;color:var(--navy)}.native-rec-field-label{display:block;margin-bottom:8px;font-size:13px;font-weight:700;color:#344054}.hint,.native-rec-helper{font-size:11.5px;color:var(--muted);line-height:1.55}.hint{margin-top:0}.native-rec-helper{margin-top:6px}.native-extra-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px 18px;align-items:start}.native-extra-field{display:flex;flex-direction:column;min-width:0}.native-extra-head{display:flex;align-items:center;gap:8px;margin-bottom:8px}.native-extra-head strong{font-size:13px;font-weight:700;color:var(--navy)}.native-extra-field .cb-field{min-width:0}.native-extra-span{grid-column:1 / 2}.native-asset-label{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:700;line-height:1.2;color:var(--navy)}.img-asset-row{border:1px solid var(--border);border-radius:14px;padding:15px 16px;margin-bottom:12px;background:#fff}.img-asset-row .ia-head{display:flex;align-items:center;gap:8px;margin-bottom:10px}.ia-head strong{font-size:13px;color:var(--navy)}.ia-head .spec-tag.rec,.ia-head .spec-tag.opt{height:20px;padding:0 8px;font-size:10px;font-weight:700;color:#c65b0a;background:#fef3c7}.ia-toggle{display:flex;gap:6px;margin-bottom:10px}.ia-toggle button{flex:1;border:1px solid var(--border);background:#f8fafc;color:#475467;border-radius:8px;padding:7px 10px;font-size:12px;font-weight:700;cursor:pointer;font-family:inherit}.ia-toggle button.active{background:var(--blue);border-color:var(--blue);color:#fff}.ia-mode{display:none}.ia-mode.active{display:block}.img-zone{border:2px dashed var(--border);border-radius:12px;padding:16px;text-align:center;cursor:pointer;transition:.18s;background:#fbfcff;position:relative}.img-zone:hover{border-color:var(--blue);background:var(--blue-soft)}.img-zone input[type=file]{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%}.img-zone .zone-icon{width:56px;height:56px;margin:0 auto 8px;display:grid;place-items:center;border-radius:16px;background:#f4f8ff;border:1px solid var(--blue-mid)}.img-zone strong{display:block;font-size:12.5px;color:var(--navy)}.img-zone span{font-size:11px;color:var(--muted)}.img-preview{width:100%;max-height:100px;object-fit:contain;border-radius:8px;margin-bottom:6px;display:none}.img-meta{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}.img-meta-item{background:#f8fafc;border:1px solid var(--border);border-radius:8px;padding:6px 9px;text-align:center}.img-meta-item strong{display:block;font-size:11.5px;font-weight:800;color:var(--navy)}.img-meta-item span{font-size:10px;color:var(--muted)}.cb-preview-box{border:1.5px solid var(--border);border-radius:var(--r);background:var(--surface-2);padding:12px;max-width:680px;margin:0 auto}.cb-preview-art{border:1.5px dashed var(--border-2);background:var(--surface);border-radius:var(--r-sm);min-height:220px;display:flex;align-items:center;justify-content:center;overflow:hidden;margin-bottom:12px;padding:10px}.cb-preview-art-inner{display:flex;flex-direction:column;align-items:center;gap:7px}.cb-preview-art-image{display:block;max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain}.cb-preview-art-icon{width:36px;height:36px;border-radius:var(--r-sm);background:var(--surface-3);display:grid;place-items:center;color:var(--muted-2)}.cb-preview-art-label{font-size:12.5px;font-weight:600;color:var(--muted-2)}.cb-preview-meta b{display:block;font-size:13.5px;font-weight:700;color:var(--text)}.cb-preview-meta span{display:block;margin-top:3px;font-size:11.5px;color:var(--muted);font-family:var(--mono)}.native-preview{border:1.5px solid #d8e1ef;border-radius:24px;overflow:hidden;background:#fff;box-shadow:0 4px 14px rgba(17,34,68,.06);max-width:740px;margin:0 auto}.native-preview .np-img{min-height:304px;background:#387be8;display:flex;align-items:center;justify-content:center;position:relative;padding:28px 30px}.native-preview .np-img img{width:100%;height:100%;object-fit:cover;display:block}.native-preview .np-img span{font-size:20px;font-weight:600;color:#fff;opacity:.95;text-align:center}.native-preview .np-body{padding:18px 22px 20px;background:#fff}.native-preview .np-sponsored{font-size:15px;line-height:1.1;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#0fb0d4;margin-bottom:10px}.native-preview .np-title{font-size:26px;line-height:1.08;font-weight:800;color:var(--navy);margin-bottom:13px}.native-preview .np-desc{font-size:17px;line-height:1.45;font-weight:500;color:#66728c;margin-bottom:16px}.native-preview .np-footer{display:flex;justify-content:space-between;align-items:flex-end;gap:8px}.native-preview .np-icon-wrap{display:flex;align-items:flex-end;gap:8px;min-width:0}.native-preview .np-icon{width:58px;height:58px;border-radius:12px;background:#dde5f1;display:grid;place-items:center;color:#8897b2;overflow:hidden;flex:0 0 auto}.native-preview .np-icon img{width:100%;height:100%;object-fit:cover;display:block}.native-preview .np-brand{font-size:15px;font-weight:800;color:#3e4b63;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:240px}.native-preview .np-rating,.native-preview .np-price{display:inline-block;font-size:12px;color:var(--muted);margin-top:4px}.native-preview .np-cta{height:56px;min-width:180px;padding:0 28px;border:0;border-radius:18px;background:#2d63ff;color:#fff;font-size:17px;font-weight:700;box-shadow:0 4px 10px rgba(45,99,255,.18);cursor:pointer}.cb-btn{height:38px;border:1.5px solid var(--border);border-radius:var(--r-sm);background:var(--surface);color:var(--text-2);font-family:var(--font);font-size:13.5px;font-weight:600;padding:0 15px;display:inline-flex;align-items:center;justify-content:center;gap:7px;cursor:pointer}.cb-btn.primary{background:var(--blue);border-color:var(--blue);color:#fff}.cb-btn.soft{background:var(--blue-soft);border-color:var(--blue-mid);color:var(--blue)}.cb-btn.red{background:var(--red-soft);border-color:var(--red-mid);color:var(--red)}.cb-action-bar{display:flex;justify-content:flex-end;align-items:center;gap:8px;padding:14px 20px;border-top:1px solid var(--border);background:var(--surface-2)}.cb-toast{position:fixed;right:22px;bottom:22px;background:var(--text);color:#fff;border-radius:var(--r);padding:12px 16px 12px 14px;font-size:13px;font-weight:500;z-index:1000;display:flex;align-items:center;gap:8px;opacity:0;transform:translateY(10px) scale(.97);pointer-events:none;transition:opacity .22s,transform .22s}.cb-toast::before{content:'';width:7px;height:7px;border-radius:50%;background:#4ade80}.cb-toast.show{opacity:1;transform:translateY(0) scale(1);pointer-events:auto}.cb-tracker-group{margin-bottom:16px;width:100%;min-width:0}.cb-tracker-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;min-height:26px}.cb-tracker-add{width:26px;height:26px;border:1.5px solid var(--blue-mid);border-radius:50%;background:var(--blue-soft);color:var(--blue);display:grid;place-items:center;cursor:pointer}.cb-tracker-row{display:flex;align-items:flex-start;gap:8px;margin-bottom:7px}.cb-tracker-row .cb-field{flex:1;min-height:96px;min-width:0}.cb-tracker-textarea{min-height:96px;resize:vertical;padding-top:16px!important;padding-bottom:16px!important;line-height:1.45}.cb-tracker-remove{width:32px;height:38px;border:1.5px solid var(--border);border-radius:var(--r-sm);background:var(--surface);color:var(--muted);display:grid;place-items:center;cursor:pointer}.cb-file-remove{width:24px;height:24px;border:1.5px solid var(--border);border-radius:50%;background:var(--surface);color:var(--muted);display:grid;place-items:center;cursor:pointer;flex:0 0 auto}.cb-file-remove svg{width:12px;height:12px}.cb-file-remove:hover{color:var(--text)}.track-table{width:100%;border-collapse:separate;border-spacing:0 10px;table-layout:fixed}.track-table thead th{color:var(--muted);font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;padding:0 10px}.track-table thead th:first-child{width:190px;padding-left:0}.track-table thead th:last-child{display:none}.track-table tbody td{vertical-align:top;padding:0 10px 0 0}.track-table tbody td:first-child{padding-left:0;font-size:13px;font-weight:600;color:var(--text-2)}.track-table tbody td:nth-child(2){width:auto}.track-table tbody td:last-child{display:none}.video-event-list{display:flex;flex-direction:column;gap:10px}.video-event-row{display:grid;grid-template-columns:minmax(170px,190px) minmax(0,1fr);gap:12px;align-items:start;padding:0;min-width:0;overflow:visible}.video-event-label{font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-top:8px}.video-event-input{width:100%;min-height:38px;resize:vertical !important;overflow:auto;max-width:100%;box-sizing:border-box;padding-top:8px !important;padding-bottom:10px !important}.video-event-input::placeholder{white-space:normal}.video-event-input::-webkit-resizer{display:block}@media(max-width:1180px){.cb-split{grid-template-columns:1fr}.cb-rail{border-right:none;border-bottom:1px solid var(--border)}.cb-steps{grid-template-columns:1fr 1fr}.cb-meta-strip{grid-template-columns:1fr 1fr}.cb-grid-2{grid-template-columns:1fr 1fr}.cb-grid-3{grid-template-columns:repeat(2,minmax(0,1fr))}.cb-grid-4{grid-template-columns:repeat(2,minmax(0,1fr))}.video-event-row{grid-template-columns:1fr}}@media(max-width:760px){.cb-module{padding:14px}.cb-page-header,.cb-section-head,.cb-action-bar{flex-direction:column;align-items:flex-start}.cb-steps,.cb-meta-strip,.cb-grid-2,.cb-grid-3,.cb-grid-4,.video-event-list{grid-template-columns:1fr}.video-event-row{grid-template-columns:1fr}}`;
const IcCheck = () => <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 7l4 4 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>;
const IcUpload = () => <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M10 14V4M6 8l4-4 4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/><path d="M3 15h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>;
const IcUpHint = () => <svg width="11" height="11" viewBox="0 0 12 12" fill="none"><path d="M6 1v6M3 4l3-3 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
const IcPlus = () => <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>;
const IcX = () => <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 2l8 8M10 2 2 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>;
const IcSave = () => <svg width="13" height="13" viewBox="0 0 14 14" fill="none"><path d="M2 10V4a1 1 0 0 1 1-1h6l3 3v4a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1z" stroke="currentColor" strokeWidth="1.4"/><path d="M4 13V9h6v4M4 3v3h5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>;
const IcNext = () => <svg width="13" height="13" viewBox="0 0 14 14" fill="none"><path d="M2 7h10M8 3l4 4-4 4" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>;
const IcAbort = () => <svg width="13" height="13" viewBox="0 0 14 14" fill="none"><path d="M2 2l10 10M12 2 2 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>;
const IcImage = () => <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="1" y="1" width="16" height="16" rx="3.5" stroke="currentColor" strokeWidth="1.5"/><path d="M1 12l4-4 3 3 3-3 4 4.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/><circle cx="6" cy="6" r="1.5" fill="currentColor"/></svg>;
const IcDone = () => <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8.5l3 3 7-7" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"/></svg>;
const IcFile = () => <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M6 1.5h4.5L15 6v10.5H6A1.5 1.5 0 0 1 4.5 15V3A1.5 1.5 0 0 1 6 1.5Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/><path d="M10.5 1.5V6H15" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/></svg>;
const IcDownload = () => <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M6 1.5v5M3.5 4.5 6 7l2.5-2.5M2 9.5h8" stroke="#1754d9" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
const IcTrash = () => <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2.4 3h7.2" stroke="#e53935" strokeWidth="1.4" strokeLinecap="round"/><path d="M4.4 3V2.25h3.2V3" stroke="#e53935" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M3.5 3l.35 5.2A1 1 0 0 0 4.85 9h2.3a1 1 0 0 0 .98-.6L8.5 3" stroke="#e53935" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M5 5v2.4M7 5v2.4" stroke="#e53935" strokeWidth="1.4" strokeLinecap="round"/></svg>;
function createInitialBuilderForm(initialForm?: Partial<BuilderForm>): BuilderForm {
  const inferredVideoSource =
    initialForm?.vidSource
    || (initialForm?.vidVastUrl?.trim() ? "url" : "")
    || (initialForm?.vidVastXml?.trim() ? "xml" : "")
    || (initialForm?.vidClickUrl?.trim() && (initialForm?.vidVastVersion || initialForm?.vidMediaFileUrl || initialForm?.vidSkipOffset || initialForm?.vidSkippable || initialForm?.vidDuration) ? "url" : "")
    || (initialForm?.vidVastVersion || initialForm?.vidMediaFileUrl || initialForm?.vidSkipOffset || initialForm?.vidSkippable || initialForm?.vidDuration ? "xml" : "")
    || (initialForm?.vidFileType?.toLowerCase().includes("xml") ? "xml" : "")
    || (initialForm?.vidFileName?.trim() ? "file" : "");
  const inferredAudioSource =
    initialForm?.audSource
    || (initialForm?.audVastUrl?.trim() ? "url" : "")
    || (initialForm?.audVastXml?.trim() ? "xml" : "")
    || (initialForm?.audVastVersion || initialForm?.audMediaFileUrl || initialForm?.audSkipOffset || initialForm?.audSkippable || initialForm?.audDuration ? "xml" : "")
    || (initialForm?.audFileType?.toLowerCase().includes("xml") ? "xml" : "")
    || (initialForm?.audFileName?.trim() ? "file" : "");
  return {
    ...INITIAL_FORM,
    ...initialForm,
    vidSource: inferredVideoSource,
    audSource: inferredAudioSource,
    assets: initialForm?.assets ?? [],
    impTrackers: createTrackerRows(initialForm?.impTrackers?.map((row) => row.value), true),
    clickTrackers: createTrackerRows(initialForm?.clickTrackers?.map((row) => row.value), true),
    viewabilityTags: createTrackerRows(initialForm?.viewabilityTags?.map((row) => row.value)),
    vidMeasurementTags: createTrackerRows(initialForm?.vidMeasurementTags?.map((row) => row.value)),
    measurementVendor: initialForm?.measurementVendor ?? "None",
    measurementTags: createTrackerRows(initialForm?.measurementTags?.map((row) => row.value)),
    measurementVendors: initialForm?.measurementVendors ?? (initialForm?.measurementVendor && initialForm.measurementVendor !== "None" ? initialForm.measurementVendor.split(", ").filter(Boolean) : []),
    measurementTagsByVendor: initialForm?.measurementTagsByVendor ?? (initialForm?.measurementTrackers ? Object.fromEntries(Object.entries(initialForm.measurementTrackers).map(([vendor, values]) => [vendor, createTrackerRows(values, true)])) : {}),
    measurementTrackingPerAsset: initialForm?.measurementTrackingPerAsset ?? false,
  };
}
function UploadZone({ title, desc, hint, accept, file, fileLabel, onFilePick, error, allowRemove = true, disabled = false }: { title: string; desc: string; hint: string; accept: string; file: File | null; fileLabel?: string; onFilePick: (file: File | null) => void; error?: string; allowRemove?: boolean; disabled?: boolean; }) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const prettySize = (bytes: number) => bytes < 1024 ? `${bytes} B` : bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  const displayFileLabel = file?.name || fileLabel || "";
  return <div className={`cb-upload${error ? " error" : ""}`} onClick={() => { if (!disabled) inputRef.current?.click(); }} style={disabled ? { cursor: "default", opacity: 0.9 } : undefined}>
    <input ref={inputRef} type="file" accept={accept} onChange={(e) => { onFilePick(e.target.files?.[0] ?? null); e.currentTarget.value = ""; }} style={{ position: "absolute", inset: 0, width: 1, height: 1, opacity: 0, pointerEvents: "none" }} />
        {file || fileLabel ? <><div className="cb-upload-icon" style={{ marginBottom: 4 }}><IcDone /></div><b>{title}</b><span className="cb-upload-desc" style={{ maxWidth: 460 }}>Uploaded {displayFileLabel}{file ? ` (${prettySize(file.size)})` : ""}. Click to replace.</span><div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 10, flexWrap: "wrap" }}><span className="cb-upload-hint" style={{ marginTop: 0 }}><IcFile /> {displayFileLabel}</span>{allowRemove ? <button type="button" className="cb-file-remove" onClick={(e) => { e.stopPropagation(); onFilePick(null); }} title="Remove uploaded file" aria-label="Remove uploaded file"><IcTrash /></button> : null}</div></> : <><div className="cb-upload-icon"><IcUpload /></div><b>{title}</b><span className="cb-upload-desc">{desc}</span><span className="cb-upload-hint"><IcUpHint /> {hint}</span></>}
    {error ? <div style={{ marginTop: 8, color: "var(--red)", fontSize: 11.5, fontWeight: 600 }}>{error}</div> : null}
  </div>;
}
function UploadButton({ label, fileName, onPick, onDelete, onDownload, accept, error, disabled = false }: { label: string; fileName?: string; onPick: (file: File | null) => void; onDelete: () => void; onDownload?: () => void; accept: string; error?: string; disabled?: boolean; }) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const hasFile = Boolean(fileName);
  return (
    <div className={`cb-upload${error ? " error" : ""}`} onClick={() => { if (!disabled) inputRef.current?.click(); }} style={disabled ? { cursor: "default", opacity: 0.9 } : undefined}>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        disabled={disabled}
        onChange={(event) => onPick(event.target.files?.[0] ?? null)}
        style={{ position: "absolute", inset: 0, width: 1, height: 1, opacity: 0, pointerEvents: "none" }}
      />
      <div className="cb-upload-icon" style={{ marginBottom: 6 }}><IcUpload /></div>
      <b>{label}</b>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
        {hasFile ? (
          <>
            <span className="cb-upload-hint" style={{ marginTop: 0, cursor: "default" }}><IcFile /> {fileName}</span>
            {onDownload ? <button type="button" className="cb-file-remove" onClick={(event) => { event.stopPropagation(); onDownload(); }} title="Download uploaded file" aria-label="Download uploaded file"><IcDownload /></button> : null}
            <button type="button" className="cb-file-remove" onClick={(event) => { event.stopPropagation(); onDelete(); }} title="Delete uploaded file" aria-label="Delete uploaded file"><IcTrash /></button>
          </>
        ) : (
          <span className="cb-upload-hint" style={{ marginTop: 0 }}><IcUpHint /> Choose file</span>
        )}
      </div>
      {error ? <div style={{ marginTop: 8, color: "var(--red)", fontSize: 11.5, fontWeight: 600 }}>{error}</div> : null}
    </div>
  );
}
function VideoCreativeNameDimensionFields({
  form,
  errors,
  onChange,
  source,
  isEditMode,
}: {
  form: BuilderForm;
  errors: { name: string; dimension: string };
  onChange: (next: Partial<BuilderForm>) => void;
  source: BuilderForm["vidSource"];
  isEditMode: boolean;
}) {
  const isFileSource = source === "file";
  const nameLabel = isFileSource ? "Creative Name" : "Creative Name *";
  return (
    <div className="cb-form-section" style={{ marginBottom: 0 }}>
      <div className="cb-fs-title">Creative Name &amp; Dimension</div>
      <div className="cb-fs-body">
        <div className="cb-grid-2">
          <F label={nameLabel} error={errors.name || undefined}>
            <input
              className={["cb-field", errors.name ? "error" : ""].join(" ")}
              value={form.vidName}
              onChange={(event) => onChange({ vidName: event.target.value })}
              placeholder={isFileSource ? "Video Creative Name" : "Video Creative Name"}
              readOnly={isEditMode}
            />
          </F>
          <F label="Dimension" error={errors.dimension || undefined}>
            <input
              className={["cb-field", errors.dimension ? "error" : ""].join(" ")}
              value={form.vidResolution}
              onChange={(event) => onChange({ vidResolution: event.target.value })}
              placeholder={isFileSource ? "Auto-detected" : "Optional"}
              readOnly={isFileSource || isEditMode}
            />
          </F>
        </div>
      </div>
    </div>
  );
}
function AudioCreativeNameDimensionFields({
  form,
  errors,
  onChange,
  isEditMode,
}: {
  form: BuilderForm;
  errors: { name: string; dimension: string };
  onChange: (next: Partial<BuilderForm>) => void;
  isEditMode: boolean;
}) {
  return (
    <div className="cb-form-section" style={{ marginBottom: 0 }}>
      <div className="cb-fs-title">Creative Name &amp; Dimension</div>
      <div className="cb-fs-body">
        <div className="cb-grid-2">
          <F label="Creative Name *" error={errors.name || undefined}>
            <input
              className={["cb-field", errors.name ? "error" : ""].join(" ")}
              value={form.audName}
              onChange={(event) => onChange({ audName: event.target.value })}
              placeholder="Audio Creative Name"
              readOnly={isEditMode}
            />
          </F>
          <F label="Dimension" error={errors.dimension || undefined}>
            <input
              className={["cb-field", errors.dimension ? "error" : ""].join(" ")}
              value={form.audResolution}
              onChange={(event) => onChange({ audResolution: event.target.value })}
              placeholder="Optional"
              readOnly={isEditMode}
            />
          </F>
        </div>
      </div>
    </div>
  );
}
function CompactFilePicker({ label, fileName, onPick, onDelete, onDownload, accept, error, disabled = false }: { label: string; fileName?: string; onPick: (file: File | null) => void; onDelete: () => void; onDownload?: () => void; accept: string; error?: string; disabled?: boolean; }) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const hasFile = Boolean(fileName);
  return (
    <div style={{ display: "grid", gap: 6 }}>
      <label className="cb-label" style={{ marginBottom: 0 }}>{label}</label>
      <div className={`cb-field${error ? " error" : ""}`} style={{ display: "flex", alignItems: "center", gap: 8, padding: "0 10px", minHeight: 38, cursor: disabled ? "default" : "pointer", opacity: disabled ? 0.9 : 1 }} onClick={() => { if (!disabled) inputRef.current?.click(); }}>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          disabled={disabled}
          onChange={(event) => { onPick(event.target.files?.[0] ?? null); event.currentTarget.value = ""; }}
          style={{ position: "absolute", inset: 0, width: 1, height: 1, opacity: 0, pointerEvents: "none" }}
        />
        <button type="button" className="cb-btn soft" style={{ height: 30, padding: "0 10px", fontSize: 12, flex: "0 0 auto" }}>
          <IcUpload /> Upload
        </button>
        <div style={{ flex: 1, minWidth: 0, color: hasFile ? "var(--text-2)" : "var(--muted)", fontSize: 13, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {hasFile ? fileName : "No file selected"}
        </div>
        {hasFile ? (
          <>
            {onDownload ? <button type="button" className="cb-file-remove" onClick={(event) => { event.stopPropagation(); onDownload(); }} title="Download uploaded file" aria-label="Download uploaded file"><IcDownload /></button> : null}
            {!disabled ? <button type="button" className="cb-file-remove" onClick={(event) => { event.stopPropagation(); onDelete(); inputRef.current && (inputRef.current.value = ""); }} title="Delete uploaded file" aria-label="Delete uploaded file"><IcTrash /></button> : null}
          </>
        ) : null}
      </div>
      {error ? <div style={{ color: "var(--red)", fontSize: 11.5, fontWeight: 600 }}>{error}</div> : null}
    </div>
  );
}
function Html5BackupUpload({ onPick, fileLabel, disabled = false }: { onPick: (file: File | null) => void; fileLabel?: string; disabled?: boolean }) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [fileName, setFileName] = useState(fileLabel ?? "");
  useEffect(() => {
    setFileName(fileLabel ?? "");
  }, [fileLabel]);
  return (
    <div className="flex items-center gap-3">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        disabled={disabled}
        onChange={(event) => {
          const file = event.target.files?.[0] ?? null;
          setFileName(file?.name ?? "");
          onPick(file);
        }}
        className="hidden"
      />
      <button
        type="button"
        onClick={() => { if (!disabled) inputRef.current?.click(); }}
        className="inline-flex h-10 items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 text-[13px] font-semibold text-blue-700 transition hover:bg-blue-100"
        disabled={disabled}
      >
        <span style={{ display: "inline-flex", transform: "scale(.9)" }}><IcUpload /></span>
        {fileName || "Upload file"}
      </button>
    </div>
  );
}
function renderRequiredLabel(label: string): React.ReactNode {
  if (!label.includes("*")) return label;
  const parts = label.split("*");
  const nodes: React.ReactNode[] = [];
  parts.forEach((part, index) => {
    if (part) nodes.push(part);
    if (index < parts.length - 1) nodes.push(<span key={`req-${index}`} className="cb-required-star">*</span>);
  });
  return nodes;
}
function F({ label, children, span, error }: { label: React.ReactNode; children: React.ReactNode; span?: boolean; error?: string }) {
  const renderedLabel = typeof label === "string" ? renderRequiredLabel(label) : label;
  return <div className={span ? "cb-span2" : undefined}><label className="cb-label">{renderedLabel}</label>{children}{error ? <div className="cb-field-error">{error}</div> : null}</div>;
}
function labelWithDataType(title: string, dataType: string, required = false) {
  return (
    <span className="cb-label-row">
      <span className="cb-label-main">{title}</span>
      {required ? <span className="cb-required-star">*</span> : null}
      <span className="cb-data-type-chip">{dataType}</span>
    </span>
  );
}
function createBlankJsAsset(index: number, defaults?: Partial<CreativeAssetRow>): CreativeAssetRow {
  return {
    id: Date.now() + index,
    creativeName: defaults?.creativeName ?? "",
    fileName: defaults?.fileName ?? `JS Tag ${index + 1}`,
    fileType: defaults?.fileType ?? "text/javascript",
    previewUrl: defaults?.previewUrl ?? "",
    clickUrl: defaults?.clickUrl ?? "",
    dimension: defaults?.dimension ?? "",
    jsTag: defaults?.jsTag ?? "",
    creativeTags: defaults?.creativeTags ?? "",
    iabCategories: defaults?.iabCategories ?? [],
    trackers: defaults?.trackers ? cloneTrackerRows(defaults.trackers) : undefined,
    measurementTrackers: defaults?.measurementTrackers ? cloneMeasurementTrackerMap(defaults.measurementTrackers) : undefined,
    backupFileName: defaults?.backupFileName,
    backupPreviewUrl: defaults?.backupPreviewUrl,
  };
}
function MultiUploadZone({
  title,
  desc,
  hint,
  accept,
  assetCount,
  fileLabel,
  onFilesPick,
  onDelete,
  error,
  multiple = true,
  disabled = false,
}: {
  title: string;
  desc: string;
  hint: string;
  accept: string;
  assetCount: number;
  fileLabel?: string;
  onFilesPick: (files: FileList | null) => void;
  onDelete?: () => void;
  error?: string;
  multiple?: boolean;
  disabled?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  return (
    <div className={`cb-upload${error ? " error" : ""}`} onClick={() => { if (!disabled) inputRef.current?.click(); }} style={disabled ? { cursor: "default", opacity: 0.9 } : undefined}>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={(event) => onFilesPick(event.target.files)}
        style={{ position: "absolute", inset: 0, width: 1, height: 1, opacity: 0, pointerEvents: "none" }}
      />
      <div className="cb-upload-icon"><IcUpload /></div>
      <b>{title}</b>
      <span className="cb-upload-desc">{desc}</span>
      <span className="cb-upload-hint"><IcUpHint /> {hint}</span>
      {fileLabel ? (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
          <span className="cb-upload-hint" style={{ marginTop: 0, cursor: "default" }}><IcFile /> {fileLabel}</span>
          {!disabled && onDelete ? <button type="button" className="cb-file-remove" onClick={(event) => { event.stopPropagation(); onDelete(); }} title="Delete uploaded file" aria-label="Delete uploaded file"><IcTrash /></button> : null}
        </div>
      ) : null}
      <div style={{ marginTop: 8, color: "var(--blue)", fontSize: 12, fontWeight: 600 }}>{assetCount} {assetCount === 1 ? "Asset" : "Assets"}</div>
      {error ? <div style={{ marginTop: 8, color: "var(--red)", fontSize: 11.5, fontWeight: 600 }}>{error}</div> : null}
    </div>
  );
}
function IabMultiSelect({
  value,
  onChange,
  disabled = false,
}: {
  value: string[];
  onChange: (next: string[]) => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const onDocClick = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);
  const selected = new Set(value);
  const filteredParents = Object.entries(IAB_TAXONOMY).filter(([parent, children]) => {
    const term = query.trim().toLowerCase();
    if (!term) return true;
    if (parent.toLowerCase().includes(term)) return true;
    return children.some((child) => child.toLowerCase().includes(term));
  });
  const toggle = (item: string) => {
    const next = new Set(selected);
    if (next.has(item)) next.delete(item); else next.add(item);
    onChange(Array.from(next));
  };
  return (
    <div ref={rootRef} style={{ position: "relative", minWidth: 0 }}>
      <button type="button" className="cb-field" onClick={() => { if (!disabled) setOpen((current) => !current); }} disabled={disabled} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, textAlign: "left", minHeight: 38 }}>
        <span style={{ color: value.length ? "var(--text-2)" : "var(--muted)" }}>{value.length ? `${value.length} selected` : "Select IAB Categories"}</span>
        <span style={{ color: "var(--muted-2)" }}>▾</span>
      </button>
      {value.length ? <div style={{ marginTop: 8, display: "flex", flexWrap: "wrap", gap: 6 }}>{value.map((item) => <span key={item} style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 10px", borderRadius: 999, border: "1px solid var(--blue-mid)", background: "var(--blue-soft)", color: "var(--blue)", fontSize: 12, maxWidth: "100%" }}>{item}{disabled ? null : <button type="button" onClick={() => toggle(item)} style={{ border: 0, background: "transparent", color: "inherit", cursor: "pointer" }}>×</button>}</span>)}</div> : null}
      {open ? (
        <div style={{ position: "absolute", zIndex: 50, top: "calc(100% + 8px)", left: 0, right: 0, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14, boxShadow: "var(--sh-md)", maxHeight: 320, overflow: "auto", padding: 10 }}>
          <input className="cb-field" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search IAB categories" style={{ marginBottom: 10 }} />
          <div style={{ display: "grid", gap: 10 }}>
            {filteredParents.map(([parent, children]) => (
              <div key={parent}>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--text-2)", marginBottom: 6 }}>{parent}</div>
                <div style={{ display: "grid", gap: 6, paddingLeft: 14 }}>
                  {[parent, ...children.map((child) => `${parent} > ${child}`)].map((item) => (
                    <label key={item} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--text-2)" }}>
                      <input type="checkbox" checked={selected.has(item)} onChange={() => { if (!disabled) toggle(item); }} disabled={disabled} />
                      <span>{item}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
function IabSingleSelect({
  value,
  onChange,
  placeholder = "Select category",
}: {
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const onDocClick = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);
  const options = IAB_CATEGORY_OPTIONS.filter((option) => {
    const term = query.trim().toLowerCase();
    if (!term) return true;
    return option.toLowerCase().includes(term);
  });
  const select = (item: string) => {
    onChange(item);
    setOpen(false);
    setQuery("");
  };
  const summary = value || placeholder;
  return (
    <div ref={rootRef} style={{ position: "relative", minWidth: 0 }}>
      <button
        type="button"
        className="cb-field"
        onClick={() => setOpen((current) => !current)}
        style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, textAlign: "left", minHeight: 38 }}
      >
        <span style={{ color: value ? "var(--text-2)" : "var(--muted)" }}>{summary}</span>
        <span style={{ color: "var(--muted-2)" }}>▾</span>
      </button>
      {open ? (
        <div style={{ position: "absolute", zIndex: 50, top: "calc(100% + 8px)", left: 0, right: 0, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14, boxShadow: "var(--sh-md)", maxHeight: 320, overflow: "auto", padding: 10 }}>
          <input
            className="cb-field"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search category"
            style={{ marginBottom: 10 }}
          />
          <div style={{ display: "grid", gap: 6 }}>
            {options.map((option) => (
              <button
                type="button"
                key={option}
                onClick={() => select(option)}
                style={{
                  border: "none",
                  background: option === value ? "var(--blue-soft)" : "transparent",
                  color: "var(--text-2)",
                  borderRadius: 10,
                  padding: "10px 12px",
                  textAlign: "left",
                  cursor: "pointer",
                  font: "inherit",
                }}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
function VendorMultiSelect({
  value,
  onChange,
}: {
  value: string[];
  onChange: (next: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const vendors = ["IAS", "DoubleVerify", "MOAT", "Others"];
  useEffect(() => {
    const onDocClick = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);
  const toggle = (item: string) => {
    const next = new Set(value);
    if (next.has(item)) next.delete(item); else next.add(item);
    onChange(Array.from(next));
  };
  const summary = value.length > 2 ? `${value.slice(0, 2).join(", ")}, +${value.length - 2} more` : value.length ? value.join(", ") : "Select vendors";
  return (
    <div ref={rootRef} style={{ position: "relative", minWidth: 0 }}>
      <button type="button" className="cb-field" onClick={() => setOpen((current) => !current)} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, textAlign: "left", minHeight: 38 }}>
        <span style={{ color: value.length ? "var(--text-2)" : "var(--muted)" }}>{summary}</span>
        <span style={{ color: "var(--muted-2)" }}>▾</span>
      </button>
      {value.length ? <div style={{ marginTop: 8, display: "flex", flexWrap: "wrap", gap: 6 }}>{value.map((item) => <span key={item} style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 10px", borderRadius: 999, border: "1px solid var(--blue-mid)", background: "var(--blue-soft)", color: "var(--blue)", fontSize: 12, maxWidth: "100%" }}>{item}<button type="button" onClick={() => toggle(item)} style={{ border: 0, background: "transparent", color: "inherit", cursor: "pointer" }}>×</button></span>)}</div> : null}
      {open ? (
        <div style={{ position: "absolute", zIndex: 50, top: "calc(100% + 8px)", left: 0, right: 0, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14, boxShadow: "var(--sh-md)", maxHeight: 260, overflow: "auto", padding: 10 }}>
          <div style={{ display: "grid", gap: 6 }}>
            {vendors.map((vendor) => (
              <label key={vendor} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--text-2)" }}>
                <input type="checkbox" checked={value.includes(vendor)} onChange={() => toggle(vendor)} />
                <span>{vendor}</span>
              </label>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
function OptionMultiSelect({
  value,
  onChange,
  options,
  placeholder,
  disabled = false,
}: {
  value: string;
  onChange: (next: string) => void;
  options: OptionItem[];
  placeholder: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const selectedValues = parseSelectedOptionValues(value);
  const selectedSet = new Set(selectedValues);
  useEffect(() => {
    const onDocClick = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);
  const toggle = (item: string) => {
    const next = new Set(selectedValues);
    if (next.has(item)) next.delete(item); else next.add(item);
    onChange(Array.from(next).join(","));
  };
  return (
    <div ref={rootRef} style={{ position: "relative", minWidth: 0 }}>
      <button
        type="button"
        className="cb-field"
        onClick={() => { if (!disabled) setOpen((current) => !current); }}
        disabled={disabled}
        style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, textAlign: "left", minHeight: 38 }}
      >
        <span style={{ color: selectedValues.length ? "var(--text-2)" : "var(--muted)" }}>
          {summarizeSelectedOptions(selectedValues, options, placeholder)}
        </span>
        <span style={{ color: "var(--muted-2)" }}>▾</span>
      </button>
      {selectedValues.length ? (
        <div style={{ marginTop: 8, display: "flex", flexWrap: "wrap", gap: 6 }}>
          {selectedValues.map((item) => (
            <span
              key={item}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "5px 10px",
                borderRadius: 999,
                border: "1px solid var(--blue-mid)",
                background: "var(--blue-soft)",
                color: "var(--blue)",
                fontSize: 12,
                maxWidth: "100%",
              }}
            >
              {options.find((option) => option.value === item)?.label ?? item}
              <button type="button" onClick={() => { if (!disabled) toggle(item); }} disabled={disabled} style={{ border: 0, background: "transparent", color: "inherit", cursor: disabled ? "default" : "pointer" }}>×</button>
            </span>
          ))}
        </div>
      ) : null}
      {open ? (
        <div
          style={{
            position: "absolute",
            zIndex: 60,
            top: "calc(100% + 8px)",
            left: 0,
            right: 0,
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: 14,
            boxShadow: "var(--sh-md)",
            maxHeight: 260,
            overflow: "auto",
            padding: 10,
          }}
        >
          <div style={{ display: "grid", gap: 6 }}>
            {options.map((option) => (
              <label key={option.value} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--text-2)" }}>
                <input type="checkbox" checked={selectedSet.has(option.value)} onChange={() => { if (!disabled) toggle(option.value); }} disabled={disabled} />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
function BrandSafetyAssetCard({
  asset,
  onChange,
  disabled = false,
}: {
  asset: CreativeAssetRow;
  onChange: (next: Partial<CreativeAssetRow>) => void;
  disabled?: boolean;
}) {
  return (
    <div className="cb-form-section">
      <div className="cb-fs-title">{asset.fileName}</div>
      <div className="cb-fs-body">
        <div className="cb-grid-2">
          <F label="Creative Tags">
            <input className="cb-field" value={asset.creativeTags ?? ""} onChange={(e) => onChange({ creativeTags: e.target.value })} placeholder="Enter creative tags" />
          </F>
          <F label="IAB Categories">
            <IabMultiSelect value={asset.iabCategories ?? []} onChange={(next) => onChange({ iabCategories: next })} disabled={disabled} />
          </F>
        </div>
      </div>
    </div>
  );
}
function BrandSafetySection({
  form,
  onToggleMode,
  onBatchChange,
  onAssetChange,
  hideModeToggle = false,
  locked = false,
}: {
  form: BuilderForm;
  onToggleMode: (enabled: boolean) => void;
  onBatchChange: (next: Partial<Pick<BuilderForm, "creativeTags" | "iabCategories">>) => void;
  onAssetChange: (index: number, next: Partial<CreativeAssetRow>) => void;
  hideModeToggle?: boolean;
  locked?: boolean;
}) {
  if (!form.brandSafetyEnabled) {
    return (
      <div className="cb-form-section">
        <div className="cb-fs-title">
          <span>Brand Safety Labels</span>
          {hideModeToggle ? null : (
            <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 600, color: "var(--text-2)" }}>
              <input type="checkbox" checked={form.brandSafetyEnabled} onChange={(e) => { if (!locked) onToggleMode(e.target.checked); }} disabled={locked} />
              Creative-level mode
            </label>
          )}
        </div>
        <div className="cb-fs-body">
          <div className="cb-grid-2">
            <F label="Creative Tags">
              <input className="cb-field" value={form.creativeTags} onChange={(e) => onBatchChange({ creativeTags: e.target.value })} placeholder="Enter creative tags" />
            </F>
            <F label="IAB Categories">
              <IabMultiSelect value={form.iabCategories} onChange={(next) => onBatchChange({ iabCategories: next })} disabled={locked} />
            </F>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="cb-form-section">
      <div className="cb-fs-title">
        <span>Brand Safety Labels</span>
        {hideModeToggle ? null : (
          <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 600, color: "var(--text-2)" }}>
            <input type="checkbox" checked={form.brandSafetyEnabled} onChange={(e) => { if (!locked) onToggleMode(e.target.checked); }} disabled={locked} />
            Creative-level mode
          </label>
        )}
      </div>
      <div className="cb-fs-body" style={{ display: "grid", gap: 12 }}>
        {form.assets.length ? form.assets.map((asset, index) => (
          <BrandSafetyAssetCard key={`${asset.fileName}-${index}`} asset={asset} onChange={(next) => onAssetChange(index, next)} disabled={locked} />
        )) : <div style={{ color: "var(--muted)", fontSize: 12 }}>Upload creatives to configure asset-level brand safety.</div>}
      </div>
    </div>
  );
}
function TrackingSection({
  form,
  onToggleMode,
  onCommonChange,
  onMeasurementToggleMode,
  onMeasurementCommonChange,
  onMeasurementAssetChange,
  onAssetTrackerChange,
  onToast,
  activeType,
  onEventTrackingChange,
  showAssetLevelTracking = true,
  showMeasurementAssetLevelTracking = true,
  hideAssetLevelTrackingCheckbox = false,
  hideMeasurementAssetLevelTrackingCheckbox = false,
  trackerErrors,
}: {
  form: BuilderForm;
  onToggleMode: (enabled: boolean) => void;
  onCommonChange: (next: { impTrackers?: TrackerRow[]; clickTrackers?: TrackerRow[]; viewabilityTags?: TrackerRow[] }) => void;
  onMeasurementToggleMode: (enabled: boolean) => void;
  onMeasurementCommonChange: (next: { measurementVendors?: string[]; measurementTagsByVendor?: Record<string, TrackerRow[]>; measurementVendor?: string; measurementTags?: TrackerRow[] }) => void;
  onMeasurementAssetChange: (index: number, next: Partial<Record<string, string[]>>) => void;
  onAssetTrackerChange: (index: number, next: Partial<CreativeTrackerRows>) => void;
  onToast: (s: string) => void;
  activeType?: CreativeType;
  onEventTrackingChange: (next: Partial<BuilderForm>) => void;
  showAssetLevelTracking?: boolean;
  showMeasurementAssetLevelTracking?: boolean;
  hideAssetLevelTrackingCheckbox?: boolean;
  hideMeasurementAssetLevelTrackingCheckbox?: boolean;
  trackerErrors?: TrackerSectionErrors;
}) {
  return (
    <>
      <div className="cb-form-section">
        <div className="cb-fs-title">
          <span>Tracking Tags</span>
          {!hideAssetLevelTrackingCheckbox && showAssetLevelTracking ? (
            <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 600, color: "var(--text-2)" }}>
              <input type="checkbox" checked={form.trackingPerAsset} onChange={(e) => onToggleMode(e.target.checked)} />
              Asset-level tracking
            </label>
          ) : null}
        </div>
        <div className="cb-fs-body" style={{ display: "grid", gap: 14 }}>
          {!form.trackingPerAsset ? (
            <>
              <TrackerGroup label="Impression Trackers" trackers={form.impTrackers} placeholder="URL" tabbed onChange={(rows) => onCommonChange({ impTrackers: rows })} onToast={onToast} rowErrors={trackerErrors?.common.impTrackers ?? []} />
              <TrackerGroup label="Click Trackers" trackers={form.clickTrackers} placeholder="URL" tabbed onChange={(rows) => onCommonChange({ clickTrackers: rows })} onToast={onToast} rowErrors={trackerErrors?.common.clickTrackers ?? []} />
            </>
          ) : form.assets.length ? (
            form.assets.map((asset, index) => {
              const bundle = asset.trackers ?? {
                impression: form.impTrackers.map((row) => row.value),
                click: form.clickTrackers.map((row) => row.value),
              };
              const bundleRows = {
                impression: bundle.impression.map((value, rowIndex) => ({ id: rowIndex + 1, value })),
                click: bundle.click.map((value, rowIndex) => ({ id: rowIndex + 1, value })),
              };
              const assetErrors = trackerErrors?.assets.trackers[index] ?? { impression: [], click: [], viewability: [] };
              return (
                <div key={`${asset.fileName}-${index}`} className="cb-form-section" style={{ marginBottom: 0 }}>
                  <div className="cb-fs-title">{asset.fileName}</div>
                  <div className="cb-fs-body" style={{ display: "grid", gap: 12 }}>
                    <TrackerGroup label="Impression Trackers" trackers={bundleRows.impression} placeholder="URL" tabbed onChange={(rows) => onAssetTrackerChange(index, { impression: rows.map((row) => row.value) })} onToast={onToast} rowErrors={assetErrors.impression} />
                    <TrackerGroup label="Click Trackers" trackers={bundleRows.click} placeholder="URL" tabbed onChange={(rows) => onAssetTrackerChange(index, { click: rows.map((row) => row.value) })} onToast={onToast} rowErrors={assetErrors.click} />
                  </div>
                </div>
              );
            })
          ) : (
            <div style={{ color: "var(--muted)", fontSize: 12 }}>Upload creatives to configure asset-level tracking.</div>
          )}
        </div>
      </div>
      {activeType === "Video" || activeType === "Audio" ? (
        <div className="cb-form-section">
          <div className="cb-fs-title">{activeType === "Video" ? "Video Event Tracking" : "Audio Event Tracking"}</div>
          <div className="cb-fs-body">
              <div className="video-event-list">
              {(activeType === "Video" ? [
                ["Creative View", "videotrackerCreativeView"],
                ["Start", "videotrackerStart"],
                ["First Quartile (25%)", "videotrackerFirstQuartile"],
                ["Midpoint (50%)", "videotrackerMidpoint"],
                ["Third Quartile (75%)", "videotrackerThirdQuartile"],
                ["Complete", "videotrackerComplete"],
                ["Error", "videotrackerError"],
                ["Mute", "videotrackerMute"],
                ["Unmute", "videotrackerUnmute"],
                ["Pause", "videotrackerPause"],
                ["Resume", "videotrackerResume"],
                ["Skip", "videotrackerSkip"],
                ["Close", "videotrackerClose"],
              ] : [
                ["Creative View", "audiotrackerCreativeView"],
                ["Start", "audiotrackerStart"],
                ["First Quartile (25%)", "audiotrackerFirstQuartile"],
                ["Midpoint (50%)", "audiotrackerMidpoint"],
                ["Third Quartile (75%)", "audiotrackerThirdQuartile"],
                ["Complete", "audiotrackerComplete"],
                ["Error", "audiotrackerError"],
                ["Mute", "audiotrackerMute"],
                ["Unmute", "audiotrackerUnmute"],
                ["Pause", "audiotrackerPause"],
                ["Resume", "audiotrackerResume"],
                ["Skip", "audiotrackerSkip"],
                ["Close", "audiotrackerClose"],
              ]).map(([label, key]) => (
                <div key={key} className="video-event-row">
                  <div className="video-event-label">{label}</div>
                  <textarea
                    className="cb-field video-event-input"
                    placeholder={`${label} tracker URL(s)`}
                    value={(form as any)[key] || ""}
                    onChange={(e) => onEventTrackingChange({ [(key as string)]: e.target.value } as Partial<BuilderForm>)}
                  />
                  {trackerErrors?.events[String(key)] ? <div className="cb-field-error">{trackerErrors.events[String(key)]}</div> : null}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
      <div className="cb-form-section">
        <div className="cb-fs-title">
          <span>Third-party Measurement Tags</span>
          {!hideMeasurementAssetLevelTrackingCheckbox && showMeasurementAssetLevelTracking ? (
            <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 600, color: "var(--text-2)" }}>
              <input type="checkbox" checked={form.measurementTrackingPerAsset} onChange={(e) => onMeasurementToggleMode(e.target.checked)} />
              Asset-level tracking
            </label>
          ) : null}
        </div>
        <div className="cb-fs-body" style={{ display: "grid", gap: 14 }}>
          <div className="cb-grid-3">
            <F label="Measurement Vendor">
              <VendorMultiSelect
                value={form.measurementVendors}
                onChange={(next) => onMeasurementCommonChange({
                  measurementVendors: next,
                  measurementVendor: next[0] ?? "None",
                  measurementTags: next.length ? (form.measurementTagsByVendor[next[0]] ?? [{ id: 1, value: "" }]) : [{ id: 1, value: "" }],
                })}
              />
            </F>
          </div>
          {form.measurementVendors.length ? (
            !form.measurementTrackingPerAsset ? (
              form.measurementVendors.map((vendor) => (
                <TrackerGroup
                  key={vendor}
                  label={`${vendor} Tags`}
                  trackers={form.measurementTagsByVendor[vendor] ?? [{ id: 1, value: "" }]}
                  placeholder="URL"
                  tabbed
                  onChange={(rows) => onMeasurementCommonChange({
                    measurementTagsByVendor: { ...form.measurementTagsByVendor, [vendor]: rows },
                    measurementVendor: vendor,
                    measurementTags: rows,
                  })}
                  onToast={onToast}
                  rowErrors={trackerErrors?.common.measurementTagsByVendor[vendor] ?? []}
                />
              ))
            ) : form.assets.length ? (
              form.assets.map((asset, index) => {
                const assetMeasurement = asset.measurementTrackers ?? {};
                const assetMeasurementErrors = trackerErrors?.assets.measurement[index] ?? {};
                return (
                  <div key={`${asset.fileName}-${index}`} className="cb-form-section" style={{ marginBottom: 0 }}>
                    <div className="cb-fs-title">{asset.fileName}</div>
                    <div className="cb-fs-body" style={{ display: "grid", gap: 12 }}>
                      {form.measurementVendors.map((vendor) => (
                        <TrackerGroup
                          key={vendor}
                          label={`${vendor} Tags`}
                          trackers={(assetMeasurement[vendor] ?? [{ id: 1, value: "" }]).map((value, rowIndex) => ({ id: rowIndex + 1, value }))}
                          placeholder="URL"
                          tabbed
                          onChange={(rows) => onMeasurementAssetChange(index, { [vendor]: rows.map((row) => row.value) })}
                          onToast={onToast}
                          rowErrors={assetMeasurementErrors[vendor] ?? []}
                        />
                      ))}
                    </div>
                  </div>
                );
              })
            ) : null
          ) : null}
        </div>
      </div>
    </>
  );
}
const previewSummaryField = (label: React.ReactNode, value: string) => <div style={{ minWidth: 0 }}><b className="cb-meta-val">{label}</b><span style={{ color: "var(--muted)", fontSize: 11.5, wordBreak: "break-word" }}>{value || "—"}</span></div>;
const previewSummaryGrid = (items: { label: React.ReactNode; value: string }[], gridTemplateColumns = "repeat(auto-fit, minmax(220px, 1fr))") => (
  <div style={{ marginTop: 10, display: "grid", gridTemplateColumns, gap: 10 }}>
    {items.filter((item) => String(item.value || "").trim()).map((item) => previewSummaryField(item.label, item.value))}
  </div>
);
const previewTrackerType = (value: string) => (getTrackerMode(value) === "js" ? "JS Tag" : "URL");
const previewTrackerValue = (value: string) => trackerVisibleValue(value).trim();
const previewMeasurementTagRows = (measurementVendors: string[], measurementTagsByVendor: Record<string, TrackerRow[]>, fallbackRows: TrackerRow[]) => (
  measurementVendors.length
    ? measurementVendors.flatMap((vendor) => (measurementTagsByVendor[vendor] ?? [])
      .map((row) => ({ vendor, type: previewTrackerType(row.value), value: previewTrackerValue(row.value) }))
      .filter((row) => row.value))
    : fallbackRows.map((row) => ({ vendor: "Others", type: previewTrackerType(row.value), value: previewTrackerValue(row.value) })).filter((row) => row.value)
);
const previewTrackerRows = (rows: TrackerRow[]) => rows
  .map((row) => ({ type: previewTrackerType(row.value), value: previewTrackerValue(row.value) }))
  .filter((row) => row.value);
const previewFieldBox = (label: string, value: string, isMono = false) => (
  <div
    style={{
      border: "1px solid var(--border)",
      borderRadius: 12,
      background: "var(--surface)",
      padding: "10px 12px",
      boxShadow: "var(--sh-xs)",
      minWidth: 0,
    }}
  >
    <div style={{ color: "var(--muted)", fontSize: 10.5, fontWeight: 700, letterSpacing: ".03em", textTransform: "uppercase", marginBottom: 5 }}>
      {label}
    </div>
    {previewScrollableValue(value, isMono)}
  </div>
);
const previewGroupedIabCategories = (categories: string[]) => {
  const selected = categories.map((value) => value.trim()).filter(Boolean);
  if (!selected.length) return null;
  const grouped = new Map<string, { parent: string; items: string[] }>();
  selected.forEach((entry) => {
    const [parentFromPath, childFromPath] = entry.split(">").map((part) => part.trim());
    const parent = childFromPath ? parentFromPath : Object.keys(IAB_TAXONOMY).find((group) => group === entry || IAB_TAXONOMY[group].includes(entry)) ?? parentFromPath;
    const value = childFromPath || entry;
    const bucket = grouped.get(parent) ?? { parent, items: [] };
    if (!bucket.items.includes(value)) bucket.items.push(value);
    grouped.set(parent, bucket);
  });
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <div style={{ color: "var(--muted)", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".04em" }}>IAB Category</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 10 }}>
      {Array.from(grouped.values()).map((group) => (
        <div
          key={group.parent}
          style={{
            border: "1px solid var(--border)",
            borderRadius: 12,
            background: "var(--surface)",
            padding: "10px 12px 9px",
            boxShadow: "var(--sh-xs)",
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text-2)", marginBottom: 6 }}>{group.parent}</div>
          <div style={{ display: "grid", gap: 4 }}>
            {group.items.map((item) => (
              <div key={`${group.parent}-${item}`} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                <span style={{ color: "var(--muted)", fontSize: 12.5, fontWeight: 700, lineHeight: 1.45 }}>-</span>
                <span style={{ color: "var(--text-2)", fontSize: 12.5, fontWeight: 600, lineHeight: 1.45, wordBreak: "break-word" }}>{item}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
      </div>
    </div>
  );
};
const previewScrollableValue = (value: string, isMono = false) => (
  <div
    style={{
      minWidth: 0,
      maxWidth: "100%",
      overflowX: "auto",
      overflowY: "hidden",
      whiteSpace: "nowrap",
      WebkitOverflowScrolling: "touch",
      scrollbarWidth: "thin",
      paddingBottom: 2,
    }}
  >
    <span
      style={{
        display: "inline-block",
        minWidth: "max-content",
        color: "var(--text-2)",
        fontSize: 12.5,
        fontWeight: 600,
        lineHeight: 1.45,
        fontFamily: isMono ? "var(--mono)" : "inherit",
      }}
    >
      {value}
    </span>
  </div>
);
const previewPairRows = (rows: { left: string; right: string }[]) => (
  <div style={{ marginTop: 10, display: "grid", gap: 8 }}>
    {rows.filter((row) => row.left.trim() && row.right.trim()).map((row, index) => (
      <div key={`${row.left}-${index}`} style={{ display: "grid", gridTemplateColumns: "minmax(120px, 220px) minmax(0, 1fr)", gap: 16, alignItems: "start" }}>
        <span style={{ color: "var(--muted)", fontSize: 12.5, fontWeight: 600 }}>{row.left}</span>
        <span style={{ minWidth: 0 }}>{previewScrollableValue(row.right, /<script|<\/script>/i.test(row.right))}</span>
      </div>
    ))}
  </div>
);
const previewTrackerBlock = (title: string, rows: TrackerRow[]) => {
  const trackerRows = previewTrackerRows(rows);
  if (!trackerRows.length) return null;
  return (
    <div
      style={{
        minWidth: 0,
        border: "1px solid var(--border)",
        borderRadius: 14,
        background: "var(--surface)",
        padding: "12px 12px 10px",
        boxShadow: "var(--sh-xs)",
      }}
    >
      <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text-2)", marginBottom: 6 }}>{title}</div>
      <div style={{ display: "grid", gap: 6 }}>
        {trackerRows.map((row, index) => (
          <div
            key={`${title}-${row.type}-${index}`}
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(88px, 140px) minmax(0, 1fr)",
              gap: 12,
              alignItems: "start",
            }}
          >
            <span
              style={{
                color: "var(--muted)",
                fontSize: 12.25,
                fontWeight: 700,
                lineHeight: 1.45,
                whiteSpace: "nowrap",
              }}
            >
              {row.type}
            </span>
            <div style={{ minWidth: 0 }}>
              {previewScrollableValue(row.value, /<script|<\/script>/i.test(row.value))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
const previewMeasurementVendorGrid = (measurementVendors: string[], measurementTagsByVendor: Record<string, TrackerRow[]>, fallbackRows: TrackerRow[]) => {
  const rows = previewMeasurementTagRows(measurementVendors, measurementTagsByVendor, fallbackRows);
  const vendors = measurementVendors.length ? measurementVendors : ["Others"];
  return (
    <div style={{ marginTop: 10, display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
      {vendors.map((vendor) => {
        const vendorRows = rows.filter((row) => row.vendor === vendor);
        if (!vendorRows.length) return null;
        return (
          <div
            key={vendor}
            style={{
              minWidth: 0,
              border: "1px solid var(--border)",
              borderRadius: 14,
              background: "var(--surface)",
              padding: "12px 12px 10px",
              boxShadow: "var(--sh-xs)",
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text-2)", marginBottom: 6 }}>{vendor}</div>
            <div style={{ display: "grid", gap: 6 }}>
              {vendorRows.map((row, index) => {
                const isJs = /<script|<\/script>/i.test(row.value);
                return (
                  <div
                    key={`${vendor}-${index}-${row.type}`}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "minmax(88px, 140px) minmax(0, 1fr)",
                      gap: 12,
                      alignItems: "start",
                    }}
                  >
                    <span
                      style={{
                        color: "var(--muted)",
                        fontSize: 12.25,
                        fontWeight: 700,
                        lineHeight: 1.45,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {row.type}
                    </span>
                    <div style={{ minWidth: 0 }}>
                      {previewScrollableValue(row.value, isJs)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};
const previewTwoColGrid = (left: any, right: any) => (
  <div style={{ marginTop: 10, display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
    {left}
    {right}
  </div>
);
function ImagePreviewCards({
  assets,
  activeType,
  form,
  previewTrackerList,
}: {
  assets: CreativeAssetRow[];
  activeType: CreativeType;
  form: BuilderForm;
  previewTrackerList: (rows: TrackerRow[]) => string[];
}) {
  const buildJsTagPreviewDoc = (jsTag: string, dimension: string) => {
    const scriptMarkup = jsTag?.trim() || "";
    const [widthPart, heightPart] = dimension.replace(/\s+/g, "").toLowerCase().split("x");
    const slotWidth = Number(widthPart) > 0 ? Number(widthPart) : 300;
    const slotHeight = Number(heightPart) > 0 ? Number(heightPart) : 250;
    const html = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      html, body { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; background: #fff; }
      body { display: flex; align-items: center; justify-content: center; }
      #js-tag-preview-root { width: 100%; height: 100%; display: grid; place-items: center; overflow: hidden; }
      #js-tag-preview-stage { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; overflow: hidden; }
      #js-tag-preview-slot { width: ${slotWidth}px; height: ${slotHeight}px; display: block; overflow: hidden; position: relative; transform-origin: center center; margin: 0 auto; }
      #js-tag-preview-slot > * { max-width: 100% !important; max-height: 100% !important; margin: 0 auto !important; }
    </style>
  </head>
  <body>
    <div id="js-tag-preview-root"><div id="js-tag-preview-stage"><div id="js-tag-preview-slot"></div></div></div>
    <script>
      (function () {
        const stage = document.getElementById('js-tag-preview-stage');
        const slot = document.getElementById('js-tag-preview-slot');
        const fitToViewport = () => {
          if (!stage || !slot) return;
          const viewportWidth = document.documentElement.clientWidth || __SLOT_WIDTH__;
          const viewportHeight = document.documentElement.clientHeight || __SLOT_HEIGHT__;
          const child = slot.firstElementChild;
          const childWidth = child ? Math.max(child.getBoundingClientRect().width || 0, child.scrollWidth || 0) : __SLOT_WIDTH__;
          const childHeight = child ? Math.max(child.getBoundingClientRect().height || 0, child.scrollHeight || 0) : __SLOT_HEIGHT__;
          const scale = Math.min(1, viewportWidth / Math.max(childWidth, 1), viewportHeight / Math.max(childHeight, 1));
          slot.style.zoom = String(scale);
          slot.style.width = "__SLOT_WIDTH__px";
          slot.style.height = "__SLOT_HEIGHT__px";
        };
        const observer = new MutationObserver(() => requestAnimationFrame(fitToViewport));
        observer.observe(slot, { childList: true, subtree: true, attributes: true });
        window.addEventListener('load', fitToViewport);
        window.addEventListener('resize', fitToViewport);
        setTimeout(fitToViewport, 0);
        setTimeout(fitToViewport, 100);
        setTimeout(fitToViewport, 300);
      }());
    </script>
    ${scriptMarkup}
  </body>
</html>`;
    return html
    .replace(/__SLOT_WIDTH__/g, String(slotWidth))
    .replace(/__SLOT_HEIGHT__/g, String(slotHeight));
  };
  return (
    <>
      {assets.length ? assets.map((asset, index) => {
        const assetBrandSafetyTags = form.brandSafetyEnabled ? (asset.creativeTags ?? (asset as any).brandSafetyTags ?? "") : form.creativeTags;
        const assetBrandSafetyCategories = form.brandSafetyEnabled ? (asset.iabCategories ?? (asset as any).brandSafetyIabCategories ?? []) : form.iabCategories;
        const trackerSource = form.trackingPerAsset ? asset.trackers : undefined;
        const measurementSource = form.measurementTrackingPerAsset ? asset.measurementTrackers : undefined;
        const resolvedPreviewUrl = asset.previewUrl && !asset.previewUrl.startsWith("blob:") ? asset.previewUrl : "";
        const isAudioAsset = activeType === "Audio";
        const previewTitle = activeType === "HTML5" ? "HTML5 Preview" : activeType === "JS Tag" ? "JS Tag Preview" : isAudioAsset ? "Audio Preview" : "Creative Preview";
        const isHtml5Asset = activeType === "HTML5";
        const isJsTagAsset = activeType === "JS Tag";
        const previewSize = isHtml5Asset ? getHtml5PreviewDimensions(asset.dimension) : isAudioAsset ? { width: 560, height: 96 } : { width: 0, height: 0 };
        const audioPlaybackItems = isAudioAsset ? [
          { label: labelWithDataType("Required Audio Protocols", "audio.protocols[]", true), value: form.audVastProtocols },
          { label: labelWithDataType("Required API Frameworks", "audio.api[]"), value: form.audApiFrameworks },
          { label: "Start Delay / Position", value: form.audStartDelay ? `${form.audStartDelay}${form.audStartDelaySeconds ? ` (${form.audStartDelaySeconds}s)` : ""}` : "" },
          { label: "Skip Allowed", value: form.audSkipAllowed },
          { label: "Skip Offset (seconds)", value: form.audSkipAllowed === "1" ? form.audSkipOffset : "" },
        ].filter((item) => item.value.trim()) : [];
        const audioMetadataItems = isAudioAsset ? [
          { label: "DAAST Protocol Version", value: form.audProtocol || "Not Detected" },
          { label: "Audio Duration (Seconds)", value: form.audDuration || "Not Detected" },
          { label: "MIME Type", value: form.audMimeType || "Not Detected" },
          { label: "Bitrate (kbps)", value: form.audBitrate || "Not Detected" },
          { label: "Sample Rate (Hz)", value: form.audSampleRate || "Not Detected" },
          { label: "Audio Channels", value: form.audChannels || "Not Detected" },
          { label: "File Size", value: form.audFileSize || "Not Detected" },
        ] : [];
        const audioEventItems = isAudioAsset ? [
          { label: "Creative View", value: form.audiotrackerCreativeView },
          { label: "Start", value: form.audiotrackerStart },
          { label: "First Quartile (25%)", value: form.audiotrackerFirstQuartile },
          { label: "Midpoint (50%)", value: form.audiotrackerMidpoint },
          { label: "Third Quartile (75%)", value: form.audiotrackerThirdQuartile },
          { label: "Complete", value: form.audiotrackerComplete },
          { label: "Error", value: form.audiotrackerError },
          { label: "Mute", value: form.audiotrackerMute },
          { label: "Unmute", value: form.audiotrackerUnmute },
          { label: "Pause", value: form.audiotrackerPause },
          { label: "Resume", value: form.audiotrackerResume },
          { label: "Skip", value: form.audiotrackerSkip },
          { label: "Close", value: form.audiotrackerClose },
        ].filter((item) => String(item.value || "").trim()) : [];
        const previewHref = activeType === "Image"
          ? form.imgClickUrl.trim()
          : activeType === "HTML5"
            ? (asset.clickUrl || form.h5ClickUrl).trim()
            : activeType === "Audio"
              ? form.audClickUrl.trim()
              : "";
        const previewArt = isHtml5Asset && asset.previewUrl
          ? (
            <div style={{ width: "100%", display: "flex", justifyContent: "center", alignItems: "center", overflow: "hidden", padding: 0 }}>
              <iframe
                title={asset.creativeName}
                srcDoc={asset.previewUrl}
                scrolling="no"
                style={{
                  width: `${previewSize.width}px`,
                  height: `${previewSize.height}px`,
                  border: 0,
                  display: "block",
                  background: "#fff",
                  overflow: "hidden",
                  maxWidth: "100%",
                  pointerEvents: previewHref ? "none" : "auto",
                }}
              />
            </div>
          )
          : isJsTagAsset
            ? (
              <div style={{ width: "100%", display: "flex", justifyContent: "center", alignItems: "center", overflow: "hidden", padding: 0 }}>
                <iframe
                  title={asset.creativeName || asset.fileName || `JS Tag Preview ${index + 1}`}
                  srcDoc={buildJsTagPreviewDoc(asset.jsTag || "", asset.dimension || form.jsDimension || "300x250")}
                  sandbox="allow-scripts allow-forms allow-popups"
                  scrolling="no"
                  style={{
                    width: `${Math.max(Number((asset.dimension || form.jsDimension || "300x250").split("x")[0]) || 300, 120)}px`,
                    height: `${Math.max(Number((asset.dimension || form.jsDimension || "300x250").split("x")[1]) || 250, 120)}px`,
                    border: 0,
                    display: "block",
                    background: "#fff",
                    overflow: "hidden",
                    maxWidth: "100%",
                    pointerEvents: "none",
                  }}
                />
              </div>
            )
          : isAudioAsset && (asset.previewUrl || form.previewUrl)
            ? (
              <div style={{ width: "100%", display: "flex", justifyContent: "center", alignItems: "center", overflow: "hidden", padding: 0 }}>
                <audio
                  controls
                  src={asset.previewUrl || form.previewUrl || ""}
                  style={{
                    width: "100%",
                    maxWidth: previewSize.width,
                    minHeight: previewSize.height,
                    pointerEvents: previewHref ? "none" : "auto",
                  }}
                />
              </div>
            )
          : resolvedPreviewUrl
            ? <img className="cb-preview-art-image" src={resolvedPreviewUrl} alt={asset.creativeName} style={previewHref ? { pointerEvents: "none" } : undefined} />
            : (
              <div className="cb-preview-art-inner">
                <div className="cb-preview-art-icon"><IcImage /></div>
                <span className="cb-preview-art-label">{previewTitle}</span>
              </div>
            );
        return (
          <div key={`${asset.fileName}-${index}`} className="cb-form-section" style={{ marginBottom: 0 }}>
            <div className="cb-fs-title">{asset.fileName}</div>
            <div className="cb-fs-body">
              <div className="cb-preview-box" style={{ maxWidth: 740, margin: "0 auto" }}>
                {previewHref ? (
                  <a href={previewHref} target="_blank" rel="noreferrer" style={{ display: "block", color: "inherit", textDecoration: "none" }}>
                    <div className="cb-preview-art">{previewArt}</div>
                  </a>
                ) : (
                  <div className="cb-preview-art">{previewArt}</div>
                )}
              </div>
              <div className="cb-preview-meta">
                <b>{previewTitle}</b>
                <span>{asset.creativeName}</span>
              </div>
              <div className="cb-meta-card" style={{ marginTop: 12 }}>
                <span className="cb-meta-label">Creative Summary</span>
                {previewSummaryGrid([
                  { label: "Creative Name", value: asset.creativeName },
                  { label: "Creative Type", value: activeType },
                  ...(isAudioAsset ? [{ label: "Creative Source", value: form.audSource === "file" ? "Audio Upload" : form.audSource === "url" ? "Audio File URL / Audio VAST XML URL" : form.audSource === "xml" ? "VAST Audio XML" : "" }] : []),
                  { label: "Dimension", value: asset.dimension || "" },
                  { label: "Click URL", value: asset.clickUrl || "" },
                ])}
                {isJsTagAsset ? <div style={{ marginTop: 10 }}><b className="cb-meta-val">JS Tag</b><pre style={{ margin: "4px 0 0", padding: "8px 10px", borderRadius: 10, border: "1px solid var(--border)", background: "var(--surface-2)", color: "var(--text-2)", fontFamily: "var(--mono)", fontSize: 11.5, lineHeight: 1.55, whiteSpace: "pre-wrap", wordBreak: "break-word", overflow: "auto", maxHeight: 160 }}>{asset.jsTag || "—"}</pre></div> : null}
              </div>
              {isAudioAsset ? (
                <div className="cb-meta-card" style={{ marginTop: 12 }}>
                  <span className="cb-meta-label">Auto-detected Metadata</span>
                  <div style={{ marginTop: 10 }}>
                    {previewSummaryGrid(audioMetadataItems)}
                  </div>
                </div>
              ) : null}
              {isAudioAsset && audioPlaybackItems.length ? (
                <div className="cb-meta-card" style={{ marginTop: 12 }}>
                  <span className="cb-meta-label">DSP Playback Rules &amp; Bid Compliance</span>
                  <div style={{ marginTop: 10 }}>
                    {previewSummaryGrid(audioPlaybackItems)}
                  </div>
                </div>
              ) : null}
              {isAudioAsset ? (
                <div className="cb-meta-card" style={{ marginTop: 12 }}>
                  <span className="cb-meta-label">Audio Event Tracking</span>
                  <div style={{ marginTop: 10, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
                    {audioEventItems.map(({ label, value }) => (
                      <div
                        key={label as string}
                        style={{
                          border: "1px solid var(--border)",
                          borderRadius: 12,
                          background: "var(--surface)",
                          padding: "10px 12px",
                          boxShadow: "var(--sh-xs)",
                          minWidth: 0,
                        }}
                      >
                        <div style={{ color: "var(--muted)", fontSize: 10.5, fontWeight: 700, letterSpacing: ".03em", textTransform: "uppercase", marginBottom: 5 }}>
                          {label}
                        </div>
                        {previewScrollableValue(String(value || "—"), /<script|<\/script>/i.test(String(value || "")))}
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
              <div className="cb-meta-card" style={{ marginTop: 12 }}>
                <span className="cb-meta-label">Tracking Pixels &amp; Macros</span>
                {previewTwoColGrid(
                  previewTrackerBlock("Impression Tracker", trackerSource?.impression ? trackerSource.impression.map((value) => ({ id: 0, value })) : form.impTrackers),
                  previewTrackerBlock("Click Tracker", trackerSource?.click ? trackerSource.click.map((value) => ({ id: 0, value })) : form.clickTrackers),
                )}
              </div>
              <div className="cb-meta-card" style={{ marginTop: 12 }}>
                <span className="cb-meta-label">Third-party Measurement Tags</span>
                {previewMeasurementVendorGrid(form.measurementVendors, form.measurementTagsByVendor, measurementSource?.impression ? measurementSource.impression.map((value) => ({ id: 0, value })) : form.measurementTags)}
              </div>
              <div className="cb-meta-card" style={{ marginTop: 12 }}>
                <span className="cb-meta-label">Brand Safety Labels</span>
                <div style={{ marginTop: 10 }}>
                  {previewFieldBox("Creative Tag", assetBrandSafetyTags || "")}
                </div>
                {assetBrandSafetyCategories.length ? (
                  <div style={{ marginTop: 10 }}>
                    {previewGroupedIabCategories(assetBrandSafetyCategories)}
                  </div>
                ) : null}
              </div>
              {asset.backupFileName ? (
                <div className="cb-meta-card" style={{ marginTop: 12 }}>
                  <span className="cb-meta-label">Backup Image</span>
                  <div style={{ marginTop: 8, color: "var(--muted)", fontSize: 11.5, wordBreak: "break-word" }}>{asset.backupFileName}</div>
                </div>
              ) : null}
            </div>
          </div>
        );
      }) : <div style={{ color: "var(--muted)", fontSize: 13 }}>Upload creatives to see preview cards.</div>}
    </>
  );
}
function NativePreviewCard({ form, advertiser }: { form: BuilderForm; advertiser: string }) {
  const templateTitle = form.natTemplate || "In-feed Content";
  const mainImageValue = form.natMainImageName || form.natMainImageUrl || "Not set";
  const iconValue = form.natIconImageName || form.natIconImageUrl || "Not set";
  const logoValue = form.natLogoImageName || form.natLogoImageUrl || "Not set";
  const videoValue = form.natVideoFileName || form.natVideoUrl || "Not set";
  const clickValue = form.natClickUrl || "Not set";
  const previewHref = form.natClickUrl.trim();
  const summaryRows = [
    ["Format", templateTitle],
    ["Title", form.natTitle || "Not set"],
    ["Sponsor / Brand", form.natBrand || "Not set"],
    ["Description", form.natDesc || "Not set"],
    ["CTA", form.natCta || "Not set"],
    ["Advertiser", advertiser || "Not set"],
  ] as const;
  const recommendedAssetRows = [
    ["Main Image", mainImageValue],
    ["Icon", iconValue],
    ["Logo", logoValue],
    ["Video", videoValue],
    ["Click URL", clickValue],
  ] as const;
  const additionalDataItems = [
    { label: "Rating", value: form.natRating || "" },
    { label: "Review / Like Count", value: form.natLikeCount || "" },
    { label: "Download Count", value: form.natDownloadCount || "" },
    { label: "Price", value: form.natPrice || "" },
    { label: "Sale Price", value: form.natSalePrice || "" },
    { label: "Display URL", value: form.natDisplayUrl || "" },
    { label: "Phone Number", value: form.natPhone || "" },
    { label: "Address", value: form.natAddress || "" },
    { label: "Secondary Description", value: form.natDesc2 || "" },
  ].filter((item) => String(item.value || "").trim());
  const brandSafetyTags = form.creativeTags || "";
  const brandSafetyCategories = form.iabCategories || [];
  const hasAdditionalDataContent = additionalDataItems.length > 0;
  const hasRecommendedAssetContent = recommendedAssetRows.some(([, value]) => String(value || "").trim() && value !== "Not set");
  const hasComplianceContent = Boolean(form.vidAdDomain.trim());
  const hasBrandSafetyContent = Boolean(brandSafetyTags.trim() || brandSafetyCategories.length);
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div className="cb-form-section" style={{ marginBottom: 0 }}>
        <div className="cb-fs-title">Live Native Ad Preview</div>
        <div className="cb-fs-body" style={{ display: "grid", gap: 14 }}>
          <div className="cb-preview-box" style={{ maxWidth: 740, margin: "0 auto" }}>
            {previewHref ? (
              <a href={previewHref} target="_blank" rel="noreferrer" style={{ display: "block", color: "inherit", textDecoration: "none" }}>
                <div className="native-preview">
                  <div className="np-img" style={{ minHeight: 220 }}>
                    {form.natMainImagePreviewUrl || form.natMainImageUrl ? <img alt="Main image" src={form.natMainImagePreviewUrl || form.natMainImageUrl} style={{ display: "block" }} /> : <span>Main image (1200×627)</span>}
                  </div>
                  <div className="np-body">
                    <div className="np-sponsored">{form.natBrand ? `Sponsored by ${form.natBrand}` : "Sponsored by Brand"}</div>
                    <div className="np-title">{form.natTitle || "Your headline appears here"}</div>
                    <div className="np-desc">{form.natDesc || "Description text will appear here when you add it above."}</div>
                    <div className="np-footer">
                      <div className="np-icon-wrap">
                        <div className="np-icon">{form.natIconImagePreviewUrl || form.natIconImageUrl ? <img alt="icon" src={form.natIconImagePreviewUrl || form.natIconImageUrl} style={{ display: "block" }} /> : <IcImage />}</div>
                        <div>
                          <div className="np-brand">{form.natDisplayUrl || "advertiser.com"}</div>
                          <div>
                            <span className="np-rating">{form.natRating ? `★ ${form.natRating}` : ""}</span>
                            <span className="np-price">{form.natPrice ? String(form.natPrice) : ""}</span>
                          </div>
                        </div>
                      </div>
                      <button className="np-cta" type="button">{form.natCta || "Learn More"}</button>
                    </div>
                  </div>
                </div>
              </a>
            ) : (
              <div className="native-preview">
                <div className="np-img" style={{ minHeight: 220 }}>
                  {form.natMainImagePreviewUrl || form.natMainImageUrl ? <img alt="Main image" src={form.natMainImagePreviewUrl || form.natMainImageUrl} style={{ display: "block" }} /> : <span>Main image (1200×627)</span>}
                </div>
                <div className="np-body">
                  <div className="np-sponsored">{form.natBrand ? `Sponsored by ${form.natBrand}` : "Sponsored by Brand"}</div>
                  <div className="np-title">{form.natTitle || "Your headline appears here"}</div>
                  <div className="np-desc">{form.natDesc || "Description text will appear here when you add it above."}</div>
                  <div className="np-footer">
                    <div className="np-icon-wrap">
                      <div className="np-icon">{form.natIconImagePreviewUrl || form.natIconImageUrl ? <img alt="icon" src={form.natIconImagePreviewUrl || form.natIconImageUrl} style={{ display: "block" }} /> : <IcImage />}</div>
                      <div>
                        <div className="np-brand">{form.natDisplayUrl || "advertiser.com"}</div>
                        <div>
                          <span className="np-rating">{form.natRating ? `★ ${form.natRating}` : ""}</span>
                          <span className="np-price">{form.natPrice ? String(form.natPrice) : ""}</span>
                        </div>
                      </div>
                    </div>
                    <button className="np-cta" type="button">{form.natCta || "Learn More"}</button>
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="cb-meta-card" style={{ marginTop: 0 }}>
            <span className="cb-meta-label">Creative Summary</span>
            <div style={{ marginTop: 10, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
              {summaryRows.map(([label, value]) => previewSummaryField(label, value))}
            </div>
          </div>
          {hasRecommendedAssetContent ? (
            <div className="cb-meta-card" style={{ marginTop: 0 }}>
              <span className="cb-meta-label">Recommended Assets</span>
              <div style={{ marginTop: 10, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
                {recommendedAssetRows.map(([label, value]) => previewSummaryField(label, value))}
              </div>
            </div>
          ) : null}
          {hasAdditionalDataContent ? (
            <div className="cb-meta-card" style={{ marginTop: 0 }}>
              <span className="cb-meta-label">Additional Data Assets</span>
              <div style={{ marginTop: 10, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
                {additionalDataItems.map((item) => previewSummaryField(item.label, item.value))}
              </div>
            </div>
          ) : null}
          {hasComplianceContent ? (
            <div className="cb-meta-card" style={{ marginTop: 0 }}>
              <span className="cb-meta-label">Compliance</span>
              <div style={{ marginTop: 10, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
                {previewSummaryField("Advertiser Domain (adomain)", form.vidAdDomain)}
              </div>
            </div>
          ) : null}
          {hasBrandSafetyContent ? (
            <div className="cb-meta-card" style={{ marginTop: 0 }}>
              <span className="cb-meta-label">Brand Safety Labels</span>
              <div style={{ marginTop: 10 }}>
                {previewFieldBox("Creative Tag", brandSafetyTags || "")}
              </div>
              {brandSafetyCategories.length ? (
                <div style={{ marginTop: 10 }}>
                  {previewGroupedIabCategories(brandSafetyCategories)}
                </div>
              ) : null}
            </div>
          ) : null}
          <div className="cb-meta-card" style={{ marginTop: 0 }}>
            <span className="cb-meta-label">Tracking Tags</span>
            {previewTwoColGrid(
              previewTrackerBlock("Impression Tracker", form.impTrackers),
              previewTrackerBlock("Click Tracker", form.clickTrackers),
            )}
          </div>
          <div className="cb-meta-card" style={{ marginTop: 0 }}>
            <span className="cb-meta-label">Third-party Measurement Tags</span>
            {previewMeasurementVendorGrid(form.measurementVendors, form.measurementTagsByVendor, form.measurementTags)}
          </div>
        </div>
      </div>
    </div>
  );
}
function RenderAssetUrlCards({
  form,
  assetErrors,
  onAssetChange,
  onAssetRemove,
  showClickUrl,
  isEditMode,
  lockClickUrl = false,
}: {
  form: BuilderForm;
  assetErrors: { name: string; clickUrl: string; dimension: string }[];
  onAssetChange: (index: number, next: Partial<CreativeAssetRow>) => void;
  onAssetRemove: (index: number) => void;
  showClickUrl: boolean;
  isEditMode?: boolean;
  lockClickUrl?: boolean;
}) {
  return (
    <div style={{ display: "grid", gap: 12, marginBottom: 14 }}>
      {form.assets.map((asset, index) => (
        <div key={`${asset.fileName}-${index}`} className="cb-form-section">
          <div className="cb-fs-title">
            <span>{isEditMode ? (asset.creativeName || asset.fileName) : asset.fileName}</span>
            {isEditMode ? null : <button type="button" className="cb-btn red" style={{ height: 30, padding: "0 10px", fontSize: 12 }} onClick={() => onAssetRemove(index)}>Remove</button>}
          </div>
            <div className="cb-fs-body">
              <div className="cb-grid-2">
                <F label="Creative Name *"><input className={["cb-field", assetErrors[index]?.name ? "error" : ""].join(" ")} value={asset.creativeName} onChange={(e) => onAssetChange(index, { creativeName: e.target.value })} placeholder={form.creativeType === "HTML5" ? "HTML5 Creative Name" : form.creativeType === "JS Tag" ? "JavaScript Creative Name" : "Image Creative Name"} readOnly={Boolean(isEditMode)} />{assetErrors[index]?.name ? <div style={{ color: "var(--red)", fontSize: 11.5, marginTop: 4 }}>{assetErrors[index].name}</div> : null}</F>
              {showClickUrl ? <F label="Click-through URL *"><input className={["cb-field", assetErrors[index]?.clickUrl ? "error" : ""].join(" ")} value={asset.clickUrl} onChange={(e) => onAssetChange(index, { clickUrl: e.target.value })} placeholder="https://advertiserdomain.com" readOnly={Boolean(isEditMode || lockClickUrl)} />{assetErrors[index]?.clickUrl ? <div style={{ color: "var(--red)", fontSize: 11.5, marginTop: 4 }}>{assetErrors[index].clickUrl}</div> : null}</F> : null}
              <F label="Dimension *"><input className={["cb-field", assetErrors[index]?.dimension ? "error" : ""].join(" ")} value={asset.dimension} onChange={(e) => onAssetChange(index, { dimension: e.target.value })} placeholder="300x250" readOnly={Boolean(isEditMode)} />{assetErrors[index]?.dimension ? <div style={{ color: "var(--red)", fontSize: 11.5, marginTop: 4 }}>{assetErrors[index].dimension}</div> : null}</F>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function ImageSetup({
  form,
  set,
  file,
  fileLabel,
  onFilesPick,
  errors,
  assetErrors,
  onDimensionChange,
  onFieldBlur,
  onAssetChange,
  onAssetRemove,
  onCommonClickUrlChange,
  onDeleteSelection,
  isEditMode,
  onAdomainChange,
}: {
  form: BuilderForm;
  set: SetFn;
  file: File | null;
  fileLabel?: string;
  onFilesPick: (files: FileList | null) => void;
  onDeleteSelection: () => void;
  errors: { name: string; file: string; clickUrl: string; dimension: string; format: string; size: string; uploadDimension: string; advertiser: string; adomain: string; };
  onAdomainChange: () => void;
  assetErrors: { name: string; clickUrl: string; dimension: string }[];
  onDimensionChange: (dimension: string) => void;
  onFieldBlur: (field: "name" | "clickUrl" | "dimension" | "width" | "height" | "altText") => void;
  onAssetChange: (index: number, next: Partial<CreativeAssetRow>) => void;
  onAssetRemove: (index: number) => void;
  onCommonClickUrlChange: (value: string) => void;
  isEditMode: boolean;
}) {
  return (
    <>
      <MultiUploadZone
        title="Upload Image Creative"
        desc="Drag and drop JPG, PNG, GIF or WebP here, or browse from your system."
        hint="Browse files"
        accept=".jpg,.jpeg,.png,.gif,.webp,image/*"
        assetCount={form.assets.filter((asset) => asset.fileName.trim()).length}
        fileLabel={fileLabel}
        onFilesPick={onFilesPick}
        onDelete={onDeleteSelection}
        error={errors.file || errors.format || errors.size}
        multiple={!isEditMode}
        disabled={isEditMode}
      />
      {errors.uploadDimension ? <div style={{ color: "var(--red)", fontSize: 11.5, fontWeight: 600, margin: "-6px 0 10px 4px" }}>{errors.uploadDimension}</div> : null}
      {form.clickUrlPerAsset ? null : <RenderAssetUrlCards form={form} assetErrors={assetErrors} onAssetChange={onAssetChange} onAssetRemove={onAssetRemove} showClickUrl={false} isEditMode={isEditMode} /> }
      <div className="cb-form-section" style={{ marginBottom: 14 }}>
        <div className="cb-fs-title">
          <span>Click-through URL</span>
          {isEditMode ? null : (
            <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 600, color: "var(--text-2)" }}>
              <input type="checkbox" checked={form.clickUrlPerAsset} onChange={(e) => set("clickUrlPerAsset", e.target.checked)} disabled={isEditMode} />
              Asset-level click URL
            </label>
          )}
        </div>
        <div className="cb-fs-body">
          {!form.clickUrlPerAsset ? (
            <F label="Click-through URL *" error={errors.clickUrl}>
              <input className={["cb-field", errors.clickUrl ? "error" : ""].join(" ")} value={form.imgClickUrl} onChange={(e) => onCommonClickUrlChange(e.target.value)} placeholder="https://advertiserdomain.com" />
            </F>
          ) : (
            <>{form.assets.length ? <RenderAssetUrlCards form={form} assetErrors={assetErrors} onAssetChange={onAssetChange} onAssetRemove={onAssetRemove} showClickUrl={true} isEditMode={isEditMode} lockClickUrl={isEditMode} /> : <div style={{ color: "var(--muted)", fontSize: 13 }}>Upload creatives to configure asset-level URLs.</div>}</>
          )}
        </div>
      </div>
      <section className="cb-form-section" style={{ marginBottom: 0 }}>
        <div className="cb-fs-title">Compliance</div>
        <div className="cb-fs-body">
          <div className="cb-grid-2">
            <F label="Advertiser Domain (adomain) *" error={errors.adomain}>
              <input
                className={["cb-field", errors.adomain ? "error" : ""].join(" ")}
                value={form.vidAdDomain}
                onChange={(e) => { set("vidAdDomain", e.target.value); onAdomainChange(); }}
                placeholder="advertiserdomain.com"
                disabled={isEditMode}
              />
            </F>
          </div>
        </div>
      </section>
    </>
  );
}

function NativeSetup({
  form,
  set,
  submitAttempted,
  errors,
  advertiser,
  isEditMode,
  onBrandSafetyBatchChange,
  onBrandSafetyAssetChange,
  onAdomainChange,
}: {
  form: BuilderForm;
  set: SetFn;
  submitAttempted: boolean;
  errors: { advertiser: string; adomain: string; template: string; name: string; title: string; brand: string; clickUrl: string; asset: string; };
  onAdomainChange: () => void;
  advertiser: string;
  isEditMode: boolean;
  onBrandSafetyBatchChange: (next: Partial<Pick<BuilderForm, "creativeTags" | "iabCategories">>) => void;
  onBrandSafetyAssetChange: (index: number, next: Partial<CreativeAssetRow>) => void;
}) {
  const [nativeVastAutoDetected, setNativeVastAutoDetected] = useState(false);
  const nativeUploadIcon = (kind: "image" | "icon" | "logo" | "video") => {
    const common = { width: 22, height: 22, viewBox: "0 0 18 18", fill: "none", "aria-hidden": true as const };
    if (kind === "icon") {
      return (
        <svg {...common}>
          <rect x="2.25" y="2.25" width="13.5" height="13.5" rx="3.2" fill="#eef6ff" stroke="#8fb2ff" strokeWidth="1.2" />
          <circle cx="6.1" cy="6.2" r="1.2" fill="#1754d9" />
          <path d="M4.4 12.6l3.1-3.1a1 1 0 0 1 1.4 0l1.1 1.1 1.8-1.8a1 1 0 0 1 1.4 0l.9.9" stroke="#1754d9" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    }
    if (kind === "logo") {
      return (
        <svg {...common}>
          <rect x="2.25" y="2.75" width="13.5" height="12.5" rx="3" fill="#fff4e8" stroke="#f6c28b" strokeWidth="1.2" />
          <path d="M4.2 11.8h9.6" stroke="#c47a15" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M4.7 6.2h3.1l1.2 3.1 1.2-3.1h3.1" stroke="#c47a15" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    }
    if (kind === "video") {
      return (
        <svg {...common}>
          <rect x="2.25" y="3" width="10" height="12" rx="2.8" fill="#fff0f0" stroke="#f08a8a" strokeWidth="1.2" />
          <path d="M12.25 7.2l3.1-1.8v7.2l-3.1-1.8z" fill="#d42020" />
          <circle cx="7" cy="9" r="2.5" fill="#2d63ff" opacity=".16" />
        </svg>
      );
    }
    return (
      <svg {...common}>
        <rect x="2.5" y="2.5" width="13" height="13" rx="3.2" fill="#e8f0fd" stroke="#8fb2ff" strokeWidth="1.2" />
        <path d="M9 4.3v7.9M6.2 7.1L9 4.3l2.8 2.8" stroke="#1754d9" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M4.9 12.8h8.2" stroke="#0da868" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  };
  const updateNativeFile = (
    nameKey: "natMainImageName" | "natIconImageName" | "natLogoImageName" | "natVideoFileName",
    previewKey: "natMainImagePreviewUrl" | "natIconImagePreviewUrl" | "natLogoImagePreviewUrl" | "natVideoPreviewUrl",
    urlKey: "natMainImageUrl" | "natIconImageUrl" | "natLogoImageUrl" | "natVideoUrl",
    file: File | null,
  ) => {
    set(nameKey, file?.name ?? "");
    const objectUrl = file ? URL.createObjectURL(file) : "";
    set(previewKey, objectUrl);
    if (nameKey === "natVideoFileName") {
      set("natVideoUrl", "");
    } else {
      set(urlKey, objectUrl);
    }
    const dimensionKeyMap = {
      natMainImageName: ["natMainImageWidth", "natMainImageHeight", "natMainImageAspectRatio"],
      natIconImageName: ["natIconImageWidth", "natIconImageHeight", "natIconImageAspectRatio"],
      natLogoImageName: ["natLogoImageWidth", "natLogoImageHeight", "natLogoImageAspectRatio"],
      natVideoFileName: ["natVideoWidth", "natVideoHeight", "natVideoAspectRatio"],
    } as const;
    const dimensionKeys = dimensionKeyMap[nameKey as keyof typeof dimensionKeyMap];
    if (dimensionKeys) {
      dimensionKeys.forEach((key) => set(key as keyof BuilderForm, "" as never));
    }
    if (!file && nameKey === "natVideoFileName") {
      set("natVideoDuration", "");
      set("natVideoWidth", "");
      set("natVideoHeight", "");
      set("natVideoAspectRatio", "");
      set("natVideoFileSize", "");
      set("natVideoMinDuration", "");
      set("natVideoMaxDuration", "");
    }
    if (file && nameKey === "natVideoFileName") {
      const hiddenVideo = document.createElement("video");
      hiddenVideo.preload = "metadata";
      hiddenVideo.src = objectUrl;
      hiddenVideo.onloadedmetadata = () => {
        const width = hiddenVideo.videoWidth || 0;
        const height = hiddenVideo.videoHeight || 0;
        const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
        const divisor = width && height ? gcd(width, height) : 1;
        set("natVideoWidth", width ? String(width) : "");
        set("natVideoHeight", height ? String(height) : "");
        set("natVideoDuration", formatDuration(hiddenVideo.duration));
        set("natVideoAspectRatio", width && height ? `${width / divisor}:${height / divisor}` : "");
        set("natVideoFileSize", formatBytes(file.size));
        URL.revokeObjectURL(objectUrl);
      };
      hiddenVideo.onerror = () => {
        set("natVideoWidth", "");
        set("natVideoHeight", "");
        set("natVideoDuration", "");
        set("natVideoAspectRatio", "");
        set("natVideoFileSize", formatBytes(file.size));
        URL.revokeObjectURL(objectUrl);
      };
      return;
    }
    if (file && dimensionKeys) {
      const readNativeImageDimensions = (pickedFile: File) =>
        new Promise<{ width: string; height: string; aspectRatio: string }>((resolve) => {
          const imageUrl = URL.createObjectURL(pickedFile);
          const image = new Image();
          image.onload = () => {
            const width = image.naturalWidth || 0;
            const height = image.naturalHeight || 0;
            const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
            const divisor = width && height ? gcd(width, height) : 1;
            URL.revokeObjectURL(imageUrl);
            resolve({
              width: width ? String(width) : "",
              height: height ? String(height) : "",
              aspectRatio: width && height ? `${width / divisor}:${height / divisor}` : "",
            });
          };
          image.onerror = () => {
            URL.revokeObjectURL(imageUrl);
            resolve({ width: "", height: "", aspectRatio: "" });
          };
          image.src = imageUrl;
        });
      void readNativeImageDimensions(file).then((meta) => {
        set(dimensionKeys[0] as keyof BuilderForm, meta.width as never);
        set(dimensionKeys[1] as keyof BuilderForm, meta.height as never);
        set(dimensionKeys[2] as keyof BuilderForm, meta.aspectRatio as never);
      });
    }
  };
  const detectNativeVastMetadata = useCallback(async () => {
    const url = form.natVideoUrl.trim();
    if (!url) {
      setNativeVastAutoDetected(false);
      set("natVastWidth", "");
      set("natVastHeight", "");
      set("natVastDuration", "");
      set("natVastAspectRatio", "");
      return;
    }
    try {
      const xmlText = await resolveVastXmlPayload(url);
      if (!xmlText) throw new Error("Empty VAST response");
      const next = extractVastMetadata(xmlText);
      const nextWidth = next.vidWidth && next.vidWidth !== "Not Detected" ? next.vidWidth : "";
      const nextHeight = next.vidHeight && next.vidHeight !== "Not Detected" ? next.vidHeight : "";
      const nextDuration = next.vidDuration && next.vidDuration !== "Not Detected" ? next.vidDuration : "";
      const nextAspectRatio = next.vidAspectRatio && next.vidAspectRatio !== "Not Detected" ? next.vidAspectRatio : "";
      const autoDetected = Boolean(nextWidth || nextHeight || nextDuration || nextAspectRatio);
      setNativeVastAutoDetected(autoDetected);
      if (nextWidth) set("natVastWidth", nextWidth);
      if (nextHeight) set("natVastHeight", nextHeight);
      if (nextDuration) set("natVastDuration", nextDuration);
      if (nextAspectRatio) set("natVastAspectRatio", nextAspectRatio);
    } catch {
      setNativeVastAutoDetected(false);
    }
  }, [form.natVideoUrl, set]);
  const renderNativeUploadRow = (
    title: string,
    fileName: string,
    placeholder: string,
    inputId: string,
    accept: string,
    onPick: (file: File | null) => void,
    onDelete: () => void,
    previewUrl: string,
    imageAlt: string,
    maxPreviewHeight = 100,
    locked = false,
    iconKind: "image" | "icon" | "logo" | "video" = "image",
  ) => (
    <div className="img-zone" onClick={() => { if (!locked) document.getElementById(inputId)?.click(); }} style={locked ? { cursor: "default", opacity: 0.9 } : undefined}>
      <input id={inputId} type="file" accept={accept} style={{ display: "none" }} onChange={(event) => onPick(event.target.files?.[0] ?? null)} disabled={locked} />
      {iconKind === "video" ? (
        previewUrl ? (
          <video
            className="img-preview"
            style={{ display: "block", maxHeight: maxPreviewHeight, background: "#000" }}
            src={previewUrl || ""}
            controls
            playsInline
            muted
          />
        ) : null
      ) : (
        <img className="img-preview" style={{ display: previewUrl ? "block" : "none", maxHeight: maxPreviewHeight }} src={previewUrl || ""} alt={imageAlt} />
      )}
      <div style={{ display: previewUrl ? "none" : undefined }}>
        <div className="zone-icon">{nativeUploadIcon(iconKind)}</div>
        <strong>{title}</strong>
        <span>{placeholder}</span>
      </div>
      {fileName ? (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
          <span className="cb-upload-hint" style={{ marginTop: 0, cursor: "default" }}>
            <IcFile /> {fileName}
          </span>
          {!locked ? <button type="button" className="cb-file-remove" onClick={(event) => { event.stopPropagation(); onDelete(); }} title="Delete uploaded file" aria-label="Delete uploaded file">
            <IcTrash />
          </button> : null}
        </div>
      ) : null}
    </div>
  );
  type NativeRecAsset = {
    title: string;
    meta: string;
    label?: string;
    subtitle?: string;
    placeholder?: string;
    helper?: string;
    field: "title" | "brand" | "image" | "desc" | "cta" | "rating" | "price";
    textarea?: boolean;
    type?: string;
  };
  type NativeTemplateCard = {
    id: string;
    title: string;
    desc: string;
    assets: NativeRecAsset[];
  };
  const nativeConfigureLocked = isEditMode;
  const templateCards: NativeTemplateCard[] = [
    {
      id: "infeed",
      title: "In-feed Content",
      desc: "Standard in-feed/in-stream content ad — the most common native format. Typically uses Title, Main Image, Sponsor, Description, and CTA.",
      assets: [
        { title: "Title", meta: "data: title", label: "Title Text", subtitle: "Title Text", placeholder: "e.g. Discover Premium Savings with Brand X", helper: "Headline text. Keep to ≤25 chars for mobile in-feed; up to 90 for desktop.", field: "title" },
        { title: "Sponsored / Brand Name", meta: "data type 1", label: "Brand / Sponsor Name", subtitle: "Brand / Sponsor Name", placeholder: "e.g. Kellanova", helper: 'Rendered as "Sponsored by [Brand]" or "Ad" label.', field: "brand" },
        { title: "Main Image", meta: "img type 3", helper: "Configured in the Image Assets section below.", field: "image" },
        { title: "Description", meta: "data type 2", label: "Description Text", subtitle: "Description Text", placeholder: "e.g. Enjoy world-class savings and rewards with every purchase.", helper: "Main body text, max 140 chars.", textarea: true, field: "desc" },
        { title: "Call to Action (CTA)", meta: "data type 12", label: "CTA Button Text", subtitle: "CTA Button Text", placeholder: "e.g. Learn More / Install Now / Shop Now", helper: 'Max 15 chars. Common values: "Shop Now", "Install", "Learn More".', field: "cta" },
      ],
    },
    {
      id: "appinstall",
      title: "App Install",
      desc: "App store install unit. Typically uses Title, Icon, Sponsor, Rating, and CTA.",
      assets: [
        { title: "Title", meta: "data: title", label: "Title Text", subtitle: "Title Text", placeholder: "e.g. Discover Premium Savings with Brand X", helper: "Headline text. Keep to ≤25 chars for mobile in-feed; up to 90 for desktop.", field: "title" },
        { title: "Icon", meta: "img type 1", helper: "Configured in the Icon Assets section below.", field: "image" },
        { title: "Sponsored / Brand Name", meta: "data type 1", label: "Brand / Sponsor Name", subtitle: "Brand / Sponsor Name", placeholder: "e.g. Kellanova", helper: 'Rendered as "Sponsored by [Brand]" or "Ad" label.', field: "brand" },
        { title: "Rating", meta: "data type 3", label: "Rating", subtitle: "Rating", placeholder: "e.g. 4.5 (0–5 scale)", helper: "Store rating or review score where supported.", field: "rating", type: "number" },
        { title: "Call to Action (CTA)", meta: "data type 12", label: "CTA Button Text", subtitle: "CTA Button Text", placeholder: "e.g. Learn More / Install Now / Shop Now", helper: 'Max 15 chars. Common values: "Shop Now", "Install", "Learn More".', field: "cta" },
      ],
    },
    {
      id: "content",
      title: "Content Ad",
      desc: "Sponsored content recommendation, typically shown in below-article widgets. Typically uses Title, Thumbnail (Main Image), Sponsor, and Description.",
      assets: [
        { title: "Title", meta: "data: title", label: "Title Text", subtitle: "Title Text", placeholder: "e.g. Discover Premium Savings with Brand X", helper: "Headline text. Keep to ≤25 chars for mobile in-feed; up to 90 for desktop.", field: "title" },
        { title: "Thumbnail / Main Image", meta: "img type 3", helper: "Configured in the Image Assets section below.", field: "image" },
        { title: "Sponsored / Brand Name", meta: "data type 1", label: "Brand / Sponsor Name", subtitle: "Brand / Sponsor Name", placeholder: "e.g. Kellanova", helper: 'Rendered as "Sponsored by [Brand]" or "Ad" label.', field: "brand" },
        { title: "Description", meta: "data type 2", label: "Description Text", subtitle: "Description Text", placeholder: "e.g. Enjoy world-class savings and rewards with every purchase.", helper: "Main body text, max 140 chars.", textarea: true, field: "desc" },
      ],
    },
    {
      id: "product",
      title: "Promoted Product",
      desc: "E-commerce product listing. Typically uses Title, Main Image, Price, Rating, and CTA.",
      assets: [
        { title: "Title", meta: "data: title", label: "Title Text", subtitle: "Title Text", placeholder: "e.g. Discover Premium Savings with Brand X", helper: "Headline text. Keep to ≤25 chars for mobile in-feed; up to 90 for desktop.", field: "title" },
        { title: "Main Image", meta: "img type 3", helper: "Configured in the Image Assets section below.", field: "image" },
        { title: "Price", meta: "data type 7", label: "Price Text", subtitle: "Price Text", placeholder: "e.g. ₹499 / $9.99 / Free", helper: "Main product price displayed with the listing.", field: "price" },
        { title: "Rating", meta: "data type 3", label: "Rating", subtitle: "Rating", placeholder: "e.g. 4.5 (0–5 scale)", helper: "Store rating or review score where supported.", field: "rating", type: "number" },
        { title: "Call to Action (CTA)", meta: "data type 12", label: "CTA Button Text", subtitle: "CTA Button Text", placeholder: "e.g. Learn More / Install Now / Shop Now", helper: 'Max 15 chars. Common values: "Shop Now", "Install", "Learn More".', field: "cta" },
      ],
    },
    {
      id: "video",
      title: "Native Video",
      desc: "Video is the core creative element, playing inline in the feed (not in-stream). Typically uses Title, Sponsor, and CTA alongside the Video Assets section below.",
      assets: [
        { title: "Title", meta: "data: title", label: "Title Text", subtitle: "Title Text", placeholder: "e.g. Discover Premium Savings with Brand X", helper: "Headline text. Keep to ≤25 chars for mobile in-feed; up to 90 for desktop.", field: "title" },
        { title: "Sponsored / Brand Name", meta: "data type 1", label: "Brand / Sponsor Name", subtitle: "Brand / Sponsor Name", placeholder: "e.g. Kellanova", helper: 'Rendered as "Sponsored by [Brand]" or "Ad" label.', field: "brand" },
        { title: "Call to Action (CTA)", meta: "data type 12", label: "CTA Button Text", subtitle: "CTA Button Text", placeholder: "e.g. Learn More / Install Now / Shop Now", helper: 'Max 15 chars. Common values: "Shop Now", "Install", "Learn More".', field: "cta" },
      ],
    },
    {
      id: "custom",
      title: "Custom",
      desc: "Configure all assets manually — no fields are pre-ordered or assumed.",
      assets: [
        { title: "Title", meta: "data: title", label: "Title Text", subtitle: "Title Text", placeholder: "e.g. Discover Premium Savings with Brand X", helper: "Headline text. Keep to ≤25 chars for mobile in-feed; up to 90 for desktop.", field: "title" },
        { title: "Sponsored / Brand Name", meta: "data type 1", label: "Brand / Sponsor Name", subtitle: "Brand / Sponsor Name", placeholder: "e.g. Kellanova", helper: 'Rendered as "Sponsored by [Brand]" or "Ad" label.', field: "brand" },
        { title: "Main Image", meta: "img type 3", helper: "Configured in the Image Assets section below.", field: "image" },
        { title: "Description", meta: "data type 2", label: "Description Text", subtitle: "Description Text", placeholder: "e.g. Enjoy world-class savings and rewards with every purchase.", helper: "Main body text, max 140 chars.", textarea: true, field: "desc" },
        { title: "Call to Action (CTA)", meta: "data type 12", label: "CTA Button Text", subtitle: "CTA Button Text", placeholder: "e.g. Learn More / Install Now / Shop Now", helper: 'Max 15 chars. Common values: "Shop Now", "Install", "Learn More".', field: "cta" },
      ],
    },
  ] as const;
  const selectedTemplate: NativeTemplateCard = form.natTemplate
    ? (templateCards.find((card) => card.title === form.natTemplate) ?? templateCards[0])
    : { id: "placeholder", title: "Select Format", desc: "Choose a format template to see recommended assets.", assets: [] };

  return (
    <div className="native-native-layout" style={{ display: "grid", gap: 14 }}>
      <div style={{ display: "grid", gap: 14 }}>
        <div className="cb-form-section">
          <div className="cb-fs-title">Creative Name &amp; Format Template</div>
          <div className="cb-fs-body" style={{ display: "grid", gap: 12 }}>
            <div className="cb-grid-2">
            <F label="Creative Name *">
              <input className={["cb-field", submitAttempted && errors.name ? "error" : ""].join(" ")} value={form.natName} onChange={(e) => set("natName", e.target.value)} placeholder="Native Creative Name" readOnly={isEditMode} />
                {submitAttempted && errors.name ? <div style={{ color: "var(--red)", fontSize: 11.5, marginTop: 4 }}>{errors.name}</div> : null}
              </F>
              <F label="Format Template *">
                <select className={["cb-field", submitAttempted && errors.template ? "error" : ""].join(" ")} style={{ width: "100%" }} value={form.natTemplate} onChange={(e) => set("natTemplate", e.target.value)} disabled={isEditMode}>
                  <option value="">Select Format</option>
                  {templateCards.map((card) => <option key={card.id} value={card.title}>{card.title}</option>)}
                </select>
                {submitAttempted && errors.template ? <div style={{ color: "var(--red)", fontSize: 11.5, marginTop: 4 }}>{errors.template}</div> : null}
              </F>
            </div>
            <div className="fmt-note" id="fmtNote">
              <span>ℹ</span>
              <span>
                <b id="fmtNoteTitle">{selectedTemplate.title}</b>
                <span id="fmtNoteText">{selectedTemplate.desc}</span>
              </span>
            </div>
          </div>
        </div>
        <div className="cb-form-section">
          <div className="cb-fs-title">Click-through URL</div>
          <div className="cb-fs-body">
            <F label="Click-through URL *" error={errors.clickUrl}>
              <input id="clickUrl" className={["cb-field", errors.clickUrl ? "error" : ""].join(" ")} type="url" value={form.natClickUrl} onChange={(e) => set("natClickUrl", e.target.value)} placeholder="https://advertiserdomain.com" />
            </F>
          </div>
        </div>
        <div className="cb-form-section">
          <div className="cb-fs-title">Compliance</div>
          <div className="cb-fs-body">
            <div className="cb-grid-2">
              <F label="Advertiser Domain (adomain) *" error={errors.adomain}>
                <input className={["cb-field", errors.adomain ? "error" : ""].join(" ")} value={form.vidAdDomain} onChange={(e) => { set("vidAdDomain", e.target.value); onAdomainChange(); }} placeholder="advertiserdomain.com" disabled={isEditMode} />
              </F>
            </div>
          </div>
        </div>

        <BrandSafetySection
          form={{ ...form, brandSafetyEnabled: false }}
          onToggleMode={() => undefined}
          onBatchChange={onBrandSafetyBatchChange}
          onAssetChange={onBrandSafetyAssetChange}
          hideModeToggle
          locked={isEditMode}
        />

        <div className="cb-form-section">
          <div className="cb-fs-title">Recommended Assets <span className="spec-tag rec">{selectedTemplate.title}</span></div>
          <div className="cb-fs-body">
            <div className="native-rec-list">
              {selectedTemplate.assets.map((asset) => (
                <div key={asset.title} className="asset-block highlight">
                  <div className="asset-block-head">
                    <strong>{asset.title}</strong>
                    <span className="spec-tag rec">{asset.meta}</span>
                  </div>
              {asset.field !== "image" ? (
                    <div className="field">
                      {asset.textarea ? (
                        <textarea
                          className="cb-field cb-textarea"
                          value={asset.field === "desc" ? form.natDesc : ""}
                          onChange={(e) => asset.field === "desc" && set("natDesc", e.target.value)}
                          placeholder={asset.placeholder}
                          disabled={nativeConfigureLocked}
                        />
                      ) : (
                        <input
                          className="cb-field"
                          type={asset.type ?? "text"}
                          value={asset.field === "title" ? form.natTitle : asset.field === "brand" ? form.natBrand : asset.field === "cta" ? form.natCta : asset.field === "rating" ? (form as any).natRating ?? "" : asset.field === "price" ? (form as any).natPrice ?? "" : ""}
                          onChange={(e) => {
                            if (asset.field === "title") set("natTitle", e.target.value);
                            else if (asset.field === "brand") set("natBrand", e.target.value);
                            else if (asset.field === "cta") set("natCta", e.target.value);
                            else if (asset.field === "rating") set("natRating" as any, e.target.value);
                            else if (asset.field === "price") set("natPrice" as any, e.target.value);
                          }}
                          placeholder={asset.placeholder}
                          disabled={nativeConfigureLocked}
                        />
                      )}
                      {asset.helper ? <div className="hint" style={{ marginTop: 6 }}>{asset.helper}</div> : null}
                    </div>
                  ) : (
                    <div className="hint">Configured in the Image Assets section below.</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="cb-form-section">
          <div className="cb-fs-title">Additional Data Assets</div>
          <div className="cb-fs-body">
                        <div className="native-extra-grid">
              <div className="native-extra-field">
                <div className="native-extra-head"><strong>Rating</strong><span className="spec-tag rec">data type 3</span></div>
                <input className="cb-field" type="number" min="0" max="5" step="0.1" value={(form as any).natRating ?? ""} onChange={(e) => set("natRating" as any, e.target.value)} placeholder="e.g. 4.5 (0–5 scale)" disabled={nativeConfigureLocked} />
              </div>
              <div className="native-extra-field">
                <div className="native-extra-head"><strong>Review / Like Count</strong><span className="spec-tag rec">data type 4</span></div>
                <input className="cb-field" type="number" value={(form as any).natLikeCount ?? ""} onChange={(e) => set("natLikeCount" as any, e.target.value)} placeholder="e.g. 12500" disabled={nativeConfigureLocked} />
              </div>
              <div className="native-extra-field">
                <div className="native-extra-head"><strong>Download Count</strong><span className="spec-tag rec">data type 5</span></div>
                <input className="cb-field" value={(form as any).natDownloadCount ?? ""} onChange={(e) => set("natDownloadCount" as any, e.target.value)} placeholder="e.g. 1M+ Downloads" disabled={nativeConfigureLocked} />
              </div>
              <div className="native-extra-field">
                <div className="native-extra-head"><strong>Price</strong><span className="spec-tag rec">data type 6</span></div>
                <input className="cb-field" value={(form as any).natPrice ?? ""} onChange={(e) => set("natPrice" as any, e.target.value)} placeholder="e.g. ₹499 / $9.99 / Free" disabled={nativeConfigureLocked} />
              </div>
              <div className="native-extra-field">
                <div className="native-extra-head"><strong>Sale Price</strong><span className="spec-tag rec">data type 7</span></div>
                <input className="cb-field" value={(form as any).natSalePrice ?? ""} onChange={(e) => set("natSalePrice" as any, e.target.value)} placeholder="e.g. ₹299 (shown alongside Price)" disabled={nativeConfigureLocked} />
              </div>
              <div className="native-extra-field">
                <div className="native-extra-head"><strong>Display URL</strong><span className="spec-tag rec">data type 11</span></div>
                <input className="cb-field" value={(form as any).natDisplayUrl ?? ""} onChange={(e) => set("natDisplayUrl" as any, e.target.value)} placeholder="e.g. brand.com" disabled={nativeConfigureLocked} />
              </div>
              <div className="native-extra-field">
                <div className="native-extra-head"><strong>Phone Number</strong><span className="spec-tag rec">data type 8</span></div>
                <input className="cb-field" value={(form as any).natPhone ?? ""} onChange={(e) => set("natPhone" as any, e.target.value)} placeholder="e.g. +91-98765-43210" disabled={nativeConfigureLocked} />
              </div>
              <div className="native-extra-field">
                <div className="native-extra-head"><strong>Address</strong><span className="spec-tag rec">data type 9</span></div>
                <input className="cb-field" value={(form as any).natAddress ?? ""} onChange={(e) => set("natAddress" as any, e.target.value)} placeholder="e.g. 123 MG Road, Bangalore" disabled={nativeConfigureLocked} />
              </div>
              <div className="native-extra-field native-extra-span">
                <div className="native-extra-head"><strong>Secondary Description</strong><span className="spec-tag rec">data type 10</span></div>
                <textarea className="cb-field cb-textarea" value={(form as any).natDesc2 ?? ""} onChange={(e) => set("natDesc2" as any, e.target.value)} rows={2} placeholder="Additional body copy, if the exchange supports a second description line." disabled={nativeConfigureLocked} />
              </div>
              <div />
            </div>
          </div>
        </div>

        <div className="cb-form-section">
          <div className="cb-fs-title">
            <span>Image Assets</span>
            <span className="help-icon" aria-label="Image Assets help" role="button" tabIndex={0}>i<span className="tooltip">IAB Native image types: Type 1 = Icon (1:1, 100×100 min), Type 2 = Logo (1:1, brand), Type 3 = Main Image (1.91:1, 1200×627 min). Use wmin/hmin in bid request — never fixed w/h to avoid fill loss from higher-res assets.</span></span>
          </div>
          <div className="cb-fs-body" style={{ display: "grid", gap: 18 }}>
            <div className="img-asset-row">
              <div className="ia-head"><strong>Main Image (1200 × 627 px Recommended)</strong><span className="spec-tag rec">img type 3</span></div>
              {renderNativeUploadRow(
                "Upload Main Image",
                form.natMainImageName,
                "1200×627px recommended (1.91:1) · other dimensions are accepted if required",
                "natMainImageInput",
                "image/*",
                (file) => updateNativeFile("natMainImageName", "natMainImagePreviewUrl", "natMainImageUrl", file),
                () => updateNativeFile("natMainImageName", "natMainImagePreviewUrl", "natMainImageUrl", null),
                form.natMainImagePreviewUrl || form.natMainImageUrl || "",
                "Main image preview",
                100,
                isEditMode,
                "image",
              )}
              {(form.natMainImagePreviewUrl || form.natMainImageUrl) ? <div className="img-meta" style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 8, marginTop: 8 }}>
                  <div className="img-meta-item"><strong>{form.natMainImageWidth || "1200"} px</strong><span>Width</span></div>
                  <div className="img-meta-item"><strong>{form.natMainImageHeight || "627"} px</strong><span>Height</span></div>
                  <div className="img-meta-item"><strong>{form.natMainImageAspectRatio || "1.91:1"}</strong><span>Aspect Ratio</span></div>
                </div> : null}
            </div>

            <div className="img-asset-row">
              <div className="ia-head"><strong>Icon Image (200 × 200 px Recommended)</strong><span className="spec-tag rec">img type 1</span></div>
              {renderNativeUploadRow(
                "Upload Icon",
                form.natIconImageName,
                "200×200px recommended (1:1) · other dimensions are accepted if required",
                "natIconImageInput",
                "image/*",
                (file) => updateNativeFile("natIconImageName", "natIconImagePreviewUrl", "natIconImageUrl", file),
                () => updateNativeFile("natIconImageName", "natIconImagePreviewUrl", "natIconImageUrl", null),
                form.natIconImagePreviewUrl || form.natIconImageUrl || "",
                "Icon preview",
                70,
                isEditMode,
                "icon",
              )}
              {(form.natIconImagePreviewUrl || form.natIconImageUrl) ? <div className="img-meta" style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 8, marginTop: 8 }}>
                  <div className="img-meta-item"><strong>{form.natIconImageWidth || "200"} px</strong><span>Width</span></div>
                  <div className="img-meta-item"><strong>{form.natIconImageHeight || "200"} px</strong><span>Height</span></div>
                  <div className="img-meta-item"><strong>{form.natIconImageAspectRatio || "1:1"}</strong><span>Aspect Ratio</span></div>
                </div> : null}
            </div>

            <div className="img-asset-row">
              <div className="ia-head"><strong>Logo Image (200 × 200 px Recommended)</strong><span className="spec-tag rec">img type 2</span></div>
              {renderNativeUploadRow(
                "Upload Brand Logo",
                form.natLogoImageName,
                "200×200px recommended (1:1) · other dimensions are accepted if required",
                "natLogoImageInput",
                "image/*",
                (file) => updateNativeFile("natLogoImageName", "natLogoImagePreviewUrl", "natLogoImageUrl", file),
                () => updateNativeFile("natLogoImageName", "natLogoImagePreviewUrl", "natLogoImageUrl", null),
                form.natLogoImagePreviewUrl || form.natLogoImageUrl || "",
                "Logo preview",
                70,
                isEditMode,
                "logo",
              )}
              {(form.natLogoImagePreviewUrl || form.natLogoImageUrl) ? <div className="img-meta" style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 8, marginTop: 8 }}>
                  <div className="img-meta-item"><strong>{form.natLogoImageWidth || "200"} px</strong><span>Width</span></div>
                  <div className="img-meta-item"><strong>{form.natLogoImageHeight || "200"} px</strong><span>Height</span></div>
                  <div className="img-meta-item"><strong>{form.natLogoImageAspectRatio || "1:1"}</strong><span>Aspect Ratio</span></div>
                </div> : null}
            </div>
          </div>
        </div>

        <div className="cb-form-section">
          <div className="cb-fs-title">
            <span>Upload Video</span>
          </div>
          <div className="cb-fs-body">
            {renderNativeUploadRow(
              "Upload native video file",
              form.natVideoFileName,
              "MP4 (H.264) recommended · plays inline within the feed",
              "natVideoFileInput",
              "video/mp4,video/webm,video/quicktime",
              (file) => updateNativeFile("natVideoFileName", "natVideoPreviewUrl", "natVideoUrl", file),
              () => updateNativeFile("natVideoFileName", "natVideoPreviewUrl", "natVideoUrl", null),
              form.natVideoPreviewUrl || "",
              "Native video preview",
              150,
              isEditMode,
              "video",
            )}
            {(form.natVideoFileName || form.natVideoPreviewUrl) ? <div className="img-meta" style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 8, marginTop: 8 }}>
                <div className="img-meta-item"><strong>{form.natVideoWidth || "—"}</strong><span>Width</span></div>
                <div className="img-meta-item"><strong>{form.natVideoHeight || "—"}</strong><span>Height</span></div>
                <div className="img-meta-item"><strong>{form.natVideoDuration || "—"}</strong><span>Duration</span></div>
                <div className="img-meta-item"><strong>{form.natVideoAspectRatio || "—"}</strong><span>Aspect Ratio</span></div>
              </div> : null}
          </div>
        </div>

        <div className="cb-form-section">
          <div className="cb-fs-title">
            <span>Native Video VAST</span>
            <span className="spec-tag opt">rarely used</span>
          </div>
          <div className="cb-fs-body">
          <div className="field">
            <label className="native-asset-label">Native Video VAST URL</label>
            <input
              className="cb-field"
              type="url"
              value={form.natVideoUrl}
              onChange={(e) => {
                set("natVideoUrl", e.target.value);
                setNativeVastAutoDetected(false);
                set("natVastWidth", "");
                set("natVastHeight", "");
                set("natVastDuration", "");
                set("natVastAspectRatio", "");
              }}
              placeholder="https://ad-server.com/vast?..."
              disabled={isEditMode}
            />
          </div>
          <div className="btn-row" style={{ justifyContent: "flex-start", marginTop: 10 }}>
            <button type="button" className="cb-btn soft" onClick={() => void detectNativeVastMetadata()} disabled={isEditMode}>Detect Metadata</button>
          </div>
          <div className="cb-grid-2" style={{ marginTop: 12 }}>
            <F label="Width">
              <input className="cb-field" value={form.natVastWidth} onChange={(e) => { set("natVastWidth", e.target.value.replace(/[^0-9]/g, "")); setNativeVastAutoDetected(false); }} placeholder="Auto-detected or enter manually" disabled={isEditMode && nativeVastAutoDetected} readOnly={nativeVastAutoDetected} />
            </F>
            <F label="Height">
              <input className="cb-field" value={form.natVastHeight} onChange={(e) => { set("natVastHeight", e.target.value.replace(/[^0-9]/g, "")); setNativeVastAutoDetected(false); }} placeholder="Auto-detected or enter manually" disabled={isEditMode && nativeVastAutoDetected} readOnly={nativeVastAutoDetected} />
            </F>
            <F label="Duration">
              <input className="cb-field" value={form.natVastDuration} onChange={(e) => { set("natVastDuration", e.target.value); setNativeVastAutoDetected(false); }} placeholder="Auto-detected or enter manually" disabled={isEditMode && nativeVastAutoDetected} readOnly={nativeVastAutoDetected} />
            </F>
            <F label="Aspect Ratio">
              <input className="cb-field" value={form.natVastAspectRatio || (form.natVastWidth && form.natVastHeight ? `${form.natVastWidth}:${form.natVastHeight}` : "")} readOnly placeholder="Calculated from width and height" />
            </F>
          </div>
          </div>
        </div>

      </div>
    </div>
  );
}
function HTML5Setup({ form, set, errors, assetErrors, onAssetChange, onAssetRemove, onFilesPick, onDeleteSelection, onCommonClickUrlChange, isEditMode, onAdomainChange }: { form: BuilderForm; set: SetFn; errors: { advertiser: string; adomain: string; file?: string; clickUrl?: string; }; assetErrors: { name: string; dimension: string; clickUrl: string }[]; onAssetChange: (index: number, next: Partial<CreativeAssetRow>) => void; onAssetRemove: (index: number) => void; onFilesPick: (files: FileList | null) => void; onDeleteSelection: () => void; onCommonClickUrlChange: (value: string) => void; isEditMode: boolean; onAdomainChange: () => void; }) {
  return (
    <>
      <MultiUploadZone title="Upload HTML5 ZIP" desc="Package your HTML5 creative with index.html and all required assets into a single ZIP file." hint="Browse ZIP file" accept=".zip" assetCount={form.assets.filter((asset) => asset.fileName.trim()).length} fileLabel={form.fileName || form.assets[0]?.fileName || ""} onFilesPick={onFilesPick} onDelete={onDeleteSelection} error={errors.file} multiple={!isEditMode} disabled={isEditMode} />
      {form.clickUrlPerAsset ? null : <RenderAssetUrlCards form={form} assetErrors={assetErrors} onAssetChange={onAssetChange} onAssetRemove={onAssetRemove} showClickUrl={false} isEditMode={isEditMode} /> }
      <div className="cb-form-section" style={{ marginBottom: 14 }}>
        <div className="cb-fs-title">
          <span>Click-through URL</span>
          {isEditMode ? null : (
            <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 600, color: "var(--text-2)" }}>
              <input type="checkbox" checked={form.clickUrlPerAsset} onChange={(e) => set("clickUrlPerAsset", e.target.checked)} disabled={isEditMode} />
              Asset-level click URL
            </label>
          )}
        </div>
        <div className="cb-fs-body">
          {!form.clickUrlPerAsset ? (
            <F label="Click-through URL *" error={errors.clickUrl}>
              <input className={["cb-field", errors.clickUrl ? "error" : ""].join(" ")} value={form.h5ClickUrl} onChange={(e) => onCommonClickUrlChange(e.target.value)} placeholder="https://advertiserdomain.com" />
            </F>
          ) : (
            <>{form.assets.length ? <RenderAssetUrlCards form={form} assetErrors={assetErrors} onAssetChange={onAssetChange} onAssetRemove={onAssetRemove} showClickUrl={true} isEditMode={isEditMode} /> : <div style={{ color: "var(--muted)", fontSize: 13 }}>Upload creatives to configure asset-level URLs.</div>}</>
          )}
        </div>
      </div>
      <section className="cb-form-section" style={{ marginBottom: 0 }}>
        <div className="cb-fs-title">Compliance</div>
        <div className="cb-fs-body">
          <div className="cb-grid-2">
            <F label="Advertiser Domain (adomain) *" error={errors.adomain}>
              <input
                className={["cb-field", errors.adomain ? "error" : ""].join(" ")}
                value={form.vidAdDomain}
                onChange={(e) => { set("vidAdDomain", e.target.value); onAdomainChange(); }}
                placeholder="advertiserdomain.com"
                disabled={isEditMode}
              />
            </F>
          </div>
        </div>
      </section>
    </>
  );
}

function JSTagSetup({
  form,
  set,
  errors,
  assetErrors,
  onAssetChange,
  onAssetAdd,
  onAssetRemove,
  onBrandSafetyChange,
  onToggleMode,
  onAdomainChange,
  isEditMode,
}: {
  form: BuilderForm;
  set: SetFn;
  errors: { advertiser: string; adomain: string; file?: string; };
  onAdomainChange: () => void;
  assetErrors: { name: string; dimension: string; jsTag: string }[];
  onAssetChange: (index: number, next: Partial<CreativeAssetRow>) => void;
  onAssetAdd: () => void;
  onAssetRemove: (index: number) => void;
  onBrandSafetyChange: (next: Partial<Pick<BuilderForm, "creativeTags" | "iabCategories">>) => void;
  onToggleMode: (enabled: boolean) => void;
  isEditMode: boolean;
}) {
  return (
    <>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-start", gap: 8, marginBottom: 12 }}>
        <button type="button" onClick={onAssetAdd} disabled={isEditMode} style={{ display: "inline-flex", alignItems: "center", gap: 6, border: 0, background: "transparent", padding: 0, color: "var(--blue)", fontSize: 13.5, fontWeight: 700, cursor: isEditMode ? "not-allowed" : "pointer", opacity: isEditMode ? 0.65 : 1 }} aria-label="Add Another JS Tag">
          <IcPlus /> Add Another JS Tag
        </button>
      </div>
      {errors.file ? <div style={{ marginBottom: 12, color: "var(--red)", fontSize: 11.5, fontWeight: 600 }}>{errors.file}</div> : null}
      {form.assets.length ? <div style={{ display: "grid", gap: 12, marginBottom: 14 }}>
        {form.assets.map((asset, index) => (
          <div key={`${asset.fileName}-${index}`} className="cb-form-section">
            <div className="cb-fs-title">
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                {`JS Tag ${index + 1}`}
              </span>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                {form.assets.length > 1 && !isEditMode ? (
                  <button type="button" className="cb-btn red" style={{ height: 28, padding: "0 10px", fontSize: 12 }} onClick={() => onAssetRemove(index)}>
                    Remove
                  </button>
                ) : null}
                <span className="help-icon help-icon-left" aria-label="JS Tag help" role="button" tabIndex={0} title="Click Tracking & Redirection" style={{ width: 16, height: 16, fontSize: 9 }}>
                  i
                  <span className="tooltip">
                    <div style={{ fontSize: 13, fontWeight: 700, color: "var(--blue)", marginBottom: 4 }}>Click Tracking &amp; Redirection</div>
                    <div style={{ fontSize: 12.5, color: "var(--muted)", lineHeight: 1.5 }}>
                      For accurate click tracking, include the recommended macro sequence in all tag creatives. This ensures clicks are tracked before users are redirected to the destination URL. Refer to the Macro Documentation for implementation details and examples.
                    </div>
                  </span>
                </span>
              </div>
            </div>
            <div className="cb-fs-body">
              <div className="cb-grid-2">
                <F label="Creative Name *">
                  <input className={["cb-field", assetErrors[index]?.name ? "error" : ""].join(" ")} value={asset.creativeName} onChange={(e) => onAssetChange(index, { creativeName: e.target.value })} placeholder="JavaScript Creative Name" readOnly={isEditMode} />
                  {assetErrors[index]?.name ? <div style={{ color: "var(--red)", fontSize: 11.5, marginTop: 4 }}>{assetErrors[index].name}</div> : null}
                </F>
                <F label="Dimension *">
                  <input className={["cb-field", assetErrors[index]?.dimension ? "error" : ""].join(" ")} value={asset.dimension} onChange={(e) => onAssetChange(index, { dimension: e.target.value })} placeholder="300x250" readOnly={isEditMode} />
                  {assetErrors[index]?.dimension ? <div style={{ color: "var(--red)", fontSize: 11.5, marginTop: 4 }}>{assetErrors[index].dimension}</div> : null}
                </F>
                <F label="JS Tag *" span>
                  <textarea className={["cb-field cb-textarea", assetErrors[index]?.jsTag ? "error" : ""].join(" ")} value={asset.jsTag ?? ""} onChange={(e) => onAssetChange(index, { jsTag: e.target.value })} placeholder={'<script src="https://advertiserdomain.com/tracker.js"></script>'} readOnly={isEditMode} />
                  {assetErrors[index]?.jsTag ? <div style={{ color: "var(--red)", fontSize: 11.5, marginTop: 4 }}>{assetErrors[index].jsTag}</div> : null}
                </F>
              </div>
            </div>
          </div>
        ))}
      </div> : null}
      <section className="cb-form-section" style={{ marginBottom: 0 }}>
        <div className="cb-fs-title">Compliance</div>
        <div className="cb-fs-body">
          <div className="cb-grid-2">
            <F label="Advertiser Domain (adomain) *" error={errors.adomain}>
              <input
                className={["cb-field", errors.adomain ? "error" : ""].join(" ")}
                value={form.vidAdDomain}
                onChange={(e) => { set("vidAdDomain", e.target.value); onAdomainChange(); }}
                placeholder="advertiserdomain.com"
                disabled={isEditMode}
              />
            </F>
          </div>
        </div>
      </section>
      <BrandSafetySection form={form} onToggleMode={onToggleMode} onBatchChange={onBrandSafetyChange} onAssetChange={onAssetChange} hideModeToggle={isEditMode} locked={isEditMode} />
    </>
  );
}
function VideoSetup({
  form,
  set,
  file,
  fileLabel,
  onFilePick,
  onVideoFieldChange,
  onBrandSafetyToggle,
  onBrandSafetyBatchChange,
  onBrandSafetyAssetChange,
  onToast,
  errors,
  onAdomainChange,
  isEditMode,
  submitAttempted,
}: {
  form: BuilderForm;
  set: SetFn;
  file: File | null;
  fileLabel: string;
  onFilePick: (file: File | null) => void;
  onVideoFieldChange: (next: Partial<BuilderForm>) => void;
  onBrandSafetyToggle: (enabled: boolean) => void;
  onBrandSafetyBatchChange: (next: Partial<Pick<BuilderForm, "creativeTags" | "iabCategories">>) => void;
  onBrandSafetyAssetChange: (index: number, next: Partial<CreativeAssetRow>) => void;
  onToast: (message: string) => void;
  onAdomainChange: () => void;
  isEditMode: boolean;
  submitAttempted: boolean;
  errors: { advertiser: string; adomain: string; source: string; file: string; clickUrl: string; name: string; dimension: string; protocols: string; apiFrameworks: string; startDelay: string; linearity: string; skipAllowed: string; skipOffset: string; companionAttach: string; companionSize: string; companionWidth: string; companionHeight: string; companionImage: string; companionClickUrl: string };
}) {
  const previewBoxSize = getVideoPreviewBoxSize(form.vidResolution || "640x360");
  const source = form.vidSource;
  const activeFileLabel = file?.name || fileLabel || form.vidFileName || "No file selected";
  const companionEnabled = form.vidCompanionAttach === "Yes";
  const companionSizeIsCustom = form.vidCompanionSize === "Custom";
  const fetchVastMetadata = useCallback(async () => {
    if (!form.vidVastUrl.trim()) {
      onToast("Enter a VAST Tag URL first");
      return;
    }
    try {
      const response = await fetch(form.vidVastUrl.trim());
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const xmlText = extractVastPayloadText(await response.text());
      const next = extractVastMetadata(xmlText);
      onVideoFieldChange(next);
      onToast("Metadata fetched successfully");
    } catch {
      onToast("Unable to fetch VAST metadata");
    }
  }, [form.vidVastUrl, onToast, onVideoFieldChange]);
  const fetchVastXmlMetadata = useCallback(() => {
    const xmlText = extractVastPayloadText(form.vidVastXml);
    if (!xmlText) {
      onToast("Paste or upload VAST XML first");
      return;
    }
    try {
      const next = extractVastMetadata(xmlText);
      onVideoFieldChange(next);
      onToast("Metadata fetched successfully");
    } catch {
      onToast("Unable to fetch VAST metadata");
    }
  }, [form.vidVastXml, onToast, onVideoFieldChange]);
  const handleVastXmlPick = useCallback((xmlFile: File | null) => {
    if (!xmlFile) {
      onVideoFieldChange({
        vidVastXml: "",
        vidFileName: "",
        vidFileType: "",
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const rawResult = reader.result;
      const xmlText = rawResult instanceof ArrayBuffer
        ? new TextDecoder("utf-8").decode(rawResult)
        : typeof rawResult === "string"
          ? rawResult
          : "";
      const parsedXmlText = extractVastPayloadText(xmlText);
      onVideoFieldChange({
        vidVastXml: parsedXmlText,
        vidFileName: xmlFile.name,
        vidFileType: xmlFile.type || "application/xml",
      });
    };
    reader.readAsArrayBuffer(xmlFile);
  }, [onVideoFieldChange]);
  const handleVastXmlDownload = useCallback(() => {
    if (!form.vidVastXml.trim()) return;
    const blob = new Blob([form.vidVastXml], { type: form.vidFileType || "application/xml" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = form.vidFileName || "vast-creative.xml";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }, [form.vidFileName, form.vidFileType, form.vidVastXml]);
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <section className="cb-form-section" style={{ marginBottom: 0 }}>
        <div className="cb-fs-title">Creative Assets &amp; Destination</div>
        <div className="cb-fs-body" style={{ display: "grid", gap: 14 }}>
          <div className="cb-grid-2">
            <F label="Creative Source">
              <select className={["cb-field", errors.source ? "error" : ""].join(" ")} value={source} disabled={isEditMode} onChange={(e) => onVideoFieldChange({ vidSource: e.target.value as BuilderForm["vidSource"] })}>
                <option value="">Select source</option>
                <option value="file">Video File Upload</option>
                <option value="url">VAST Tag URL</option>
                <option value="xml">VAST XML</option>
              </select>
              {errors.source ? <div style={{ color: "var(--red)", fontSize: 11.5, marginTop: 4 }}>{errors.source}</div> : null}
            </F>
          </div>

          {source === "file" ? (
            <>
              <UploadZone
                title="Upload Video Asset"
                desc="Drop a video file, or click to browse. MP4 (H.264) or MOV supported."
                hint="Browse video file"
                accept=".mp4,.mov,.webm,video/*"
                file={file}
                fileLabel={fileLabel}
                onFilePick={onFilePick}
                error={errors.file}
                allowRemove={!isEditMode}
                disabled={isEditMode}
              />
              <VideoCreativeNameDimensionFields
                form={form}
                errors={{ name: errors.name, dimension: errors.dimension }}
                source="file"
                onChange={onVideoFieldChange}
                isEditMode={isEditMode}
              />
              <div className="cb-form-section" style={{ marginBottom: 0, boxShadow: "none" }}>
                <div className="cb-fs-title">Auto-detected Metadata</div>
                <div className="cb-fs-body">
                  <div className="cb-grid-3">
                    <F label="Video Duration"><input className="cb-field" readOnly value={form.vidDuration} placeholder="Auto-detected" /></F>
                    <F label="MIME Type"><input className="cb-field" readOnly value={form.vidMimeType || form.vidFileType} placeholder="Auto-detected" /></F>
                    <F label="Resolution"><input className="cb-field" readOnly value={form.vidResolution} placeholder="Auto-detected" /></F>
                    <F label="Aspect Ratio"><input className="cb-field" readOnly value={form.vidAspectRatio} placeholder="Auto-detected" /></F>
                    <F label="Bit Rate"><input className="cb-field" readOnly value={form.vidBitrate} placeholder="Auto-detected" /></F>
                    <F label="File Size"><input className="cb-field" readOnly value={form.vidFileSize} placeholder="Auto-detected" /></F>
                  </div>
                </div>
              </div>
              <div className="cb-form-section" style={{ marginBottom: 0 }}>
                <div className="cb-fs-title">DSP Playback Rules &amp; Bid Compliance</div>
                <div className="cb-fs-body" style={{ display: "grid", gap: 14 }}>
                  <div className="cb-grid-2">
                    <F label={labelWithDataType("Required VAST Protocols", "video.protocols[]", true)} error={submitAttempted ? errors.protocols : ""}>
                      <OptionMultiSelect
                        value={form.vidVastProtocols}
                        onChange={(next) => onVideoFieldChange({ vidVastProtocols: next })}
                        placeholder="Select protocols"
                        options={VIDEO_VAST_PROTOCOL_OPTIONS}
                        disabled={isEditMode}
                      />
                    </F>
                    <F label={labelWithDataType("Required API Frameworks", "video.api[]")}>
                      <OptionMultiSelect
                        value={form.vidApiFrameworks}
                        onChange={(next) => onVideoFieldChange({ vidApiFrameworks: next })}
                        placeholder="Select frameworks"
                        options={VIDEO_API_FRAMEWORK_OPTIONS}
                        disabled={isEditMode}
                      />
                    </F>
                  </div>
                  <div className="cb-grid-2">
                    <F label="Start Delay / Position">
                      <select className="cb-field" value={form.vidStartDelay} onChange={(e) => {
                        const nextValue = e.target.value;
                        onVideoFieldChange({
                          vidStartDelay: nextValue,
                          vidStartDelaySeconds: nextValue === "positive" ? (form.vidStartDelaySeconds || "") : "",
                        });
                      }} disabled={isEditMode}>
                        <option value="">Select delay</option>
                        {VIDEO_START_DELAY_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                      </select>
                    </F>
                    <F label="Linearity">
                      <select className="cb-field" value={form.vidLinearity} onChange={(e) => onVideoFieldChange({ vidLinearity: e.target.value })} disabled={isEditMode}>
                        <option value="">Select linearity</option>
                        {VIDEO_LINEARITY_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                      </select>
                    </F>
                  </div>
                  <div className="cb-grid-2">
                    <F label="Skip Allowed">
                      <select className="cb-field" value={form.vidSkipAllowed} onChange={(e) => {
                        const nextValue = e.target.value;
                        onVideoFieldChange({
                          vidSkipAllowed: nextValue,
                          vidSkipOffset: nextValue === "1" ? form.vidSkipOffset : "",
                        });
                      }} disabled={isEditMode}>
                        <option value="">Select option</option>
                        {VIDEO_SKIP_ALLOWED_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                      </select>
                    </F>
                    {form.vidSkipAllowed === "1" ? (
                      <F label="Skip Offset (seconds)">
                        <input
                          className="cb-field"
                          value={form.vidSkipOffset}
                          onChange={(e) => onVideoFieldChange({ vidSkipOffset: e.target.value.replace(/[^0-9]/g, "") })}
                          placeholder="Enter skip offset"
                          disabled={isEditMode}
                          inputMode="numeric"
                          pattern="[0-9]*"
                        />
                      </F>
                    ) : (
                      <div />
                    )}
                  </div>
                </div>
              </div>
              <section className="cb-form-section" style={{ marginBottom: 0 }}>
                <div className="cb-fs-title">Click-through URL</div>
                <div className="cb-fs-body">
                  <F label="Click-through URL *" span>
                    <input className={["cb-field", errors.clickUrl ? "error" : ""].join(" ")} value={form.vidClickUrl} onChange={(e) => onVideoFieldChange({ vidClickUrl: e.target.value })} placeholder="https://advertiserdomain.com" />
                    {errors.clickUrl ? <div style={{ color: "var(--red)", fontSize: 11.5, marginTop: 4 }}>{errors.clickUrl}</div> : null}
                  </F>
                </div>
              </section>
              <section className="cb-form-section" style={{ marginBottom: 0 }}>
                <div className="cb-fs-title">Compliance</div>
                <div className="cb-fs-body">
                  <div className="cb-grid-2">
                    <F label="Advertiser Domain (adomain) *" error={errors.adomain}>
                      <input
                        className={["cb-field", errors.adomain ? "error" : ""].join(" ")}
                        value={form.vidAdDomain}
                        onChange={(e) => { set("vidAdDomain", e.target.value); onAdomainChange(); }}
                        placeholder="advertiserdomain.com"
                        disabled={isEditMode}
                      />
                    </F>
                  </div>
                </div>
              </section>
            </>
          ) : null}

          {source === "url" ? (
            <>
              <F label="VAST Tag URL" span>
                <textarea className="cb-field cb-textarea" value={form.vidVastUrl} onChange={(e) => set("vidVastUrl", e.target.value)} placeholder="https://adserver.example.com/vast?cb=${CACHEBUSTER}" disabled={isEditMode} />
              </F>
              <div className="btn-row" style={{ justifyContent: "flex-start", marginTop: 10 }}>
                <button type="button" className="cb-btn soft" onClick={() => void fetchVastMetadata()} disabled={isEditMode}>Fetch Metadata</button>
              </div>
              <VideoCreativeNameDimensionFields
                form={form}
                errors={{ name: errors.name, dimension: errors.dimension }}
                source="url"
                onChange={onVideoFieldChange}
                isEditMode={isEditMode}
              />
              <div className="cb-form-section" style={{ marginBottom: 0, boxShadow: "none" }}>
                <div className="cb-fs-title">Auto-detected Metadata</div>
                <div className="cb-fs-body">
                  <div className="cb-grid-3">
                    <F label="VAST Protocol Version"><input className="cb-field" readOnly value={form.vidVastVersion} placeholder="Detected" /></F>
                    <F label="Media File URL"><input className="cb-field" readOnly value={form.vidMediaFileUrl} placeholder="Detected" /></F>
                    <F label="Video Duration"><input className="cb-field" readOnly value={form.vidDuration} placeholder="Detected" /></F>
                    <F label="MIME Type"><input className="cb-field" readOnly value={form.vidFileType} placeholder="Detected" /></F>
                    <F label="Skippable"><input className="cb-field" readOnly value={form.vidSkippable} placeholder="Detected" /></F>
                    <F label="Skip Offset"><input className="cb-field" readOnly value={form.vidSkipOffset} placeholder="Detected" /></F>
                    <F label="Companion"><input className="cb-field" readOnly value={form.vidCompanionAttach === "Yes" ? "Yes" : "No"} placeholder="Detected" /></F>
                    <F label="Click-through"><input className="cb-field" readOnly value={form.vidClickUrl.trim() ? "Yes" : "No"} placeholder="Detected" /></F>
                  </div>
                </div>
              </div>
              <div className="cb-form-section" style={{ marginBottom: 0 }}>
                <div className="cb-fs-title">DSP Playback Rules &amp; Bid Compliance</div>
                <div className="cb-fs-body" style={{ display: "grid", gap: 14 }}>
                  <div className="cb-grid-2">
                    <F label={labelWithDataType("Required VAST Protocols", "video.protocols[]", true)} error={submitAttempted ? errors.protocols : ""}>
                      <OptionMultiSelect
                        value={form.vidVastProtocols}
                        onChange={(next) => onVideoFieldChange({ vidVastProtocols: next })}
                        placeholder="Select protocols"
                        options={VIDEO_VAST_PROTOCOL_OPTIONS}
                        disabled={isEditMode}
                      />
                    </F>
                    <F label={labelWithDataType("Required API Frameworks", "video.api[]")}>
                      <OptionMultiSelect
                        value={form.vidApiFrameworks}
                        onChange={(next) => onVideoFieldChange({ vidApiFrameworks: next })}
                        placeholder="Select frameworks"
                        options={VIDEO_API_FRAMEWORK_OPTIONS}
                        disabled={isEditMode}
                      />
                    </F>
                  </div>
                  <div className="cb-grid-2">
                    <F label="Start Delay / Position">
                      <select className="cb-field" value={form.vidStartDelay} onChange={(e) => {
                        const nextValue = e.target.value;
                        onVideoFieldChange({
                          vidStartDelay: nextValue,
                          vidStartDelaySeconds: nextValue === "positive" ? (form.vidStartDelaySeconds || "") : "",
                        });
                      }} disabled={isEditMode}>
                        <option value="">Select delay</option>
                        {VIDEO_START_DELAY_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                      </select>
                    </F>
                    <F label="Linearity">
                      <select className="cb-field" value={form.vidLinearity} onChange={(e) => onVideoFieldChange({ vidLinearity: e.target.value })} disabled={isEditMode}>
                        <option value="">Select linearity</option>
                        {VIDEO_LINEARITY_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                      </select>
                    </F>
                  </div>
                  <div className="cb-grid-2">
                    <F label="Skip Allowed">
                      <select className="cb-field" value={form.vidSkipAllowed} onChange={(e) => {
                        const nextValue = e.target.value;
                        onVideoFieldChange({
                          vidSkipAllowed: nextValue,
                          vidSkipOffset: nextValue === "1" ? form.vidSkipOffset : "",
                        });
                      }} disabled={isEditMode}>
                        <option value="">Select option</option>
                        {VIDEO_SKIP_ALLOWED_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                      </select>
                    </F>
                    {form.vidSkipAllowed === "1" ? (
                      <F label="Skip Offset (seconds)">
                        <input
                          className="cb-field"
                          value={form.vidSkipOffset}
                          onChange={(e) => onVideoFieldChange({ vidSkipOffset: e.target.value.replace(/[^0-9]/g, "") })}
                          placeholder="Enter skip offset"
                          disabled={isEditMode}
                          inputMode="numeric"
                          pattern="[0-9]*"
                        />
                      </F>
                    ) : (
                      <div />
                    )}
                  </div>
                </div>
              </div>
            </>
          ) : null}

          {source === "xml" ? (
            <>
              <F label="VAST XML" span>
                <textarea className="cb-field cb-textarea" style={{ minHeight: 120 }} value={form.vidVastXml} onChange={(e) => set("vidVastXml", e.target.value)} placeholder="<VAST version=&quot;4.2&quot;>...</VAST>" disabled={isEditMode} />
              </F>
              <div className="btn-row" style={{ justifyContent: "flex-start", marginTop: 8 }}>
                <button type="button" className="cb-btn soft" onClick={fetchVastXmlMetadata} disabled={isEditMode}>Fetch Metadata</button>
              </div>
              <VideoCreativeNameDimensionFields
                form={form}
                errors={{ name: errors.name, dimension: errors.dimension }}
                source="xml"
                onChange={onVideoFieldChange}
                isEditMode={isEditMode}
              />
              <div className="cb-form-section" style={{ marginBottom: 0, boxShadow: "none" }}>
                <div className="cb-fs-title">Auto-detected Metadata</div>
                <div className="cb-fs-body">
                  <div className="cb-grid-3">
                    <F label="VAST Protocol Version"><input className="cb-field" readOnly value={form.vidVastVersion} placeholder="Detected" /></F>
                    <F label="Media File URL"><input className="cb-field" readOnly value={form.vidMediaFileUrl} placeholder="Detected" /></F>
                    <F label="Video Duration"><input className="cb-field" readOnly value={form.vidDuration} placeholder="Detected" /></F>
                    <F label="MIME Type"><input className="cb-field" readOnly value={form.vidFileType} placeholder="Detected" /></F>
                    <F label="Skippable"><input className="cb-field" readOnly value={form.vidSkippable} placeholder="Detected" /></F>
                    <F label="Skip Offset"><input className="cb-field" readOnly value={form.vidSkipOffset} placeholder="Detected" /></F>
                    <F label="Companion"><input className="cb-field" readOnly value={form.vidCompanionAttach === "Yes" ? "Yes" : "No"} placeholder="Detected" /></F>
                    <F label="Click-through"><input className="cb-field" readOnly value={form.vidClickUrl.trim() ? "Yes" : "No"} placeholder="Detected" /></F>
                  </div>
                </div>
              </div>
              <div className="cb-form-section" style={{ marginBottom: 0 }}>
                <div className="cb-fs-title">DSP Playback Rules &amp; Bid Compliance</div>
                <div className="cb-fs-body" style={{ display: "grid", gap: 14 }}>
                  <div className="cb-grid-2">
                    <F label={labelWithDataType("Required VAST Protocols", "video.protocols[]", true)} error={submitAttempted ? errors.protocols : ""}>
                      <OptionMultiSelect
                        value={form.vidVastProtocols}
                        onChange={(next) => onVideoFieldChange({ vidVastProtocols: next })}
                        placeholder="Select protocols"
                        options={VIDEO_VAST_PROTOCOL_OPTIONS}
                        disabled={isEditMode}
                      />
                    </F>
                    <F label={labelWithDataType("Required API Frameworks", "video.api[]")}>
                      <OptionMultiSelect
                        value={form.vidApiFrameworks}
                        onChange={(next) => onVideoFieldChange({ vidApiFrameworks: next })}
                        placeholder="Select frameworks"
                        options={VIDEO_API_FRAMEWORK_OPTIONS}
                        disabled={isEditMode}
                      />
                    </F>
                  </div>
                  <div className="cb-grid-2">
                    <F label="Start Delay / Position">
                      <select className="cb-field" value={form.vidStartDelay} onChange={(e) => {
                        const nextValue = e.target.value;
                        onVideoFieldChange({
                          vidStartDelay: nextValue,
                          vidStartDelaySeconds: nextValue === "positive" ? (form.vidStartDelaySeconds || "") : "",
                        });
                      }} disabled={isEditMode}>
                        <option value="">Select delay</option>
                        {VIDEO_START_DELAY_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                      </select>
                    </F>
                    <F label="Linearity">
                      <select className="cb-field" value={form.vidLinearity} onChange={(e) => onVideoFieldChange({ vidLinearity: e.target.value })} disabled={isEditMode}>
                        <option value="">Select linearity</option>
                        {VIDEO_LINEARITY_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                      </select>
                    </F>
                  </div>
                  <div className="cb-grid-2">
                    <F label="Skip Allowed">
                      <select className="cb-field" value={form.vidSkipAllowed} onChange={(e) => {
                        const nextValue = e.target.value;
                        onVideoFieldChange({
                          vidSkipAllowed: nextValue,
                          vidSkipOffset: nextValue === "1" ? form.vidSkipOffset : "",
                        });
                      }} disabled={isEditMode}>
                        <option value="">Select option</option>
                        {VIDEO_SKIP_ALLOWED_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                      </select>
                    </F>
                    {form.vidSkipAllowed === "1" ? (
                      <F label="Skip Offset (seconds)">
                        <input
                          className="cb-field"
                          value={form.vidSkipOffset}
                          onChange={(e) => onVideoFieldChange({ vidSkipOffset: e.target.value.replace(/[^0-9]/g, "") })}
                          placeholder="Enter skip offset"
                          disabled={isEditMode}
                          inputMode="numeric"
                          pattern="[0-9]*"
                        />
                      </F>
                    ) : (
                      <div />
                    )}
                  </div>
                </div>
              </div>
            </>
          ) : null}
        </div>
      </section>

      <BrandSafetySection form={form} onToggleMode={onBrandSafetyToggle} onBatchChange={onBrandSafetyBatchChange} onAssetChange={onBrandSafetyAssetChange} hideModeToggle locked={isEditMode} />


    </div>
  );
}

function AudioSetup({
  form,
  set,
  file,
  fileLabel,
  onFilePick,
  onAudioFieldChange,
  onBrandSafetyToggle,
  onBrandSafetyBatchChange,
  onBrandSafetyAssetChange,
  buildMeasurementTrackerMap,
  onToast,
  errors,
  onAdomainChange,
  isEditMode,
  submitAttempted,
}: {
  form: BuilderForm;
  set: SetFn;
  file: File | null;
  fileLabel: string;
  onFilePick: (file: File | null) => void;
  onAudioFieldChange: (next: Partial<BuilderForm>) => void;
  onBrandSafetyToggle: (enabled: boolean) => void;
  onBrandSafetyBatchChange: (next: Partial<Pick<BuilderForm, "creativeTags" | "iabCategories">>) => void;
  onBrandSafetyAssetChange: (index: number, next: Partial<CreativeAssetRow>) => void;
  buildMeasurementTrackerMap: (current: BuilderForm) => Record<string, string[]>;
  onToast: (message: string) => void;
  submitAttempted: boolean;
  errors: {
    advertiser: string;
    adomain: string;
    source: string;
    file: string;
    name: string;
    dimension: string;
    clickUrl: string;
    protocols: string;
    apiFrameworks: string;
    startDelay: string;
    linearity: string;
    skipAllowed: string;
    skipOffset: string;
    companionAttach: string;
    companionSize: string;
    companionWidth: string;
    companionHeight: string;
    companionImage: string;
    companionClickUrl: string;
  };
  onAdomainChange: () => void;
  isEditMode: boolean;
}) {
  const source = form.audSource;
  const activeFileLabel = file?.name || fileLabel || form.audFileName || "No file selected";
  const fetchAudioMetadataFromUrl = useCallback(async () => {
    const url = form.audVastUrl.trim();
    if (!url) {
      onToast("Enter an Audio File URL or Audio VAST XML URL first");
      return;
    }
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const contentType = (response.headers.get("content-type") || "").toLowerCase();
      const shouldTreatAsXml = isLikelyVastXmlUrl(url) || contentType.includes("xml") || contentType.includes("text/");
      if (shouldTreatAsXml) {
        const xmlText = await response.text();
        const next = extractAudioVastMetadata(extractVastPayloadText(xmlText));
        onAudioFieldChange({
          audSource: "url",
          audProtocol: next.audProtocol,
          audMediaFileUrl: next.audMediaFileUrl,
          audDuration: next.audDuration,
          audMimeType: next.audMimeType,
          audSkippable: next.audSkippable,
          audSkipOffset: next.audSkipOffset,
          assets: [{
            id: Date.now(),
            creativeName: form.audName || url.split("/").pop()?.replace(/\.[^.]+$/, "") || "Audio Creative",
            fileName: url.split("/").pop() || "Audio VAST XML",
            fileType: contentType || "application/xml",
            previewUrl: next.audMediaFileUrl || url,
            clickUrl: form.audClickUrl,
            dimension: "",
            creativeTags: form.creativeTags,
            iabCategories: form.iabCategories,
            trackers: form.trackingPerAsset ? {
              impression: snapshotTrackerRows(form.impTrackers),
              click: snapshotTrackerRows(form.clickTrackers),
              viewability: snapshotTrackerRows(form.viewabilityTags),
            } : undefined,
            measurementTrackers: form.measurementTrackingPerAsset ? buildMeasurementTrackerMap(form) : undefined,
          }],
          previewUrl: next.audMediaFileUrl || url,
        });
      } else {
        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);
        const audio = document.createElement("audio");
        audio.preload = "metadata";
        audio.src = objectUrl;
        audio.onloadedmetadata = () => {
          onAudioFieldChange({
          audSource: "url",
          audProtocol: "Audio File",
          audDuration: formatDuration(audio.duration),
          audMimeType: blob.type || contentType || "Not Detected",
          audSkippable: "No",
            audSkipOffset: "Not Detected",
            audResolution: "Not Detected",
            audAspectRatio: "Not Detected",
            audFileSize: formatBytes(blob.size),
            audMediaFileUrl: url,
            previewUrl: url,
            assets: [{
              id: Date.now(),
              creativeName: form.audName || url.split("/").pop()?.replace(/\.[^.]+$/, "") || "Audio Creative",
              fileName: url.split("/").pop() || "Audio File",
              fileType: blob.type || contentType || "audio/*",
              previewUrl: url,
              clickUrl: form.audClickUrl,
              dimension: "",
              creativeTags: form.creativeTags,
              iabCategories: form.iabCategories,
              trackers: form.trackingPerAsset ? {
                impression: snapshotTrackerRows(form.impTrackers),
                click: snapshotTrackerRows(form.clickTrackers),
                viewability: snapshotTrackerRows(form.viewabilityTags),
              } : undefined,
              measurementTrackers: form.measurementTrackingPerAsset ? buildMeasurementTrackerMap(form) : undefined,
            }],
          });
          URL.revokeObjectURL(objectUrl);
        };
        audio.onerror = () => {
          URL.revokeObjectURL(objectUrl);
          onToast("Unable to fetch audio metadata");
        };
      }
    } catch {
      onToast("Unable to fetch audio metadata");
    }
  }, [buildMeasurementTrackerMap, form.audClickUrl, form.audName, form.audVastUrl, form.creativeTags, form.iabCategories, form.impTrackers, form.measurementTrackingPerAsset, form.measurementVendors, form.measurementTagsByVendor, form.trackingPerAsset, form.viewabilityTags, onAudioFieldChange, onToast]);
  const handleAudioVastXmlPick = useCallback((xmlFile: File | null) => {
    if (!xmlFile) {
      onAudioFieldChange({
        audSource: "",
        audVastXml: "",
        audFileName: "",
        audFileType: "",
        audProtocol: "",
        audApiFrameworks: "",
        audVastProtocols: "",
        audMediaFileUrl: "",
        audDuration: "",
        audMimeType: "",
        audBitrate: "",
        audSampleRate: "",
        audChannels: "",
        audSkippable: "No",
        audSkipOffset: "",
        audStartDelay: "",
        audStartDelaySeconds: "",
        audLinearity: "",
        audSkipAllowed: "0",
        audCompanionAttach: "No",
        audCompanionSize: "",
        audCompanionWidth: "",
        audCompanionHeight: "",
        audCompanionImageName: "",
        audCompanionClickUrl: "",
        previewUrl: "",
        assets: [],
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const rawResult = reader.result;
      const xmlText = rawResult instanceof ArrayBuffer
        ? new TextDecoder("utf-8").decode(rawResult)
        : typeof rawResult === "string"
          ? rawResult
          : "";
      onAudioFieldChange({
        audVastXml: extractVastPayloadText(xmlText),
        audFileName: xmlFile.name,
        audFileType: xmlFile.type || "application/xml",
        audSource: "xml",
      });
    };
    reader.readAsArrayBuffer(xmlFile);
  }, [onAudioFieldChange]);
  const handleAudioVastXmlDownload = useCallback(() => {
    if (!form.audVastXml.trim()) return;
    const blob = new Blob([form.audVastXml], { type: form.audFileType || "application/xml" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = form.audFileName || "audio-vast.xml";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }, [form.audFileName, form.audFileType, form.audVastXml]);
  const fetchAudioVastXmlMetadata = useCallback(() => {
    const xmlText = extractVastPayloadText(form.audVastXml);
    if (!xmlText) {
      onToast("Paste or upload Audio VAST XML first");
      return;
    }
    try {
      const next = extractAudioVastMetadata(xmlText);
      onAudioFieldChange({
        ...next,
        assets: [{
          id: Date.now(),
          creativeName: form.audName || form.audFileName || "Audio Creative",
          fileName: form.audFileName || "Audio VAST XML",
          fileType: form.audFileType || "application/xml",
          previewUrl: next.audMediaFileUrl || form.previewUrl || "",
          clickUrl: form.audClickUrl,
          dimension: "",
          creativeTags: form.creativeTags,
          iabCategories: form.iabCategories,
          trackers: form.trackingPerAsset ? {
            impression: snapshotTrackerRows(form.impTrackers),
            click: snapshotTrackerRows(form.clickTrackers),
            viewability: snapshotTrackerRows(form.viewabilityTags),
          } : undefined,
          measurementTrackers: form.measurementTrackingPerAsset ? buildMeasurementTrackerMap(form) : undefined,
        }],
        previewUrl: next.audMediaFileUrl || form.previewUrl || "",
      });
      onToast("Metadata fetched successfully");
    } catch {
      onToast("Unable to fetch audio metadata");
    }
  }, [form.audVastXml, onAudioFieldChange, onToast]);
  const audioFileMetadata = [
    { label: "Audio Duration (Seconds)", value: form.audDuration || "Not Detected" },
    { label: "MIME Type", value: form.audMimeType || "Not Detected" },
    { label: "Bitrate (kbps)", value: form.audBitrate || "Not Detected" },
    { label: "Sample Rate (Hz)", value: form.audSampleRate || "Not Detected" },
    { label: "Audio Channels", value: form.audChannels || "Not Detected" },
    { label: "File Size", value: form.audFileSize || "Not Detected" },
  ];
  const audioVastMetadata = [
    { label: "DAAST Protocol Version", value: form.audProtocol || "Not Detected" },
    { label: "Audio Duration (Seconds)", value: form.audDuration || "Not Detected" },
    { label: "MIME Type", value: form.audMimeType || "Not Detected" },
    { label: "Bitrate (kbps)", value: form.audBitrate || "Not Detected" },
    { label: "Sample Rate (Hz)", value: form.audSampleRate || "Not Detected" },
    { label: "Audio Channels", value: form.audChannels || "Not Detected" },
    { label: "File Size", value: form.audFileSize || "Not Detected" },
  ];
  const audioMetadata = source === "file" ? audioFileMetadata : audioVastMetadata;
  const audioCompanionEnabled = form.audCompanionAttach === "Yes";
  const audioCompanionSizeIsCustom = form.audCompanionSize === "Custom";
  const audioPlaybackItems = [
    { label: labelWithDataType("Required Audio Protocols", "audio.protocols[]", true), value: form.audVastProtocols },
    { label: labelWithDataType("Required API Frameworks", "audio.api[]"), value: form.audApiFrameworks },
    { label: "Start Delay / Position", value: form.audStartDelay ? `${form.audStartDelay}${form.audStartDelaySeconds ? ` (${form.audStartDelaySeconds}s)` : ""}` : "" },
    { label: "Skip Allowed", value: form.audSkipAllowed },
    { label: "Skip Offset (seconds)", value: form.audSkipAllowed === "1" ? form.audSkipOffset : "" },
  ].filter((item) => item.value.trim());
  const audioMetadataSection = (
    <div className="cb-form-section" style={{ marginBottom: 0, boxShadow: "none" }}>
      <div className="cb-fs-title">Auto-detected Metadata</div>
      <div className="cb-fs-body">
        <div className="cb-grid-3">
          {audioMetadata.map((meta) => (
            <F key={meta.label} label={meta.label}>
              <input className="cb-field" readOnly value={meta.value} placeholder="Not Detected" />
            </F>
          ))}
        </div>
      </div>
    </div>
  );
  const audioPlaybackSection = (
    <div className="cb-form-section" style={{ marginBottom: 0 }}>
      <div className="cb-fs-title">DSP Playback Rules &amp; Bid Compliance</div>
      <div className="cb-fs-body" style={{ display: "grid", gap: 14 }}>
        <div className="cb-grid-2">
                    <F label={labelWithDataType("Required Audio Protocols", "audio.protocols[]", true)} error={submitAttempted ? errors.protocols : ""}>
                      <OptionMultiSelect
                        value={form.audVastProtocols}
                        onChange={(next) => onAudioFieldChange({ audVastProtocols: next })}
                        placeholder="Select protocols"
                        options={AUDIO_DAAST_PROTOCOL_OPTIONS}
                        disabled={isEditMode}
                      />
                    </F>
                    <F label={labelWithDataType("Required API Frameworks", "audio.api[]")}>
                      <OptionMultiSelect
                        value={form.audApiFrameworks}
                        onChange={(next) => onAudioFieldChange({ audApiFrameworks: next })}
                        placeholder="Select frameworks"
                        options={AUDIO_API_FRAMEWORK_OPTIONS}
                        disabled={isEditMode}
                      />
                    </F>
                  </div>
                  <div className="cb-grid-2">
                    <F label="Start Delay / Position">
            <select className="cb-field" value={form.audStartDelay} onChange={(e) => {
              const nextValue = e.target.value;
                        onAudioFieldChange({
                          audStartDelay: nextValue,
                          audStartDelaySeconds: nextValue === "positive" ? (form.audStartDelaySeconds || "") : "",
                        });
                      }} disabled={isEditMode}>
              <option value="">Select</option>
              {AUDIO_START_DELAY_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </F>
            <F label="Skip Allowed">
            <select className="cb-field" value={form.audSkipAllowed} onChange={(e) => {
              const nextValue = e.target.value;
              onAudioFieldChange({
                audSkipAllowed: nextValue,
                audSkipOffset: nextValue === "1" ? form.audSkipOffset : "",
              });
            }} disabled={isEditMode}>
              <option value="">Select option</option>
              {AUDIO_SKIP_ALLOWED_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </F>
        </div>
        {form.audSkipAllowed === "1" ? (
          <div className="cb-grid-2">
            <F label="Skip Offset (Seconds)">
              <input
                className="cb-field"
                value={form.audSkipOffset}
                onChange={(e) => onAudioFieldChange({ audSkipOffset: e.target.value.replace(/[^0-9]/g, "") })}
                placeholder="Enter skip offset"
                disabled={isEditMode}
                inputMode="numeric"
                pattern="[0-9]*"
              />
            </F>
            <div />
          </div>
        ) : null}
      </div>
    </div>
  );
  const audioClickThroughComplianceSection = (
    <>
      <section className="cb-form-section" style={{ marginBottom: 0 }}>
        <div className="cb-fs-title">Click-through URL</div>
        <div className="cb-fs-body">
          <F label="Click-through URL" span>
            <input className={["cb-field", errors.clickUrl ? "error" : ""].join(" ")} value={form.audClickUrl} onChange={(e) => onAudioFieldChange({ audClickUrl: e.target.value })} placeholder="https://advertiserdomain.com" />
            {errors.clickUrl ? <div style={{ color: "var(--red)", fontSize: 11.5, marginTop: 4 }}>{errors.clickUrl}</div> : null}
          </F>
        </div>
      </section>

      <section className="cb-form-section" style={{ marginBottom: 0 }}>
        <div className="cb-fs-title">Compliance</div>
        <div className="cb-fs-body">
          <div className="cb-grid-2">
            <F label="Advertiser Domain (adomain) *" error={errors.adomain}>
              <input
                className={["cb-field", errors.adomain ? "error" : ""].join(" ")}
                value={form.vidAdDomain}
                onChange={(e) => { set("vidAdDomain", e.target.value); onAdomainChange(); }}
                placeholder="advertiserdomain.com"
                disabled={isEditMode}
              />
            </F>
          </div>
        </div>
      </section>
    </>
  );
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <section className="cb-form-section" style={{ marginBottom: 0 }}>
        <div className="cb-fs-title">Creative Assets &amp; Destination</div>
        <div className="cb-fs-body" style={{ display: "grid", gap: 14 }}>
          <div className="cb-grid-2">
            <F label="Creative Source">
              <select className={["cb-field", errors.source ? "error" : ""].join(" ")} value={source} onChange={(e) => onAudioFieldChange({ audSource: e.target.value as BuilderForm["audSource"] })} disabled={isEditMode}>
                <option value="">Select source</option>
                <option value="file">Audio Upload</option>
                <option value="url">Audio File URL / Audio VAST XML URL</option>
                <option value="xml">VAST Audio XML</option>
              </select>
              {errors.source ? <div style={{ color: "var(--red)", fontSize: 11.5, marginTop: 4 }}>{errors.source}</div> : null}
            </F>
          </div>
          {source === "file" ? (
            <>
              <UploadZone
                title="Upload Audio Asset"
                desc="MP3, WAV, M4A or audio tag supported. Max file size 100 MB."
                hint="Browse audio file"
                accept=".mp3,.wav,.m4a,.aac,.ogg,audio/*"
                file={file}
                fileLabel={fileLabel}
                onFilePick={onFilePick}
                error={errors.file}
                allowRemove={!isEditMode}
                disabled={isEditMode}
              />
              <AudioCreativeNameDimensionFields
                form={form}
                errors={{ name: errors.name, dimension: errors.dimension }}
                onChange={(next) => {
                  const nextAssets = form.assets.map((asset, index) => index === 0 ? {
                    ...asset,
                    ...(Object.prototype.hasOwnProperty.call(next, "audName") ? { creativeName: next.audName ?? "" } : {}),
                    ...(Object.prototype.hasOwnProperty.call(next, "audResolution") ? { dimension: next.audResolution ?? "" } : {}),
                  } : asset);
                  onAudioFieldChange({ ...next, ...(Object.prototype.hasOwnProperty.call(next, "audName") || Object.prototype.hasOwnProperty.call(next, "audResolution") ? { assets: nextAssets } : {}) });
                }}
                isEditMode={isEditMode}
              />
              {audioMetadataSection}
              {audioPlaybackSection}
              {audioClickThroughComplianceSection}
              <div className="cb-form-section" style={{ marginBottom: 0 }}>
                <div className="cb-fs-title">Companion Banner</div>
                <div className="cb-fs-body" style={{ opacity: audioCompanionEnabled ? 1 : 0.65, paddingTop: 18, paddingBottom: 18 }}>
                  <div className="cb-grid-2" style={{ gap: 20, marginBottom: 16 }}>
                    <F label="Companion Banner">
                      <select
                        className={["cb-field", errors.companionAttach ? "error" : ""].join(" ")}
                        value={form.audCompanionAttach}
                        disabled={isEditMode}
                        onChange={(e) => {
                          const nextAttach = e.target.value;
                          const shouldAutoFill = nextAttach === "Yes" && form.audCompanionSize !== "Custom";
                          const nextDimensions = shouldAutoFill ? getCompanionBannerDimensions(form.audCompanionSize) : { width: form.audCompanionWidth, height: form.audCompanionHeight };
                          onAudioFieldChange({
                            audCompanionAttach: nextAttach,
                            audCompanionWidth: shouldAutoFill ? nextDimensions.width : form.audCompanionWidth,
                            audCompanionHeight: shouldAutoFill ? nextDimensions.height : form.audCompanionHeight,
                          });
                        }}
                      >
                        <option value="No">No</option>
                        <option value="Yes">Yes</option>
                      </select>
                      {errors.companionAttach ? <div style={{ color: "var(--red)", fontSize: 11.5, marginTop: 4 }}>{errors.companionAttach}</div> : null}
                    </F>
                    <F label="Companion Banner Size">
                      <select
                        className={["cb-field", errors.companionSize ? "error" : ""].join(" ")}
                        value={form.audCompanionSize}
                        disabled={isEditMode || !audioCompanionEnabled}
                        onChange={(e) => {
                          const nextSize = e.target.value;
                          const preset = VIDEO_COMPANION_DIMENSION_OPTIONS.find((option) => option.value === nextSize);
                          const nextDimensions = nextSize === "Custom" ? { width: "", height: "" } : getCompanionBannerDimensions(preset ? preset.value : nextSize);
                          onAudioFieldChange({
                            audCompanionSize: nextSize,
                            audCompanionWidth: nextDimensions.width,
                            audCompanionHeight: nextDimensions.height,
                          });
                        }}
                      >
                        <option value="">Select size</option>
                        {VIDEO_COMPANION_DIMENSION_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                      </select>
                      {errors.companionSize ? <div style={{ color: "var(--red)", fontSize: 11.5, marginTop: 4 }}>{errors.companionSize}</div> : null}
                    </F>
                  </div>
                  <div className="cb-grid-2" style={{ gap: 20, marginBottom: 16 }}>
                    <F label="Width">
                      <input
                        className={["cb-field", errors.companionWidth ? "error" : ""].join(" ")}
                        value={form.audCompanionWidth}
                        onChange={(e) => onAudioFieldChange({ audCompanionWidth: e.target.value })}
                        placeholder="Enter width"
                        disabled={isEditMode || !audioCompanionEnabled}
                        readOnly={!audioCompanionSizeIsCustom}
                      />
                      {errors.companionWidth ? <div style={{ color: "var(--red)", fontSize: 11.5, marginTop: 4 }}>{errors.companionWidth}</div> : null}
                    </F>
                    <F label="Height">
                      <input
                        className={["cb-field", errors.companionHeight ? "error" : ""].join(" ")}
                        value={form.audCompanionHeight}
                        onChange={(e) => onAudioFieldChange({ audCompanionHeight: e.target.value })}
                        placeholder="Enter height"
                        disabled={isEditMode || !audioCompanionEnabled}
                        readOnly={!audioCompanionSizeIsCustom}
                      />
                      {errors.companionHeight ? <div style={{ color: "var(--red)", fontSize: 11.5, marginTop: 4 }}>{errors.companionHeight}</div> : null}
                    </F>
                  </div>
                  <div className="cb-grid-2" style={{ gap: 20 }}>
                    <div style={{ opacity: audioCompanionEnabled ? 1 : 0.65, pointerEvents: audioCompanionEnabled ? "auto" : "none" }}>
                      <CompactFilePicker
                        label="Companion Banner Image"
                        fileName={form.audCompanionImageName || undefined}
                        accept=".png,.jpg,.jpeg,.gif,.webp,image/*"
                        onPick={(nextFile) => onAudioFieldChange({ audCompanionImageName: nextFile?.name ?? "" })}
                        onDelete={() => onAudioFieldChange({ audCompanionImageName: "" })}
                        error={errors.companionImage}
                        disabled={isEditMode || !audioCompanionEnabled}
                      />
                    </div>
                    <F label="Companion Click-through URL">
                      <input
                        className={["cb-field", errors.companionClickUrl ? "error" : ""].join(" ")}
                        value={form.audCompanionClickUrl}
                        onChange={(e) => onAudioFieldChange({ audCompanionClickUrl: e.target.value })}
                        placeholder="https://advertiserdomain.com"
                        disabled={isEditMode || !audioCompanionEnabled}
                      />
                      {errors.companionClickUrl ? <div style={{ color: "var(--red)", fontSize: 11.5, marginTop: 4 }}>{errors.companionClickUrl}</div> : null}
                    </F>
                  </div>
                </div>
              </div>
            </>
          ) : null}
          {source === "url" ? (
            <>
              <F label="Audio File URL / Audio VAST XML URL" span>
                <textarea className="cb-field cb-textarea" value={form.audVastUrl} onChange={(e) => onAudioFieldChange({ audVastUrl: e.target.value })} placeholder="https://audio.example.com/track.mp3 or https://audio.example.com/vast.xml" disabled={isEditMode} />
              </F>
              <div className="btn-row" style={{ justifyContent: "flex-start", marginTop: 10 }}>
                <button type="button" className="cb-btn soft" onClick={() => void fetchAudioMetadataFromUrl()} disabled={isEditMode}>Fetch Metadata</button>
              </div>
              <AudioCreativeNameDimensionFields
                form={form}
                errors={{ name: errors.name, dimension: errors.dimension }}
                onChange={(next) => {
                  const nextAssets = form.assets.map((asset, index) => index === 0 ? {
                    ...asset,
                    ...(Object.prototype.hasOwnProperty.call(next, "audName") ? { creativeName: next.audName ?? "" } : {}),
                    ...(Object.prototype.hasOwnProperty.call(next, "audResolution") ? { dimension: next.audResolution ?? "" } : {}),
                  } : asset);
                  onAudioFieldChange({ ...next, ...(Object.prototype.hasOwnProperty.call(next, "audName") || Object.prototype.hasOwnProperty.call(next, "audResolution") ? { assets: nextAssets } : {}) });
                }}
                isEditMode={isEditMode}
              />
              {audioMetadataSection}
              {audioPlaybackSection}
              {audioClickThroughComplianceSection}
            </>
          ) : null}
          {source === "xml" ? (
            <>
              <F label="VAST Audio XML" span>
                <textarea className="cb-field cb-textarea" style={{ minHeight: 120 }} value={form.audVastXml} onChange={(e) => onAudioFieldChange({ audVastXml: e.target.value })} placeholder="<VAST version=&quot;4.2&quot;>...</VAST>" disabled={isEditMode} />
              </F>
              <div className="btn-row" style={{ justifyContent: "flex-start", marginTop: 10 }}>
                <button type="button" className="cb-btn soft" onClick={fetchAudioVastXmlMetadata} disabled={isEditMode}>Fetch Metadata</button>
              </div>
              <AudioCreativeNameDimensionFields
                form={form}
                errors={{ name: errors.name, dimension: errors.dimension }}
                onChange={(next) => {
                  const nextAssets = form.assets.map((asset, index) => index === 0 ? {
                    ...asset,
                    ...(Object.prototype.hasOwnProperty.call(next, "audName") ? { creativeName: next.audName ?? "" } : {}),
                    ...(Object.prototype.hasOwnProperty.call(next, "audResolution") ? { dimension: next.audResolution ?? "" } : {}),
                  } : asset);
                  onAudioFieldChange({ ...next, ...(Object.prototype.hasOwnProperty.call(next, "audName") || Object.prototype.hasOwnProperty.call(next, "audResolution") ? { assets: nextAssets } : {}) });
                }}
                isEditMode={isEditMode}
              />
              {audioMetadataSection}
              {audioPlaybackSection}
              {audioClickThroughComplianceSection}
            </>
          ) : null}
        </div>
      </section>

      <BrandSafetySection form={form} onToggleMode={onBrandSafetyToggle} onBatchChange={onBrandSafetyBatchChange} onAssetChange={onBrandSafetyAssetChange} hideModeToggle locked={isEditMode} />

    </div>
  );
}
function CategorySetup({ form, set }: { form: BuilderForm; set: SetFn }) { return <div className="cb-grid-2"><F label="Creative Name"><input className="cb-field" value={form.catName} onChange={(e) => set("catName", e.target.value)} placeholder="Category Based Creative Name" /></F><F label="Creative Category"><select className="cb-field" value={form.catCategory} onChange={(e) => set("catCategory", e.target.value)}>{["E-commerce", "Finance", "Gaming", "Travel", "Entertainment"].map((o) => <option key={o}>{o}</option>)}</select></F><F label="Template"><select className="cb-field"><option>Offer Card</option><option>App Install</option><option>Product Showcase</option></select></F><F label="Primary Asset"><input className="cb-field" type="file" /></F><F label="Click-through URL" span><input className="cb-field" value={form.catClickUrl} onChange={(e) => set("catClickUrl", e.target.value)} placeholder="https://advertiserdomain.com" /></F></div>; }
function TrackerGroup({
  label,
  trackers,
  placeholder,
  onChange,
  onToast,
  tabbed = false,
  rowErrors = [],
}: {
  label: string;
  trackers: TrackerRow[];
  placeholder: string;
  onChange: (rows: TrackerRow[]) => void;
  onToast: (s: string) => void;
  tabbed?: boolean;
  rowErrors?: string[];
}) {
  const rowsToRender = trackers.length ? trackers : [{ id: Number(`${Date.now()}`.slice(-6)), value: tabbed ? encodeTrackerValue("", "url") : "" }];
  const fieldPlaceholder = placeholder;
  const add = () => onChange([
    ...trackers,
    mkTracker(tabbed ? encodeTrackerValue("", "url") : ""),
  ]);
  const remove = (id: number) => {
    if (!tabbed) {
      if (trackers.length <= 1) {
        onChange(trackers.map((t) => (t.id === id ? { ...t, value: "" } : t)));
        onToast("At least one tracker row must remain");
        return;
      }
      onChange(trackers.filter((t) => t.id !== id));
      return;
    }
    if (trackers.length <= 1) {
      onChange([mkTracker(encodeTrackerValue("", "url"))]);
      onToast("At least one tracker row must remain");
      return;
    }
    onChange(trackers.filter((row) => row.id !== id));
  };
  const update = (id: number, value: string) => onChange(trackers.map((t) => (t.id === id ? { ...t, value } : t)));
  const addLabel = label.replace(/s$/, "");
  return (
    <div className="cb-tracker-group">
      <div className="cb-tracker-header">
        <label className="cb-label" style={{ marginBottom: 0, alignSelf: "center" }}>{label}</label>
        <button type="button" onClick={add} style={{ display: "inline-flex", alignItems: "center", gap: 6, border: 0, background: "transparent", padding: 0, color: "var(--blue)", fontSize: 13.5, fontWeight: 700, cursor: "pointer" }} aria-label={`Add Another ${addLabel}`}>
          <IcPlus /> Add Another {addLabel}
        </button>
      </div>
      {rowsToRender.map((t, rowIndex) => {
        const rowMode = tabbed ? getTrackerMode(t.value) : "url";
        const visibleValue = tabbed ? trackerVisibleValue(t.value) : t.value;
        const fieldPlaceholder = tabbed
          ? (rowMode === "url"
            ? "https://example.com/tracker"
            : "<script src=\"https://example.com/tracker.js\"></script>")
          : placeholder;
        return (
          <div
            key={t.id}
            className="cb-tracker-row"
            style={{
              display: tabbed ? "grid" : undefined,
              gridTemplateColumns: tabbed ? "minmax(170px, 190px) minmax(0, 1fr) auto" : undefined,
              alignItems: "start",
              columnGap: tabbed ? 12 : undefined,
            }}
          >
            <div style={{ minWidth: 0 }}>
              {tabbed ? (
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", minHeight: 38 }}>
                  <button
                    type="button"
                    onClick={() => {
                      const next = encodeTrackerValue(visibleValue, "url");
                      update(t.id, next);
                    }}
                    className={["cb-btn", rowMode === "url" ? "primary" : "soft"].join(" ")}
                    style={{ height: 28, padding: "0 12px", fontSize: 12, minWidth: 60 }}
                  >
                    URL
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = encodeTrackerValue(visibleValue, "js");
                      update(t.id, next);
                    }}
                    className={["cb-btn", rowMode === "js" ? "primary" : "soft"].join(" ")}
                    style={{ height: 28, padding: "0 12px", fontSize: 12, minWidth: 60 }}
                  >
                    JS Tag
                  </button>
                </div>
              ) : null}
            </div>
            <div style={{ minWidth: 0 }}>
              {tabbed && rowMode === "url" ? (
                <input
                  className="cb-field"
                  value={visibleValue}
                  onChange={(e) => update(t.id, encodeTrackerValue(e.target.value, "url"))}
                  placeholder={fieldPlaceholder}
                  type="text"
                  style={{ height: 38, minHeight: 38 }}
                />
              ) : (
                <textarea
                  className="cb-field cb-tracker-textarea"
                  value={visibleValue}
                  onChange={(e) => update(t.id, tabbed ? encodeTrackerValue(e.target.value, "js") : e.target.value)}
                  placeholder={fieldPlaceholder}
                />
              )}
              {rowErrors[rowIndex] ? <div className="cb-field-error">{rowErrors[rowIndex]}</div> : null}
            </div>
            <button type="button" className="cb-tracker-remove" onClick={() => remove(t.id)} title="Delete tracker" aria-label="Delete tracker"><IcTrash /></button>
          </div>
        );
      })}
    </div>
  );
}
function useToast() { const [msg, setMsg] = useState(""); const [visible, setVisible] = useState(false); const timer = useRef<ReturnType<typeof setTimeout>>(); const show = useCallback((text: string) => { setMsg(text); setVisible(true); clearTimeout(timer.current); timer.current = setTimeout(() => setVisible(false), 2400); }, []); return { msg, visible, show }; }
function getPreviewName(type: CreativeType, form: BuilderForm) { const map: Record<CreativeType, string> = { Image: form.imgName, Native: form.natName, HTML5: form.h5Name, "JS Tag": form.jsName, Video: form.vidName, Audio: form.audName, "Category Based": form.catName }; return map[type] || "New Creative"; }
function getPreviewMeta(type: CreativeType, form: BuilderForm) { if (type === "Image") return `${type} · ${form.imgWidth}×${form.imgHeight}`; if (type === "HTML5") return `${type} · ${form.h5Dimension}`; if (type === "JS Tag") return `${type} · ${form.jsDimension}`; return `${type} · Draft`; }
function getHtml5PreviewDimensions(dimension: string) {
  const normalized = dimension.replace(/\s+/g, "").toLowerCase();
  const match = normalized.match(/^(\d+)x(\d+)$/);
  if (match) return { width: Number(match[1]), height: Number(match[2]) };
  return { width: 300, height: 250 };
}
function getVideoPreviewBoxSize(resolution: string) {
  const normalized = resolution.replace(/\s+/g, "").replace("×", "x").toLowerCase();
  const match = normalized.match(/^(\d+)x(\d+)$/);
  if (match) return { width: Number(match[1]), height: Number(match[2]) };
  return { width: 640, height: 360 };
}
function normalizeCreativeDimension(value: string) {
  return value.replace(/\s+/g, "").replace(/×/g, "x").toLowerCase();
}
function dimensionsMatch(expected: string, actual: string) {
  const normalizedExpected = normalizeCreativeDimension(expected);
  const normalizedActual = normalizeCreativeDimension(actual);
  return Boolean(normalizedExpected && normalizedActual && normalizedExpected === normalizedActual);
}
const EDIT_DIMENSION_MISMATCH_MESSAGE = "Replacement asset dimensions must match the original creative dimensions.";
function decodeXmlEntities(value: string) {
  return value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, "\"")
    .replace(/&apos;/g, "'");
}
function extractVastPayloadText(rawText: string) {
  const normalized = rawText.replace(/^\uFEFF/, "").trim();
  if (/^\s*<\s*VAST\b/i.test(normalized)) return normalized;
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(normalized, "application/xml");
    if (doc.querySelector("parsererror")) return normalized;
    const textContent = Array.from(doc.getElementsByTagName("*"))
      .filter((node) => node.localName === "t" || node.tagName === "w:t")
      .map((node) => node.textContent || "")
      .join("\n");
    const decoded = decodeXmlEntities(textContent).trim();
    const startIndex = decoded.search(/<\s*VAST\b/i);
    const endToken = decoded.match(/<\s*\/\s*VAST\s*>/i)?.[0];
    if (startIndex >= 0 && endToken) {
      const endIndex = decoded.lastIndexOf(endToken);
      return decoded.slice(startIndex, endIndex + endToken.length).trim();
    }
    return decoded || normalized;
  } catch {
    return normalized;
  }
}
function extractNestedVastTagUrl(xmlText: string) {
  const normalizedXml = xmlText.replace(/^\uFEFF/, "").trim();
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(normalizedXml, "application/xml");
    if (!doc.querySelector("parsererror")) {
      const candidates = Array.from(doc.getElementsByTagName("VASTAdTagURI"))
        .concat(Array.from(doc.getElementsByTagName("AdTagURI")));
      for (const node of candidates) {
        const value = (node.textContent || "").replace(/\s+/g, " ").trim();
        if (value) return decodeXmlEntities(value);
      }
    }
  } catch {
    // fall through to regex parsing
  }
  const regexMatch = normalizedXml.match(/<\s*(?:VASTAdTagURI|AdTagURI)\b[^>]*>([\s\S]*?)<\s*\/\s*(?:VASTAdTagURI|AdTagURI)\s*>/i);
  return regexMatch ? decodeXmlEntities(regexMatch[1].replace(/\s+/g, " ").trim()) : "";
}
async function resolveVastXmlPayload(sourceUrl: string, visited = new Set<string>(), depth = 0): Promise<string> {
  if (!sourceUrl || depth > 5) return "";
  const normalizedUrl = sourceUrl.trim();
  if (!normalizedUrl || visited.has(normalizedUrl)) return "";
  visited.add(normalizedUrl);
  const response = await fetch(normalizedUrl);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const xmlText = extractVastPayloadText(await response.text());
  const nestedUrl = extractNestedVastTagUrl(xmlText);
  if (nestedUrl) {
    const absoluteNestedUrl = new URL(nestedUrl, normalizedUrl).href;
    if (!visited.has(absoluteNestedUrl)) {
      const resolvedNestedXml = await resolveVastXmlPayload(absoluteNestedUrl, visited, depth + 1);
      if (resolvedNestedXml) return resolvedNestedXml;
    }
  }
  return xmlText;
}
function extractVastMetadata(xmlText: string) {
  const normalizedXml = xmlText.replace(/^\uFEFF/, "").trim();
  const findWithRegex = (pattern: RegExp) => {
    const match = normalizedXml.match(pattern);
    return match?.[1]?.trim() || "";
  };
  const parseText = (text: string) => text.replace(/\s+/g, " ").trim();
  let vastVersion = "Not Detected";
  let mediaFileDetected = "Not Detected";
  let mimeType = "Not Detected";
  let width = "Not Detected";
  let height = "Not Detected";
  let skipOffset = "Not Detected";
  let skippable = "No";
  let duration = "Not Detected";
  let aspectRatio = "Not Detected";
  let companion = "No";
  let clickThrough = "No";
  let clickThroughUrl = "";
  const computeAspectRatio = (w: number, h: number) => {
    const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
    const divisor = w && h ? gcd(w, h) : 1;
    return w && h ? `${w / divisor}:${h / divisor}` : "Not Detected";
  };
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(normalizedXml, "application/xml");
    const parserError = doc.querySelector("parsererror");
    if (parserError) throw new Error("Invalid VAST XML");
    const root = doc.documentElement;
    const vastVersionRaw = root?.getAttribute("version")?.trim() || "";
    vastVersion = vastVersionRaw
      ? (vastVersionRaw.toLowerCase().startsWith("vast") ? vastVersionRaw : `VAST ${vastVersionRaw}`)
      : "Not Detected";
    const mediaFiles = Array.from(doc.getElementsByTagName("MediaFile"));
    mediaFileDetected = mediaFiles.length > 0 ? "Detected" : "Not Detected";
    const mediaFileNode = mediaFiles[0];
    mimeType = mediaFileNode?.getAttribute("type")?.trim() || "Not Detected";
    const mediaWidth = Number(mediaFileNode?.getAttribute("width")?.trim() || "");
    const mediaHeight = Number(mediaFileNode?.getAttribute("height")?.trim() || "");
    width = Number.isFinite(mediaWidth) && mediaWidth > 0 ? String(mediaWidth) : "Not Detected";
    height = Number.isFinite(mediaHeight) && mediaHeight > 0 ? String(mediaHeight) : "Not Detected";
    aspectRatio = Number.isFinite(mediaWidth) && Number.isFinite(mediaHeight) && mediaWidth > 0 && mediaHeight > 0
      ? computeAspectRatio(mediaWidth, mediaHeight)
      : "Not Detected";
    const linear = Array.from(doc.getElementsByTagName("Linear")).find((node) => node.getAttribute("skipoffset")?.trim());
    skipOffset = linear?.getAttribute("skipoffset")?.trim() || "Not Detected";
    skippable = skipOffset !== "Not Detected" ? "Yes" : "No";
    duration = parseText(doc.getElementsByTagName("Duration")[0]?.textContent || "") || "Not Detected";
    companion = doc.getElementsByTagName("Companion").length > 0 ? "Yes" : "No";
    clickThroughUrl = parseText(Array.from(doc.getElementsByTagName("ClickThrough")).map((node) => node.textContent || "").find((value) => value.trim()) || "");
    clickThrough = clickThroughUrl ? "Yes" : "No";
  } catch {
    const vastVersionRaw = findWithRegex(/<\s*VAST\b[^>]*version=["']([^"']+)["']/i);
    vastVersion = vastVersionRaw
      ? (vastVersionRaw.toLowerCase().startsWith("vast") ? vastVersionRaw : `VAST ${vastVersionRaw}`)
      : "Not Detected";
    const mediaFileMatches = normalizedXml.match(/<\s*MediaFile\b[^>]*>/gi) ?? [];
    mediaFileDetected = mediaFileMatches.length > 0 ? "Detected" : "Not Detected";
    mimeType = findWithRegex(/<\s*MediaFile\b[^>]*type=["']([^"']+)["']/i) || "Not Detected";
    const widthMatch = findWithRegex(/<\s*MediaFile\b[^>]*width=["']([^"']+)["']/i);
    const heightMatch = findWithRegex(/<\s*MediaFile\b[^>]*height=["']([^"']+)["']/i);
    const parsedWidth = Number(widthMatch);
    const parsedHeight = Number(heightMatch);
    width = Number.isFinite(parsedWidth) && parsedWidth > 0 ? String(parsedWidth) : "Not Detected";
    height = Number.isFinite(parsedHeight) && parsedHeight > 0 ? String(parsedHeight) : "Not Detected";
    aspectRatio = Number.isFinite(parsedWidth) && Number.isFinite(parsedHeight) && parsedWidth > 0 && parsedHeight > 0
      ? computeAspectRatio(parsedWidth, parsedHeight)
      : "Not Detected";
    skipOffset = findWithRegex(/<\s*Linear\b[^>]*skipoffset=["']([^"']+)["']/i) || "Not Detected";
    skippable = skipOffset !== "Not Detected" ? "Yes" : "No";
    duration = Array.from(normalizedXml.matchAll(/<\s*Duration\b[^>]*>([\s\S]*?)<\s*\/\s*Duration\s*>/gi))
      .map((match) => parseText(decodeXmlEntities(match[1] || "")))
      .find((value) => Boolean(value)) || "Not Detected";
    companion = /<\s*Companion\b/i.test(normalizedXml) ? "Yes" : "No";
    clickThroughUrl = findWithRegex(/<\s*ClickThrough\b[^>]*>([\s\S]*?)<\s*\/\s*ClickThrough\s*>/i);
    clickThroughUrl = clickThroughUrl ? parseText(decodeXmlEntities(clickThroughUrl)) : "";
    clickThrough = clickThroughUrl ? "Yes" : "No";
  }
  return {
    vidVastVersion: vastVersion,
    vidMediaFileUrl: mediaFileDetected,
    vidDuration: duration,
    vidFileType: mimeType,
    vidWidth: width,
    vidHeight: height,
    vidAspectRatio: aspectRatio,
    vidSkippable: skippable,
    vidSkipOffset: skipOffset,
    vidClickUrl: clickThroughUrl,
    vidCompanionAttach: companion,
  };
}
function extractAudioVastMetadata(xmlText: string) {
  const vast = extractVastMetadata(xmlText);
  return {
    audProtocol: vast.vidVastVersion,
    audMediaFileUrl: vast.vidMediaFileUrl,
    audDuration: vast.vidDuration,
    audMimeType: vast.vidFileType,
    audSkippable: vast.vidSkippable,
    audSkipOffset: vast.vidSkipOffset,
  };
}
async function extractAudioFileMetadataFromBlob(blob: Blob) {
  const fileSize = formatBytes(blob.size);
  let audDuration = "Not Detected";
  let audMimeType = blob.type || "Not Detected";
  let audBitrate = "";
  let audSampleRate = "";
  let audChannels = "";
  try {
    const arrayBuffer = await blob.arrayBuffer();
    const AudioContextCtor = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextCtor) {
      const audioContext = new AudioContextCtor();
      const decoded = await audioContext.decodeAudioData(arrayBuffer.slice(0));
      audDuration = formatDuration(decoded.duration);
      audSampleRate = `${decoded.sampleRate} Hz`;
      audChannels = String(decoded.numberOfChannels || 0);
      const durationSeconds = Number(decoded.duration) || 0;
      const bitrateKbps = durationSeconds > 0 ? Math.max(1, Math.round((blob.size * 8) / durationSeconds / 1000)) : 0;
      audBitrate = bitrateKbps ? `${bitrateKbps} kbps` : "";
      if (typeof audioContext.close === "function") {
        void audioContext.close();
      }
    }
  } catch {
    // fall back to the available file metadata
  }
  return {
    audDuration,
    audMimeType,
    audBitrate,
    audSampleRate,
    audChannels,
    audFileSize: fileSize,
  };
}
function isLikelyVastXmlUrl(url: string) {
  const normalized = url.trim().toLowerCase();
  return normalized.includes("vast") || /\.xml(\?.*)?$/.test(normalized) || /[?&](output|type)=vast/.test(normalized);
}
function formatBytes(bytes: number) {
  if (!bytes) return "0 Bytes";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
function formatDuration(seconds: number) {
  if (!Number.isFinite(seconds)) return "Auto-detected";
  const wholeSeconds = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(wholeSeconds / 60);
  const remainingSeconds = wholeSeconds % 60;
  return [minutes, remainingSeconds].map((value) => String(value).padStart(2, "0")).join(":");
}
function stepState(index: number, active: number): StepState { if (index < active) return "done"; if (index === active) return "active"; return "pending"; }
function isSupportedImageFile(file: File | null) {
  if (!file) return false;
  const lowerName = file.name.toLowerCase();
  return [".png", ".jpg", ".jpeg", ".gif", ".webp"].some((ext) => lowerName.endsWith(ext)) || /^image\//.test(file.type);
}
function isValidDimension(value: string) {
  return /^[1-9]\d*$/.test(value.trim());
}
function isValidHttpUrl(value: string) {
  return /^(https?:\/\/)/i.test(value.trim());
}
function validateRequiredHttpUrl(value: string, requiredMessage: string) {
  const trimmed = value.trim();
  if (!trimmed) return requiredMessage;
  return isValidHttpUrl(trimmed) ? "" : "Invalid URL. Please enter a valid URL starting with http:// or https://.";
}
function validateOptionalHttpUrl(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return isValidHttpUrl(trimmed) ? "" : "Invalid URL. Please enter a valid URL starting with http:// or https://.";
}
function validateAdvertiserDomain(value: string, requiredMessage: string) {
  const trimmed = value.trim();
  if (!trimmed) return requiredMessage;
  return isValidHttpUrl(trimmed)
    ? "Advertiser Domain must not include http:// or https://."
    : "";
}
function validateVideoCompanionClickUrl(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "Companion Banner click-through URL is required.";
  return isValidHttpUrl(trimmed) ? "" : "Invalid URL. Please enter a valid URL starting with http:// or https://.";
}
function validateTrackerUrlValue(value: string) {
  const visibleValue = trackerVisibleValue(value).trim();
  if (!visibleValue) return "";
  return getTrackerMode(value) === "url" && !isValidHttpUrl(visibleValue)
    ? "Invalid URL. Please enter a valid URL starting with http:// or https://."
    : "";
}
function validateEventTrackerUrlValue(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return isValidHttpUrl(trimmed)
    ? ""
    : "Invalid URL. Please enter a valid URL starting with http:// or https://.";
}

export default function CreativeBuilderReplica({
  onBack,
  globalAdvertiser,
  advertiserOptions,
  onSaveCreative,
  onSaveDraftCreative,
  initialForm,
  initialAdvertiser,
  initialStep = 1,
  initialSeedKey,
  initialValidationStatus,
}: {
  onBack: () => void;
  globalAdvertiser: string;
  advertiserOptions: string[];
  onSaveCreative?: (row: any) => void;
  onSaveDraftCreative?: (row: any) => void;
  initialForm?: Partial<BuilderForm>;
  initialAdvertiser?: string;
  initialStep?: number;
  initialSeedKey?: string;
  initialValidationStatus?: "Not Validated" | "Validation Failed" | "Validation Passed";
}) {
  const isEditMode = Boolean(initialSeedKey && initialSeedKey !== "create");
  const [activeType, setActiveType] = useState<CreativeType>(() => (initialForm?.creativeType as CreativeType) ?? "Image");
  const [activeStep, setActiveStep] = useState(() => (isEditMode ? 1 : (initialStep ?? 0)));
  const [form, setForm] = useState<BuilderForm>(() => createInitialBuilderForm(initialForm));
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageFileLabel, setImageFileLabel] = useState(() => initialForm?.fileName ?? (initialForm?.previewUrl ? "Uploaded image" : ""));
  const [imageFileDimension, setImageFileDimension] = useState("");
  const [html5PreviewHtml, setHtml5PreviewHtml] = useState(() => initialForm?.previewUrl ?? "");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoFileLabel, setVideoFileLabel] = useState(() => initialForm?.fileName ?? "");
  const [videoPreviewUrl, setVideoPreviewUrl] = useState(() => initialForm?.previewUrl ?? "");
  const [videoFieldErrors, setVideoFieldErrors] = useState<VideoFieldErrors>({ advertiser: "", adomain: "", source: "", file: "", clickUrl: "", name: "", dimension: "", protocols: "", apiFrameworks: "", startDelay: "", linearity: "", skipAllowed: "", skipOffset: "", companionAttach: "", companionSize: "", companionWidth: "", companionHeight: "", companionImage: "", companionClickUrl: "" });
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioFileLabel, setAudioFileLabel] = useState(() => initialForm?.audFileName ?? initialForm?.fileName ?? "");
  const [audioPreviewUrl, setAudioPreviewUrl] = useState(() => initialForm?.previewUrl ?? "");
  const [audioFieldErrors, setAudioFieldErrors] = useState({
    advertiser: "",
    adomain: "",
    source: "",
    file: "",
    name: "",
    dimension: "",
    clickUrl: "",
    protocols: "",
    apiFrameworks: "",
    startDelay: "",
    linearity: "",
    skipAllowed: "",
    skipOffset: "",
    companionAttach: "",
    companionSize: "",
    companionWidth: "",
    companionHeight: "",
    companionImage: "",
    companionClickUrl: "",
  });
  const [nativeFieldErrors, setNativeFieldErrors] = useState({ advertiser: "", adomain: "", template: "", name: "", title: "", brand: "", clickUrl: "", asset: "" });
  const [imagePreviewUrl, setImagePreviewUrl] = useState(() => initialForm?.previewUrl ?? "");
  const [previewReady, setPreviewReady] = useState(Boolean(initialForm?.previewUrl));
  const [validationStatus, setValidationStatus] = useState<"Not Validated" | "Validation Failed" | "Validation Passed">(() => initialValidationStatus ?? "Not Validated");
  const [fieldErrors, setFieldErrors] = useState({ name: "", file: "", clickUrl: "", dimension: "", format: "", size: "", uploadDimension: "", advertiser: "", adomain: "" });
  const [html5FieldErrors, setHtml5FieldErrors] = useState({ advertiser: "", adomain: "", file: "", clickUrl: "" });
  const [html5AssetErrors, setHtml5AssetErrors] = useState<{ name: string; dimension: string; clickUrl: string }[]>([]);
  const [imageAssetErrors, setImageAssetErrors] = useState<{ name: string; clickUrl: string; dimension: string }[]>([]);
  const [jsTagAssetErrors, setJsTagAssetErrors] = useState<{ name: string; dimension: string; jsTag: string }[]>([]);
  const [trackerFieldErrors, setTrackerFieldErrors] = useState<TrackerSectionErrors>({
    common: {
      impTrackers: [],
      clickTrackers: [],
      viewabilityTags: [],
      measurementTagsByVendor: {},
    },
    assets: {
      trackers: {},
      measurement: {},
    },
    events: {},
  });
  const [fieldTouched, setFieldTouched] = useState({ name: false, clickUrl: false, dimension: false, width: false, height: false, altText: false });
  const [submitAttempted, setSubmitAttempted] = useState(Boolean(initialSeedKey && initialSeedKey !== "create"));
  const [selectedAdvertiser, setSelectedAdvertiser] = useState(() => initialAdvertiser ?? (globalAdvertiser !== "All advertisers" ? globalAdvertiser : ""));
  const { msg: toastMsg, visible: toastVisible, show: showToast } = useToast();
  const fieldErrorTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const previousActiveTypeRef = useRef(activeType);
  const showFieldErrors = useCallback((nextErrors: Partial<typeof fieldErrors>) => {
    setFieldErrors((current) => ({ ...current, ...nextErrors }));
    if (fieldErrorTimer.current) clearTimeout(fieldErrorTimer.current);
    fieldErrorTimer.current = setTimeout(() => {
      setFieldErrors({ name: "", file: "", clickUrl: "", dimension: "", format: "", size: "", uploadDimension: "", advertiser: "", adomain: "" });
      setFieldTouched({ name: false, clickUrl: false, dimension: false, width: false, height: false, altText: false });
      setSubmitAttempted(false);
    }, 8000);
  }, []);
  const showHtml5FieldErrors = useCallback((nextErrors: Partial<typeof html5FieldErrors>) => {
    setHtml5FieldErrors((current) => ({ ...current, ...nextErrors }));
    if (fieldErrorTimer.current) clearTimeout(fieldErrorTimer.current);
    fieldErrorTimer.current = setTimeout(() => {
      setHtml5FieldErrors({ advertiser: "", adomain: "", file: "", clickUrl: "" });
      setHtml5AssetErrors([]);
      setSubmitAttempted(false);
    }, 8000);
  }, []);
  const showVideoFieldErrors = useCallback((nextErrors: Partial<typeof videoFieldErrors>) => {
    setVideoFieldErrors((current) => ({ ...current, ...nextErrors }));
    if (fieldErrorTimer.current) clearTimeout(fieldErrorTimer.current);
    fieldErrorTimer.current = setTimeout(() => {
      setVideoFieldErrors({ advertiser: "", adomain: "", source: "", file: "", clickUrl: "", name: "", dimension: "", protocols: "", apiFrameworks: "", startDelay: "", linearity: "", skipAllowed: "", skipOffset: "", companionAttach: "", companionSize: "", companionWidth: "", companionHeight: "", companionImage: "", companionClickUrl: "" });
      setSubmitAttempted(false);
    }, 8000);
  }, []);
  const showAudioFieldErrors = useCallback((nextErrors: Partial<typeof audioFieldErrors>) => {
    setAudioFieldErrors((current) => ({ ...current, ...nextErrors }));
    if (fieldErrorTimer.current) clearTimeout(fieldErrorTimer.current);
    fieldErrorTimer.current = setTimeout(() => {
      setAudioFieldErrors({
        advertiser: "",
        adomain: "",
        source: "",
        file: "",
        name: "",
        dimension: "",
        clickUrl: "",
        protocols: "",
        apiFrameworks: "",
        startDelay: "",
        linearity: "",
        skipAllowed: "",
        skipOffset: "",
        companionAttach: "",
        companionSize: "",
        companionWidth: "",
        companionHeight: "",
        companionImage: "",
        companionClickUrl: "",
      });
      setSubmitAttempted(false);
    }, 8000);
  }, []);
  const clearFieldError = useCallback((key: keyof typeof fieldErrors) => {
    setFieldErrors((current) => ({ ...current, [key]: "" }));
  }, []);
  const clearVideoFieldError = useCallback((key: keyof typeof videoFieldErrors) => {
    setVideoFieldErrors((current) => ({ ...current, [key]: "" }));
  }, []);
  const clearHtml5FieldError = useCallback((key: keyof typeof html5FieldErrors) => {
    setHtml5FieldErrors((current) => ({ ...current, [key]: "" }));
  }, []);
  const clearNativeFieldError = useCallback((key: keyof typeof nativeFieldErrors) => {
    setNativeFieldErrors((current) => ({ ...current, [key]: "" }));
  }, []);
  const clearAudioFieldError = useCallback((key: keyof typeof audioFieldErrors) => {
    setAudioFieldErrors((current) => ({ ...current, [key]: "" }));
  }, []);
  const clearTrackerFieldErrors = useCallback(() => {
    setTrackerFieldErrors({
      common: {
        impTrackers: [],
        clickTrackers: [],
        viewabilityTags: [],
        measurementTagsByVendor: {},
      },
      assets: {
        trackers: {},
        measurement: {},
      },
      events: {},
    });
  }, []);
  const markTouched = useCallback((key: keyof typeof fieldTouched) => {
    setFieldTouched((current) => ({ ...current, [key]: true }));
  }, []);
  const set: SetFn = useCallback(<K extends keyof BuilderForm>(key: K, val: BuilderForm[K]) => { setForm((f) => ({ ...f, [key]: val })); }, []);
  const buildMeasurementTrackerMap = useCallback((current: BuilderForm) => Object.fromEntries((current.measurementVendors.length ? current.measurementVendors : ["Others"]).map((vendor) => [vendor, current.measurementTagsByVendor[vendor]?.map((row) => row.value) ?? [""]])) as Record<string, string[]>, []);
  const addImageAssets = useCallback((files: FileList | null) => {
    if (!files?.length) return;
    const uploadedFiles = isEditMode ? [files[0]] : Array.from(files);
    clearFieldError("file");
    uploadedFiles.forEach((file, index) => {
      const reader = new FileReader();
      reader.onload = () => {
        const previewUrl = typeof reader.result === "string" ? reader.result : "";
        const image = new Image();
        image.onload = () => {
          const dimension = `${image.naturalWidth} × ${image.naturalHeight}`;
          const existingAsset = isEditMode ? form.assets[0] : undefined;
          const expectedDimension = existingAsset?.dimension || form.imgDimension;
          if (isEditMode && expectedDimension && !dimensionsMatch(expectedDimension, dimension)) {
            showFieldErrors({ uploadDimension: EDIT_DIMENSION_MISMATCH_MESSAGE });
            return;
          }
          setImageFile(file);
          setImageFileLabel(file.name);
          setImageFileDimension(dimension);
          const nextAsset = {
            id: existingAsset?.id ?? (Date.now() + index),
            creativeName: isEditMode ? (existingAsset?.creativeName || form.imgName || file.name.replace(/\.[^.]+$/, "")) : file.name.replace(/\.[^.]+$/, ""),
            fileName: file.name,
            fileType: file.type,
            previewUrl,
            clickUrl: form.clickUrlPerAsset ? (existingAsset?.clickUrl || form.imgClickUrl) : form.imgClickUrl,
            dimension: isEditMode ? (existingAsset?.dimension || expectedDimension || dimension) : dimension,
            creativeTags: form.creativeTags,
            iabCategories: form.iabCategories,
            trackers: form.trackingPerAsset ? {
              impression: snapshotTrackerRows(form.impTrackers),
              click: snapshotTrackerRows(form.clickTrackers),
              viewability: snapshotTrackerRows(form.viewabilityTags),
            } : undefined,
            measurementTrackers: form.measurementTrackingPerAsset ? buildMeasurementTrackerMap(form) : undefined,
          };
          setForm((current) => {
            const nextAssets = isEditMode ? [nextAsset] : [...current.assets, nextAsset];
            const primaryAsset = nextAssets[0];
            if (primaryAsset) {
              setImageFileLabel(primaryAsset.fileName);
              setImagePreviewUrl(primaryAsset.previewUrl);
              setPreviewReady(true);
            }
            return {
              ...current,
              assets: nextAssets,
              fileName: primaryAsset?.fileName ?? current.fileName,
              fileType: primaryAsset?.fileType ?? current.fileType,
              previewUrl: primaryAsset?.previewUrl ?? current.previewUrl,
              ...(isEditMode ? {} : {
                imgName: file.name.replace(/\.[^.]+$/, ""),
                imgWidth: `${image.naturalWidth}`,
                imgHeight: `${image.naturalHeight}`,
                imgDimension: dimension,
              }),
            };
          });
          clearFieldError("uploadDimension");
        };
        image.src = previewUrl;
      };
      reader.readAsDataURL(file);
    });
  }, [buildMeasurementTrackerMap, clearFieldError, form.clickTrackers, form.clickUrlPerAsset, form.creativeTags, form.iabCategories, form.imgClickUrl, form.imgDimension, form.imgName, form.impTrackers, form.measurementTagsByVendor, form.measurementTrackingPerAsset, form.measurementVendors, form.trackingPerAsset, form.viewabilityTags, isEditMode, showFieldErrors]);
  const clearImageUploadSelection = useCallback(() => {
    setImageFile(null);
    setImageFileLabel("");
    setImageFileDimension("");
    setImagePreviewUrl("");
    setPreviewReady(false);
    setForm((current) => ({
      ...current,
      assets: isEditMode
        ? current.assets.map((asset) => ({
            ...asset,
            fileName: "",
            fileType: "",
            previewUrl: "",
          }))
        : [],
      fileName: "",
      fileType: "",
      previewUrl: "",
    }));
  }, [isEditMode]);
  const updateImageAsset = useCallback((index: number, next: Partial<CreativeAssetRow>) => {
    setForm((current) => {
      const assets = current.assets.map((asset, assetIndex) => assetIndex === index ? { ...asset, ...next } : asset);
      return { ...current, assets };
    });
  }, []);
  const removeImageAsset = useCallback((index: number) => {
    setForm((current) => ({ ...current, assets: current.assets.filter((_, assetIndex) => assetIndex !== index) }));
    setImageAssetErrors((current) => current.filter((_, assetIndex) => assetIndex !== index));
  }, []);
  const addJsTagAsset = useCallback(() => {
    setForm((current) => {
      const nextAsset = createBlankJsAsset(current.assets.length, {
        creativeTags: current.brandSafetyEnabled ? "" : current.creativeTags,
        iabCategories: current.brandSafetyEnabled ? [] : current.iabCategories,
      });
      return { ...current, assets: [...current.assets, nextAsset] };
    });
    setJsTagAssetErrors((current) => [...current, { name: "", dimension: "", jsTag: "" }]);
  }, []);
  const updateJsTagAsset = useCallback((index: number, next: Partial<CreativeAssetRow>) => {
    setForm((current) => {
      const assets = current.assets.map((asset, assetIndex) => assetIndex === index ? { ...asset, ...next } : asset);
      return { ...current, assets };
    });
    setJsTagAssetErrors((current) => current.map((errors, assetIndex) => assetIndex === index ? { ...errors, name: "", dimension: "", jsTag: "" } : errors));
  }, []);
  const removeJsTagAsset = useCallback((index: number) => {
    setForm((current) => ({ ...current, assets: current.assets.filter((_, assetIndex) => assetIndex !== index) }));
    setJsTagAssetErrors((current) => current.filter((_, assetIndex) => assetIndex !== index));
  }, []);
  const updateAssetTrackers = useCallback((index: number, next: Partial<CreativeTrackerRows>) => {
    setForm((current) => ({
      ...current,
      assets: current.assets.map((asset, assetIndex) => assetIndex === index
        ? { ...asset, trackers: { impression: next.impression ?? asset.trackers?.impression ?? current.impTrackers.map((row) => row.value), click: next.click ?? asset.trackers?.click ?? current.clickTrackers.map((row) => row.value), viewability: next.viewability ?? asset.trackers?.viewability ?? current.viewabilityTags.map((row) => row.value) } }
        : asset),
    }));
  }, []);
  const updateAssetMeasurementTrackers = useCallback((index: number, next: Partial<Record<string, string[]>>) => {
    setForm((current) => ({
      ...current,
      assets: current.assets.map((asset, assetIndex) => assetIndex === index
        ? { ...asset, measurementTrackers: { ...(asset.measurementTrackers ?? {}), ...(Object.fromEntries(Object.entries(next).map(([vendor, rows]) => [vendor, rows ?? []])) as Record<string, string[]>) } }
        : asset),
    }));
  }, []);
  const toggleBrandSafetyMode = useCallback((enabled: boolean) => {
    setForm((current) => ({ ...current, brandSafetyEnabled: enabled }));
  }, []);
  const updateBrandSafetyBatch = useCallback((next: Partial<Pick<BuilderForm, "creativeTags" | "iabCategories">>) => {
    setForm((current) => ({ ...current, ...next, assets: current.assets.map((asset) => ({ ...asset, creativeTags: next.creativeTags ?? asset.creativeTags, iabCategories: next.iabCategories ?? asset.iabCategories })) }));
  }, []);
  const toggleTrackingPerAsset = useCallback((enabled: boolean) => {
    setForm((current) => ({
      ...current,
      trackingPerAsset: enabled,
      assets: enabled
        ? current.assets.map((asset) => ({
            ...asset,
            trackers: asset.trackers ?? {
              impression: current.impTrackers.map((row) => row.value),
              click: current.clickTrackers.map((row) => row.value),
              viewability: current.viewabilityTags.map((row) => row.value),
            },
          }))
        : current.assets,
    }));
  }, []);
  const toggleMeasurementTrackingPerAsset = useCallback((enabled: boolean) => {
    setForm((current) => ({
      ...current,
      measurementTrackingPerAsset: enabled,
      assets: enabled
        ? current.assets.map((asset) => ({
            ...asset,
            measurementTrackers: asset.measurementTrackers ?? buildMeasurementTrackerMap(current),
          }))
        : current.assets,
    }));
  }, [buildMeasurementTrackerMap]);
  const toggleClickUrlPerAsset = useCallback((enabled: boolean) => {
    setForm((current) => ({
      ...current,
      clickUrlPerAsset: enabled,
      assets: enabled
        ? current.assets.map((asset) => ({ ...asset, clickUrl: asset.clickUrl || current.imgClickUrl || current.h5ClickUrl }))
        : current.assets.map((asset) => ({ ...asset, clickUrl: current.imgClickUrl || current.h5ClickUrl || asset.clickUrl })),
    }));
  }, []);
  const updateCommonClickUrl = useCallback((value: string) => {
    setForm((current) => ({
      ...current,
      imgClickUrl: value,
      h5ClickUrl: value,
      assets: current.clickUrlPerAsset ? current.assets.map((asset) => ({ ...asset, clickUrl: asset.clickUrl || value })) : current.assets.map((asset) => ({ ...asset, clickUrl: value })),
    }));
  }, []);
  const imageFilePresent = Boolean(imageFile || imageFileLabel || form.assets.some((asset) => asset.fileName.trim()));
  const html5FilePresent = Boolean(form.assets.some((asset) => asset.fileName.trim()) || html5PreviewHtml || form.fileName);
  const videoFilePresent = Boolean(videoFile || videoFileLabel || form.vidFileName || form.previewUrl);
  const audioFilePresent = Boolean(audioFile || audioFileLabel || form.audFileName || form.previewUrl);
  const imageFileSizeValid = Boolean(imageFile ? imageFile.size <= 10 * 1024 * 1024 : imageFilePresent);
  const imageFileFormatValid = Boolean(imageFile ? isSupportedImageFile(imageFile) : imageFilePresent);
  const imageValidation = activeType === "Image" && Boolean(
    form.assets.length &&
    form.assets.every((asset) => {
      const effectiveClickUrl = form.clickUrlPerAsset ? asset.clickUrl.trim() : form.imgClickUrl.trim();
      return asset.creativeName.trim() && asset.fileName.trim() && effectiveClickUrl && isValidHttpUrl(effectiveClickUrl) && asset.dimension.trim();
    }) &&
    imageFileFormatValid &&
    imageFileSizeValid &&
    (globalAdvertiser !== "All advertisers" || Boolean(selectedAdvertiser.trim()))
  );
  const imageValidationChecks = [
    { label: "Creative Name entered", ok: Boolean(form.imgName.trim()) },
    { label: "Creative file uploaded", ok: Boolean(imageFilePresent) },
    { label: "Click-through URL added", ok: Boolean(form.imgClickUrl.trim()) },
    { label: "Click-through URL starts with HTTP/HTTPS", ok: Boolean(!form.imgClickUrl.trim() || isValidHttpUrl(form.imgClickUrl)) },
    { label: "Width & Height available", ok: Boolean(isValidDimension(form.imgWidth) && isValidDimension(form.imgHeight)) },
    { label: "File size within limit", ok: Boolean(imageFilePresent && imageFileSizeValid) },
    { label: "Supported format (PNG/JPG/GIF/WebP)", ok: Boolean(imageFilePresent && imageFileFormatValid) },
  ];
  const handleImagePick = useCallback((file: File | null) => {
    if (!file) {
      setImageFile(null);
      setImageFileLabel("");
      setImageFileDimension("");
      setImagePreviewUrl("");
      setPreviewReady(false);
      clearFieldError("uploadDimension");
      clearFieldError("file");
      clearFieldError("format");
      clearFieldError("size");
      return;
    }
    if (!isSupportedImageFile(file)) {
      setImageFile(null);
      setImageFileLabel("");
      setImageFileDimension("");
      setImagePreviewUrl("");
      setPreviewReady(false);
      showFieldErrors({ uploadDimension: "Unsupported image format. Please upload PNG, JPG, GIF, or WebP." });
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        const previewDataUrl = reader.result;
        setImagePreviewUrl(previewDataUrl);
        setPreviewReady(true);
        setForm((current) => ({ ...current, previewUrl: previewDataUrl }));
      }
    };
    reader.readAsDataURL(file);
    const nextImage = new Image();
    nextImage.onload = () => {
      const fileDimension = `${nextImage.naturalWidth}x${nextImage.naturalHeight}`;
      setImageFile(file);
      setImageFileLabel(file.name);
      setImageFileDimension(fileDimension);
      clearFieldError("file");
      clearFieldError("format");
      clearFieldError("size");
      setForm((current) => ({
        ...current,
        imgName: file.name.replace(/\.[^.]+$/, ""),
        imgWidth: `${nextImage.naturalWidth}`,
        imgHeight: `${nextImage.naturalHeight}`,
        imgDimension: fileDimension,
      }));
      clearFieldError("uploadDimension");
    };
    nextImage.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      setImageFile(null);
      setImageFileLabel("");
      setImageFileDimension("");
      setImagePreviewUrl("");
      setPreviewReady(false);
      showFieldErrors({ uploadDimension: "Unable to read the selected image." });
    };
    nextImage.src = objectUrl;
  }, [clearFieldError, form.imgDimension, showFieldErrors]);
  const handleHtml5Pick = useCallback((files: FileList | null) => {
    if (!files?.length) {
      setForm((current) => ({
        ...current,
        assets: isEditMode
          ? current.assets.map((asset) => ({
              ...asset,
              fileName: "",
              fileType: "",
              previewUrl: "",
            }))
          : [],
        fileName: "",
        fileType: "",
        previewUrl: "",
      }));
      setHtml5PreviewHtml("");
      return;
    }
    const uploadedFiles = isEditMode ? [files[0]] : Array.from(files);
    showHtml5FieldErrors({ file: "" });
    uploadedFiles.forEach((file, index) => {
      void (async () => {
        try {
          const zip = await JSZip.loadAsync(file);
          const htmlEntry = zip.file(/(^|\/)index\.html$/i)[0] ?? zip.file(/\.html?$/i)[0];
          const htmlSource = htmlEntry ? await htmlEntry.async("text") : "";
          const fallbackHtml = `<div style="font-family: ${getComputedStyle(document.documentElement).getPropertyValue("--font") || "sans-serif"}; padding: 20px; color: #6578a0;">No index.html found in the uploaded ZIP.</div>`;
          const assetEntries = Object.values(zip.files).filter((entry) => !entry.dir && !/\.(html?|xml|txt)$/i.test(entry.name));
          const objectUrls = new Map<string, string>();
          await Promise.all(assetEntries.map(async (entry) => {
            const blob = await entry.async("blob");
            objectUrls.set(entry.name.replace(/^\.\//, ""), URL.createObjectURL(blob));
            const shortName = entry.name.split("/").pop() ?? entry.name;
            objectUrls.set(shortName, objectUrls.get(entry.name.replace(/^\.\//, "")) || "");
          }));
          let nextHtml = htmlSource || fallbackHtml;
          if (htmlSource) {
            objectUrls.forEach((blobUrl, path) => {
              if (!blobUrl) return;
              const escaped = path.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
              nextHtml = nextHtml.replace(new RegExp(`(src|href)=["']([^"']*${escaped})["']`, "gi"), (_m, attr) => `${attr}="${blobUrl}"`);
              nextHtml = nextHtml.replace(new RegExp(`url\\((['"]?)([^'")]*${escaped})\\1\\)`, "gi"), `url("${blobUrl}")`);
            });
            const baseHref = `<base href="file://${encodeURIComponent(file.name)}">`;
            nextHtml = nextHtml.includes("<head>") ? nextHtml.replace("<head>", `<head>${baseHref}`) : `${baseHref}${nextHtml}`;
          }
          const previewUrl = nextHtml;
          const existingAsset = isEditMode ? form.assets[0] : undefined;
          const nextAsset: CreativeAssetRow = {
            id: existingAsset?.id ?? (Date.now() + index),
            creativeName: isEditMode ? (existingAsset?.creativeName || form.h5Name || file.name.replace(/\.[^.]+$/, "")) : file.name.replace(/\.[^.]+$/, ""),
            fileName: file.name,
            fileType: file.type,
            previewUrl,
            clickUrl: form.h5ClickUrl,
            dimension: isEditMode ? (existingAsset?.dimension || form.h5Dimension) : form.h5Dimension,
            creativeTags: form.creativeTags,
            iabCategories: form.iabCategories,
            trackers: form.trackingPerAsset ? {
              impression: snapshotTrackerRows(form.impTrackers),
              click: snapshotTrackerRows(form.clickTrackers),
              viewability: snapshotTrackerRows(form.viewabilityTags),
            } : undefined,
            measurementTrackers: form.measurementTrackingPerAsset ? {
              impression: snapshotTrackerRows(form.measurementTags),
              click: [],
              viewability: [],
            } : undefined,
            backupFileName: form.backupFileName,
            backupPreviewUrl: form.backupPreviewUrl || "",
          };
          setForm((current) => {
            const nextAssets = isEditMode ? [nextAsset] : [...current.assets, nextAsset];
            const primaryAsset = nextAssets[0];
            if (primaryAsset) {
              setHtml5PreviewHtml(primaryAsset.previewUrl);
              setActiveType("HTML5");
            }
            return {
              ...current,
              assets: nextAssets,
              fileName: primaryAsset?.fileName ?? current.fileName,
              fileType: primaryAsset?.fileType ?? current.fileType,
              previewUrl: primaryAsset?.previewUrl ?? current.previewUrl,
              h5Name: isEditMode ? (existingAsset?.creativeName ?? current.h5Name) : (primaryAsset?.creativeName ?? current.h5Name),
              h5Dimension: isEditMode ? (existingAsset?.dimension ?? current.h5Dimension) : (primaryAsset?.dimension ?? current.h5Dimension),
              h5ClickUrl: primaryAsset?.clickUrl ?? current.h5ClickUrl,
            };
          });
        } catch {
          setHtml5PreviewHtml(`<div style="font-family: ${getComputedStyle(document.documentElement).getPropertyValue("--font") || "sans-serif"}; padding: 20px; color: #6578a0;">Unable to preview the uploaded ZIP.</div>`);
        }
      })();
    });
  }, [form.clickTrackers, form.clickUrlPerAsset, form.creativeTags, form.h5ClickUrl, form.h5Dimension, form.iabCategories, form.impTrackers, form.trackingPerAsset, form.viewabilityTags, showHtml5FieldErrors, isEditMode]);
  const clearHtml5UploadSelection = useCallback(() => {
    setHtml5PreviewHtml("");
    setForm((current) => ({
      ...current,
      assets: isEditMode
        ? current.assets.map((asset) => ({
            ...asset,
            fileName: "",
            fileType: "",
            previewUrl: "",
          }))
        : [],
      fileName: "",
      fileType: "",
      previewUrl: "",
    }));
  }, [isEditMode]);
  const handleVideoPick = useCallback((file: File | null) => {
    if (!file) {
      setVideoFile(null);
      setVideoFileLabel("");
      setVideoPreviewUrl("");
      clearVideoFieldError("file");
      clearVideoFieldError("name");
      clearVideoFieldError("dimension");
      setForm((current) => ({
        ...current,
        vidFileName: "",
        vidFileType: "",
        vidMimeType: "",
        previewUrl: "",
      }));
      return;
    }
    const baseName = file.name.replace(/\.[^.]+$/, "");
    clearVideoFieldError("file");
    clearVideoFieldError("name");
    clearVideoFieldError("dimension");
    const previewReader = new FileReader();
    previewReader.onload = () => {
      const previewDataUrl = typeof previewReader.result === "string" ? previewReader.result : "";
      const objectUrl = URL.createObjectURL(file);
      const hiddenVideo = document.createElement("video");
      hiddenVideo.preload = "metadata";
      hiddenVideo.src = objectUrl;
      hiddenVideo.onloadedmetadata = () => {
        const width = hiddenVideo.videoWidth || 640;
        const height = hiddenVideo.videoHeight || 360;
        const divisor = width && height ? (function gcd(a: number, b: number): number { return b === 0 ? a : gcd(b, a % b); })(width, height) : 1;
        const aspectRatio = divisor ? `${width / divisor}:${height / divisor}` : "Auto-detected";
        const dimension = `${width} × ${height}`;
        const durationSeconds = Number(hiddenVideo.duration) || 0;
        const bitrateKbps = durationSeconds > 0 ? Math.max(1, Math.round((file.size * 8) / durationSeconds / 1000)) : 0;
        const expectedDimension = form.vidResolution.trim();
        if (isEditMode && expectedDimension && !dimensionsMatch(expectedDimension, dimension)) {
          showVideoFieldErrors({ dimension: EDIT_DIMENSION_MISMATCH_MESSAGE });
          URL.revokeObjectURL(objectUrl);
          return;
        }
        setVideoFile(file);
        setVideoFileLabel(file.name);
        setVideoPreviewUrl(previewDataUrl);
        setForm((current) => ({
          ...current,
          vidFileName: file.name,
          vidFileType: file.type,
          vidMimeType: file.type || "video/mp4",
          vidFileSize: formatBytes(file.size),
          vidSource: "file",
          vidDuration: formatDuration(hiddenVideo.duration),
          vidAspectRatio: aspectRatio,
          ...(isEditMode
            ? {
                vidResolution: current.vidResolution || dimension,
                vidName: current.vidName || baseName,
              }
            : {
                vidName: baseName,
                vidResolution: dimension,
              }),
          vidBitrate: bitrateKbps ? `${bitrateKbps} kbps` : "",
          previewUrl: previewDataUrl,
        }));
        URL.revokeObjectURL(objectUrl);
      };
      hiddenVideo.onerror = () => {
        URL.revokeObjectURL(objectUrl);
      };
    };
    previewReader.readAsDataURL(file);
  }, [clearVideoFieldError, form.vidName, form.vidResolution, isEditMode, showVideoFieldErrors]);
  const handleAudioPick = useCallback((file: File | null) => {
    if (!file) {
      setAudioFile(null);
      setAudioFileLabel("");
      setAudioPreviewUrl("");
      clearAudioFieldError("file");
      setForm((current) => ({
        ...current,
        audProtocol: "",
        audApiFrameworks: "",
        audVastProtocols: "",
        audFileName: "",
        audFileType: "",
        audFileSize: "",
        audDuration: "",
        audMimeType: "",
        audBitrate: "",
        audSampleRate: "",
        audChannels: "",
        audStartDelay: "",
        audStartDelaySeconds: "",
        audLinearity: "",
        audSkipAllowed: "0",
        audSkippable: "No",
        audSkipOffset: "",
        audCompanionAttach: "No",
        audCompanionSize: "",
        audCompanionWidth: "",
        audCompanionHeight: "",
        audCompanionImageName: "",
        audCompanionClickUrl: "",
        previewUrl: "",
        assets: [],
      }));
      return;
    }
    clearAudioFieldError("file");
    let previewDataUrl = "";
    const previewReader = new FileReader();
    previewReader.onload = () => {
      if (typeof previewReader.result === "string") {
        previewDataUrl = previewReader.result;
      }
    };
    previewReader.readAsDataURL(file);
    const objectUrl = URL.createObjectURL(file);
    const audio = document.createElement("audio");
    audio.preload = "metadata";
    audio.src = objectUrl;
    audio.onloadedmetadata = () => {
      void extractAudioFileMetadataFromBlob(file).then((meta) => {
        setForm((current) => {
          const existingAsset = isEditMode ? current.assets[0] : undefined;
          const nextName = isEditMode ? (existingAsset?.creativeName || current.audName || file.name.replace(/\.[^.]+$/, "")) : file.name.replace(/\.[^.]+$/, "");
          const nextAsset: CreativeAssetRow = {
            id: existingAsset?.id ?? Date.now(),
            creativeName: nextName,
            fileName: file.name,
            fileType: file.type || "audio/*",
            previewUrl: previewDataUrl || objectUrl,
            clickUrl: current.audClickUrl,
            dimension: "",
            creativeTags: current.creativeTags,
            iabCategories: current.iabCategories,
            trackers: current.trackingPerAsset ? {
              impression: snapshotTrackerRows(current.impTrackers),
              click: snapshotTrackerRows(current.clickTrackers),
              viewability: snapshotTrackerRows(current.viewabilityTags),
            } : undefined,
            measurementTrackers: current.measurementTrackingPerAsset ? buildMeasurementTrackerMap(current) : undefined,
          };
          return {
            ...current,
            audProtocol: "",
            audApiFrameworks: "",
            audVastProtocols: "",
            audDuration: meta.audDuration || formatDuration(audio.duration),
            audMimeType: meta.audMimeType || (file.type || "Not Detected"),
            audBitrate: meta.audBitrate,
            audSampleRate: meta.audSampleRate,
            audChannels: meta.audChannels,
            audSkippable: "No",
            audSkipOffset: "",
            audResolution: "",
            audAspectRatio: "",
            audStartDelay: "",
            audStartDelaySeconds: "",
            audLinearity: "",
            audSkipAllowed: "0",
            audCompanionAttach: "No",
            audCompanionSize: "",
            audCompanionWidth: "",
            audCompanionHeight: "",
            audCompanionImageName: "",
            audCompanionClickUrl: "",
            audFileName: file.name,
            audFileType: file.type || "audio/*",
            audFileSize: meta.audFileSize || formatBytes(file.size),
            previewUrl: previewDataUrl || objectUrl,
            assets: [nextAsset],
            audName: isEditMode ? (existingAsset?.creativeName || current.audName || file.name.replace(/\.[^.]+$/, "")) : (current.audName || file.name.replace(/\.[^.]+$/, "")),
          };
        });
      });
      setAudioFile(file);
      setAudioFileLabel(file.name);
      setAudioPreviewUrl(previewDataUrl || objectUrl);
      setForm((current) => ({
        ...current,
        previewUrl: previewDataUrl || objectUrl,
        assets: current.assets.map((asset, index) => (index === 0 ? { ...asset, previewUrl: previewDataUrl || objectUrl } : asset)),
      }));
    };
    audio.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      showAudioFieldErrors({ file: "Unable to read the selected audio file." });
    };
  }, [buildMeasurementTrackerMap, clearAudioFieldError, form.audName, isEditMode, showAudioFieldErrors]);
  useEffect(() => () => { if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl); if (fieldErrorTimer.current) clearTimeout(fieldErrorTimer.current); }, [imagePreviewUrl]);
  useEffect(() => {
    if (globalAdvertiser !== "All advertisers") {
      setSelectedAdvertiser(globalAdvertiser);
    } else if (!selectedAdvertiser || selectedAdvertiser === globalAdvertiser) {
      setSelectedAdvertiser("");
    }
  }, [globalAdvertiser, selectedAdvertiser]);
  useEffect(() => {
    const previousType = previousActiveTypeRef.current;
    if (previousType === activeType) return;
    previousActiveTypeRef.current = activeType;
    if (isEditMode) return;
    setActiveStep(1);
    setForm(createInitialBuilderForm({ creativeType: activeType }));
    setSelectedAdvertiser(initialAdvertiser ?? (globalAdvertiser !== "All advertisers" ? globalAdvertiser : ""));
    setImageFile(null);
    setImageFileLabel("");
    setImageFileDimension("");
    setHtml5PreviewHtml("");
    setVideoFile(null);
    setVideoFileLabel("");
    setVideoPreviewUrl("");
    setAudioFile(null);
    setAudioFileLabel("");
    setAudioPreviewUrl("");
    setValidationStatus("Not Validated");
    setPreviewReady(false);
    setFieldErrors({ name: "", file: "", clickUrl: "", dimension: "", format: "", size: "", uploadDimension: "", advertiser: "", adomain: "" });
    setHtml5FieldErrors({ advertiser: "", adomain: "", file: "", clickUrl: "" });
    setHtml5AssetErrors([]);
    setImageAssetErrors([]);
    setJsTagAssetErrors([]);
    setVideoFieldErrors({ advertiser: "", adomain: "", source: "", file: "", clickUrl: "", name: "", dimension: "", protocols: "", apiFrameworks: "", startDelay: "", linearity: "", skipAllowed: "", skipOffset: "", companionAttach: "", companionSize: "", companionWidth: "", companionHeight: "", companionImage: "", companionClickUrl: "" });
    setAudioFieldErrors({
      advertiser: "",
      adomain: "",
      source: "",
      file: "",
      name: "",
      dimension: "",
      clickUrl: "",
      protocols: !form.audVastProtocols.trim() ? "Required Audio Protocols is required." : "",
      apiFrameworks: "",
      startDelay: "",
      linearity: "",
      skipAllowed: "",
      skipOffset: "",
      companionAttach: "",
      companionSize: "",
      companionWidth: "",
      companionHeight: "",
      companionImage: "",
      companionClickUrl: "",
    });
    setNativeFieldErrors({ advertiser: "", adomain: "", template: "", name: "", title: "", brand: "", clickUrl: "", asset: "" });
    setSubmitAttempted(false);
  }, [activeType, globalAdvertiser, initialAdvertiser, isEditMode]);
  useEffect(() => {
    if (globalAdvertiser !== "All advertisers" || selectedAdvertiser.trim()) {
      clearVideoFieldError("advertiser");
    }
  }, [clearVideoFieldError, globalAdvertiser, selectedAdvertiser]);
  useEffect(() => {
    if (globalAdvertiser !== "All advertisers" || selectedAdvertiser.trim()) {
      setNativeFieldErrors({ advertiser: "", adomain: "", template: "", name: "", title: "", brand: "", clickUrl: "", asset: "" });
    }
  }, [globalAdvertiser, selectedAdvertiser]);
  useEffect(() => {
    if (activeType !== "Audio") return;
    if (globalAdvertiser !== "All advertisers" || selectedAdvertiser.trim()) {
      clearAudioFieldError("advertiser");
    }
    if (form.audSource) clearAudioFieldError("source");
    if (form.audSource === "file" ? Boolean(audioFile || form.audFileName) : form.audSource === "url" ? Boolean(form.audVastUrl.trim()) : form.audSource === "xml" ? Boolean(form.audVastXml.trim() || form.audFileName) : false) {
      clearAudioFieldError("file");
    }
    if (form.audClickUrl.trim()) clearAudioFieldError("clickUrl");
  }, [activeType, audioFile, clearAudioFieldError, form.audClickUrl, form.audFileName, form.audSource, form.audVastUrl, form.audVastXml, globalAdvertiser, selectedAdvertiser]);
  useEffect(() => {
    if (isEditMode && initialForm?.creativeType) {
      setActiveType(initialForm.creativeType as CreativeType);
    }
  }, [initialForm?.creativeType, isEditMode]);
  useEffect(() => {
    if (activeType !== "HTML5") return;
    if (!html5PreviewHtml && form.previewUrl) {
      setHtml5PreviewHtml(form.previewUrl);
    }
  }, [activeType, form.previewUrl, html5PreviewHtml]);
  useEffect(() => {
    if (!isEditMode || activeType !== "Video") return;
    if (videoPreviewUrl || form.previewUrl) return;
    const storedPreview = readStoredCreativePreview(initialForm?.fileName || form.vidFileName);
    if (storedPreview) {
      setVideoPreviewUrl(storedPreview);
      setForm((current) => (current.previewUrl ? current : { ...current, previewUrl: storedPreview }));
    }
  }, [activeType, form.previewUrl, form.vidFileName, initialForm?.fileName, isEditMode, videoPreviewUrl]);
  useEffect(() => {
    if (activeType !== "JS Tag") return;
    if (!form.assets.length) {
      setForm((current) => ({ ...current, assets: [createBlankJsAsset(0, { creativeTags: current.creativeTags, iabCategories: current.iabCategories })] }));
      setJsTagAssetErrors([{ name: "", dimension: "", jsTag: "" }]);
    }
  }, [activeType, form.assets.length, form.creativeTags, form.iabCategories]);
  useEffect(() => {
    if (activeType !== "Image") return;
    if (form.imgName.trim()) clearFieldError("name");
    if (form.imgClickUrl.trim() && isValidHttpUrl(form.imgClickUrl)) clearFieldError("clickUrl");
    if (form.imgDimension.trim() && form.imgWidth.trim() && form.imgHeight.trim()) clearFieldError("dimension");
    if (selectedAdvertiser.trim() || globalAdvertiser !== "All advertisers") clearFieldError("advertiser");
  }, [activeType, clearFieldError, form.imgClickUrl, form.imgDimension, form.imgHeight, form.imgName, form.imgWidth, globalAdvertiser, selectedAdvertiser]);
  useEffect(() => {
    if (activeType !== "HTML5") return;
    if (form.assets.length && form.assets.every((asset) => asset.creativeName.trim())) setHtml5AssetErrors((current) => current.map((err) => ({ ...err, name: "" })));
    if (form.assets.length && form.assets.every((asset) => asset.dimension.trim())) setHtml5AssetErrors((current) => current.map((err) => ({ ...err, dimension: "" })));
    if (form.assets.length && form.assets.every((asset) => !asset.clickUrl.trim() || isValidHttpUrl(asset.clickUrl))) setHtml5AssetErrors((current) => current.map((err) => ({ ...err, clickUrl: "" })));
    if (globalAdvertiser !== "All advertisers" || selectedAdvertiser.trim()) setHtml5FieldErrors((current) => ({ ...current, advertiser: "" }));
    if (html5FilePresent) setHtml5FieldErrors((current) => ({ ...current, file: "" }));
    if (!form.clickUrlPerAsset && (!form.h5ClickUrl.trim() || isValidHttpUrl(form.h5ClickUrl))) setHtml5FieldErrors((current) => ({ ...current, clickUrl: "" }));
  }, [activeType, form.assets, form.clickUrlPerAsset, form.h5ClickUrl, globalAdvertiser, html5FilePresent, selectedAdvertiser]);
  useEffect(() => {
    if (activeType !== "JS Tag") return;
    if (form.assets.length && form.assets.every((asset) => asset.creativeName.trim())) setJsTagAssetErrors((current) => current.map((err) => ({ ...err, name: "" })));
    if (form.assets.length && form.assets.every((asset) => asset.dimension.trim())) setJsTagAssetErrors((current) => current.map((err) => ({ ...err, dimension: "" })));
    if (form.assets.length && form.assets.every((asset) => asset.jsTag?.trim())) setJsTagAssetErrors((current) => current.map((err) => ({ ...err, jsTag: "" })));
  }, [activeType, form.assets]);
  useEffect(() => {
    if (activeType !== "Native") return;
    setNativeFieldErrors((current) => ({
      ...current,
      advertiser: globalAdvertiser !== "All advertisers" || selectedAdvertiser.trim() ? "" : current.advertiser,
      template: form.natTemplate.trim() ? "" : current.template,
      name: form.natName.trim() ? "" : current.name,
      title: form.natTitle.trim() ? "" : current.title,
      brand: form.natBrand.trim() ? "" : current.brand,
      clickUrl: !form.natClickUrl.trim() || isValidHttpUrl(form.natClickUrl) ? "" : current.clickUrl,
      asset: form.natTemplate === "Custom"
        ? ""
        : form.natTemplate === "Native Video"
          ? (form.natVideoUrl.trim() ? "" : current.asset)
          : form.natTemplate === "App Install"
            ? (form.natIconImageName.trim() ? "" : current.asset)
            : (form.natMainImageName.trim() ? "" : current.asset),
    }));
  }, [activeType, form.natBrand, form.natClickUrl, form.natName, form.natTemplate, form.natTitle, globalAdvertiser, selectedAdvertiser]);
  useEffect(() => {
    if (activeType !== "HTML5") return;
    const html5Ready = Boolean(form.assets.length && html5FilePresent && form.assets.every((asset) => asset.creativeName.trim() && asset.dimension.trim() && asset.clickUrl.trim() && isValidHttpUrl(asset.clickUrl)) && (globalAdvertiser !== "All advertisers" || Boolean(selectedAdvertiser.trim())));
    if (submitAttempted || validationStatus !== "Not Validated") {
      setValidationStatus(html5Ready ? "Validation Passed" : "Validation Failed");
    }
  }, [activeType, form.assets, globalAdvertiser, html5FilePresent, selectedAdvertiser, submitAttempted, validationStatus]);
  useEffect(() => {
    if (activeType !== "JS Tag") return;
    const jsTagReady = Boolean(form.assets.length && form.assets.every((asset) => asset.creativeName.trim() && asset.dimension.trim() && asset.jsTag?.trim()) && (globalAdvertiser !== "All advertisers" || Boolean(selectedAdvertiser.trim())));
    if (submitAttempted || validationStatus !== "Not Validated") {
      setValidationStatus(jsTagReady ? "Validation Passed" : "Validation Failed");
    }
  }, [activeType, form.assets, globalAdvertiser, selectedAdvertiser, submitAttempted, validationStatus]);
  const railTitle: Record<CreativeType, string> = { Image: "Image Creative Setup", Native: "Native Creative Setup", HTML5: "HTML5 Creative Setup", "JS Tag": "JS Tag Creative Setup", Video: "Video Creative Setup", Audio: "Audio Creative Setup", "Category Based": "Category Based Creative Setup" };
  const railSub: Record<CreativeType, string> = { Image: "Configure image upload, click-through URL, dimensions and tracking.", Native: "Configure required fields for Native creative type.", HTML5: "Configure required fields for HTML5 creative type.", "JS Tag": "Configure required fields for JS Tag creative type.", Video: "Configure required fields for Video creative type.", Audio: "Configure required fields for Audio creative type.", "Category Based": "Configure required fields for Category Based creative type." };
  const audioCompanionReady = form.audSource !== "file" || form.audCompanionAttach !== "Yes" || Boolean(
    form.audCompanionSize
    && (form.audCompanionSize === "Custom" ? (form.audCompanionWidth.trim() && form.audCompanionHeight.trim()) : true)
    && form.audCompanionImageName.trim()
    && form.audCompanionClickUrl.trim()
    && isValidHttpUrl(form.audCompanionClickUrl),
  );
  const setupComplete = activeType === "Image"
      ? Boolean(form.assets.length && form.assets.every((asset) => asset.creativeName.trim() && asset.fileName.trim() && asset.clickUrl.trim() && isValidHttpUrl(asset.clickUrl) && asset.dimension.trim()) && imageFileFormatValid && imageFileSizeValid && (globalAdvertiser !== "All advertisers" || Boolean(selectedAdvertiser.trim())))
    : activeType === "Native"
      ? Boolean(globalAdvertiser !== "All advertisers" || Boolean(selectedAdvertiser.trim()))
    : activeType === "HTML5"
      ? Boolean(form.assets.length && html5FilePresent && form.assets.every((asset) => asset.creativeName.trim() && asset.dimension.trim() && asset.clickUrl.trim() && isValidHttpUrl(asset.clickUrl)) && (globalAdvertiser !== "All advertisers" || Boolean(selectedAdvertiser.trim())))
        : activeType === "JS Tag"
        ? Boolean(form.assets.length && form.assets.every((asset) => asset.creativeName.trim() && asset.dimension.trim() && asset.jsTag?.trim()) && (globalAdvertiser !== "All advertisers" || Boolean(selectedAdvertiser.trim())))
        : activeType === "Audio"
        ? Boolean(
            audioFilePresent
            && form.audSource
            && form.audName.trim()
            && (globalAdvertiser !== "All advertisers" || Boolean(selectedAdvertiser.trim()))
            && audioCompanionReady
          )
    : Boolean(true);
  const trackingComplete = Boolean(
    form.trackingPerAsset
      ? form.assets.some((asset) => asset.trackers?.impression?.some((value) => trackerVisibleValue(value).trim()) || asset.trackers?.click?.some((value) => trackerVisibleValue(value).trim()) || asset.trackers?.viewability?.some((value) => value.trim()))
      : form.impTrackers.some((row) => trackerVisibleValue(row.value).trim()) || form.clickTrackers.some((row) => trackerVisibleValue(row.value).trim()) || form.viewabilityTags.some((row) => row.value.trim()),
  );
  const previewComplete = true;
  const previewValidationChecks: Array<{ label: string; ok: boolean }> = [];
  const previewImageSrc = activeType === "Image" ? (imagePreviewUrl || form.previewUrl) : "";
  const html5PreviewDimensions = getHtml5PreviewDimensions(form.assets[0]?.dimension || form.h5Dimension);
  const hasPreviewAsset = activeType === "Image" ? Boolean(previewImageSrc) : activeType === "HTML5" ? Boolean(html5PreviewHtml || html5FilePresent) : false;
  const hasVideoPreview = activeType === "Video" && Boolean(videoPreviewUrl || form.previewUrl);
  const isVideoFileSource = form.vidSource === "file";
  const isVideoVastSource = form.vidSource === "url" || form.vidSource === "xml";
  const hasVideoMeta = Boolean(
    form.vidName.trim()
    || form.vidSource
    || form.vidResolution
    || form.vidAspectRatio
    || form.vidBitrate
    || form.vidFileSize
    || form.vidDuration
    || form.vidMimeType
    || form.vidFileType
    || form.vidAdType
    || form.vidVastProtocols
    || form.vidApiFrameworks
    || form.vidStartDelay
    || form.vidLinearity
    || form.vidSkipAllowed
    || form.vidSkipOffset
    || (isVideoVastSource ? form.vidClickUrl.trim() || form.vidCompanionAttach : form.vidClickUrl.trim() || form.vidAdDomain.trim() || form.vidCompanionAttach || form.vidCompanionSize || form.vidCompanionWidth || form.vidCompanionHeight || form.vidCompanionImageName.trim() || form.vidCompanionClickUrl.trim())
  );
  const companionEnabled = form.vidCompanionAttach === "Yes";
  const companionHasContent = isVideoFileSource && companionEnabled && Boolean(form.vidCompanionSize || form.vidCompanionWidth || form.vidCompanionHeight || form.vidCompanionImageName.trim() || form.vidCompanionClickUrl.trim());
  const hasComplianceContent = isVideoFileSource && Boolean(form.vidAdDomain.trim());
  const brandSafetyItems = [
    { label: "Creative Tags", value: form.creativeTags },
  ].filter((item) => item.value.trim());
  const measurementItems = [
    { label: "Measurement Vendor", value: form.measurementVendors.length ? form.measurementVendors.join(", ") : form.measurementVendor || "" },
    { label: "Tags", value: Object.entries(form.measurementTagsByVendor).flatMap(([vendor, rows]) => rows.map((row) => `${vendor}: ${trackerVisibleValue(row.value)}`)).filter((value) => value && !value.endsWith(": ")).join(" • ") },
  ].filter((item) => item.value.trim());
  const trackingTagItems = [
    { label: "Impression Trackers", value: form.impTrackers.map((row) => trackerVisibleValue(row.value)).filter(Boolean).join(" • ") },
    { label: "Click Trackers", value: form.clickTrackers.map((row) => trackerVisibleValue(row.value)).filter(Boolean).join(" • ") },
  ].filter((item) => item.value.trim());
  const videoEventItems = [
    { label: "Creative View", value: form.videotrackerCreativeView },
    { label: "Start", value: form.videotrackerStart },
    { label: "First Quartile (25%)", value: form.videotrackerFirstQuartile },
    { label: "Midpoint (50%)", value: form.videotrackerMidpoint },
    { label: "Third Quartile (75%)", value: form.videotrackerThirdQuartile },
    { label: "Complete", value: form.videotrackerComplete },
    { label: "Error", value: form.videotrackerError },
    { label: "Mute", value: (form as any).videotrackerMute },
    { label: "Unmute", value: (form as any).videotrackerUnmute },
    { label: "Pause", value: (form as any).videotrackerPause },
    { label: "Resume", value: (form as any).videotrackerResume },
    { label: "Skip", value: (form as any).videotrackerSkip },
    { label: "Close", value: (form as any).videotrackerClose },
  ].filter((item) => String(item.value || "").trim());
  const audioEventItems = [
    { label: "Creative View", value: form.audiotrackerCreativeView },
    { label: "Start", value: form.audiotrackerStart },
    { label: "First Quartile (25%)", value: form.audiotrackerFirstQuartile },
    { label: "Midpoint (50%)", value: form.audiotrackerMidpoint },
    { label: "Third Quartile (75%)", value: form.audiotrackerThirdQuartile },
    { label: "Complete", value: form.audiotrackerComplete },
    { label: "Error", value: form.audiotrackerError },
    { label: "Mute", value: form.audiotrackerMute },
    { label: "Unmute", value: form.audiotrackerUnmute },
    { label: "Pause", value: form.audiotrackerPause },
    { label: "Resume", value: form.audiotrackerResume },
    { label: "Skip", value: form.audiotrackerSkip },
    { label: "Close", value: form.audiotrackerClose },
  ].filter((item) => String(item.value || "").trim());
  const playbackItems = [
    { label: "Required VAST Protocol", value: form.vidVastProtocols },
    { label: "Required API Framework", value: form.vidApiFrameworks },
    { label: "Start Delay / Position", value: form.vidStartDelay ? `${form.vidStartDelay}${form.vidStartDelaySeconds ? ` (${form.vidStartDelaySeconds}s)` : ""}` : "" },
    { label: "Linearity", value: form.vidLinearity },
    { label: "Skip Allowed", value: form.vidSkipAllowed },
    { label: "Skip Offset", value: form.vidSkipOffset },
  ].filter((item) => item.value.trim());
  const videoMetadataItems = [
    { label: "Creative Name", value: form.vidName },
    { label: "Creative Source", value: form.vidSource === "file" ? "Video File Upload" : form.vidSource === "url" ? "VAST Tag URL" : form.vidSource === "xml" ? "VAST XML Upload" : "" },
    { label: "Dimension", value: form.vidResolution },
    { label: "Video Duration", value: form.vidDuration },
    { label: "MIME Type", value: form.vidMimeType || form.vidFileType },
    { label: "Resolution", value: form.vidResolution },
    { label: "Aspect Ratio", value: form.vidAspectRatio },
    { label: "Bit Rate", value: form.vidBitrate },
    { label: "File Size", value: form.vidFileSize },
    ...(isVideoVastSource
      ? [
        { label: "Companion", value: form.vidCompanionAttach === "Yes" ? "Yes" : "No" },
        { label: "Click-through", value: form.vidClickUrl.trim() ? "Yes" : "No" },
      ]
      : []),
  ].filter((item) => item.value.trim());
  const summaryField = (label: string, value: string) => <div style={{ minWidth: 0 }}><b className="cb-meta-val">{label}</b><span style={{ color: "var(--muted)", fontSize: 11.5, wordBreak: "break-word" }}>{value || "—"}</span></div>;
  const summaryGrid = (items: { label: string; value: string }[], gridTemplateColumns = "repeat(auto-fit, minmax(220px, 1fr))") => (
    <div style={{ marginTop: 10, display: "grid", gridTemplateColumns, gap: 10 }}>
      {items.filter((item) => String(item.value || "").trim()).map((item) => summaryField(item.label, item.value))}
    </div>
  );
  const previewImageAssets = form.assets;
  const getVideoCompanionErrors = useCallback(() => {
    const companionEnabled = form.vidSource === "file" && form.vidCompanionAttach === "Yes";
    return {
      companionAttach: companionEnabled && !form.vidCompanionAttach ? "Companion Banner selection is required." : "",
      companionSize: companionEnabled && !form.vidCompanionSize ? "Companion Banner size is required." : "",
      companionWidth: companionEnabled && form.vidCompanionSize === "Custom" && !form.vidCompanionWidth.trim() ? "Companion Banner width is required." : "",
      companionHeight: companionEnabled && form.vidCompanionSize === "Custom" && !form.vidCompanionHeight.trim() ? "Companion Banner height is required." : "",
      companionImage: companionEnabled && !form.vidCompanionImageName.trim() ? "Companion Banner image is required." : "",
      companionClickUrl: companionEnabled ? validateVideoCompanionClickUrl(form.vidCompanionClickUrl) : "",
    };
  }, [form.vidCompanionAttach, form.vidCompanionClickUrl, form.vidCompanionHeight, form.vidCompanionImageName, form.vidCompanionSize, form.vidCompanionWidth, form.vidSource]);
  useEffect(() => {
    if (activeType !== "Video" || (!submitAttempted && validationStatus === "Not Validated")) return;
    setVideoFieldErrors((current) => ({ ...current, ...getVideoCompanionErrors() }));
  }, [activeType, getVideoCompanionErrors, submitAttempted, validationStatus]);
  const getImageAssetErrors = useCallback(() => form.assets.map((asset) => {
    const effectiveClickUrl = form.clickUrlPerAsset ? asset.clickUrl.trim() : form.imgClickUrl.trim();
    return {
      name: !asset.creativeName.trim() ? "Creative name is missing." : "",
      clickUrl: !effectiveClickUrl ? "Click-through URL is required." : !isValidHttpUrl(effectiveClickUrl) ? "Invalid URL. Please enter a valid URL starting with http:// or https://." : "",
      dimension: !asset.dimension.trim() ? "Dimension is missing." : "",
    };
  }), [form.assets, form.clickUrlPerAsset, form.imgClickUrl]);
  useEffect(() => {
    if (activeType !== "Image" || !submitAttempted) {
      setImageAssetErrors([]);
      return;
    }
    setImageAssetErrors(getImageAssetErrors());
  }, [activeType, getImageAssetErrors, submitAttempted]);
  useEffect(() => {
    if (activeType !== "HTML5" || !submitAttempted) {
      setHtml5AssetErrors([]);
      return;
    }
    setHtml5AssetErrors(form.assets.map((asset) => ({
      name: !asset.creativeName.trim() ? "Creative name is missing." : "",
      clickUrl: !asset.clickUrl.trim() ? "Click-through URL is missing." : !isValidHttpUrl(asset.clickUrl) ? "Must start with http:// or https://" : "",
      dimension: !asset.dimension.trim() ? "Dimension is missing." : "",
    })));
  }, [activeType, form.assets, submitAttempted]);
  useEffect(() => {
    if (activeType !== "JS Tag" || !submitAttempted) {
      setJsTagAssetErrors([]);
      return;
    }
    setJsTagAssetErrors(form.assets.map((asset) => ({
      name: !asset.creativeName.trim() ? "Creative name is missing." : "",
      dimension: !asset.dimension.trim() ? "Dimension is missing." : "",
      jsTag: !asset.jsTag?.trim() ? "JS Tag is missing." : "",
    })));
  }, [activeType, form.assets, submitAttempted]);
  const validateImageFields = useCallback(() => {
    const nextAssetErrors = getImageAssetErrors();
    const nextUploadDimensionMessage = imageFilePresent
      && imageFileDimension
      && form.imgDimension.trim()
      && isEditMode
      && !dimensionsMatch(form.imgDimension, imageFileDimension)
        ? EDIT_DIMENSION_MISMATCH_MESSAGE
        : "";
    const nextErrors = {
      file: !imageFilePresent ? "Image file is missing." : "",
      clickUrl: !form.clickUrlPerAsset ? validateRequiredHttpUrl(form.imgClickUrl, "Click-through URL is required.") : "",
      format: imageFilePresent && !imageFileFormatValid ? "Unsupported image format." : "",
      size: imageFilePresent && !imageFileSizeValid ? "Image file exceeds the 10 MB limit." : "",
      uploadDimension: nextUploadDimensionMessage,
      advertiser: globalAdvertiser === "All advertisers" && !selectedAdvertiser.trim() ? "Advertiser is not selected." : "",
      adomain: validateAdvertiserDomain(form.vidAdDomain, "Advertiser Domain is missing."),
    };
    setImageAssetErrors(nextAssetErrors);
    setFieldErrors((current) => ({ ...current, ...nextErrors }));
    return Object.values(nextErrors).every((value) => !value) && nextAssetErrors.every((assetErrors) => !assetErrors.name && !assetErrors.clickUrl && !assetErrors.dimension);
  }, [getImageAssetErrors, globalAdvertiser, imageFileDimension, imageFileFormatValid, imageFilePresent, imageFileSizeValid, isEditMode, selectedAdvertiser, form.assets.length, form.vidAdDomain, form.clickUrlPerAsset, form.imgClickUrl, form.imgDimension]);
  const getImageConfigureValidationMessage = useCallback(() => {
    if (globalAdvertiser === "All advertisers" && !selectedAdvertiser.trim()) return "Advertiser is not selected.";
    if (!imageFilePresent) return "Image file is missing.";
    const imageAssetMessage = (asset: CreativeAssetRow, assetNumber: number) => {
      if (!asset.creativeName.trim()) return `Creative name is missing for asset ${assetNumber}.`;
      if (!asset.fileName.trim()) return `Creative file is missing for asset ${assetNumber}.`;
      if (!asset.dimension.trim()) return `Dimension is missing for asset ${assetNumber}.`;
      const urlValue = form.clickUrlPerAsset ? asset.clickUrl.trim() : form.imgClickUrl.trim();
      if (!urlValue) return `Click-through URL is required for asset ${assetNumber}.`;
      return !isValidHttpUrl(urlValue) ? `Click-through URL for asset ${assetNumber} must start with http:// or https://.` : "";
    };
    const assetMessage = form.assets.map(imageAssetMessage).find(Boolean);
    if (assetMessage) return assetMessage;
    if (!form.clickUrlPerAsset) {
      const imageClickUrl = validateRequiredHttpUrl(form.imgClickUrl, "Click-through URL is required.");
      if (imageClickUrl) return imageClickUrl;
    }
    const uploadDimensionMessage = (
      imageFilePresent
      && imageFileDimension
      && form.imgDimension.trim()
      && isEditMode
      && !dimensionsMatch(form.imgDimension, imageFileDimension)
        ? EDIT_DIMENSION_MISMATCH_MESSAGE
        : ""
    );
    if (uploadDimensionMessage) return uploadDimensionMessage;
    if (imageFilePresent && !imageFileFormatValid) return "Unsupported image format.";
    if (imageFilePresent && !imageFileSizeValid) return "Image file exceeds the 10 MB limit.";
    const adomainMessage = validateAdvertiserDomain(form.vidAdDomain, "Advertiser Domain is missing.");
    if (adomainMessage) return adomainMessage;
    return "";
  }, [form.assets, form.clickUrlPerAsset, form.imgClickUrl, form.imgDimension, form.vidAdDomain, globalAdvertiser, imageFileDimension, imageFileFormatValid, imageFilePresent, imageFileSizeValid, isEditMode, selectedAdvertiser]);
  const getConfigureValidationMessage = useCallback(() => {
    const imageAssetMessage = (asset: CreativeAssetRow, assetNumber: number) => {
      if (!asset.creativeName.trim()) return `Creative name is missing for asset ${assetNumber}.`;
      if (!asset.fileName.trim()) return `Creative file is missing for asset ${assetNumber}.`;
      if (!asset.dimension.trim()) return `Dimension is missing for asset ${assetNumber}.`;
      const urlValue = form.clickUrlPerAsset ? asset.clickUrl.trim() : form.imgClickUrl.trim();
      if (!urlValue) return `Click-through URL is required for asset ${assetNumber}.`;
      return !isValidHttpUrl(urlValue) ? `Click-through URL for asset ${assetNumber} must start with http:// or https://.` : "";
    };
    const html5AssetMessage = (asset: CreativeAssetRow, assetNumber: number) => {
      if (!asset.creativeName.trim()) return `Creative name is missing for asset ${assetNumber}.`;
      if (!asset.fileName.trim()) return `Creative file is missing for asset ${assetNumber}.`;
      if (!asset.dimension.trim()) return `Dimension is missing for asset ${assetNumber}.`;
      const urlValue = form.clickUrlPerAsset ? asset.clickUrl.trim() : form.h5ClickUrl.trim();
      if (!urlValue) return `Click-through URL is missing for asset ${assetNumber}.`;
      return !isValidHttpUrl(urlValue) ? `Click-through URL for asset ${assetNumber} must start with http:// or https://.` : "";
    };
    const jsAssetMessage = (asset: CreativeAssetRow, assetNumber: number) => {
      if (!asset.creativeName.trim()) return `Creative name is missing for asset ${assetNumber}.`;
      if (!asset.fileName.trim()) return `Creative file is missing for asset ${assetNumber}.`;
      if (!asset.dimension.trim()) return `Dimension is missing for asset ${assetNumber}.`;
      if (!asset.jsTag?.trim()) return `JS Tag is missing for asset ${assetNumber}.`;
      return "";
    };
    if (activeType === "Image") {
      return getImageConfigureValidationMessage();
    }
    if (activeType === "HTML5") {
      if (globalAdvertiser === "All advertisers" && !selectedAdvertiser.trim()) return "Advertiser is not selected.";
      if (!html5FilePresent) return "Creative file is missing.";
      const assetMessage = form.assets.map(html5AssetMessage).find(Boolean);
      if (assetMessage) return assetMessage;
      return "";
    }
    if (activeType === "JS Tag") {
      if (globalAdvertiser === "All advertisers" && !selectedAdvertiser.trim()) return "Advertiser is not selected.";
      if (!form.assets.length) return "JS Tag asset is missing.";
      const assetMessage = form.assets.map(jsAssetMessage).find(Boolean);
      if (assetMessage) return assetMessage;
      return "";
    }
    return "";
  }, [activeType, form.assets, form.clickUrlPerAsset, form.h5ClickUrl, form.imgClickUrl, html5FilePresent, imageFileFormatValid, imageFilePresent, imageFileSizeValid, getImageConfigureValidationMessage, globalAdvertiser, selectedAdvertiser]);
  const validateHtml5Fields = useCallback(() => {
    const nextAssetErrors = form.assets.map((asset) => ({
      name: !asset.creativeName.trim() ? "Creative name is missing." : "",
      clickUrl: !asset.clickUrl.trim() ? "Click-through URL is missing." : !isValidHttpUrl(asset.clickUrl) ? "Must start with http:// or https://" : "",
      dimension: !asset.dimension.trim() ? "Dimension is missing." : "",
    }));
    const nextErrors = {
      advertiser: globalAdvertiser === "All advertisers" && !selectedAdvertiser.trim() ? "Advertiser is not selected." : "",
      adomain: validateAdvertiserDomain(form.vidAdDomain, "Advertiser Domain is missing."),
      file: !html5FilePresent ? "Creative file is missing." : "",
      clickUrl: !form.clickUrlPerAsset ? validateRequiredHttpUrl(form.h5ClickUrl, "Click-through URL is missing.") : "",
    };
    setHtml5FieldErrors((current) => ({ ...current, ...nextErrors }));
    setHtml5AssetErrors(nextAssetErrors);
    return Object.values(nextErrors).every((value) => !value) && nextAssetErrors.every((assetErrors) => !assetErrors.name && !assetErrors.clickUrl && !assetErrors.dimension);
  }, [form.assets, form.vidAdDomain, globalAdvertiser, html5FilePresent, selectedAdvertiser]);
  const validateJsTagFields = useCallback(() => {
    const nextAssetErrors = form.assets.map((asset) => ({
      name: !asset.creativeName.trim() ? "Creative name is missing." : "",
      dimension: !asset.dimension.trim() ? "Dimension is missing." : "",
      jsTag: !asset.jsTag?.trim() ? "JS Tag is missing." : "",
    }));
    const nextErrors = {
      advertiser: globalAdvertiser === "All advertisers" && !selectedAdvertiser.trim() ? "Advertiser is not selected." : "",
      adomain: validateAdvertiserDomain(form.vidAdDomain, "Advertiser Domain is missing."),
      file: !form.assets.length ? "JS Tag asset is missing." : "",
    };
    setHtml5FieldErrors((current) => ({ ...current, ...nextErrors }));
    setJsTagAssetErrors(nextAssetErrors);
    return Object.values(nextErrors).every((value) => !value) && nextAssetErrors.every((assetErrors) => !assetErrors.name && !assetErrors.dimension && !assetErrors.jsTag);
  }, [form.assets, form.vidAdDomain, globalAdvertiser, selectedAdvertiser]);
  const validateAudioFields = useCallback(() => {
    const nextErrors = {
      advertiser: globalAdvertiser === "All advertisers" && !selectedAdvertiser.trim() ? "Advertiser is not selected." : "",
      adomain: validateAdvertiserDomain(form.vidAdDomain, "Advertiser Domain is missing."),
      source: form.audSource ? "" : "Creative Source is not selected.",
      file: !audioFilePresent ? "Uploaded asset is missing." : "",
      name: !form.audName.trim() ? "Creative Name is required." : "",
      dimension: "",
      clickUrl: validateOptionalHttpUrl(form.audClickUrl),
      protocols: !form.audVastProtocols.trim() ? "Required Audio Protocols is required." : "",
      apiFrameworks: "",
      startDelay: "",
      linearity: "",
      skipAllowed: "",
      skipOffset: "",
      companionAttach: form.audSource === "file" && form.audCompanionAttach === "Yes" && !form.audCompanionAttach ? "Companion Banner selection is required." : "",
      companionSize: form.audSource === "file" && form.audCompanionAttach === "Yes" && !form.audCompanionSize ? "Companion Banner size is required." : "",
      companionWidth: form.audSource === "file" && form.audCompanionAttach === "Yes" && form.audCompanionSize === "Custom" && !form.audCompanionWidth.trim() ? "Companion Banner width is required." : "",
      companionHeight: form.audSource === "file" && form.audCompanionAttach === "Yes" && form.audCompanionSize === "Custom" && !form.audCompanionHeight.trim() ? "Companion Banner height is required." : "",
      companionImage: form.audSource === "file" && form.audCompanionAttach === "Yes" && !form.audCompanionImageName.trim() ? "Companion Banner image is required." : "",
      companionClickUrl: form.audSource === "file" && form.audCompanionAttach === "Yes" ? validateVideoCompanionClickUrl(form.audCompanionClickUrl) : "",
    };
    setAudioFieldErrors((current) => ({ ...current, ...nextErrors }));
    return Object.values(nextErrors).every((value) => !value);
  }, [audioFile, form.audClickUrl, form.audCompanionAttach, form.audCompanionClickUrl, form.audCompanionHeight, form.audCompanionImageName, form.audCompanionSize, form.audCompanionWidth, form.audFileName, form.audName, form.audSource, form.audVastProtocols, form.audVastUrl, form.audVastXml, form.vidAdDomain, globalAdvertiser, selectedAdvertiser]);
  const validateNativeFields = useCallback(() => {
    const nextErrors = {
      advertiser: globalAdvertiser === "All advertisers" && !selectedAdvertiser.trim() ? "Advertiser is not selected." : "",
      adomain: validateAdvertiserDomain(form.vidAdDomain, "Advertiser Domain is missing."),
      template: form.natTemplate.trim() ? "" : "Format Template is required.",
      name: "",
      title: "",
      brand: "",
      clickUrl: validateRequiredHttpUrl(form.natClickUrl, "Click-through URL is missing."),
      asset: "",
    };
    setNativeFieldErrors(nextErrors);
    return Object.values(nextErrors).every((value) => !value);
  }, [form.natTemplate, form.vidAdDomain, globalAdvertiser, selectedAdvertiser]);
  const validateTrackingFields = useCallback(() => {
    const nextErrors: TrackerSectionErrors = {
      common: {
        impTrackers: [],
        clickTrackers: [],
        viewabilityTags: [],
        measurementTagsByVendor: {},
      },
      assets: {
        trackers: {},
        measurement: {},
      },
      events: {},
    };
    let hasErrors = false;
    const validateRows = (rows: TrackerRow[]) => rows.map((row) => validateTrackerUrlValue(row.value));
    const validateRowsForAsset = (rows: TrackerRow[]) => rows.map((row) => validateTrackerUrlValue(row.value));
    const validateVendorRows = (rows: TrackerRow[]) => rows.map((row) => validateTrackerUrlValue(row.value));
    const eventKeys = activeType === "Video"
      ? [
        ["videotrackerCreativeView", form.videotrackerCreativeView],
        ["videotrackerImpression", form.videotrackerImpression],
        ["videotrackerStart", form.videotrackerStart],
        ["videotrackerFirstQuartile", form.videotrackerFirstQuartile],
        ["videotrackerMidpoint", form.videotrackerMidpoint],
        ["videotrackerThirdQuartile", form.videotrackerThirdQuartile],
        ["videotrackerComplete", form.videotrackerComplete],
        ["videotrackerSkipClose", form.videotrackerSkipClose],
        ["videotrackerMuteUnmute", form.videotrackerMuteUnmute],
        ["videotrackerError", form.videotrackerError],
        ["videotrackerMute", (form as any).videotrackerMute],
        ["videotrackerUnmute", (form as any).videotrackerUnmute],
        ["videotrackerPause", (form as any).videotrackerPause],
        ["videotrackerResume", (form as any).videotrackerResume],
        ["videotrackerSkip", (form as any).videotrackerSkip],
        ["videotrackerClose", (form as any).videotrackerClose],
        ]
      : activeType === "Audio"
        ? [
          ["audiotrackerCreativeView", form.audiotrackerCreativeView],
          ["audiotrackerImpression", form.audiotrackerImpression],
          ["audiotrackerStart", form.audiotrackerStart],
          ["audiotrackerFirstQuartile", form.audiotrackerFirstQuartile],
          ["audiotrackerMidpoint", form.audiotrackerMidpoint],
          ["audiotrackerThirdQuartile", form.audiotrackerThirdQuartile],
          ["audiotrackerComplete", form.audiotrackerComplete],
          ["audiotrackerError", form.audiotrackerError],
          ["audiotrackerMute", form.audiotrackerMute],
          ["audiotrackerUnmute", form.audiotrackerUnmute],
          ["audiotrackerPause", form.audiotrackerPause],
          ["audiotrackerResume", form.audiotrackerResume],
          ["audiotrackerSkip", form.audiotrackerSkip],
          ["audiotrackerClose", form.audiotrackerClose],
        ]
        : [];
    if (!form.trackingPerAsset) {
      nextErrors.common.impTrackers = validateRows(form.impTrackers);
      nextErrors.common.clickTrackers = validateRows(form.clickTrackers);
      nextErrors.common.viewabilityTags = validateRows(form.viewabilityTags);
      if (form.measurementVendors.length) {
        form.measurementVendors.forEach((vendor) => {
          nextErrors.common.measurementTagsByVendor[vendor] = validateVendorRows(form.measurementTagsByVendor[vendor] ?? [{ id: 1, value: "" }]);
        });
      }
      hasErrors = [
        ...nextErrors.common.impTrackers,
        ...nextErrors.common.clickTrackers,
        ...nextErrors.common.viewabilityTags,
        ...Object.values(nextErrors.common.measurementTagsByVendor).flat(),
      ].some(Boolean);
    } else {
      form.assets.forEach((asset, assetIndex) => {
        const assetTrackers = asset.trackers ?? {
          impression: form.impTrackers.map((row) => row.value),
          click: form.clickTrackers.map((row) => row.value),
          viewability: form.viewabilityTags.map((row) => row.value),
        };
        const impression = validateRowsForAsset(assetTrackers.impression.map((value, index) => ({ id: index + 1, value })));
        const click = validateRowsForAsset(assetTrackers.click.map((value, index) => ({ id: index + 1, value })));
        const viewability = validateRowsForAsset(assetTrackers.viewability.map((value, index) => ({ id: index + 1, value })));
        nextErrors.assets.trackers[assetIndex] = { impression, click, viewability };
        if (form.measurementVendors.length) {
          const assetMeasurement = asset.measurementTrackers ?? buildMeasurementTrackerMap(form);
          nextErrors.assets.measurement[assetIndex] = {};
          form.measurementVendors.forEach((vendor) => {
            nextErrors.assets.measurement[assetIndex][vendor] = validateVendorRows((assetMeasurement[vendor] ?? [""]).map((value, index) => ({ id: index + 1, value })));
          });
        }
      });
      hasErrors = Object.values(nextErrors.assets.trackers).some((bundle) => [...bundle.impression, ...bundle.click, ...bundle.viewability].some(Boolean))
        || Object.values(nextErrors.assets.measurement).some((assetErrors) => Object.values(assetErrors).some((rows) => rows.some(Boolean)));
    }
    eventKeys.forEach(([key, value]) => {
      const error = validateEventTrackerUrlValue(String(value ?? ""));
      if (error) {
        nextErrors.events[String(key)] = error;
        hasErrors = true;
      }
    });
    setTrackerFieldErrors(nextErrors);
    return !hasErrors;
  }, [activeType, buildMeasurementTrackerMap, form.audiotrackerComplete, form.audiotrackerError, form.audiotrackerFirstQuartile, form.audiotrackerImpression, form.audiotrackerMidpoint, form.audiotrackerMute, form.audiotrackerPause, form.audiotrackerResume, form.audiotrackerSkip, form.audiotrackerStart, form.audiotrackerThirdQuartile, form.audiotrackerUnmute, form.audiotrackerClose, form.clickTrackers, form.impTrackers, form.measurementTagsByVendor, form.measurementVendors, form.measurementTrackingPerAsset, form.trackingPerAsset, form.viewabilityTags, form.videotrackerComplete, form.videotrackerError, form.videotrackerFirstQuartile, form.videotrackerImpression, form.videotrackerMidpoint, form.videotrackerMuteUnmute, form.videotrackerSkipClose, form.videotrackerStart, form.videotrackerThirdQuartile, (form as any).videotrackerMute, (form as any).videotrackerPause, (form as any).videotrackerResume, (form as any).videotrackerSkip, (form as any).videotrackerUnmute, (form as any).videotrackerClose]);
  const imageFieldErrors = {
    ...fieldErrors,
    name: activeType === "Image" && (submitAttempted || fieldTouched.name) ? fieldErrors.name : "",
    file: activeType === "Image" && (submitAttempted || fieldTouched.name) ? fieldErrors.file : "",
    clickUrl: activeType === "Image" && (submitAttempted || fieldTouched.clickUrl) ? (fieldErrors.clickUrl || (!form.clickUrlPerAsset ? validateRequiredHttpUrl(form.imgClickUrl, "Click-through URL is required.") : "")) : "",
    dimension: activeType === "Image" && (submitAttempted || fieldTouched.dimension || fieldTouched.width || fieldTouched.height) ? fieldErrors.dimension : "",
    format: activeType === "Image" ? fieldErrors.format : "",
    size: activeType === "Image" ? fieldErrors.size : "",
    uploadDimension: activeType === "Image" ? fieldErrors.uploadDimension : "",
  };
  const imageAssetFieldErrors = activeType === "Image" && submitAttempted ? imageAssetErrors : [];
  const html5FieldState = {
    ...html5FieldErrors,
    advertiser: activeType === "HTML5" && (submitAttempted || validationStatus !== "Not Validated") ? html5FieldErrors.advertiser : "",
    adomain: activeType === "HTML5" && (submitAttempted || validationStatus !== "Not Validated") ? html5FieldErrors.adomain : "",
    file: activeType === "HTML5" && (submitAttempted || validationStatus !== "Not Validated") ? html5FieldErrors.file : "",
    clickUrl: activeType === "HTML5" && (submitAttempted || validationStatus !== "Not Validated") ? (html5FieldErrors.clickUrl || (!form.clickUrlPerAsset ? validateRequiredHttpUrl(form.h5ClickUrl, "Click-through URL is required.") : "")) : "",
  };
  const html5AssetFieldErrors = activeType === "HTML5" && submitAttempted ? html5AssetErrors : [];
  const jsTagFieldState = {
    advertiser: activeType === "JS Tag" && (submitAttempted || validationStatus !== "Not Validated") ? html5FieldErrors.advertiser : "",
    adomain: activeType === "JS Tag" && (submitAttempted || validationStatus !== "Not Validated") ? html5FieldErrors.adomain : "",
    file: activeType === "JS Tag" && (submitAttempted || validationStatus !== "Not Validated") ? html5FieldErrors.file : "",
  };
  const jsTagAssetFieldErrors = activeType === "JS Tag" && submitAttempted ? jsTagAssetErrors : [];
  const previewTrackerList = (rows: TrackerRow[]) => (activeType === "Image"
    ? (previewImageSrc ? rows.map((row) => trackerVisibleValue(row.value).trim()).filter(Boolean) : [])
    : activeType === "HTML5" || activeType === "JS Tag"
      ? ((html5FilePresent || html5PreviewHtml || form.assets.length) ? rows.map((row) => trackerVisibleValue(row.value).trim()).filter(Boolean) : [])
      : []);
  const firstTracker = (rows: TrackerRow[]) => trackerVisibleValue(rows.find((row) => trackerVisibleValue(row.value).trim())?.value ?? "");
  const buildSavedCreativeRows = (status: "Active" | "Draft") => {
    const trackerPayload = {
      impression: snapshotTrackerRows(form.impTrackers),
      click: snapshotTrackerRows(form.clickTrackers),
      viewability: snapshotTrackerRows(form.viewabilityTags),
    };
    const getRowTrackers = (asset: CreativeAssetRow) => (form.trackingPerAsset ? (asset.trackers ?? trackerPayload) : trackerPayload);
    if (activeType === "Native") {
      return [{
        id: `${Date.now()}`,
        name: form.natName.trim() || form.natTitle.trim() || getPreviewName(activeType, form),
        advertiser: selectedAdvertiser,
        type: activeType,
        status,
        clickThroughUrl: form.natClickUrl.trim(),
        altText: form.natDesc.trim(),
        fileName: form.natMainImageName || form.natIconImageName || form.natLogoImageName || "",
        fileType: "image/*",
        previewUrl: "",
        backupFileName: form.natLogoImageName || "",
        backupPreviewUrl: "",
        selectedDimension: form.natTemplate === "Native Video" ? "Video" : "1200x627",
        customWidth: "",
        customHeight: "",
        brandSafetyEnabled: form.brandSafetyEnabled,
        creativeTags: form.creativeTags,
        iabCategories: form.iabCategories,
        measurementVendor: form.measurementVendor,
        measurementTags: form.measurementTags,
        measurementVendors: form.measurementVendors,
        measurementTagsByVendor: form.measurementTagsByVendor,
        assets: [],
        trackingPerAsset: form.trackingPerAsset,
        measurementTrackingPerAsset: form.measurementTrackingPerAsset,
        trackers: trackerPayload,
        natTemplate: form.natTemplate,
        natPlacementType: form.natPlacementType,
        natContextType: form.natContextType,
        natVersion: form.natVersion,
        natIabCategory: form.natIabCategory,
        natLanguage: form.natLanguage,
        natUniversalAdId: form.natUniversalAdId,
        natCreativeId: form.natCreativeId,
        natCampaign: form.natCampaign,
        natStatus: form.natStatus,
        natTitle: form.natTitle,
        natBrand: form.natBrand,
        natCta: form.natCta,
        natDesc: form.natDesc,
        natDesc2: form.natDesc2,
        natRating: form.natRating,
        natLikeCount: form.natLikeCount,
        natDownloadCount: form.natDownloadCount,
        natPrice: form.natPrice,
        natSalePrice: form.natSalePrice,
        natDisplayUrl: form.natDisplayUrl,
        natPhone: form.natPhone,
        natAddress: form.natAddress,
        vidAdDomain: form.vidAdDomain,
        adomain: form.vidAdDomain,
        natClickUrl: form.natClickUrl,
        natMainImageName: form.natMainImageName,
        natMainImagePreviewUrl: form.natMainImagePreviewUrl,
        natIconImageName: form.natIconImageName,
        natIconImagePreviewUrl: form.natIconImagePreviewUrl,
        natLogoImageName: form.natLogoImageName,
        natLogoImagePreviewUrl: form.natLogoImagePreviewUrl,
        natMainImageUrl: form.natMainImageUrl,
        natIconImageUrl: form.natIconImageUrl,
        natLogoImageUrl: form.natLogoImageUrl,
        natMainImageWidth: form.natMainImageWidth,
        natMainImageHeight: form.natMainImageHeight,
        natMainImageAspectRatio: form.natMainImageAspectRatio,
        natIconImageWidth: form.natIconImageWidth,
        natIconImageHeight: form.natIconImageHeight,
        natIconImageAspectRatio: form.natIconImageAspectRatio,
        natLogoImageWidth: form.natLogoImageWidth,
        natLogoImageHeight: form.natLogoImageHeight,
        natLogoImageAspectRatio: form.natLogoImageAspectRatio,
        natVideoUrl: form.natVideoUrl,
        natVideoFileName: form.natVideoFileName,
        natVideoPreviewUrl: form.natVideoPreviewUrl,
        natVideoDuration: form.natVideoDuration,
        natVideoWidth: form.natVideoWidth,
        natVideoHeight: form.natVideoHeight,
        natVideoAspectRatio: form.natVideoAspectRatio,
        natVideoFileSize: form.natVideoFileSize,
        natVideoMinDuration: form.natVideoMinDuration,
        natVideoMaxDuration: form.natVideoMaxDuration,
        natVastWidth: form.natVastWidth,
        natVastHeight: form.natVastHeight,
        natVastDuration: form.natVastDuration,
        natVastAspectRatio: form.natVastAspectRatio,
        natVideoProtocols: form.natVideoProtocols,
        natVideoMimeTypes: form.natVideoMimeTypes,
        natClickDeepLink: form.natClickDeepLink,
        natFallbackUrl: form.natFallbackUrl,
        natClickOverride: form.natClickOverride,
        natClickTrackers: form.natClickTrackers,
        natEventImpression: form.natEventImpression,
        natEventJsImpression: form.natEventJsImpression,
        natEventView50: form.natEventView50,
        natEventView100: form.natEventView100,
        natEventViewVideo50: form.natEventViewVideo50,
        natMeasurementVendor: form.natMeasurementVendor,
        natMeasurementIntegration: form.natMeasurementIntegration,
        natMeasurementTagType: form.natMeasurementTagType,
        natMeasurementTag: form.natMeasurementTag,
        natPrivacyUrl: form.natPrivacyUrl,
        natPrivacyText: form.natPrivacyText,
        natGdprConsent: form.natGdprConsent,
        natUsPrivacy: form.natUsPrivacy,
        natCoppa: form.natCoppa,
        natAdDisclosure: form.natAdDisclosure,
      }];
    }
    if ((activeType as CreativeType) === "Video") {
      return [{
        id: `${Date.now()}`,
        name: form.vidName.trim() || form.vidFileName || getPreviewName(activeType, form),
        advertiser: selectedAdvertiser,
        type: activeType,
        status,
        clickThroughUrl: form.vidClickUrl.trim(),
        altText: "",
        fileName: form.vidFileName || (videoFile?.name || ""),
        fileType: form.vidFileType || (videoFile?.type || ""),
        previewUrl: videoPreviewUrl || form.previewUrl || "",
        selectedDimension: form.vidResolution || "Auto",
        customWidth: "",
        customHeight: "",
        brandSafetyEnabled: form.brandSafetyEnabled,
        creativeTags: form.creativeTags,
        iabCategories: form.iabCategories,
        measurementVendor: form.measurementVendor,
        measurementTags: form.measurementTags,
        trackingPerAsset: form.trackingPerAsset,
        trackers: trackerPayload,
        vidSource: form.vidSource,
        vidAdType: form.vidAdType,
        vidDuration: form.vidDuration,
        vidResolution: form.vidResolution,
        vidAspectRatio: form.vidAspectRatio,
        vidFileSize: form.vidFileSize,
        vidMimeType: form.vidMimeType,
        vidCodec: form.vidCodec,
        vidBitrate: form.vidBitrate,
        vidAudioTrack: form.vidAudioTrack,
        vidDelivery: form.vidDelivery,
        vidVastUrl: form.vidVastUrl,
        vidMaxWrapperDepth: form.vidMaxWrapperDepth,
        vidWrapperTimeout: form.vidWrapperTimeout,
        vidVastVersion: form.vidVastVersion,
        vidAdSystem: form.vidAdSystem,
        vidUniversalAdId: form.vidUniversalAdId,
        vidMediaFileUrl: form.vidMediaFileUrl,
        vidWrapperCount: form.vidWrapperCount,
        vidContainsVpaid: form.vidContainsVpaid,
        vidVastXml: form.vidVastXml,
        vidSchemaCheck: form.vidSchemaCheck,
        vidAdTitle: form.vidAdTitle,
        vidSequence: form.vidSequence,
        vidMezzanineFile: form.vidMezzanineFile,
        vidPlacement: form.vidPlacement,
        vidVastProtocols: form.vidVastProtocols,
        vidApiFrameworks: form.vidApiFrameworks,
        vidStartDelay: form.vidStartDelay,
        vidStartDelaySeconds: form.vidStartDelaySeconds,
        vidLinearity: form.vidLinearity,
        vidSkipAllowed: form.vidSkipAllowed,
        vidSkippable: form.vidSkippable,
        vidSkipOffset: form.vidSkipOffset,
        vidSecureDelivery: form.vidSecureDelivery,
        vidInteractiveApiFramework: form.vidInteractiveApiFramework,
        vidAdPodPosition: form.vidAdPodPosition,
        vidConditionalAd: form.vidConditionalAd,
        vidClickOverride: form.vidClickOverride,
        vidClickTrackingUrls: form.vidClickTrackingUrls,
        vidMeasurementVendor: form.measurementVendor,
        vidIntegrationMethod: form.vidIntegrationMethod,
        vidVerificationTag: form.vidVerificationTag,
        vidMeasurementTags: form.measurementTags,
        vidAdDomain: form.vidAdDomain,
        adomain: form.vidAdDomain,
        vidLanguage: form.vidLanguage,
        vidCompanionAttach: form.vidCompanionAttach,
        vidCompanionSize: form.vidCompanionSize,
        vidCompanionWidth: form.vidCompanionWidth,
        vidCompanionHeight: form.vidCompanionHeight,
        vidCompanionImageName: form.vidCompanionImageName,
        vidCompanionClickUrl: form.vidCompanionClickUrl,
        vidCtvCertified: form.vidCtvCertified,
        vidLetterbox: form.vidLetterbox,
        vidServerToServerTracking: form.vidServerToServerTracking,
        vidQrCodePresent: form.vidQrCodePresent,
        vidMeasurementTrackingPerAsset: form.measurementTrackingPerAsset,
        measurementVendors: form.measurementVendors,
        measurementTagsByVendor: form.measurementTagsByVendor,
        videotrackerImpression: (form as any).videotrackerImpression ?? "",
        videotrackerClick: (form as any).videotrackerClick ?? "",
        videotrackerStart: (form as any).videotrackerStart ?? "",
        videotrackerFirstQuartile: (form as any).videotrackerFirstQuartile ?? "",
        videotrackerMidpoint: (form as any).videotrackerMidpoint ?? "",
        videotrackerThirdQuartile: (form as any).videotrackerThirdQuartile ?? "",
        videotrackerComplete: (form as any).videotrackerComplete ?? "",
        videotrackerSkipClose: (form as any).videotrackerSkipClose ?? "",
        videotrackerMuteUnmute: (form as any).videotrackerMuteUnmute ?? "",
        videotrackerError: (form as any).videotrackerError ?? "",
        videotrackerMute: (form as any).videotrackerMute ?? "",
        videotrackerUnmute: (form as any).videotrackerUnmute ?? "",
        videotrackerPause: (form as any).videotrackerPause ?? "",
        videotrackerResume: (form as any).videotrackerResume ?? "",
        videotrackerSkip: (form as any).videotrackerSkip ?? "",
        videotrackerClose: (form as any).videotrackerClose ?? "",
      }];
    }
    if (activeType === "Image" && form.assets.length) {
      return form.assets.map((asset) => ({
        id: `${Date.now()}-${asset.id}`,
        name: asset.creativeName.trim() || asset.fileName || getPreviewName(activeType, form),
        advertiser: selectedAdvertiser,
        type: activeType,
        status,
        clickThroughUrl: asset.clickUrl.trim(),
        altText: form.imgAltText.trim(),
        fileName: asset.fileName,
        fileType: asset.fileType,
        previewUrl: asset.previewUrl,
        backupFileName: form.backupFileName,
        backupPreviewUrl: form.backupPreviewUrl,
        selectedDimension: asset.dimension || form.imgDimension || "Auto",
        customWidth: form.imgWidth,
        customHeight: form.imgHeight,
        brandSafetyEnabled: form.brandSafetyEnabled,
        creativeTags: asset.creativeTags ?? form.creativeTags,
        iabCategories: asset.iabCategories ?? form.iabCategories,
        vidAdDomain: form.vidAdDomain,
        adomain: form.vidAdDomain,
        measurementVendor: form.measurementVendor,
        measurementTags: form.measurementTags,
        measurementVendors: form.measurementVendors,
        measurementTagsByVendor: form.measurementTagsByVendor,
        assets: [{ ...asset }],
        trackingPerAsset: form.trackingPerAsset,
        measurementTrackingPerAsset: form.measurementTrackingPerAsset,
        trackers: getRowTrackers(asset),
        measurementTrackers: asset.measurementTrackers ?? (form.measurementTrackingPerAsset ? {
          ...Object.fromEntries(form.measurementVendors.map((vendor) => [vendor, form.measurementTagsByVendor[vendor]?.map((row) => row.value) ?? [""]])),
        } : undefined),
      }));
    }
    if (activeType === "HTML5" && form.assets.length) {
      return form.assets.map((asset) => ({
        id: `${Date.now()}-${asset.id}`,
        name: asset.creativeName.trim() || asset.fileName || getPreviewName(activeType, form),
        advertiser: selectedAdvertiser,
        type: activeType,
        status,
        clickThroughUrl: asset.clickUrl.trim(),
        altText: "",
        fileName: asset.fileName,
        fileType: asset.fileType,
        previewUrl: asset.previewUrl,
        backupFileName: asset.backupFileName,
        backupPreviewUrl: asset.backupPreviewUrl,
        selectedDimension: asset.dimension || form.h5Dimension || "",
        customWidth: "",
        customHeight: "",
        brandSafetyEnabled: form.brandSafetyEnabled,
        creativeTags: asset.creativeTags ?? form.creativeTags,
        iabCategories: asset.iabCategories ?? form.iabCategories,
        vidAdDomain: form.vidAdDomain,
        adomain: form.vidAdDomain,
        measurementVendor: form.measurementVendor,
        measurementTags: form.measurementTags,
        measurementVendors: form.measurementVendors,
        measurementTagsByVendor: form.measurementTagsByVendor,
        assets: [{ ...asset }],
        trackingPerAsset: form.trackingPerAsset,
        measurementTrackingPerAsset: form.measurementTrackingPerAsset,
        trackers: getRowTrackers(asset),
        measurementTrackers: asset.measurementTrackers ?? (form.measurementTrackingPerAsset ? {
          ...Object.fromEntries(form.measurementVendors.map((vendor) => [vendor, form.measurementTagsByVendor[vendor]?.map((row) => row.value) ?? [""]])),
        } : undefined),
      }));
    }
    if (activeType === "JS Tag" && form.assets.length) {
      return form.assets.map((asset) => ({
        id: `${Date.now()}-${asset.id}`,
        name: asset.creativeName.trim() || asset.fileName || getPreviewName(activeType, form),
        advertiser: selectedAdvertiser,
        type: activeType,
        status,
        clickThroughUrl: asset.clickUrl.trim(),
        altText: "",
        fileName: asset.fileName,
        fileType: asset.fileType,
        previewUrl: asset.jsTag || asset.previewUrl || "",
        backupFileName: asset.backupFileName,
        backupPreviewUrl: asset.backupPreviewUrl,
        selectedDimension: asset.dimension || "",
        customWidth: "",
        customHeight: "",
        brandSafetyEnabled: form.brandSafetyEnabled,
        creativeTags: asset.creativeTags ?? form.creativeTags,
        iabCategories: asset.iabCategories ?? form.iabCategories,
        vidAdDomain: form.vidAdDomain,
        adomain: form.vidAdDomain,
        measurementVendor: form.measurementVendor,
        measurementTags: form.measurementTags,
        measurementVendors: form.measurementVendors,
        measurementTagsByVendor: form.measurementTagsByVendor,
        assets: [{ ...asset }],
        jsTag: asset.jsTag || "",
        trackingPerAsset: form.trackingPerAsset,
        measurementTrackingPerAsset: form.measurementTrackingPerAsset,
        trackers: getRowTrackers(asset),
        measurementTrackers: asset.measurementTrackers ?? (form.measurementTrackingPerAsset ? {
          ...Object.fromEntries(form.measurementVendors.map((vendor) => [vendor, form.measurementTagsByVendor[vendor]?.map((row) => row.value) ?? [""]])),
        } : undefined),
      }));
    }
    if (activeType === "Video") {
      return [{
        id: `${Date.now()}`,
        name: form.vidName.trim() || form.vidFileName || getPreviewName(activeType, form),
        advertiser: selectedAdvertiser,
        type: activeType,
        status,
        clickThroughUrl: form.vidClickUrl.trim(),
        altText: "",
        fileName: form.vidFileName || (videoFile?.name || ""),
        fileType: form.vidFileType || (videoFile?.type || ""),
        previewUrl: videoPreviewUrl || form.previewUrl || "",
        selectedDimension: form.vidResolution || "Auto",
        customWidth: "",
        customHeight: "",
        brandSafetyEnabled: form.brandSafetyEnabled,
        creativeTags: form.creativeTags,
        iabCategories: form.iabCategories,
        measurementVendor: form.measurementVendor,
        measurementTags: form.measurementTags,
        trackingPerAsset: form.trackingPerAsset,
        trackers: trackerPayload,
        vidSource: form.vidSource,
        vidAdType: form.vidAdType,
        vidDuration: form.vidDuration,
        vidResolution: form.vidResolution,
        vidAspectRatio: form.vidAspectRatio,
        vidFileSize: form.vidFileSize,
        vidCodec: form.vidCodec,
        vidBitrate: form.vidBitrate,
        vidAudioTrack: form.vidAudioTrack,
        vidDelivery: form.vidDelivery,
        vidVastUrl: form.vidVastUrl,
        vidMaxWrapperDepth: form.vidMaxWrapperDepth,
        vidWrapperTimeout: form.vidWrapperTimeout,
        vidVastVersion: form.vidVastVersion,
        vidAdSystem: form.vidAdSystem,
        vidUniversalAdId: form.vidUniversalAdId,
        vidMediaFileUrl: form.vidMediaFileUrl,
        vidWrapperCount: form.vidWrapperCount,
        vidContainsVpaid: form.vidContainsVpaid,
        vidVastXml: form.vidVastXml,
        vidSchemaCheck: form.vidSchemaCheck,
        vidAdTitle: form.vidAdTitle,
        vidSequence: form.vidSequence,
        vidMezzanineFile: form.vidMezzanineFile,
        vidPlacement: form.vidPlacement,
        vidSkippable: form.vidSkippable,
        vidSkipOffset: form.vidSkipOffset,
        vidSecureDelivery: form.vidSecureDelivery,
        vidInteractiveApiFramework: form.vidInteractiveApiFramework,
        vidAdPodPosition: form.vidAdPodPosition,
        vidConditionalAd: form.vidConditionalAd,
        vidClickOverride: form.vidClickOverride,
        vidClickTrackingUrls: form.vidClickTrackingUrls,
        vidMeasurementVendor: form.measurementVendor,
        vidIntegrationMethod: form.vidIntegrationMethod,
        vidVerificationTag: form.vidVerificationTag,
        vidMeasurementTags: form.measurementTags,
        vidAdDomain: form.vidAdDomain,
        vidLanguage: form.vidLanguage,
        vidCompanionAttach: form.vidCompanionAttach,
        vidCompanionSize: form.vidCompanionSize,
        vidCompanionWidth: form.vidCompanionWidth,
        vidCompanionHeight: form.vidCompanionHeight,
        vidCompanionImageName: form.vidCompanionImageName,
        vidCompanionClickUrl: form.vidCompanionClickUrl,
        vidCtvCertified: form.vidCtvCertified,
        vidLetterbox: form.vidLetterbox,
        vidServerToServerTracking: form.vidServerToServerTracking,
        vidQrCodePresent: form.vidQrCodePresent,
        vidMeasurementTrackingPerAsset: form.measurementTrackingPerAsset,
        measurementVendors: form.measurementVendors,
        measurementTagsByVendor: form.measurementTagsByVendor,
        videotrackerImpression: (form as any).videotrackerImpression ?? "",
        videotrackerClick: (form as any).videotrackerClick ?? "",
        videotrackerStart: (form as any).videotrackerStart ?? "",
        videotrackerFirstQuartile: (form as any).videotrackerFirstQuartile ?? "",
        videotrackerMidpoint: (form as any).videotrackerMidpoint ?? "",
        videotrackerThirdQuartile: (form as any).videotrackerThirdQuartile ?? "",
        videotrackerComplete: (form as any).videotrackerComplete ?? "",
        videotrackerSkipClose: (form as any).videotrackerSkipClose ?? "",
        videotrackerMuteUnmute: (form as any).videotrackerMuteUnmute ?? "",
        videotrackerError: (form as any).videotrackerError ?? "",
        videotrackerMute: (form as any).videotrackerMute ?? "",
        videotrackerUnmute: (form as any).videotrackerUnmute ?? "",
        videotrackerPause: (form as any).videotrackerPause ?? "",
        videotrackerResume: (form as any).videotrackerResume ?? "",
        videotrackerSkip: (form as any).videotrackerSkip ?? "",
        videotrackerClose: (form as any).videotrackerClose ?? "",
      }];
    }
    if (activeType === "Audio" && form.assets.length) {
      return form.assets.map((asset) => ({
        id: `${Date.now()}-${asset.id}`,
        name: asset.creativeName.trim() || asset.fileName || getPreviewName(activeType, form),
        advertiser: selectedAdvertiser,
        type: activeType,
        status,
        clickThroughUrl: asset.clickUrl.trim(),
        altText: "",
        fileName: asset.fileName,
        fileType: asset.fileType,
        previewUrl: asset.previewUrl || form.previewUrl || "",
        backupFileName: "",
        backupPreviewUrl: "",
        selectedDimension: asset.dimension || form.audDuration || "",
        customWidth: "",
        customHeight: "",
        brandSafetyEnabled: form.brandSafetyEnabled,
        creativeTags: asset.creativeTags ?? form.creativeTags,
        iabCategories: asset.iabCategories ?? form.iabCategories,
        measurementVendor: form.measurementVendor,
        measurementTags: form.measurementTags,
        measurementVendors: form.measurementVendors,
        measurementTagsByVendor: form.measurementTagsByVendor,
        assets: [{ ...asset }],
        trackingPerAsset: form.trackingPerAsset,
        measurementTrackingPerAsset: form.measurementTrackingPerAsset,
        trackers: getRowTrackers(asset),
        measurementTrackers: asset.measurementTrackers ?? (form.measurementTrackingPerAsset ? {
          ...Object.fromEntries(form.measurementVendors.map((vendor) => [vendor, form.measurementTagsByVendor[vendor]?.map((row) => row.value) ?? [""]])),
        } : undefined),
        vidAdDomain: form.vidAdDomain,
        vidIabCategory: form.vidIabCategory,
        audSource: form.audSource,
        audAssetType: form.audAssetType,
        audName: form.audName,
        audClickUrl: form.audClickUrl,
        audProtocol: form.audProtocol,
        audApiFrameworks: form.audApiFrameworks,
        audVastProtocols: form.audVastProtocols,
        audDuration: form.audDuration,
        audMimeType: form.audMimeType,
        audBitrate: form.audBitrate,
        audSampleRate: form.audSampleRate,
        audChannels: form.audChannels,
        audSkippable: form.audSkippable,
        audSkipOffset: form.audSkipOffset,
        audStartDelay: form.audStartDelay,
        audStartDelaySeconds: form.audStartDelaySeconds,
        audLinearity: form.audLinearity,
        audSkipAllowed: form.audSkipAllowed,
        audCompanionAttach: form.audCompanionAttach,
        audCompanionSize: form.audCompanionSize,
        audCompanionWidth: form.audCompanionWidth,
        audCompanionHeight: form.audCompanionHeight,
        audCompanionImageName: form.audCompanionImageName,
        audCompanionClickUrl: form.audCompanionClickUrl,
        audFileName: form.audFileName,
        audFileType: form.audFileType,
        audFileSize: form.audFileSize,
        audResolution: form.audResolution,
        audAspectRatio: form.audAspectRatio,
        audVastUrl: form.audVastUrl,
        audVastXml: form.audVastXml,
        audVastVersion: form.audVastVersion,
        audMediaFileUrl: form.audMediaFileUrl,
        audiotrackerImpression: form.audiotrackerImpression,
        audiotrackerCreativeView: form.audiotrackerCreativeView,
        audiotrackerClick: (form as any).audiotrackerClick,
        audiotrackerStart: form.audiotrackerStart,
        audiotrackerFirstQuartile: form.audiotrackerFirstQuartile,
        audiotrackerMidpoint: form.audiotrackerMidpoint,
        audiotrackerThirdQuartile: form.audiotrackerThirdQuartile,
        audiotrackerComplete: form.audiotrackerComplete,
        audiotrackerError: form.audiotrackerError,
        audiotrackerMute: form.audiotrackerMute,
        audiotrackerUnmute: form.audiotrackerUnmute,
        audiotrackerPause: form.audiotrackerPause,
        audiotrackerResume: form.audiotrackerResume,
        audiotrackerSkip: form.audiotrackerSkip,
        audiotrackerClose: form.audiotrackerClose,
      }));
    }
    if (activeType === "HTML5" && form.assets.length) {
      return form.assets.map((asset) => ({
        id: `${Date.now()}-${asset.id}`,
        name: asset.creativeName.trim() || asset.fileName || getPreviewName(activeType, form),
        advertiser: selectedAdvertiser,
        type: activeType,
        status,
        clickThroughUrl: asset.clickUrl.trim(),
        altText: "",
        fileName: asset.fileName,
        fileType: asset.fileType,
        previewUrl: asset.previewUrl,
        backupFileName: asset.backupFileName,
        backupPreviewUrl: asset.backupPreviewUrl,
        selectedDimension: asset.dimension || form.h5Dimension || "",
        customWidth: "",
        customHeight: "",
        brandSafetyEnabled: form.brandSafetyEnabled,
        creativeTags: asset.creativeTags ?? form.creativeTags,
        iabCategories: asset.iabCategories ?? form.iabCategories,
        assets: [{ ...asset }],
        trackers: trackerPayload,
      }));
    }
    return [{
      id: `${Date.now()}`,
      name: activeType === "HTML5" ? (form.assets[0]?.creativeName || form.h5Name || getPreviewName(activeType, form)) : (form.imgName.trim() || getPreviewName(activeType, form)),
      advertiser: selectedAdvertiser,
      type: activeType,
      status,
      clickThroughUrl: activeType === "HTML5" ? (form.assets[0]?.clickUrl || form.h5ClickUrl || "") : form.imgClickUrl.trim(),
      altText: form.imgAltText.trim(),
      fileName: activeType === "HTML5" ? (form.assets[0]?.fileName || form.fileName || "") : (imageFile?.name || imageFileLabel || ""),
      fileType: activeType === "HTML5" ? (form.assets[0]?.fileType || form.fileType || "") : (imageFile?.type || ""),
      previewUrl: activeType === "HTML5" ? (html5PreviewHtml || form.previewUrl || "") : previewImageSrc,
      backupFileName: form.backupFileName,
      backupPreviewUrl: form.backupPreviewUrl,
      selectedDimension: activeType === "HTML5" ? (form.assets[0]?.dimension || form.h5Dimension || "") : (form.imgDimension || form.h5Dimension || form.jsDimension || "Auto"),
      customWidth: form.imgWidth,
      customHeight: form.imgHeight,
      brandSafetyEnabled: form.brandSafetyEnabled,
      h5Name: form.h5Name,
      h5ClickUrl: form.h5ClickUrl,
      h5Dimension: form.h5Dimension,
      vidAdDomain: form.vidAdDomain,
      adomain: form.vidAdDomain,
      measurementVendor: form.measurementVendor,
      measurementTags: form.measurementTags,
      measurementVendors: form.measurementVendors,
      measurementTagsByVendor: form.measurementTagsByVendor,
      creativeTags: form.creativeTags,
      iabCategories: form.iabCategories,
      assets: form.assets,
      trackingPerAsset: form.trackingPerAsset,
      measurementTrackingPerAsset: form.measurementTrackingPerAsset,
      trackers: trackerPayload,
      measurementTrackers: form.measurementTrackingPerAsset ? {
        ...Object.fromEntries(form.measurementVendors.map((vendor) => [vendor, form.measurementTagsByVendor[vendor]?.map((row) => row.value) ?? [""]])),
      } : undefined,
    }];
  };
  const saveCreativeRows = (status: "Active" | "Draft") => buildSavedCreativeRows(status);
  const handleConfigureNext = useCallback(() => {
    const passed = activeType === "Image"
      ? validateImageFields()
      : activeType === "HTML5"
        ? validateHtml5Fields()
          : activeType === "JS Tag"
          ? validateJsTagFields()
          : activeType === "Audio"
            ? validateAudioFields()
            : activeType === "Native"
              ? validateNativeFields()
          : activeType === "Video"
          ? (() => {
              const isFileSource = form.vidSource === "file";
              const companionEnabled = isFileSource && form.vidCompanionAttach === "Yes";
              const nextErrors = {
                advertiser: globalAdvertiser === "All advertisers" && !selectedAdvertiser.trim() ? "Advertiser is not selected." : "",
                source: form.vidSource ? "" : "Creative Source is not selected.",
                file: (form.vidSource === "file" || !form.vidSource) && !videoFile && !form.vidFileName ? "Uploaded asset is missing." : "",
                name: form.vidSource === "file" ? (form.vidName.trim() ? "" : "Creative Name is required.") : (form.vidSource ? (form.vidName.trim() ? "" : "Creative Name is required.") : ""),
                dimension: form.vidSource === "file" && !form.vidResolution.trim() ? "Dimension is required." : "",
                protocols: !form.vidVastProtocols.trim() ? "Required VAST Protocols is required." : "",
                apiFrameworks: "",
                startDelay: "",
                linearity: "",
                skipAllowed: "",
                skipOffset: "",
                clickUrl: isFileSource ? validateRequiredHttpUrl(form.vidClickUrl, "Click-through URL is missing.") : "",
                adomain: isFileSource ? validateAdvertiserDomain(form.vidAdDomain, "Advertiser Domain is missing.") : "",
                companionAttach: companionEnabled && !form.vidCompanionAttach ? "Companion Banner selection is required." : "",
                companionSize: companionEnabled && !form.vidCompanionSize ? "Companion Banner size is required." : "",
                companionWidth: companionEnabled && form.vidCompanionSize === "Custom" && !form.vidCompanionWidth.trim() ? "Companion Banner width is required." : "",
                companionHeight: companionEnabled && form.vidCompanionSize === "Custom" && !form.vidCompanionHeight.trim() ? "Companion Banner height is required." : "",
                companionImage: companionEnabled && !form.vidCompanionImageName.trim() ? "Companion Banner image is required." : "",
                companionClickUrl: companionEnabled ? validateVideoCompanionClickUrl(form.vidCompanionClickUrl) : "",
              };
              setVideoFieldErrors(nextErrors);
              return Object.values(nextErrors).every((value) => !value);
            })()
            : true;
    setSubmitAttempted(true);
    setValidationStatus(passed ? "Validation Passed" : "Validation Failed");
    if (!passed) {
      const validationMessage = getConfigureValidationMessage();
      if (validationMessage) showToast(validationMessage);
      return;
    }
    setSubmitAttempted(false);
    if (activeStep === 1) {
      setActiveStep(2);
      showToast("Moving to tracking & macros");
    } else if (activeStep === 2) {
      const trackingPassed = validateTrackingFields();
      setValidationStatus(trackingPassed ? "Validation Passed" : "Validation Failed");
      if (!trackingPassed) return;
      setActiveStep(3);
      showToast("Moving to preview");
    }
  }, [activeStep, activeType, audioFile, form.audClickUrl, form.audFileName, form.audSource, form.audVastProtocols, form.audVastUrl, form.audVastXml, form.natBrand, form.natClickUrl, form.natName, form.natTemplate, form.natTitle, form.vidAdDomain, form.vidClickUrl, form.vidCompanionAttach, form.vidCompanionClickUrl, form.vidCompanionHeight, form.vidCompanionImageName, form.vidCompanionSize, form.vidCompanionWidth, form.vidFileName, form.vidName, form.vidResolution, form.vidSource, form.vidVastProtocols, globalAdvertiser, getConfigureValidationMessage, selectedAdvertiser, setActiveStep, setSubmitAttempted, setValidationStatus, showToast, validateAudioFields, validateHtml5Fields, validateImageFields, validateJsTagFields, validateNativeFields, validateTrackingFields, videoFile]);
  const handleFinalSave = useCallback(() => {
    const trackingPassed = validateTrackingFields();
    setSubmitAttempted(true);
    setValidationStatus(trackingPassed ? "Validation Passed" : "Validation Failed");
    if (!trackingPassed) return;
    onSaveCreative?.(saveCreativeRows("Active"));
    showToast("Creative saved successfully");
    onBack();
  }, [onBack, onSaveCreative, saveCreativeRows, setSubmitAttempted, setValidationStatus, showToast, validateTrackingFields]);
  return (
    <div className="cb-root">
      <style>{CB_CSS}</style>
      <div className="cb-module">
        <section className="cb-panel">
          <div className="cb-steps">
            {STEPS.map((step, index) => {
              const isActive = index === activeStep;
              const isLocked = (!isEditMode && index > activeStep) || (isEditMode && index === 0);
              const isDone = index === 0 || (index === 1 && setupComplete) || (index === 2 && trackingComplete) || (index === 3 && previewComplete);
              const state: StepState = isEditMode && index === 0 ? "active" : isDone && !isActive ? "done" : isActive ? "active" : "pending";
              return (
                <button
                  key={step.label}
                  type="button"
                  className={`cb-step ${state}`}
                  disabled={isLocked}
                  onClick={() => {
                    if (isLocked) return;
                    setActiveStep(index);
                  }}
                  style={isEditMode && index === 0 ? { opacity: 1, cursor: "default" } : isLocked ? { opacity: 0.72, cursor: "not-allowed" } : undefined}
                >
                  <div className="cb-step-num" style={state === "done" ? { background: "var(--blue-soft)", borderColor: "var(--blue-mid)", color: "var(--blue)" } : {}}>
                    {state === "done" ? <IcCheck /> : index + 1}
                  </div>
                  <div className="cb-step-label">
                    <b>{index === 0 && isEditMode ? `${activeType} Creative` : step.label}</b>
                    <span>{step.sub}</span>
                  </div>
                </button>
              );
            })}
          </div>
          <div className={`cb-split${isEditMode ? " edit-mode" : ""}`}>
            {isEditMode ? null : (
              <aside className="cb-rail">
                <div className="cb-rail-heading">
                  <h3>Creative Type</h3>
                  <p>Select format. The form updates dynamically.</p>
                </div>
                {RAIL_ITEMS.map((item) => {
                  const active = activeType === item.type;
                  return (
                    <button
                      key={item.type}
                      type="button"
                      className={`cb-type-row${active ? " active" : ""}`}
                      onClick={() => {
                        if (!isEditMode) setActiveType(item.type);
                      }}
                    >
                      <span className="cb-type-icon" style={{ background: item.accent.bg, color: item.accent.fg, borderColor: item.accent.border }}>
                        {item.icon}
                      </span>
                      <span>
                        <span className="cb-type-name">{item.type}</span>
                        <span className="cb-type-desc">{item.desc}</span>
                      </span>
                      {active ? (
                        <span className="cb-type-check">
                          <IcCheck />
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </aside>
            )}

            {activeStep === 3 ? (
              <main className="cb-main">
                <div className="cb-section-head">
                  <div>
                    <h2>Creative Preview</h2>
                    <p>Review and validate the creative before publishing.</p>
                  </div>
                </div>
                <div className="cb-form-section">
                  <div className="cb-fs-title">Creative Preview</div>
                  <div className="cb-fs-body">
                    {activeType === "Video" ? (
                      <div className="cb-preview-box" style={{ maxWidth: 760, margin: "0 auto" }}>
                        <div className="cb-preview-art" style={{ minHeight: 220, display: "flex", justifyContent: "center", alignItems: "center" }}>
                          {hasVideoPreview ? (
                            videoPreviewUrl || form.previewUrl ? (
                              <video
                                src={videoPreviewUrl || form.previewUrl || ""}
                                controls
                                style={{
                                  width: "100%",
                                  maxWidth: getVideoPreviewBoxSize(form.vidResolution || "640x360").width,
                                  maxHeight: getVideoPreviewBoxSize(form.vidResolution || "640x360").height,
                                  objectFit: "contain",
                                }}
                              />
                            ) : (
                              <div className="cb-preview-art-inner">
                                <div className="cb-preview-art-icon"><IcImage /></div>
                                <span className="cb-preview-art-label">Video / VAST preview</span>
                              </div>
                            )
                          ) : (
                            <div className="cb-preview-art-inner">
                              <div className="cb-preview-art-icon"><IcImage /></div>
                              <span className="cb-preview-art-label">Video / VAST preview</span>
                            </div>
                          )}
                        </div>
                        {videoFileLabel || form.vidFileName ? (
                          <div className="cb-preview-meta">
                            <b>Video Preview</b>
                            <span>{videoFileLabel || form.vidFileName}</span>
                          </div>
                        ) : null}
                        {hasVideoMeta ? (
                          <div className="cb-meta-card" style={{ marginTop: 12 }}>
                            <span className="cb-meta-label">Creative Summary</span>
                            <div style={{ marginTop: 10, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
                              {videoMetadataItems.map((item) => summaryField(item.label, item.value))}
                            </div>
                          </div>
                        ) : null}
                        {((isVideoFileSource || isVideoVastSource) && playbackItems.length) ? (
                          <div className="cb-meta-card" style={{ marginTop: 12 }}>
                            <span className="cb-meta-label">DSP Playback Rules &amp; Bid Compliance</span>
                            <div style={{ marginTop: 10, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
                              {playbackItems.map((item) => summaryField(item.label, item.value))}
                            </div>
                          </div>
                        ) : null}
                        {isVideoFileSource && form.vidClickUrl.trim() ? (
                          <div className="cb-meta-card" style={{ marginTop: 12 }}>
                            <span className="cb-meta-label">Click-through URL</span>
                            <div style={{ marginTop: 10, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 10 }}>
                              {summaryField("Click-through URL", form.vidClickUrl)}
                            </div>
                          </div>
                        ) : null}
                        {companionHasContent ? (
                          <div className="cb-meta-card" style={{ marginTop: 12 }}>
                            <span className="cb-meta-label">Companion Banner</span>
                            <div style={{ marginTop: 10, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
                              {[
                                { label: "Companion Banner", value: form.vidCompanionAttach },
                                { label: "Companion Banner Size", value: form.vidCompanionSize },
                                { label: "Width", value: form.vidCompanionWidth },
                                { label: "Height", value: form.vidCompanionHeight },
                                { label: "Companion Banner Image", value: form.vidCompanionImageName },
                                { label: "Companion Click-through URL", value: form.vidCompanionClickUrl },
                              ].filter((item) => item.value.trim()).map((item) => summaryField(item.label, item.value))}
                            </div>
                          </div>
                        ) : null}
                        {hasComplianceContent ? (
                          <div className="cb-meta-card" style={{ marginTop: 12 }}>
                            <span className="cb-meta-label">Compliance</span>
                            <div style={{ marginTop: 10, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
                              {summaryField("Advertiser Domain (adomain)", form.vidAdDomain)}
                            </div>
                          </div>
                        ) : null}
                        {isVideoFileSource && (brandSafetyItems.length || form.iabCategories.length) ? (
                          <div className="cb-meta-card" style={{ marginTop: 12 }}>
                            <span className="cb-meta-label">Brand Safety Labels</span>
                            {brandSafetyItems.length ? (
                              <div style={{ marginTop: 10, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 10 }}>
                                {brandSafetyItems.map((item) => previewFieldBox("Creative Tag", item.value))}
                              </div>
                            ) : null}
                            {form.iabCategories.length ? (
                              <div style={{ marginTop: 10 }}>
                                {previewGroupedIabCategories(form.iabCategories)}
                              </div>
                            ) : null}
                          </div>
                        ) : null}
                        {trackingTagItems.length ? (
                          <div className="cb-meta-card" style={{ marginTop: 12 }}>
                            <span className="cb-meta-label">Tracking Tags</span>
                            {previewTwoColGrid(
                              previewTrackerBlock("Impression Tracker", form.impTrackers),
                              previewTrackerBlock("Click Tracker", form.clickTrackers),
                            )}
                          </div>
                        ) : null}
                        {videoEventItems.length ? (
                          <div className="cb-meta-card" style={{ marginTop: 12 }}>
                            <span className="cb-meta-label">Video Event Tracking</span>
                            <div style={{ marginTop: 10, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
                              {videoEventItems.map((item) => summaryField(item.label, String(item.value)))}
                            </div>
                          </div>
                        ) : null}
                        {measurementItems.length ? (
                          <div className="cb-meta-card" style={{ marginTop: 12 }}>
                            <span className="cb-meta-label">Third-party Measurement Tags</span>
                            {previewMeasurementVendorGrid(form.measurementVendors, form.measurementTagsByVendor, form.measurementTags)}
                          </div>
                        ) : null}
                      </div>
                    ) : activeType === "Native" ? (
                      <NativePreviewCard form={form} advertiser={selectedAdvertiser} />
                    ) : (
                      <ImagePreviewCards assets={previewImageAssets} activeType={activeType} form={form} previewTrackerList={previewTrackerList} />
                    )}
                  </div>
                </div>
              </main>
            ) : activeStep === 2 ? (
              <main className="cb-main">
                <div className="cb-section-head">
                  <div>
                    <h2>{railTitle[activeType]}</h2>
                    <p>{railSub[activeType]}</p>
                  </div>
                  <span className="cb-badge">{activeType}</span>
                </div>
                {activeType === "Image" || activeType === "HTML5" || activeType === "JS Tag" || activeType === "Video" || activeType === "Audio" || activeType === "Native" ? (
                  <TrackingSection
                    form={form}
                    onToggleMode={toggleTrackingPerAsset}
                    onCommonChange={(next) => setForm((current) => ({ ...current, ...next }))}
                    onMeasurementToggleMode={toggleMeasurementTrackingPerAsset}
                    onMeasurementCommonChange={(next) => setForm((current) => ({ ...current, ...next }))}
                    onMeasurementAssetChange={updateAssetMeasurementTrackers}
                    onAssetTrackerChange={updateAssetTrackers}
                    onEventTrackingChange={(next) => setForm((current) => ({ ...current, ...next }))}
                    onToast={showToast}
                    activeType={activeType}
                    hideAssetLevelTrackingCheckbox
                    hideMeasurementAssetLevelTrackingCheckbox
                    trackerErrors={trackerFieldErrors}
                  />
                ) : (
                  <div className="cb-form-section">
                    <div className="cb-fs-title">Tracking &amp; Macros</div>
                    <div className="cb-fs-body">
                      <TrackerGroup label="Impression Trackers" trackers={form.impTrackers} placeholder="URL or JS tag — https://tracker.com/imp?... or <script>..." onChange={(rows) => set("impTrackers", rows)} onToast={showToast} />
                      <TrackerGroup label="Click Trackers" trackers={form.clickTrackers} placeholder="URL or JS tag — https://tracker.com/click?... or <script>..." onChange={(rows) => set("clickTrackers", rows)} onToast={showToast} />
                      <TrackerGroup label="Third-party Measurement Tags" trackers={form.viewabilityTags} placeholder="URL or JS tag — https://tracker.com/view?... or <script>..." onChange={(rows) => set("viewabilityTags", rows)} onToast={showToast} />
                    </div>
                  </div>
                )}
              </main>
            ) : (
              <main className="cb-main">
                <div className="cb-section-head">
                  <div>
                    <h2>{railTitle[activeType]}</h2>
                    <p>{railSub[activeType]}</p>
                  </div>
                  <span className="cb-badge">{activeType}</span>
                </div>
                {isEditMode ? (
                  <div className="cb-edit-top-summary">
                    <div className="cb-edit-top-card">
                      <span className="cb-meta-label">Selected Type</span>
                      <b className="cb-meta-val">{activeType}</b>
                    </div>
                    <div className="cb-edit-top-card">
                      <span className="cb-meta-label">Advertiser</span>
                      {globalAdvertiser === "All advertisers" ? (
                        <>
                          <select className={["cb-field", (activeType === "Image" ? fieldErrors.advertiser : activeType === "Audio" ? audioFieldErrors.advertiser : activeType === "Native" ? nativeFieldErrors.advertiser : activeType === "JS Tag" ? jsTagFieldState.advertiser : videoFieldErrors.advertiser) ? "error" : ""].join(" ")} value={selectedAdvertiser} onChange={(e) => { setSelectedAdvertiser(e.target.value); activeType === "Image" ? clearFieldError("advertiser") : activeType === "Audio" ? clearAudioFieldError("advertiser") : activeType === "Native" ? setNativeFieldErrors((current) => ({ ...current, advertiser: "", template: "", name: "", title: "", brand: "", clickUrl: "", asset: "" })) : activeType === "JS Tag" ? setHtml5FieldErrors((current) => ({ ...current, advertiser: "", adomain: "", file: "", clickUrl: "" })) : clearVideoFieldError("advertiser"); }} disabled={isEditMode} style={isEditMode ? { cursor: "not-allowed", background: "var(--surface-2)", color: "var(--muted)" } : undefined}>
                            <option value="">Select Advertiser</option>
                            {advertiserOptions.filter((option) => option && option !== "All advertisers").map((option) => <option key={option} value={option}>{option}</option>)}
                          </select>
                          {activeType === "Image" ? fieldErrors.advertiser ? <div style={{ color: "var(--red)", fontSize: 11.5, marginTop: 4 }}>{fieldErrors.advertiser}</div> : null : activeType === "Audio" ? audioFieldErrors.advertiser ? <div style={{ color: "var(--red)", fontSize: 11.5, marginTop: 4 }}>{audioFieldErrors.advertiser}</div> : null : activeType === "Native" ? nativeFieldErrors.advertiser ? <div style={{ color: "var(--red)", fontSize: 11.5, marginTop: 4 }}>{nativeFieldErrors.advertiser}</div> : null : activeType === "JS Tag" ? html5FieldErrors.advertiser ? <div style={{ color: "var(--red)", fontSize: 11.5, marginTop: 4 }}>{html5FieldErrors.advertiser}</div> : null : videoFieldErrors.advertiser ? <div style={{ color: "var(--red)", fontSize: 11.5, marginTop: 4 }}>{videoFieldErrors.advertiser}</div> : null}
                        </>
                      ) : (
                        <b className="cb-meta-val">{selectedAdvertiser}</b>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="cb-meta-strip" style={{ gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)" }}>
                    <div className="cb-meta-card">
                      <span className="cb-meta-label">Selected Type</span>
                      <b className="cb-meta-val">{activeType}</b>
                    </div>
                    <div className="cb-meta-card">
                      <span className="cb-meta-label">Advertiser</span>
                      {globalAdvertiser === "All advertisers" ? (
                        <>
                          <select className={["cb-field", (activeType === "Image" ? fieldErrors.advertiser : activeType === "Audio" ? audioFieldErrors.advertiser : activeType === "Native" ? nativeFieldErrors.advertiser : activeType === "JS Tag" ? jsTagFieldState.advertiser : videoFieldErrors.advertiser) ? "error" : ""].join(" ")} value={selectedAdvertiser} onChange={(e) => { setSelectedAdvertiser(e.target.value); activeType === "Image" ? clearFieldError("advertiser") : activeType === "Audio" ? clearAudioFieldError("advertiser") : activeType === "Native" ? setNativeFieldErrors((current) => ({ ...current, advertiser: "", template: "", name: "", title: "", brand: "", clickUrl: "", asset: "" })) : activeType === "JS Tag" ? setHtml5FieldErrors((current) => ({ ...current, advertiser: "", adomain: "", file: "", clickUrl: "" })) : clearVideoFieldError("advertiser"); }} disabled={isEditMode} style={isEditMode ? { cursor: "not-allowed", background: "var(--surface-2)", color: "var(--muted)" } : undefined}>
                            <option value="">Select Advertiser</option>
                            {advertiserOptions.filter((option) => option && option !== "All advertisers").map((option) => <option key={option} value={option}>{option}</option>)}
                          </select>
                          {activeType === "Image" ? fieldErrors.advertiser ? <div style={{ color: "var(--red)", fontSize: 11.5, marginTop: 4 }}>{fieldErrors.advertiser}</div> : null : activeType === "Audio" ? audioFieldErrors.advertiser ? <div style={{ color: "var(--red)", fontSize: 11.5, marginTop: 4 }}>{audioFieldErrors.advertiser}</div> : null : activeType === "Native" ? nativeFieldErrors.advertiser ? <div style={{ color: "var(--red)", fontSize: 11.5, marginTop: 4 }}>{nativeFieldErrors.advertiser}</div> : null : activeType === "JS Tag" ? html5FieldErrors.advertiser ? <div style={{ color: "var(--red)", fontSize: 11.5, marginTop: 4 }}>{html5FieldErrors.advertiser}</div> : null : videoFieldErrors.advertiser ? <div style={{ color: "var(--red)", fontSize: 11.5, marginTop: 4 }}>{videoFieldErrors.advertiser}</div> : null}
                        </>
                      ) : (
                        <b className="cb-meta-val">{selectedAdvertiser}</b>
                      )}
                    </div>
                  </div>
                )}
                {activeType === "Video" ? (
                  <div className="video-no-asset-toggle">
                    <VideoSetup
                      form={form}
                      set={set}
                      file={videoFile}
                      fileLabel={videoFileLabel}
                      onFilePick={handleVideoPick}
                      onBrandSafetyToggle={toggleBrandSafetyMode}
                      onBrandSafetyBatchChange={updateBrandSafetyBatch}
                      onBrandSafetyAssetChange={updateImageAsset}
                      onAdomainChange={() => clearVideoFieldError("adomain")}
                      isEditMode={isEditMode}
                      onVideoFieldChange={(next) => {
                        const sourceChanged = Object.prototype.hasOwnProperty.call(next, "vidSource");
                        setForm((current) => ({
                          ...current,
                          ...next,
                          ...(sourceChanged && next.vidSource !== "file" ? { vidName: "", vidResolution: "" } : {}),
                        }));
                        if (Object.prototype.hasOwnProperty.call(next, "vidSource")) clearVideoFieldError("source");
                        if (Object.prototype.hasOwnProperty.call(next, "vidClickUrl")) clearVideoFieldError("clickUrl");
                        if (Object.prototype.hasOwnProperty.call(next, "vidVastProtocols")) clearVideoFieldError("protocols");
                        if (Object.prototype.hasOwnProperty.call(next, "vidApiFrameworks")) clearVideoFieldError("apiFrameworks");
                        if (Object.prototype.hasOwnProperty.call(next, "vidStartDelay")) clearVideoFieldError("startDelay");
                        if (Object.prototype.hasOwnProperty.call(next, "vidLinearity")) clearVideoFieldError("linearity");
                        if (Object.prototype.hasOwnProperty.call(next, "vidSkipAllowed") || Object.prototype.hasOwnProperty.call(next, "vidSkipOffset")) { clearVideoFieldError("skipAllowed"); clearVideoFieldError("skipOffset"); }
                        if (Object.prototype.hasOwnProperty.call(next, "vidName")) clearVideoFieldError("name");
                        if (Object.prototype.hasOwnProperty.call(next, "vidResolution")) clearVideoFieldError("dimension");
                        if (Object.prototype.hasOwnProperty.call(next, "vidCompanionAttach")) {
                          clearVideoFieldError("companionAttach");
                          if (next.vidCompanionAttach !== "Yes") {
                            clearVideoFieldError("companionClickUrl");
                          }
                        }
                        if (Object.prototype.hasOwnProperty.call(next, "vidCompanionSize")) clearVideoFieldError("companionSize");
                        if (Object.prototype.hasOwnProperty.call(next, "vidCompanionWidth")) clearVideoFieldError("companionWidth");
                        if (Object.prototype.hasOwnProperty.call(next, "vidCompanionHeight")) clearVideoFieldError("companionHeight");
                        if (Object.prototype.hasOwnProperty.call(next, "vidCompanionImageName")) clearVideoFieldError("companionImage");
                        if (Object.prototype.hasOwnProperty.call(next, "vidCompanionClickUrl")) {
                          setVideoFieldErrors((current) => ({
                            ...current,
                            companionClickUrl: validateVideoCompanionClickUrl(String(next.vidCompanionClickUrl ?? "")),
                          }));
                        }
                      }}
                      onToast={showToast}
                      submitAttempted={submitAttempted}
                      errors={videoFieldErrors}
                    />
                  </div>
                ) : activeType === "Audio" ? (
                  <div className="video-no-asset-toggle">
                    <AudioSetup
                      form={form}
                      set={set}
                      file={audioFile}
                      fileLabel={audioFileLabel}
                      onFilePick={handleAudioPick}
                      onBrandSafetyToggle={toggleBrandSafetyMode}
                      onBrandSafetyBatchChange={updateBrandSafetyBatch}
                      onBrandSafetyAssetChange={updateImageAsset}
                      buildMeasurementTrackerMap={buildMeasurementTrackerMap}
                      onAdomainChange={() => clearAudioFieldError("adomain")}
                      isEditMode={isEditMode}
                      onAudioFieldChange={(next) => {
                        const sourceChanged = Object.prototype.hasOwnProperty.call(next, "audSource") && next.audSource !== form.audSource;
                        setForm((current) => ({
                          ...current,
                          ...next,
                          ...(sourceChanged ? {
                            audProtocol: "",
                            audApiFrameworks: "",
                            audVastProtocols: "",
                            audDuration: "",
                            audMimeType: "",
                            audBitrate: "",
                            audSampleRate: "",
                            audChannels: "",
                            audFileName: "",
                            audFileType: "",
                            audFileSize: "",
                            audResolution: "",
                            audAspectRatio: "",
                            audVastUrl: "",
                            audVastXml: "",
                            audVastVersion: "",
                            audMediaFileUrl: "",
                            audStartDelay: "",
                            audStartDelaySeconds: "",
                            audLinearity: "",
                            audSkipAllowed: "0",
                            audSkipOffset: "",
                            audCompanionAttach: "No",
                            audCompanionSize: "",
                            audCompanionWidth: "",
                            audCompanionHeight: "",
                            audCompanionImageName: "",
                            audCompanionClickUrl: "",
                            previewUrl: "",
                            assets: [],
                          } : {}),
                        }));
      if (sourceChanged) {
        clearAudioFieldError("source");
        setAudioFile(null);
        setAudioFileLabel("");
        setAudioPreviewUrl("");
      }
        if (Object.prototype.hasOwnProperty.call(next, "audName")) clearAudioFieldError("name");
        if (Object.prototype.hasOwnProperty.call(next, "audResolution")) clearAudioFieldError("dimension");
        if (Object.prototype.hasOwnProperty.call(next, "audClickUrl")) clearAudioFieldError("clickUrl");
                        if (Object.prototype.hasOwnProperty.call(next, "audVastUrl") || Object.prototype.hasOwnProperty.call(next, "audVastXml")) clearAudioFieldError("file");
                        if (Object.prototype.hasOwnProperty.call(next, "audVastProtocols")) clearAudioFieldError("protocols");
                        if (Object.prototype.hasOwnProperty.call(next, "audApiFrameworks")) clearAudioFieldError("apiFrameworks");
                        if (Object.prototype.hasOwnProperty.call(next, "audStartDelay")) clearAudioFieldError("startDelay");
                        if (Object.prototype.hasOwnProperty.call(next, "audLinearity")) clearAudioFieldError("linearity");
                        if (Object.prototype.hasOwnProperty.call(next, "audSkipAllowed") || Object.prototype.hasOwnProperty.call(next, "audSkipOffset")) {
                          clearAudioFieldError("skipAllowed");
                          clearAudioFieldError("skipOffset");
                        }
                        if (Object.prototype.hasOwnProperty.call(next, "audCompanionAttach")) clearAudioFieldError("companionAttach");
                        if (Object.prototype.hasOwnProperty.call(next, "audCompanionSize")) clearAudioFieldError("companionSize");
                        if (Object.prototype.hasOwnProperty.call(next, "audCompanionWidth")) clearAudioFieldError("companionWidth");
                        if (Object.prototype.hasOwnProperty.call(next, "audCompanionHeight")) clearAudioFieldError("companionHeight");
                        if (Object.prototype.hasOwnProperty.call(next, "audCompanionImageName")) clearAudioFieldError("companionImage");
                        if (Object.prototype.hasOwnProperty.call(next, "audCompanionClickUrl")) clearAudioFieldError("companionClickUrl");
                      }}
                      onToast={showToast}
                      submitAttempted={submitAttempted}
                      errors={audioFieldErrors}
                    />
                  </div>
                ) : (
                  <div className="cb-form-section">
                    <div className="cb-fs-title">Creative Assets &amp; Destination</div>
                    <div className="cb-fs-body">
                      {activeType === "Image" && <><ImageSetup form={form} set={set} file={imageFile} fileLabel={imageFileLabel} onFilesPick={addImageAssets} onDeleteSelection={clearImageUploadSelection} errors={imageFieldErrors} assetErrors={imageAssetFieldErrors} onDimensionChange={(dimension) => { const normalized = dimension.replace(/\s*[x×]\s*/i, "x").trim(); if (isEditMode && imageFileDimension && imageFileDimension !== normalized) { set("imgDimension", normalized); set("imgWidth", ""); set("imgHeight", ""); showFieldErrors({ uploadDimension: "Creative dimension does not match the uploaded image." }); return; } const parts = normalized.match(/^(\d+)x(\d+)$/i); if (parts) { set("imgWidth", parts[1]); set("imgHeight", parts[2]); } set("imgDimension", normalized); clearFieldError("uploadDimension"); }} onFieldBlur={(field) => { markTouched(field); }} onAssetChange={updateImageAsset} onAssetRemove={removeImageAsset} onCommonClickUrlChange={updateCommonClickUrl} isEditMode={isEditMode} onAdomainChange={() => clearFieldError("adomain")} /><BrandSafetySection form={form} onToggleMode={toggleBrandSafetyMode} onBatchChange={updateBrandSafetyBatch} onAssetChange={updateImageAsset} hideModeToggle={isEditMode} locked={isEditMode} /></>}
                      {activeType === "Native" && <NativeSetup form={form} set={set} submitAttempted={submitAttempted} errors={nativeFieldErrors} advertiser={selectedAdvertiser} isEditMode={isEditMode} onBrandSafetyBatchChange={updateBrandSafetyBatch} onBrandSafetyAssetChange={updateImageAsset} onAdomainChange={() => clearNativeFieldError("adomain")} />}
                      {activeType === "HTML5" && <><HTML5Setup form={form} set={set} errors={html5FieldState} assetErrors={html5AssetFieldErrors} onAssetChange={updateImageAsset} onAssetRemove={removeImageAsset} onFilesPick={handleHtml5Pick} onDeleteSelection={clearHtml5UploadSelection} onCommonClickUrlChange={updateCommonClickUrl} isEditMode={isEditMode} onAdomainChange={() => clearHtml5FieldError("adomain")} /><BrandSafetySection form={form} onToggleMode={toggleBrandSafetyMode} onBatchChange={updateBrandSafetyBatch} onAssetChange={updateImageAsset} hideModeToggle={isEditMode} locked={isEditMode} /></>}
                      {activeType === "JS Tag" && <JSTagSetup form={form} set={set} errors={jsTagFieldState} assetErrors={jsTagAssetFieldErrors} onAssetChange={updateJsTagAsset} onAssetAdd={addJsTagAsset} onAssetRemove={removeJsTagAsset} onBrandSafetyChange={updateBrandSafetyBatch} onToggleMode={toggleBrandSafetyMode} onAdomainChange={() => clearHtml5FieldError("adomain")} isEditMode={isEditMode} />}
                      {activeType === "Category Based" && <div style={{ opacity: 0.45, filter: "grayscale(1)", pointerEvents: "none" }}><CategorySetup form={form} set={set} /></div>}
                    </div>
                  </div>
                )}
              </main>
            )}
          </div>
          <div className="cb-action-bar">
            {activeStep === 3 ? (
              <>
                <button className="cb-btn red" onClick={() => { showToast("Creative creation aborted"); onBack(); }}>Abort</button>
                {!isEditMode ? <button className="cb-btn soft" onClick={() => { onSaveDraftCreative?.(saveCreativeRows("Draft")); showToast("Draft saved successfully"); onBack(); }}>Save Draft</button> : null}
                <button className="cb-btn primary" onClick={handleFinalSave}>{isEditMode ? "Update" : "Save"}</button>
              </>
            ) : (
              <>
                <button className="cb-btn red" onClick={() => { showToast("Creative creation aborted"); onBack(); }}>Abort</button>
                {!isEditMode ? <button className="cb-btn soft" onClick={() => { onSaveDraftCreative?.(saveCreativeRows("Draft")); showToast("Draft saved successfully"); onBack(); }}>Save Draft</button> : null}
                <button className="cb-btn primary" onClick={handleConfigureNext}>{isEditMode ? "Update" : "Save & Next"}{!isEditMode ? <IcNext /> : null}</button>
              </>
            )}
          </div>
        </section>
      </div>
      <div className={`cb-toast${toastVisible ? " show" : ""}`}>{toastMsg}</div>
    </div>
  );
}
