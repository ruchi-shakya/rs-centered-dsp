import { type ReactNode } from "react";
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/primitives";

type PreviewStepProps = {
  form: any;
  selectedIo: any;
  formatDateRange: (startDate: string, endDate: string) => string;
  formatMoney: (value: number) => string;
  totalSupplyBudget: number;
  setStep: (value: any) => void;
  selectedCreativeRows: any[];
  expandedCreativeId: string | null;
  setExpandedCreativeId: (value: string | null | ((current: string | null) => string | null)) => void;
};

function SectionCard({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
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

function GroupCard({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      <div className="space-y-1.5">
        <h3
          className="text-[14px] font-semibold uppercase tracking-[0.12em] text-slate-600"
          style={{ fontFamily: '"IBM Plex Sans", Inter, "Geist Sans", "Segoe UI", system-ui, sans-serif' }}
        >
          {title}
        </h3>
        {description ? <div className="text-[13px] font-normal text-slate-500">{description}</div> : null}
      </div>
      <div className="mt-4">{children}</div>
    </div>
  );
}

function FieldGrid({ children }: { children: ReactNode }) {
  return <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{children}</div>;
}

function PreviewField({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2.5">
      <div className="text-[13px] font-semibold leading-5 text-slate-700">{label}</div>
      <div className="mt-1.5 text-[13px] font-medium leading-5 text-slate-500">{value}</div>
    </div>
  );
}

function PixelGroup({ title, rows }: { title: string; rows: Array<{ id: string; type: string; value: string }> }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2.5">
      <div className="text-[13px] font-semibold leading-5 text-slate-700">{title}</div>
      <div className="mt-2 space-y-2">
        {rows.length ? (
          rows.map((row) => (
            <div key={row.id} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
              <div className="text-[13px] font-semibold leading-5 text-slate-700">{row.type}</div>
              <div className="mt-1 text-[13px] font-medium leading-5 text-slate-500 break-all">{row.value || "None"}</div>
            </div>
          ))
        ) : (
          <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 px-3 py-2 text-[13px] text-slate-500">None</div>
        )}
      </div>
    </div>
  );
}

function parseCreativeDimension(dimension?: string) {
  const [rawWidth, rawHeight] = String(dimension ?? "").toLowerCase().split("x");
  const width = Number.parseInt(rawWidth, 10);
  const height = Number.parseInt(rawHeight, 10);
  return {
    width: Number.isFinite(width) && width > 0 ? width : 300,
    height: Number.isFinite(height) && height > 0 ? height : 250,
  };
}

function getScaledPreviewSize(dimension?: string, maxWidth = 560, maxHeight = 420) {
  const base = parseCreativeDimension(dimension);
  const scale = Math.min(maxWidth / base.width, maxHeight / base.height, 1);
  return {
    width: Math.max(1, Math.round(base.width * scale)),
    height: Math.max(1, Math.round(base.height * scale)),
  };
}

function buildNativeThumbDoc(row: any) {
  const mainImage = row.natMainImagePreviewUrl || row.natMainImageUrl || row.previewUrl || "";
  const iconImage = row.natIconImagePreviewUrl || row.natIconImageUrl || "";
  const brand = row.natBrand || row.natDisplayUrl || "advertiser.com";
  const title = row.natTitle || "Your headline appears here";
  const desc = row.natDesc || "Description text will appear here when you add it above.";
  const cta = row.natCta || "Learn More";
  const sponsor = row.natBrand ? `Sponsored by ${row.natBrand}` : "Sponsored by Brand";
  const imageMarkup = mainImage
    ? `<img alt="Main image" src="${mainImage}" style="width:100%;height:100%;object-fit:cover;display:block;" />`
    : `<div style="display:flex;align-items:center;justify-content:center;width:100%;height:100%;background:#dbe7f6;color:#8fa3c1;font-size:14px;font-weight:600;">Main image (1200×627)</div>`;
  const iconMarkup = iconImage
    ? `<img alt="Icon" src="${iconImage}" style="width:100%;height:100%;object-fit:cover;display:block;" />`
    : `<div style="display:flex;align-items:center;justify-content:center;width:100%;height:100%;background:#dbe7f6;color:#8fa3c1;font-size:10px;font-weight:700;">Icon</div>`;
  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      html, body { margin: 0; width: 100%; height: 100%; overflow: hidden; background: #fff; font-family: Inter, DM Sans, Arial, sans-serif; }
      body { display: flex; align-items: stretch; justify-content: stretch; }
      .native-preview { width: 100%; height: 100%; border: 1px solid #d8e1ef; border-radius: 16px; overflow: hidden; background: #fff; box-shadow: 0 4px 14px rgba(17,34,68,.06); display: flex; flex-direction: column; }
      .native-preview .np-img { flex: 1 1 auto; min-height: 0; background: #387be8; display: flex; align-items: center; justify-content: center; overflow: hidden; }
      .native-preview .np-img img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .native-preview .np-body { padding: 10px 12px 12px; background: #fff; display: grid; gap: 6px; }
      .native-preview .np-sponsored { font-size: 10px; line-height: 1.1; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; color: #0fb0d4; }
      .native-preview .np-title { font-size: 14px; line-height: 1.1; font-weight: 800; color: #10224a; }
      .native-preview .np-desc { font-size: 11px; line-height: 1.35; font-weight: 500; color: #66728c; }
      .native-preview .np-footer { display: flex; justify-content: space-between; align-items: flex-end; gap: 8px; }
      .native-preview .np-icon-wrap { display: flex; align-items: flex-end; gap: 6px; min-width: 0; }
      .native-preview .np-icon { width: 28px; height: 28px; border-radius: 8px; background: #dde5f1; display: grid; place-items: center; color: #8897b2; overflow: hidden; flex: 0 0 auto; }
      .native-preview .np-icon img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .native-preview .np-brand { font-size: 10px; font-weight: 800; color: #3e4b63; line-height: 1.2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 110px; }
      .native-preview .np-cta { height: 26px; min-width: 74px; padding: 0 10px; border: 0; border-radius: 8px; background: #2d63ff; color: #fff; font-size: 11px; font-weight: 700; cursor: pointer; }
    </style>
  </head>
  <body>
    <div class="native-preview">
      <div class="np-img">${imageMarkup}</div>
      <div class="np-body">
        <div class="np-sponsored">${sponsor}</div>
        <div class="np-title">${title}</div>
        <div class="np-desc">${desc}</div>
        <div class="np-footer">
          <div class="np-icon-wrap">
            <div class="np-icon">${iconMarkup}</div>
            <div class="np-brand">${brand}</div>
          </div>
          <button class="np-cta" type="button">${cta}</button>
        </div>
      </div>
    </div>
  </body>
</html>`;
}

function buildJsTagPreviewDoc(jsTag: string, dimension: string) {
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
      #js-tag-preview-slot { width: __SLOT_WIDTH__px; height: __SLOT_HEIGHT__px; display: block; overflow: hidden; position: relative; transform-origin: center center; margin: 0 auto; }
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
}

function renderCreativePreview(row: any) {
  const type = String(row.fileType ?? row.type ?? "").toLowerCase();
  const creativeType = String(row.type ?? "").toLowerCase();
  const previewSource = row.previewUrl || row.natMainImagePreviewUrl || row.natVideoPreviewUrl || row.natIconImagePreviewUrl || row.natLogoImagePreviewUrl || row.natMainImageUrl || row.natVideoUrl || row.natIconImageUrl || row.natLogoImageUrl || "";
  const dimensions = parseCreativeDimension(row.dimension);
  const previewSize = getScaledPreviewSize(row.dimension);
  const isImage = type.startsWith("image/") || creativeType === "image" || creativeType === "banner";
  const isVideo = type.startsWith("video/") || creativeType === "video";
  const isAudio = type.startsWith("audio/") || creativeType === "audio";
  const isHtml5 = creativeType === "html5";
  const isJsTag = creativeType === "js tag" || creativeType === "javascript";
  const isNative = creativeType === "native";

  if (isNative) {
    return (
      <iframe
        title={row.name}
        srcDoc={buildNativeThumbDoc(row)}
        scrolling="no"
        className="w-full rounded-xl border border-slate-200 bg-white"
        style={{ width: `${previewSize.width}px`, aspectRatio: `${dimensions.width} / ${dimensions.height}`, maxWidth: "100%", maxHeight: 420, overflow: "hidden" }}
      />
    );
  }

  if (isHtml5 && previewSource) {
    const iframeSrc = previewSource.trim().startsWith("<") || previewSource.includes("<html") || previewSource.includes("<!doctype") ? undefined : previewSource;
    return (
      <div className="flex w-full justify-center overflow-hidden rounded-xl border border-slate-200 bg-white" style={{ maxHeight: 420 }}>
        <iframe
          title={row.name}
          src={iframeSrc}
          srcDoc={iframeSrc ? undefined : previewSource}
          scrolling="no"
          className="w-full"
          style={{ border: 0, width: `${previewSize.width}px`, aspectRatio: `${dimensions.width} / ${dimensions.height}`, maxWidth: "100%", maxHeight: 420, overflow: "hidden" }}
        />
      </div>
    );
  }

  if (isJsTag) {
    const jsPreview = row.jsTag || previewSource;
    return (
      <div className="flex w-full justify-center overflow-hidden rounded-xl border border-slate-200 bg-white" style={{ maxHeight: 420 }}>
        <iframe
          title={row.name}
          srcDoc={buildJsTagPreviewDoc(jsPreview, row.dimension || "300x250")}
          sandbox="allow-scripts allow-forms allow-popups"
          scrolling="no"
          className="w-full"
          style={{ border: 0, width: `${previewSize.width}px`, aspectRatio: `${dimensions.width} / ${dimensions.height}`, maxWidth: "100%", maxHeight: 420, overflow: "hidden" }}
        />
      </div>
    );
  }

  if (isVideo && previewSource) {
    return (
      <video
        src={previewSource}
        className="w-full rounded-xl border border-slate-200 bg-slate-100 object-contain"
        style={{ width: `${previewSize.width}px`, aspectRatio: `${dimensions.width} / ${dimensions.height}`, maxWidth: "100%", maxHeight: 420 }}
        muted
        playsInline
        preload="metadata"
        controls
      />
    );
  }

  if (isAudio && previewSource) {
    return (
      <div className="flex w-full items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-3" style={{ minHeight: 92 }}>
        <audio controls src={previewSource} className="w-full" />
      </div>
    );
  }

  if (isImage && previewSource) {
    return <img src={previewSource} alt={row.name} className="w-full rounded-xl border border-slate-200 object-contain" style={{ width: `${previewSize.width}px`, aspectRatio: `${dimensions.width} / ${dimensions.height}`, maxWidth: "100%", maxHeight: 420 }} />;
  }

  return (
    <div
      className={["flex w-full items-center justify-center rounded-xl bg-gradient-to-br text-center text-base font-semibold text-white", row.thumbTone].join(" ")}
      style={{ width: `${previewSize.width}px`, aspectRatio: `${dimensions.width} / ${dimensions.height}`, maxWidth: "100%", maxHeight: 420 }}
    >
      {row.thumbLabel || row.name}
    </div>
  );
}

export default function PreviewStep(props: PreviewStepProps) {
  const { form, selectedIo, formatDateRange, formatMoney, totalSupplyBudget, setStep, selectedCreativeRows, expandedCreativeId, setExpandedCreativeId } = props;
  const biddingStrategyLabels: Record<string, string> = {
    smartCPM: "Smart CPM",
    CPM: "CPM",
    CPC: "CPC",
    CPA: "CPA",
    CPCV: "CPCV",
  };

  return (
    <div className="grid gap-4">
      <SectionCard title="Campaign Preview" description="Review core settings, targeting, optimization, and attached creatives before saving.">
        <div className="mx-auto w-full max-w-[1120px] space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900"><span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#0066cc] to-[#1e40af] text-xs font-semibold text-white">1</span> Core Settings</div>
              <button type="button" onClick={() => setStep("core")} className="inline-flex h-8 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 px-3 text-xs font-semibold text-blue-700 transition hover:bg-blue-100">Edit</button>
            </div>
            <div className="space-y-4">
              <GroupCard title="Campaign Basics">
                <FieldGrid>
                  <PreviewField label="Advertiser" value={form.advertiser} />
                  <PreviewField label="Insertion Order" value={selectedIo?.name ?? form.insertionOrderId} />
                  <PreviewField label="Campaign" value={form.campaignName || "Draft campaign"} />
                  <PreviewField label="Flight" value={formatDateRange(form.startDate, form.endDate)} />
                  <PreviewField label="Timezone" value={form.timezone || "Not set"} />
                </FieldGrid>
              </GroupCard>

              <GroupCard title="Bidding Strategy">
                <FieldGrid>
                  <PreviewField label="Strategy" value={biddingStrategyLabels[form.biddingStrategy] ?? form.biddingStrategy} />
                  <PreviewField label="Budget" value={<span>{formatMoney(Number(form.totalBudget || 0))} total • {formatMoney(Number(form.dailyBudget || 0))} daily</span>} />
                  <PreviewField label="Impression Goal / Impression Cap" value={<span>{form.impressionTotalCap || "Not set"} total • {form.impressionDailyCap || "Not set"} daily</span>} />
                  <PreviewField label="Pacing" value={form.pacing || "Not set"} />
                  <PreviewField label="Frequency Cap" value={form.frequencyCapMode === "system" ? "System optimized" : [form.frequencyCapHourEnabled ? `${form.frequencyCapHourCount} / Hour` : null, form.frequencyCapDayEnabled ? `${form.frequencyCapDayCount} / Day` : null, form.frequencyCapWeekEnabled ? `${form.frequencyCapWeekCount} / Week` : null, form.frequencyCapLifetimeEnabled ? `${form.frequencyCapLifetimeCount} / Lifetime` : null].filter(Boolean).join(", ") || "Custom"} />
                </FieldGrid>
              </GroupCard>

              <GroupCard title="SSP / Exchange Mapping">
                <FieldGrid>
                  <PreviewField label="SSP Mode" value={form.sspMode === "system" ? "System Enabled SPO" : "Custom Supply Selection"} />
                  <PreviewField label="Selected SSPs" value={form.selectedSsps.length || 0} />
                  <PreviewField label="Total SSP Daily Budget" value={formatMoney(totalSupplyBudget)} />
                </FieldGrid>
              </GroupCard>

              <GroupCard title="Deal Mapping">
                <FieldGrid>
                  <PreviewField label="Deals" value={`${form.dealMappings.length || 0} deal(s)`} />
                </FieldGrid>
              </GroupCard>

              <GroupCard title="Scheduling">
                <FieldGrid>
                  <PreviewField label="Schedule" value={form.scheduleMode === "24/7" ? "24/7" : "Custom schedule"} />
                  <PreviewField label="Days" value={form.selectedDays.join(", ") || "None"} />
                  <PreviewField label="Day Parting" value={form.dayParting.join(", ") || "None"} />
                  <PreviewField label="Hour Parting" value={form.hourlySchedule.join(", ") || "None"} />
                </FieldGrid>
              </GroupCard>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900"><span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#0066cc] to-[#1e40af] text-xs font-semibold text-white">2</span> Targeting</div>
              <button type="button" onClick={() => setStep("targeting")} className="inline-flex h-8 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 px-3 text-xs font-semibold text-blue-700 transition hover:bg-blue-100">Edit</button>
            </div>
            <div className="space-y-4">
              <GroupCard title="Platform, Creative Type, and Medium">
                <FieldGrid>
                  <PreviewField label="Platforms" value={form.platformTargeting.join(", ") || "None"} />
                  <PreviewField label="Creative Types" value={form.creativeTypes.join(", ") || "None"} />
                  <PreviewField label="Medium" value={form.mediums.join(", ") || "None"} />
                </FieldGrid>
              </GroupCard>

              <GroupCard title="Audio / Video Delivery Configuration">
                <FieldGrid>
                  <PreviewField label="Position" value={form.videoDeliveryPosition.join(", ") || "None"} />
                  <PreviewField label="Placement Type" value={form.videoDeliveryPlacement.join(", ") || "None"} />
                  <PreviewField label="Reward Type" value={form.videoDeliveryRewardType.join(", ") || "None"} />
                  <PreviewField label="Skippability" value={form.videoDeliverySkippability.join(", ") || "None"} />
                  <PreviewField label="Playback Method" value={form.videoDeliveryPlayback.join(", ") || "None"} />
                </FieldGrid>
              </GroupCard>

              <GroupCard title="OS & Versions">
                <FieldGrid>
                  <PreviewField label="OS Versions" value={`${Object.values(form.osSelections).reduce((sum: number, list: any) => sum + list.length, 0)} selected`} />
                </FieldGrid>
              </GroupCard>

              <GroupCard title="Device Brands & Device Targeting Parameters">
                <FieldGrid>
                  <PreviewField label="Device Brands" value={form.deviceBrands.join(", ") || "System optimized"} />
                  <PreviewField label="Device Model Targets" value={`${Object.values(form.deviceBrandConfigs as Record<string, any>).reduce((sum: number, cfg: any) => sum + (cfg.models?.length ?? 0), 0)} selected`} />
                  <PreviewField label="Pricing Segments" value={`${Object.values(form.deviceBrandConfigs as Record<string, any>).filter((cfg: any) => (cfg.pricing ?? "").trim().length > 0).length} selected`} />
                </FieldGrid>
              </GroupCard>

              <GroupCard title="Connection / Browser / Ad Position">
                <FieldGrid>
                  <PreviewField label="Connections" value={form.connections.join(", ") || "None"} />
                  <PreviewField label="Browsers" value={form.browsers.join(", ") || "None"} />
                  <PreviewField label="Ad Positions" value={form.adPositions.join(", ") || "None"} />
                </FieldGrid>
              </GroupCard>

              <GroupCard title="Carrier / IAB Categories / Language / Location">
                <FieldGrid>
                  <PreviewField label="Carriers" value={`Whitelist ${form.carrierWhitelist.length} • Blacklist ${form.carrierBlacklist.length}`} />
                  <PreviewField label="IAB Categories" value={`Whitelist ${form.iabWhitelist.length} • Blacklist ${form.iabBlacklist.length}`} />
                  <PreviewField label="Languages" value={`Whitelist ${form.languageWhitelist.length} • Blacklist ${form.languageBlacklist.length}`} />
                  <PreviewField label="Locations" value={form.locationWhitelist.join(", ") || "None"} />
                  <PreviewField label="Locations (Lists)" value={`Whitelist ${form.locationWhitelist.length} • Blacklist ${form.locationBlacklist.length}`} />
                </FieldGrid>
              </GroupCard>

              <GroupCard title="Hyperlocal Targeting">
                <FieldGrid>
                  <PreviewField label="Hyperlocal Entries" value={form.hyperlocalEntries.length} />
                  <PreviewField label="Mode" value={form.hyperlocalMode || "text"} />
                </FieldGrid>
              </GroupCard>

              <GroupCard title="Segmentation">
                <FieldGrid>
                  <PreviewField label="Segments" value={form.segmentations.join(", ") || "None"} />
                </FieldGrid>
              </GroupCard>

              <GroupCard title="3rd Party Tracking Pixels">
                <FieldGrid>
                  <PixelGroup
                    title="Impression Pixels"
                    rows={form.pixels.filter((pixel: any) => (pixel.label || "").toLowerCase().includes("impression")).map((pixel: any) => ({ id: pixel.id, type: "Impression Pixel", value: pixel.value }))}
                  />
                  <PixelGroup
                    title="Click Pixels"
                    rows={form.pixels.filter((pixel: any) => (pixel.label || "").toLowerCase().includes("click")).map((pixel: any) => ({ id: pixel.id, type: "Click Pixel", value: pixel.value }))}
                  />
                </FieldGrid>
              </GroupCard>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900"><span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#0066cc] to-[#1e40af] text-xs font-semibold text-white">3</span> Optimization</div>
              <button type="button" onClick={() => setStep("optimization")} className="inline-flex h-8 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 px-3 text-xs font-semibold text-blue-700 transition hover:bg-blue-100">Edit</button>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-3 text-sm font-medium text-amber-700">This section will roll out soon.</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900"><span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#0066cc] to-[#1e40af] text-xs font-semibold text-white">4</span> Creatives</div>
              <button type="button" onClick={() => setStep("creatives")} className="inline-flex h-8 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 px-3 text-xs font-semibold text-blue-700 transition hover:bg-blue-100">Edit</button>
            </div>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-2">
              {selectedCreativeRows.length ? selectedCreativeRows.map((row) => (
                <div key={row.id} className="rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="truncate font-medium text-slate-900">{row.name}</div>
                      <div className="mt-0.5 text-xs text-slate-500">{row.dimension} • {row.domain}</div>
                    </div>
                    <Badge className="shrink-0 border border-blue-200 bg-blue-50 text-blue-700">{row.type}</Badge>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    {row.previewUrl ? (
                      <button
                        type="button"
                        onClick={() => setExpandedCreativeId((current) => (current === row.id ? null : row.id))}
                        className="inline-flex h-7 items-center justify-center rounded-md border border-indigo-200 bg-indigo-50 px-2 text-[11px] font-medium text-indigo-700 transition hover:bg-indigo-100"
                      >
                        {expandedCreativeId === row.id ? "Hide Creative" : "View Creative"}
                      </button>
                    ) : (
                      <button type="button" className="inline-flex h-7 items-center justify-center rounded-md border border-slate-200 bg-slate-100 px-2 text-[11px] font-medium text-slate-500" disabled>
                        No Preview
                      </button>
                    )}
                  </div>
                  {expandedCreativeId === row.id ? (
                    <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                      <div className="mb-2 text-[12px] font-semibold uppercase tracking-[0.08em] text-slate-500">Creative Preview</div>
                      <div className="flex justify-center overflow-hidden rounded-lg bg-white p-2">
                        {renderCreativePreview(row)}
                      </div>
                    </div>
                  ) : null}
                </div>
              )) : <div className="text-sm text-slate-400">No creatives attached</div>}
            </div>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
