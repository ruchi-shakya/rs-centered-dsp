import { ChevronLeft, ChevronRight, Search, Trash2 } from "lucide-react";
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/primitives";

type CreativesStepProps = {
  creativeSearch: string;
  setCreativeSearch: (value: string) => void;
  setCreativePage: (value: number | ((current: number) => number)) => void;
  creativeAttachmentFilter: "all" | "attached" | "unattached";
  setCreativeAttachmentFilter: (value: "all" | "attached" | "unattached") => void;
  creativeTypeFilter: string;
  setCreativeTypeFilter: (value: string) => void;
  paginatedCreatives: any[];
  form: any;
  toggleCreativeSelection: (id: string) => void;
  updateField: (field: any, value: any) => void;
  creativePageSize: number;
  setCreativePageSize: (value: number) => void;
  normalizedCreativePage: number;
  creativeTotalPages: number;
  advertiserCreativeIds: string[];
  selectedCreativeCount: number;
  onAddAllCreatives: () => void;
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

function isRenderablePreviewUrl(previewUrl?: string) {
  if (!previewUrl) return false;
  return previewUrl.startsWith("data:") || previewUrl.startsWith("http://") || previewUrl.startsWith("https://") || previewUrl.startsWith("blob:");
}

function isHtmlMarkupPreview(value?: string) {
  const trimmed = value?.trim() ?? "";
  return trimmed.startsWith("<") || trimmed.includes("<html") || trimmed.includes("<!doctype");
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

function renderCreativeThumb(row: any, index: number) {
  const type = String(row.fileType ?? row.type ?? "").toLowerCase();
  const creativeType = String(row.type ?? "").toLowerCase();
  const previewSource = row.previewUrl || row.natMainImagePreviewUrl || row.natVideoPreviewUrl || row.natIconImagePreviewUrl || row.natLogoImagePreviewUrl || row.natMainImageUrl || row.natVideoUrl || row.natIconImageUrl || row.natLogoImageUrl || "";
  const isImage = type.startsWith("image/") || creativeType === "image";
  const isVideo = type.startsWith("video/") || creativeType === "video";
  const isAudio = type.startsWith("audio/") || creativeType === "audio";
  const isHtml5 = creativeType === "html5";
  const isJsTag = creativeType === "js tag";
  const isNative = creativeType === "native";

  if (isNative) {
    return (
      <iframe
        title={row.name}
        srcDoc={buildNativeThumbDoc(row)}
        scrolling="no"
        className="h-28 w-full rounded-xl border border-slate-200 bg-white"
        style={{ overflow: "hidden" }}
      />
    );
  }

  if (isHtml5 && previewSource) {
    const iframeSrc = isHtmlMarkupPreview(previewSource) ? undefined : previewSource;
    return (
      <div className="flex h-28 w-full items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white">
        <iframe
          title={row.name}
          src={iframeSrc}
          srcDoc={iframeSrc ? undefined : previewSource}
          scrolling="no"
          className="h-full w-full"
          style={{ border: 0, overflow: "hidden" }}
        />
      </div>
    );
  }

  if (isJsTag) {
    const jsPreview = row.jsTag || previewSource;
    return (
      <div className="flex h-28 w-full items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white">
        <iframe
          title={row.name}
          srcDoc={buildJsTagPreviewDoc(jsPreview, row.dimension || "300x250")}
          sandbox="allow-scripts allow-forms allow-popups"
          scrolling="no"
          className="h-full w-full"
          style={{ border: 0, overflow: "hidden" }}
        />
      </div>
    );
  }

  if (isVideo && previewSource) {
    return (
      <video
        src={previewSource}
        className="h-28 w-full rounded-xl border border-slate-200 bg-slate-100 object-cover"
        muted
        playsInline
        preload="metadata"
        controls
      />
    );
  }

  if (isAudio && previewSource) {
    return (
      <div className="flex h-28 w-full items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-3">
        <audio controls src={previewSource} className="w-full" />
      </div>
    );
  }

  if (isImage && previewSource) {
    return <img src={previewSource} alt={row.name} className="h-28 w-full rounded-xl border border-slate-200 object-cover" />;
  }

  return (
    <div className={["flex h-28 items-center justify-center rounded-xl bg-gradient-to-br text-center text-base font-semibold text-white", row.thumbTone].join(" ")}>
      {row.thumbLabel || row.name}
    </div>
  );
}

export default function CreativesStep(props: CreativesStepProps) {
  const {
    creativeSearch,
    setCreativeSearch,
    setCreativePage,
    creativeAttachmentFilter,
    setCreativeAttachmentFilter,
    creativeTypeFilter,
    setCreativeTypeFilter,
    paginatedCreatives,
    form,
    toggleCreativeSelection,
    updateField,
    creativePageSize,
    setCreativePageSize,
    normalizedCreativePage,
    creativeTotalPages,
    advertiserCreativeIds,
    selectedCreativeCount,
    onAddAllCreatives,
  } = props;

  return (
    <div className="grid gap-4">
      <SectionCard title="Creatives" description="Search, filter, attach, and remove creatives with paginated system inventory.">
        <div className="space-y-4">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="relative w-full xl:max-w-[360px]">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input value={creativeSearch} onChange={(event) => { setCreativeSearch(event.target.value); setCreativePage(1); }} placeholder="Search by creative name, ID, or advertiser domain" className="h-12 w-full rounded-2xl border border-slate-200 bg-white pl-12 pr-4 text-[15px] text-slate-700 outline-none transition focus:border-blue-400" />
            </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-1">
              <button type="button" onClick={() => { setCreativeAttachmentFilter("attached"); setCreativePage(1); }} className={["rounded-xl px-4 py-2 text-sm font-medium transition hover:bg-blue-50", creativeAttachmentFilter === "attached" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"].join(" ")}>Attached</button>
              <button type="button" onClick={() => { setCreativeAttachmentFilter("unattached"); setCreativePage(1); }} className={["rounded-xl px-4 py-2 text-sm font-medium transition hover:bg-blue-50", creativeAttachmentFilter === "unattached" ? "bg-white text-amber-700 shadow-sm" : "text-slate-500"].join(" ")}>Unattached</button>
              <button type="button" onClick={() => { setCreativeAttachmentFilter("all"); setCreativePage(1); }} className={["rounded-xl px-4 py-2 text-sm font-medium transition hover:bg-blue-50", creativeAttachmentFilter === "all" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"].join(" ")}>All</button>
            </div>
            <select value={creativeTypeFilter} onChange={(event) => { setCreativeTypeFilter(event.target.value); setCreativePage(1); }} className="h-10 rounded-2xl border border-slate-200 bg-white px-4 text-[14px] text-slate-700 outline-none transition focus:border-blue-400 sm:min-w-[170px]"><option>All</option><option>Banner</option><option>Native</option><option>Video</option><option>Audio</option></select>
            <button type="button" onClick={onAddAllCreatives} disabled={!advertiserCreativeIds.length} className="inline-flex h-10 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 px-4 text-[13px] font-semibold text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50">Add All Creatives</button>
          </div>
          </div>
          <div className="overflow-hidden rounded-2xl border border-slate-200">
            <div className="grid grid-cols-[1fr_1.1fr_0.7fr_0.8fr_1fr_0.65fr] gap-4 bg-slate-50 px-4 py-3 text-[11px] font-medium uppercase tracking-[0.08em] text-slate-500">
              <div>Thumb</div>
              <div>Creative Name</div>
              <div>Tag</div>
              <div>Dimension</div>
              <div>Advertiser Domain</div>
              <div>Add</div>
            </div>
            {paginatedCreatives.length ? paginatedCreatives.map((row, index) => {
              const attached = form.selectedCreativeIds.includes(row.id);
              return (
                <div key={row.id} className="grid grid-cols-[1fr_1.1fr_0.7fr_0.8fr_1fr_0.65fr] gap-4 border-t border-slate-200 px-4 py-4 text-sm text-slate-700">
                  <div>
                    {renderCreativeThumb(row, index)}
                  </div>
                  <div className="font-medium text-slate-900">{row.name}</div>
                  <div>{row.tag}</div>
                  <div>{row.dimension}</div>
                  <div>{row.domain}</div>
                  <div>
                    <button type="button" onClick={() => toggleCreativeSelection(row.id)} className={["inline-flex h-9 min-w-[92px] items-center justify-center rounded-xl border px-3 text-sm font-medium transition", attached ? "border-red-200 bg-red-50 text-red-600 hover:bg-red-100" : "border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100"].join(" ")}>{attached ? "Remove" : "Attach"}</button>
                  </div>
                </div>
              );
            }) : <div className="px-4 py-12 text-center text-[13px] font-normal text-slate-500">No creatives match the current search and filters.</div>}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => updateField("selectedCreativeIds", [])} className="inline-flex h-10 items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 text-sm font-medium text-red-600 transition hover:bg-red-100">
                <Trash2 className="h-4 w-4" />
                Remove All Creatives
              </button>
              <div className="text-sm font-medium text-slate-600">Total Creatives Attached: <span className="font-semibold text-slate-900">{selectedCreativeCount}</span></div>
            </div>
            <div className="flex items-center gap-3 self-end">
              <select value={creativePageSize} onChange={(event) => { setCreativePageSize(Number(event.target.value)); setCreativePage(1); }} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400"><option value={5}>5</option><option value={10}>10</option></select>
              <button type="button" onClick={() => setCreativePage((current) => Math.max(1, current - 1))} disabled={normalizedCreativePage === 1} className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"><ChevronLeft className="h-4 w-4" /></button>
              <div className="text-[13px] font-normal text-slate-500">{normalizedCreativePage} / {creativeTotalPages}</div>
              <button type="button" onClick={() => setCreativePage((current) => Math.min(creativeTotalPages, current + 1))} disabled={normalizedCreativePage === creativeTotalPages} className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"><ChevronRight className="h-4 w-4" /></button>
            </div>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
