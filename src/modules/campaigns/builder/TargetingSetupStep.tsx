import { useEffect, useRef, useState } from "react";
import { ChevronDown, Layers3, Monitor, Smartphone, Tv2, X, type LucideIcon } from "lucide-react";
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/primitives";

type TargetingSetupStepProps = {
  hasPlatformSelection: boolean;
  hasCreativeTypeSelection: boolean;
  form: any;
  targetingErrors: Record<string, string>;
  toggleArrayValue: (key: any, value: string) => void;
  platformOptions: string[];
  creativeTypeOptions: string[];
  mediumOptions: string[];
  osCatalog: Array<{ name: string; iconPath: string; versions: string[] }>;
  toggleOsVersion: (osName: string, version: string) => void;
  setForm: (value: any) => void;
  platformTargeting: string[];
  setTargetingErrors: (value: any) => void;
  updateField: (key: any, value: any) => void;
  brandDropdownOpen: boolean;
  setBrandDropdownOpen: (value: boolean | ((prev: boolean) => boolean)) => void;
  deviceBrandOptions: string[];
  toggleDeviceBrand: (brand: string) => void;
  deviceBrandModelLibrary: Record<string, string[]>;
  removeDeviceBrand: (brand: string) => void;
  openModelDropdownForBrand: string | null;
  setOpenModelDropdownForBrand: (value: string | null | ((prev: string | null) => string | null)) => void;
  updateDeviceBrandConfig: (brand: string, patch: any) => void;
  devicePricingOptions: string[];
};

function SectionCard({
  title,
  description,
  children,
  collapsible = false,
  defaultCollapsed = false,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
}) {
  const [expanded, setExpanded] = useState(!defaultCollapsed);
  return (
    <Card className="rounded-[18px] border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <CardHeader className="w-full pb-2.5">
        <div className="flex w-full items-center justify-between gap-3">
          <div className="min-w-0">
            <CardTitle className="text-[14px] font-semibold uppercase tracking-[0.12em] text-slate-600">{title}</CardTitle>
            {description ? <CardDescription className="text-[13px] font-normal text-slate-500">{description}</CardDescription> : null}
          </div>
          {collapsible ? (
            <button
              type="button"
              onClick={() => setExpanded((current) => !current)}
              className="ml-auto inline-flex shrink-0 items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-[12px] font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-100 hover:text-blue-800"
            >
              {expanded ? "Collapse" : "Expand"}
              <ChevronDown className={["h-4 w-4 shrink-0 text-blue-500 transition-transform", expanded ? "rotate-180" : ""].join(" ")} />
            </button>
          ) : null}
        </div>
      </CardHeader>
      {expanded ? <CardContent className="pt-0">{children}</CardContent> : null}
    </Card>
  );
}

function SelectionPill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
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

function HelpTooltip({ text }: { text: string }) {
  return (
    <span
      className="relative inline-flex h-[16px] w-[16px] items-center justify-center rounded-full border text-[10px] font-semibold leading-none text-amber-700"
      style={{ borderColor: "#fcd9a8", background: "#fffbf0" }}
      aria-label={text}
      role="img"
    >
      i
      <span
        className="pointer-events-none absolute left-1/2 top-full z-30 mt-2 hidden w-[320px] -translate-x-1/2 rounded-md border px-3 py-3 text-left text-[12px] font-medium leading-5 text-slate-700 shadow-lg group-hover:block"
        style={{ borderColor: "#fcd9a8", background: "#fffbf0" }}
      >
        {text}
      </span>
    </span>
  );
}

const osGroupDefinitions: Array<{ id: string; name: string; icon: LucideIcon; members: string[] }> = [
  { id: "mobile", name: "Mobile & Tablet", icon: Smartphone, members: ["Android", "iOS", "iPadOS", "KaiOS", "HarmonyOS", "Windows Phone", "BlackBerry"] },
  { id: "desktop", name: "Desktop", icon: Monitor, members: ["Windows", "Mac OS", "Chrome OS", "Linux"] },
  { id: "ctv", name: "Connected TV", icon: Tv2, members: ["tvOS", "Android TV", "Fire OS", "Roku OS", "Tizen", "webOS"] },
  { id: "other", name: "Others", icon: Layers3, members: ["Other"] },
];

function displayOsLabel(name: string) {
  return name === "Mac OS" ? "macOS" : name;
}

function groupIconTone(groupId: string, active: boolean) {
  const inactiveTone =
    groupId === "mobile"
      ? "border-blue-200 bg-blue-50 text-blue-600"
      : groupId === "desktop"
        ? "border-indigo-200 bg-indigo-50 text-indigo-600"
        : groupId === "ctv"
          ? "border-violet-200 bg-violet-50 text-violet-600"
          : "border-emerald-200 bg-emerald-50 text-emerald-600";

  if (!active) return inactiveTone;

  return groupId === "mobile"
    ? "border-blue-300 bg-blue-100 text-blue-700"
    : groupId === "desktop"
      ? "border-indigo-300 bg-indigo-100 text-indigo-700"
      : groupId === "ctv"
        ? "border-violet-300 bg-violet-100 text-violet-700"
      : "border-emerald-300 bg-emerald-100 text-emerald-700";
}

function describeDisabledOsGroup(groupId: string) {
  if (groupId === "ctv") return "Connected TV";
  if (groupId === "desktop") return "Desktop";
  if (groupId === "other") return "Others";
  return "Mobile & Tablet";
}

const brandOptionGroups = [
  {
    label: "Phones & Tablets",
    brands: ["Apple", "Samsung", "Google", "OnePlus", "Xiaomi", "Sony", "Motorola", "Huawei", "Oppo", "Vivo", "Realme", "Honor", "Asus", "Nothing", "Nokia", "Lenovo"],
  },
  {
    label: "CTV / Streaming Devices",
    brands: ["Roku", "Vizio", "LG", "Amazon Fire TV", "Apple TV", "Google TV", "Hisense", "Philips"],
  },
] as const;

const brandLogoColors: Record<string, string> = {
  Apple: "#1c1f2a",
  Samsung: "#1657d1",
  Google: "#f0a500",
  OnePlus: "#e0473c",
  Xiaomi: "#7a5cf0",
  Sony: "#00c896",
  Motorola: "#5b6072",
  Huawei: "#c0392b",
  Oppo: "#2ecc71",
  Vivo: "#3f8efc",
  Realme: "#f5b301",
  Honor: "#0090ff",
  Asus: "#0a0a0a",
  Nothing: "#1c1f2a",
  Nokia: "#124191",
  Lenovo: "#e0473c",
  Roku: "#5b6072",
  Vizio: "#5b6072",
  LG: "#5b6072",
  "Amazon Fire TV": "#5b6072",
  "Apple TV": "#5b6072",
  "Google TV": "#5b6072",
  Hisense: "#5b6072",
  Philips: "#5b6072",
};

const brandLogoText: Record<string, string> = {
  Apple: "",
  Samsung: "S",
  Google: "G",
  OnePlus: "O+",
  Xiaomi: "X",
  Sony: "SN",
  Motorola: "M",
  Huawei: "H",
  Oppo: "O",
  Vivo: "V",
  Realme: "R",
  Honor: "H",
  Asus: "A",
  Nothing: "N",
  Nokia: "N",
  Lenovo: "L",
  Roku: "R",
  Vizio: "V",
  LG: "LG",
  "Amazon Fire TV": "FTV",
  "Apple TV": "",
  "Google TV": "GTV",
  Hisense: "HS",
  Philips: "P",
};

function getBrandBadgeColor(brand: string) {
  return brandLogoColors[brand] ?? "#5b6072";
}

function getBrandBadgeText(brand: string) {
  return brandLogoText[brand] ?? brand.slice(0, 2).toUpperCase();
}

function formatSelectedModelsTooltip(models: string[], totalCount: number) {
  if (!models.length) {
    return { count: "0 selected", models: "None selected" };
  }

  const count = models.length === totalCount && totalCount > 0 ? `All ${totalCount} selected` : `${models.length} of ${totalCount} selected`;
  const preview = models.slice(0, 3).join(", ");
  const modelText = models.length === totalCount && totalCount > 0 ? "All models selected" : models.length > 3 ? `${preview}, ...` : preview;

  return { count, models: modelText };
}

export default function TargetingSetupStep(props: TargetingSetupStepProps) {
  const {
    hasPlatformSelection,
    hasCreativeTypeSelection,
    form,
    targetingErrors,
    toggleArrayValue,
    platformOptions,
    creativeTypeOptions,
    mediumOptions,
    osCatalog,
    toggleOsVersion,
    setForm,
    platformTargeting,
    setTargetingErrors,
    updateField,
    brandDropdownOpen,
    setBrandDropdownOpen,
    deviceBrandOptions,
    toggleDeviceBrand,
    deviceBrandModelLibrary,
    removeDeviceBrand,
    openModelDropdownForBrand,
    setOpenModelDropdownForBrand,
    updateDeviceBrandConfig,
    devicePricingOptions,
  } = props;

  const [activeOsGroup, setActiveOsGroup] = useState(0);
  const [activeOsIndex, setActiveOsIndex] = useState(0);
  const [brandModelSearch, setBrandModelSearch] = useState("");
  const [brandSearch, setBrandSearch] = useState("");
  const brandDropdownRef = useRef<HTMLDivElement | null>(null);

  const osGroups = osGroupDefinitions.map((group) => ({
    ...group,
    os: osCatalog.filter((item) => group.members.includes(item.name)),
  }));

  const currentGroup = osGroups[activeOsGroup] ?? osGroups[0];
  const currentOs = currentGroup?.os[activeOsIndex] ?? currentGroup?.os[0];
  const currentOsName = currentOs?.name ?? "";
  const currentOsVersions = currentOs?.versions ?? [];
  const currentSelection = currentOsName ? form.osSelections[currentOsName] ?? [] : [];
  const currentIsSelected = currentOsName ? Boolean(form.osSelectionModes?.[currentOsName]) : false;
  const CurrentGroupIcon = currentGroup?.icon;
  const platformMode = platformTargeting.includes("CTV")
    ? "ctv"
    : platformTargeting.some((item) => ["Desktop", "Mobile", "Tablet"].includes(item))
      ? "device"
      : "all";

  const groupDisabledByPlatform = (groupId: string) => (platformMode === "ctv" ? groupId !== "ctv" : platformMode === "device" ? groupId === "ctv" : false);

  useEffect(() => {
    const firstEnabledGroupIndex = osGroups.findIndex((group) => !groupDisabledByPlatform(group.id));
    if (firstEnabledGroupIndex === -1) return;
    if (groupDisabledByPlatform(currentGroup?.id ?? "")) {
      setActiveOsGroup(firstEnabledGroupIndex);
      setActiveOsIndex(0);
    }
  }, [activeOsGroup, currentGroup?.id, osGroups, platformMode]);

  useEffect(() => {
    if (!openModelDropdownForBrand) {
      setBrandModelSearch("");
    }
  }, [openModelDropdownForBrand]);

  useEffect(() => {
    if (!brandDropdownOpen) {
      setBrandSearch("");
    }
  }, [brandDropdownOpen]);

  useEffect(() => {
    const handleDocumentMouseDown = (event: MouseEvent) => {
      if (!brandDropdownOpen) return;
      if (brandDropdownRef.current && !brandDropdownRef.current.contains(event.target as Node)) {
        setBrandDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleDocumentMouseDown);
    return () => document.removeEventListener("mousedown", handleDocumentMouseDown);
  }, [brandDropdownOpen, setBrandDropdownOpen]);

  const currentEditBrand = openModelDropdownForBrand;
  const currentEditModels = currentEditBrand ? (deviceBrandModelLibrary[currentEditBrand] ?? []) : [];
  const currentEditSelection = currentEditBrand ? form.deviceBrandConfigs[currentEditBrand]?.models ?? [] : [];
  const currentEditFilteredModels = currentEditModels.filter((model) => model.toLowerCase().includes(brandModelSearch.trim().toLowerCase()));
  return (
    <>
      <SectionCard title="Platform, Creative Type, and Medium">
        <div className="overflow-hidden rounded-[20px] border border-slate-200">
          <div className="grid md:grid-cols-3">
            {[
              { key: "platform", label: "Select Platform Targeting", active: true },
              { key: "creative", label: "Select Creative Type", required: true, active: hasPlatformSelection },
              { key: "medium", label: "Select Medium", active: hasCreativeTypeSelection },
            ].map((tab, index) => (
              <div key={tab.key} className={["border-b px-6 py-4 text-[16px] font-semibold", index < 2 ? "md:border-r" : "", tab.active ? "border-slate-200 bg-white text-slate-900" : "border-slate-200 bg-slate-50 text-slate-400"].join(" ")}>
                <span>{tab.label}</span>
                {"required" in tab && tab.required ? <span className="text-red-500"> *</span> : null}
              </div>
            ))}
          </div>

          <div className="grid gap-4 p-4 md:grid-cols-3">
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {platformOptions.map((option) => (
                  <SelectionPill key={option} active={form.platformTargeting.includes(option)} onClick={() => toggleArrayValue("platformTargeting", option)}>
                    {option}
                  </SelectionPill>
                ))}
              </div>
              <div className="text-xs text-slate-500">Select at least one platform to continue.</div>
              {targetingErrors.platformTargeting ? <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{targetingErrors.platformTargeting}</div> : null}
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {creativeTypeOptions.map((option) => (
                  <button key={option} type="button" disabled={!hasPlatformSelection} onClick={() => toggleArrayValue("creativeTypes", option)} className={["inline-flex h-10 items-center justify-center rounded-xl border px-4 text-sm font-medium transition", !hasPlatformSelection ? "cursor-not-allowed border-slate-200 bg-slate-50 text-slate-300" : form.creativeTypes.includes(option) ? "border-blue-300 bg-blue-50 text-blue-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-blue-50"].join(" ")}>
                    {option}
                  </button>
                ))}
              </div>
              {targetingErrors.creativeTypes ? <div className="text-xs font-medium text-red-600">{targetingErrors.creativeTypes}</div> : null}
              <div className="text-xs text-slate-500">Creative Type stays disabled until Platform is selected.</div>
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {mediumOptions.map((option) => (
                  <button key={option} type="button" disabled={!hasCreativeTypeSelection} onClick={() => toggleArrayValue("mediums", option)} className={["inline-flex h-10 items-center justify-center rounded-xl border px-4 text-sm font-medium transition", !hasCreativeTypeSelection ? "cursor-not-allowed border-slate-200 bg-slate-50 text-slate-300" : form.mediums.includes(option) ? "border-blue-300 bg-blue-50 text-blue-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-blue-50"].join(" ")}>
                    {option}
                  </button>
                ))}
              </div>
              <div className="text-xs text-slate-500">Medium stays disabled until Creative Type is selected.</div>
            </div>
          </div>

        </div>
      </SectionCard>

      {form.creativeTypes.includes("Video") || form.creativeTypes.includes("Audio") ? (
        <SectionCard title="Audio / Video Delivery Configuration" collapsible defaultCollapsed>
          <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-4 md:p-5">
            {[
              {
                label: "Start Delay / Position",
                key: "videoDeliveryPosition",
                tooltip:
                  "Controls which position in the content stream this campaign will fire. Pre-roll plays before content begins, mid-roll plays during content, post-roll plays after content ends. Only bid requests matching the selected position will be eligible for this campaign.",
                options: ["Pre-roll", "Mid-roll", "Post-roll"],
              },
              {
                label: "Placement Type",
                key: "videoDeliveryPlacement",
                tooltip:
                  "Defines the type of video environment this campaign will target. In-stream plays inside a video player where a user is actively watching content. In-Banner is a video ad that runs inside a standard display banner slot. In-Article loads and plays dynamically between paragraphs of editorial or article content. In-Feed appears inside a scrollable content feed, social feed, or product listing feed. Interstitial covers all or a significant portion of the screen and remains fully visible while displayed.",
                options: ["In-Stream", "In-Banner", "In-Article", "In-Feed", "Interstitial"],
              },
              {
                label: "Reward Type",
                key: "videoDeliveryRewardType",
                tooltip:
                  "Specifies whether this campaign targets rewarded inventory. In a rewarded slot, the user opts in to watch the ad in exchange for a reward such as virtual currency, extra lives, or unlocked content. Rewarded slots are always non-skippable and full-screen. Only select Rewarded if your creative is designed for this format and has Skip set to No.",
                options: ["Rewarded", "Non-rewarded"],
              },
              {
                label: "Skippability",
                key: "videoDeliverySkippability",
                tooltip:
                  "Controls whether this campaign bids on slots where the user can skip the ad or slots where the ad must be watched in full. Non-skippable slots deliver higher completion rates but command a higher CPM. Skippable slots are more cost-efficient, but only users with genuine interest will watch beyond the skip point.",
                options: ["Skippable", "Non-skippable"],
              },
              {
                label: "Playback Method",
                key: "videoDeliveryPlayback",
                tooltip:
                  "Filters inventory based on how the video player initiates playback and whether audio is on by default. This directly affects creative performance. A dialogue-heavy creative will underperform in a muted autoplay environment. Match the playback method to how your creative communicates its message.",
                options: ["Autoplay (Sound On)", "Autoplay (Sound Off)", "Click to Play"],
              },
            ].map((group) => (
              <div key={group.key} className="space-y-2.5">
                <div className="flex items-center gap-2 text-[14px] font-semibold text-slate-700">
                  <span>{group.label}</span>
                  <span className="group inline-flex">
                    <HelpTooltip text={group.tooltip} />
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {group.options.map((option) => {
                    const active = Array.isArray(form[group.key]) ? form[group.key].includes(option) : false;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => toggleArrayValue(group.key, option)}
                        className={[
                          "inline-flex h-10 items-center justify-center rounded-xl border px-4 text-sm font-medium transition",
                          active ? "border-blue-300 bg-blue-50 text-blue-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-blue-50",
                        ].join(" ")}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      ) : null}

      <SectionCard title="OS & Versions" collapsible defaultCollapsed>
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 md:p-5">
          <div className="grid items-stretch gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {osGroups.map((group, groupIndex) => {
              const selectedCount = group.os.filter((item) => Boolean(form.osSelectionModes?.[item.name])).length;
              const Icon = group.icon;
              const disabled = groupDisabledByPlatform(group.id);
              return (
                <div
                  key={group.id}
                  role="button"
                  aria-disabled={disabled}
                  tabIndex={disabled ? -1 : 0}
                  onClick={() => {
                    if (disabled) {
                      setTargetingErrors((prev: Record<string, string>) => ({
                        ...prev,
                        osVersions:
                          platformMode === "ctv"
                            ? `${describeDisabledOsGroup(group.id)} cannot be selected when Connected TV targeting is enabled.`
                            : "Connected TV cannot be selected when Desktop, Mobile, or Tablet targeting is already selected.",
                      }));
                      return;
                    }
                    setTargetingErrors((prev: Record<string, string>) => ({ ...prev, osVersions: "" }));
                    setActiveOsGroup(groupIndex);
                    setActiveOsIndex(0);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      if (disabled) {
                        setTargetingErrors((prev: Record<string, string>) => ({
                          ...prev,
                          osVersions:
                            platformMode === "ctv"
                              ? `${describeDisabledOsGroup(group.id)} cannot be selected when Connected TV targeting is enabled.`
                              : "Connected TV cannot be selected when Desktop, Mobile, or Tablet targeting is already selected.",
                        }));
                        return;
                      }
                      setTargetingErrors((prev: Record<string, string>) => ({ ...prev, osVersions: "" }));
                      setActiveOsGroup(groupIndex);
                      setActiveOsIndex(0);
                    }
                  }}
                  className={[
                    "grid min-h-[160px] grid-rows-[auto_auto_1fr] gap-y-3 rounded-2xl border bg-white p-4 text-left transition",
                    disabled
                      ? "cursor-not-allowed border-slate-200 bg-slate-50 opacity-70"
                      : activeOsGroup === groupIndex
                        ? "border-blue-300 bg-blue-50 ring-1 ring-blue-100"
                        : "border-slate-200 hover:border-blue-200",
                  ].join(" ")}
                >
                  <div className="flex items-start gap-3">
                    <div className={["flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border", groupIconTone(group.id, activeOsGroup === groupIndex)].join(" ")}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 pt-0.5">
                      <div className="text-[14px] font-semibold leading-5 text-slate-900">{group.name}</div>
                      <div className={["mt-1 text-[12px]", activeOsGroup === groupIndex ? "font-semibold text-blue-700" : "text-slate-500"].join(" ")}>
                        {selectedCount} of {group.os.length} selected
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap content-start gap-1.5">
                    {group.os.map((os) => {
                      const isSelected = Boolean(form.osSelectionModes?.[os.name]);
                      return (
                        <span
                          key={os.name}
                          className={["rounded-full border px-2 py-1 text-[11px] font-medium", isSelected ? "border-blue-300 bg-blue-50 text-blue-700" : "border-slate-200 bg-white text-slate-600"].join(" ")}
                        >
                          {displayOsLabel(os.name)}
                        </span>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-[12px] border border-slate-200 bg-[#fbfcff]">
            <div className="flex flex-col gap-4 border-b border-slate-200 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                  <div className="flex items-center gap-2">
                  {CurrentGroupIcon ? (
                    <span className={["flex h-8 w-8 items-center justify-center rounded-xl border", groupIconTone(currentGroup.id, true)].join(" ")}>
                      <CurrentGroupIcon className="h-4.5 w-4.5" />
                    </span>
                  ) : null}
                  <div className="text-[16px] font-semibold text-slate-900">{currentGroup ? currentGroup.name : "OS & Versions"}</div>
                </div>
                <div className="mt-1 text-[13px] font-normal text-slate-500">Select an OS from the left, then choose its versions on the right.</div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!currentGroup) return;
                    setForm((current: any) => {
                      const nextSelections = { ...current.osSelections };
                      const nextModes = { ...current.osSelectionModes };
                      currentGroup.os.forEach((os) => {
                        nextModes[os.name] = true;
                        nextSelections[os.name] = [...os.versions];
                      });
                      return { ...current, osSelectionModes: nextModes, osSelections: nextSelections };
                    });
                  }}
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-3.5 text-[13px] font-normal text-slate-500 transition hover:border-slate-300"
                >
                  Select All OS
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!currentGroup) return;
                    setForm((current: any) => {
                      const nextSelections = { ...current.osSelections };
                      const nextModes = { ...current.osSelectionModes };
                      currentGroup.os.forEach((os) => {
                        nextModes[os.name] = false;
                        nextSelections[os.name] = [];
                      });
                      return { ...current, osSelectionModes: nextModes, osSelections: nextSelections };
                    });
                  }}
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-3.5 text-[13px] font-normal text-slate-500 transition hover:border-slate-300"
                >
                  Clear All
                </button>
              </div>
            </div>

            <div className="grid min-h-[390px] gap-0 overflow-hidden rounded-b-[12px] md:grid-cols-[330px_1fr]">
              <div className="border-r border-slate-200 bg-[#f8fafd] p-2.5">
                {currentGroup?.os.map((os, osIndex) => {
                  const selectedVersions = form.osSelections[os.name] ?? [];
                  const hasSelection = Boolean(form.osSelectionModes?.[os.name]);
                  const currentGroupBlocked = groupDisabledByPlatform(currentGroup?.id ?? "");
                  const countText = os.versions.length
                    ? `${selectedVersions.length} of ${os.versions.length} versions`
                    : hasSelection
                      ? "All versions"
                      : "Not selected";

                  return (
                    <button
                      key={os.name}
                      type="button"
                      onClick={() => {
                        if (currentGroupBlocked) {
                          setTargetingErrors((prev: Record<string, string>) => ({
                            ...prev,
                            osVersions:
                              platformMode === "ctv"
                                ? `${describeDisabledOsGroup(currentGroup?.id ?? "")} cannot be selected when Connected TV targeting is enabled.`
                                : "Connected TV cannot be selected when Desktop, Mobile, or Tablet targeting is already selected.",
                          }));
                          return;
                        }
                        setTargetingErrors((prev: Record<string, string>) => ({ ...prev, osVersions: "" }));
                        setActiveOsIndex(osIndex);
                      }}
                      className={[
                        "mb-1.5 flex w-full items-center justify-between rounded-[10px] border px-3 py-3 text-left transition",
                        currentGroupBlocked
                          ? "cursor-not-allowed border-transparent bg-transparent opacity-70"
                          : hasSelection
                            ? "border-blue-200 bg-white shadow-[0_2px_7px_rgba(30,70,140,0.06)]"
                            : "border-transparent bg-transparent hover:bg-white",
                        activeOsIndex === osIndex ? "ring-1 ring-blue-200" : "",
                      ].join(" ")}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={[
                            "inline-flex h-[18px] w-[18px] items-center justify-center rounded-[5px] border text-[12px] font-bold",
                            hasSelection ? "border-blue-300 bg-blue-50 text-blue-700" : "border-slate-300 bg-white text-transparent",
                          ].join(" ")}
                        >
                          ✓
                        </span>
                        <div>
                          <div className="text-[13px] font-semibold text-slate-900">{displayOsLabel(os.name)}</div>
                          <div className="text-[13px] font-normal text-slate-500">{countText}</div>
                        </div>
                      </div>
                      <span className="text-slate-400">›</span>
                    </button>
                  );
                })}
              </div>

              <div className="p-5">
                {currentOs ? (
                  <>
                    <div className="flex flex-col gap-4 border-b border-slate-200 pb-4 lg:flex-row lg:items-start lg:justify-between">
                      <div>
                        <div className="text-[17px] font-semibold text-slate-900">{displayOsLabel(currentOs.name)}</div>
                        <div className={["mt-1 text-[12px]", currentIsSelected ? "font-semibold text-blue-700" : "text-slate-500"].join(" ")}>
                          {currentIsSelected ? "Selected for targeting" : "Not selected"}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (!currentOsName) return;
                            setForm((current: any) => ({
                              ...current,
                              osSelectionModes: {
                                ...current.osSelectionModes,
                                [currentOsName]: !Boolean(current.osSelectionModes?.[currentOsName]),
                              },
                              osSelections: {
                                ...current.osSelections,
                                [currentOsName]: current.osSelections[currentOsName] ?? [],
                              },
                            }));
                          }}
                          className={[
                            "inline-flex h-10 items-center justify-center rounded-xl border px-3.5 text-sm font-semibold transition",
                            currentIsSelected ? "border-slate-200 bg-white text-slate-700 hover:border-slate-300" : "border-blue-300 bg-blue-50 text-blue-700",
                          ].join(" ")}
                        >
                          {currentIsSelected ? "Remove OS" : "Select OS"}
                        </button>
                        {currentOsVersions.length ? (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                if (!currentOsName) return;
                              setForm((current: any) => ({
                                ...current,
                                osSelectionModes: {
                                  ...current.osSelectionModes,
                                  [currentOsName]: true,
                                },
                                osSelections: {
                                  ...current.osSelections,
                                  [currentOsName]: [...currentOsVersions],
                                  },
                                }));
                              }}
                              className="inline-flex h-10 items-center justify-center rounded-xl border border-blue-300 bg-blue-50 px-3.5 text-sm font-semibold text-blue-700 transition hover:border-blue-400"
                            >
                              Select All Versions
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (!currentOsName) return;
                              setForm((current: any) => ({
                                ...current,
                                osSelectionModes: {
                                  ...current.osSelectionModes,
                                  [currentOsName]: true,
                                },
                                osSelections: {
                                  ...current.osSelections,
                                  [currentOsName]: [],
                                  },
                                }));
                              }}
                              className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-3.5 text-[13px] font-normal text-slate-500 transition hover:border-slate-300"
                            >
                              Clear Versions
                            </button>
                          </>
                        ) : null}
                      </div>
                    </div>

                    <div className="mt-4">
                      <div className="mb-2.5 text-[12px] font-semibold uppercase tracking-[0.05em] text-slate-500">Versions</div>
                      {currentOsVersions.length ? (
                        <div className="flex flex-wrap gap-2">
                          {currentOsVersions.map((version) => (
                            <button
                              key={version}
                              type="button"
                              disabled={groupDisabledByPlatform(currentGroup.id)}
                              onClick={() => toggleOsVersion(currentOs.name, version)}
                              className={[
                                "rounded-lg border px-3 py-2 text-[12px] font-medium transition",
                                groupDisabledByPlatform(currentGroup.id)
                                  ? "cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400 opacity-70"
                                  : currentSelection.includes(version)
                                    ? "border-blue-300 bg-blue-50 text-blue-700"
                                    : "border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:bg-blue-50",
                              ].join(" ")}
                            >
                              {version}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="rounded-xl border border-dashed border-slate-300 bg-[#fafcff] p-4 text-[13px] text-slate-500">
                          No individual versions are available. Selecting this OS will target all versions.
                        </div>
                      )}
                    </div>

                    <div className="mt-4 rounded-[10px] border border-[#d7e3fa] bg-[#f6f9ff] px-3 py-3 text-[12px] text-slate-700">
                      <span
                        dangerouslySetInnerHTML={{
                          __html: currentIsSelected
                            ? currentSelection.length === currentOsVersions.length
                              ? `<b>${displayOsLabel(currentOs.name)}</b> is selected for all ${currentOsVersions.length} versions.`
                              : currentSelection.length === 0
                                ? `<b>${displayOsLabel(currentOs.name)}</b> is selected, but no version is selected yet.`
                                : `<b>${displayOsLabel(currentOs.name)}</b> is selected for ${currentSelection.length} of ${currentOsVersions.length} versions.`
                            : `<b>${displayOsLabel(currentOs.name)}</b> is not selected.`,
                        }}
                      />
                    </div>
                    {targetingErrors.osVersions ? <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{targetingErrors.osVersions}</div> : null}
                  </>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Device Brands & Device Targeting Parameters" collapsible defaultCollapsed>
        <div className="space-y-3">
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => updateField("deviceBrandMode", "system")} className={["inline-flex h-10 items-center justify-center rounded-2xl border px-6 text-sm font-medium transition", form.deviceBrandMode === "system" ? "border-blue-300 bg-blue-50 text-blue-700" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"].join(" ")}>System Optimized</button>
            <button type="button" onClick={() => updateField("deviceBrandMode", "custom")} className={["inline-flex h-10 items-center justify-center rounded-2xl border px-6 text-sm font-medium transition", form.deviceBrandMode === "custom" ? "border-blue-300 bg-blue-50 text-blue-700" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"].join(" ")}>Custom</button>
          </div>

          {form.deviceBrandMode === "custom" ? (
            <>
              <div className="relative w-full max-w-[380px]" ref={brandDropdownRef}>
                <div className="space-y-2">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">Add a brand</div>
                  <button
                    type="button"
                    onClick={() => setBrandDropdownOpen((prev) => !prev)}
                    className="flex h-10 w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3 text-left text-[13px] text-slate-700 outline-none transition hover:border-slate-300"
                  >
                    <span className="truncate">
                      {form.deviceBrands.length === 0 ? "Select brand(s)" : form.deviceBrands.length <= 4 ? form.deviceBrands.join(", ") : `${form.deviceBrands.slice(0, 4).join(", ")}...`}
                    </span>
                    <ChevronDown className="h-4 w-4 text-slate-500" />
                  </button>
                  {brandDropdownOpen ? (
                    <div className="absolute left-0 top-full z-30 mt-2 max-h-64 w-full overflow-auto rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                      <div className="px-2 pb-2">
                        <input
                          value={brandSearch}
                          onChange={(event) => setBrandSearch(event.target.value)}
                          placeholder="Search brands..."
                          className="h-9 w-full rounded-lg border border-slate-200 px-3 text-[13px] text-slate-700 outline-none placeholder:text-slate-400 focus:border-blue-400"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2 px-2 pb-2">
                        <button
                          type="button"
                          onClick={() => {
                            deviceBrandOptions.forEach((brand) => {
                              if (!form.deviceBrands.includes(brand)) {
                                toggleDeviceBrand(brand);
                              }
                            });
                          }}
                          className="text-[12px] font-semibold text-blue-700 transition hover:text-blue-800"
                        >
                          Select All
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            form.deviceBrands.slice().forEach((brand: string) => removeDeviceBrand(brand));
                          }}
                          className="text-[12px] font-semibold text-slate-500 transition hover:text-blue-800"
                        >
                          Deselect All
                        </button>
                      </div>
                      {brandOptionGroups.map((group) => {
                        const filteredBrands = group.brands.filter((brand) => brand.toLowerCase().includes(brandSearch.trim().toLowerCase()));
                        if (!filteredBrands.length) return null;
                        return (
                          <div key={group.label} className="py-1">
                            <div className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">{group.label}</div>
                            {filteredBrands.map((brand) => {
                              const selected = form.deviceBrands.includes(brand);
                              return (
                                <button
                                  key={brand}
                                  type="button"
                                  onClick={() => toggleDeviceBrand(brand)}
                                  className={[
                                    "flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-[13px] transition",
                                    selected ? "bg-blue-50 text-blue-700" : "text-slate-700 hover:bg-slate-50",
                                  ].join(" ")}
                                >
                                  <span className="flex items-center gap-2">
                                    <span className={["inline-flex h-4 w-4 items-center justify-center rounded border text-[10px]", selected ? "border-blue-500 bg-blue-500 text-white" : "border-slate-300 bg-white text-transparent"].join(" ")}>
                                      ✓
                                    </span>
                                    <span>{brand}</span>
                                  </span>
                                  {selected ? <span className="text-[11px] font-semibold text-blue-700">Selected</span> : null}
                                </button>
                              );
                            })}
                          </div>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="relative w-full overflow-visible rounded-[16px] border border-slate-200 bg-white">
                <div className="grid grid-cols-[minmax(0,1.45fr)_minmax(0,1.2fr)_minmax(0,.8fr)_44px] border-b border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                  <div>Brand</div>
                  <div>Models</div>
                  <div>Pricing tier</div>
                  <div />
                </div>

                {form.deviceBrands.length ? form.deviceBrands.map((brand: string) => {
                  const models = deviceBrandModelLibrary[brand] ?? [];
                  const hasModels = models.length > 0;
                  const config = form.deviceBrandConfigs[brand] ?? { models: [], pricing: "" };
                  return (
                    <div key={brand} className="grid grid-cols-[minmax(0,1.45fr)_minmax(0,1.2fr)_minmax(0,.8fr)_44px] items-start gap-3 border-b border-slate-200 px-3 py-3 last:border-b-0">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] text-[11px] font-bold text-white" style={{ background: getBrandBadgeColor(brand) }}>
                          {getBrandBadgeText(brand)}
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-[13px] font-semibold text-slate-900">{brand}</div>
                          {!hasModels ? <div className="text-[13px] font-normal text-slate-500">Connected TV / streaming device</div> : null}
                        </div>
                      </div>

                      <div className="min-w-0 pt-0.5">
                        {hasModels ? (
                          <div className="group relative inline-flex max-w-full items-center gap-1 overflow-visible">
                            <span className="truncate border-b border-dotted border-slate-300 text-left text-[13px] font-semibold text-slate-500">
                              {config.models.length ? `${config.models.length} Selected` : "None Selected"}
                            </span>
                            <div className="pointer-events-none absolute left-0 bottom-full z-[80] mb-2 hidden w-[260px] rounded-lg border border-[#fcd9a8] bg-[#fffbf0] px-3 py-2 text-[12px] leading-5 text-slate-700 shadow-[0_8px_18px_rgba(0,0,0,0.12)] group-hover:block">
                              {(() => {
                                const tooltip = formatSelectedModelsTooltip(config.models, models.length);
                                return (
                                  <>
                                    <div className="text-[12px] font-semibold text-slate-800">{tooltip.count}</div>
                                    <div className="mt-1 text-[12px] leading-5 text-slate-700">{tooltip.models}</div>
                                  </>
                                );
                              })()}
                            </div>
                            <span className="px-1 text-[12px] font-semibold text-slate-500">-</span>
                            <button
                              type="button"
                              onClick={() => setOpenModelDropdownForBrand(brand)}
                              className="text-[12px] font-semibold text-blue-700 transition hover:text-blue-800"
                            >
                              Edit
                            </button>
                          </div>
                        ) : (
                          <div className="text-[13px] text-slate-500">All {brand} devices will be targeted.</div>
                        )}
                      </div>

                      <div className="pt-0.5">
                        {hasModels ? (
                          <select value={config.pricing} onChange={(event) => updateDeviceBrandConfig(brand, { pricing: event.target.value })} className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-700 outline-none transition focus:border-blue-400">
                            {devicePricingOptions.map((pricing) => <option key={pricing} value={pricing}>{pricing}</option>)}
                          </select>
                        ) : (
                          <div className="text-[13px] text-slate-500">—</div>
                        )}
                      </div>

                      <button type="button" onClick={() => removeDeviceBrand(brand)} className="inline-flex h-8 w-8 items-center justify-center self-start rounded-lg border border-red-200 bg-red-50 text-red-600 transition hover:bg-red-100">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  );
                }) : (
                  null
                )}
              </div>
            </>
          ) : (
            <div className="rounded-[10px] border border-amber-200 bg-amber-50 px-3 py-2 text-[12px] leading-5 text-amber-800">
              System Optimized Device Targeting will auto-select the most relevant brands, models, and pricing segments.
            </div>
          )}
        </div>
      </SectionCard>
      {currentEditBrand ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/35 px-4 py-8" onClick={() => setOpenModelDropdownForBrand(null)}>
          <div
            className="w-full max-w-[420px] overflow-hidden rounded-[14px] bg-white shadow-[0_20px_50px_rgba(0,0,0,0.2)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h3 className="text-[14px] font-semibold text-slate-900">Select {currentEditBrand} models</h3>
              <button type="button" onClick={() => setOpenModelDropdownForBrand(null)} className="text-[14px] text-slate-500 hover:text-slate-700">✕</button>
            </div>
            <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-3">
              <input
                value={brandModelSearch}
                onChange={(event) => setBrandModelSearch(event.target.value)}
                placeholder="Search models..."
                className="h-10 min-w-0 flex-1 rounded-lg border border-slate-200 px-3 text-[13px] text-slate-700 outline-none placeholder:text-slate-400 focus:border-blue-400"
              />
              <button
                type="button"
                onClick={() => {
                  if (!currentEditBrand) return;
                  const allSelected = currentEditSelection.length === currentEditModels.length && currentEditModels.length > 0;
                  updateDeviceBrandConfig(currentEditBrand, { models: allSelected ? [] : [...currentEditModels] });
                }}
                className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-[12px] font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
              >
                {currentEditSelection.length === currentEditModels.length && currentEditModels.length > 0 ? "Clear All" : "Select All"}
              </button>
            </div>
            <div className="max-h-[320px] overflow-auto py-2">
              {currentEditFilteredModels.length ? currentEditFilteredModels.map((model) => {
                const selected = currentEditSelection.includes(model);
                return (
                  <button
                    key={model}
                    type="button"
                    onClick={() => updateDeviceBrandConfig(currentEditBrand, { models: selected ? currentEditSelection.filter((item: string) => item !== model) : [...currentEditSelection, model] })}
                    className={[
                      "flex w-full items-center gap-2 px-5 py-2.5 text-left text-[13px] transition",
                      selected ? "bg-blue-50 text-blue-700" : "text-slate-700 hover:bg-slate-50",
                    ].join(" ")}
                  >
                    <span className={["inline-flex h-4 w-4 items-center justify-center rounded border text-[10px]", selected ? "border-blue-500 bg-blue-500 text-white" : "border-slate-300 bg-white text-transparent"].join(" ")}>
                      ✓
                    </span>
                    <span>{model}</span>
                  </button>
                );
              }) : <div className="px-5 py-4 text-[13px] font-normal text-slate-500">No matches.</div>}
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 px-5 py-3">
              <span className="text-[13px] font-normal text-slate-500">
                {currentEditSelection.length === currentEditModels.length && currentEditModels.length > 0
                  ? "All models selected"
                  : `${currentEditSelection.length} of ${currentEditModels.length} selected`}
              </span>
              <button type="button" onClick={() => setOpenModelDropdownForBrand(null)} className="inline-flex h-9 items-center justify-center rounded-lg bg-blue-600 px-4 text-[13px] font-semibold text-white hover:bg-blue-700">
                Done
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
