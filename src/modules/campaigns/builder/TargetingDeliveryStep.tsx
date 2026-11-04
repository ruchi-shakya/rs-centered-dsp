import { ChevronDown, Plus, Trash2, X } from "lucide-react";
import { createPortal } from "react-dom";
import { useEffect, useMemo, useRef, useState } from "react";
import { Badge, Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/primitives";
import { targetingOptions } from "./targetingOptions";

const TARGETING_HTML_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;600&display=swap');
.targeting-reference{width:100%;max-width:none;margin:0}
.t-block{background:#FFFFFF;border:1px solid #E2E4EE;border-radius:14px;box-shadow:0 1px 3px rgba(15,23,42,.07),0 1px 2px rgba(15,23,42,.04);margin-bottom:16px;overflow:hidden;transition:box-shadow .2s,border-color .2s}
.t-block:focus-within{box-shadow:0 4px 16px rgba(15,23,42,.09),0 2px 4px rgba(15,23,42,.05);border-color:rgba(37,99,235,.3)}
.t-hd{padding:14px 20px;border-bottom:1px solid #E2E4EE;display:flex;align-items:center;gap:12px}
.t-hd-icon{width:34px;height:34px;border-radius:9px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.t-hd-text{flex:1;min-width:0}
.t-hd-label{font-family:'DM Sans',sans-serif;font-size:14px;font-weight:600;line-height:1.2;color:#475569;letter-spacing:.12em;text-transform:uppercase}
.t-hd-note{font-size:11px;color:#64748B;margin-top:1px;font-family:'DM Mono',monospace}
.t-hd-counts{display:flex;gap:5px;align-items:center;flex-shrink:0}
.count-pill{font-family:'DM Mono',monospace;font-size:10px;font-weight:500;padding:2px 9px;border-radius:20px;display:none;white-space:nowrap}
.count-wl{background:#DBEAFE;color:#1D4ED8}
.count-bl{background:#FEE2E2;color:#991B1B}
.t-search-row{padding:12px 20px;border-bottom:1px solid #E2E4EE;background:#F8FAFC}
.t-search-wrap{position:relative}
.t-search-ico{position:absolute;left:12px;top:50%;transform:translateY(-50%);color:#94A3B8;pointer-events:none}
.t-search{width:100%;height:38px;padding:0 12px 0 36px;border:1.5px solid #E2E4EE;border-radius:8px;font-size:13px;font-family:'DM Sans',sans-serif;color:#334155;background:#FFFFFF;outline:none;transition:all .15s}
.t-search::placeholder{color:#94A3B8}
.t-search:focus{border-color:#2563EB;box-shadow:0 0 0 3px rgba(37,99,235,.1)}
.t-dd{position:absolute;top:calc(100% + 4px);left:0;right:0;background:#FFFFFF;border:1.5px solid #2563EB;border-radius:8px;z-index:60;box-shadow:0 4px 16px rgba(15,23,42,.09),0 2px 4px rgba(15,23,42,.05);display:none}
.t-dd.open{display:block}
.t-dd-list{max-height:230px;overflow-y:auto}
.t-dd-item{display:flex;align-items:center;justify-content:space-between;padding:9px 14px;font-size:13px;color:#334155;transition:background .1s;gap:12px;border-bottom:1px solid #E2E4EE}
.t-dd-item:last-child{border-bottom:none}
.t-dd-item:hover,.t-dd-item.hi{background:#EFF6FF}
.t-dd-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.t-dd-acts{display:flex;gap:4px;flex-shrink:0}
.ddb{border:none;border-radius:5px;padding:3px 11px;font-size:10px;font-weight:600;font-family:'DM Mono',monospace;cursor:pointer;transition:all .12s;letter-spacing:.4px}
.ddb-wl{background:#DBEAFE;color:#1D4ED8}
.ddb-wl:hover{background:#2563EB;color:#fff}
.ddb-bl{background:#FEE2E2;color:#991B1B}
.ddb-bl:hover{background:#DC2626;color:#fff}
.t-dd-empty{padding:16px;text-align:center;font-size:12px;color:#64748B;font-family:'DM Mono',monospace}
.t-lists{display:grid;grid-template-columns:1fr 1fr}
.t-col{padding:14px 20px;min-height:80px}
.t-col:first-child{border-right:1px solid #E2E4EE}
.t-col-hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}
.t-col-title{font-family:'DM Sans',sans-serif;font-size:13px;font-weight:600;line-height:1.2;letter-spacing:.12em;text-transform:uppercase;display:flex;align-items:center;gap:6px;color:#475569}
.t-col-title.wl{color:#2563EB;font-size:12px}
.t-col-title.bl{color:#DC2626;font-size:12px}
.tdot{width:7px;height:7px;border-radius:50%;flex-shrink:0}
.tdot.wl{background:#2563EB}
.tdot.bl{background:#DC2626}
.rm-all{font-size:11px;font-family:'DM Sans',sans-serif;color:#64748B;border:none;background:none;cursor:pointer;padding:0;transition:color .15s}
.rm-all:hover{color:#DC2626}
.rm-all:disabled{opacity:.3;cursor:default}
.t-tags{display:flex;flex-wrap:wrap;gap:6px;min-height:34px;align-content:flex-start}
.t-tag{display:inline-flex;align-items:stretch;border-radius:6px;overflow:hidden;font-size:12px;font-family:'DM Sans',sans-serif;font-weight:500;animation:tagIn .16s ease both}
@keyframes tagIn{from{opacity:0;transform:scale(.88)}to{opacity:1;transform:scale(1)}}
.t-tag-body{padding:5px 8px 5px 10px;display:flex;align-items:center}
.t-tag.wl .t-tag-body{background:#DBEAFE;color:#1D4ED8}
.t-tag.bl .t-tag-body{background:#FEE2E2;color:#991B1B}
.t-tag-x{border:none;cursor:pointer;width:26px;display:flex;align-items:center;justify-content:center;flex-shrink:0;padding:0;transition:background .12s}
.t-tag.wl .t-tag-x{background:rgba(37,99,235,.16);color:#1D4ED8}
.t-tag.wl .t-tag-x:hover{background:rgba(37,99,235,.32)}
.t-tag.bl .t-tag-x{background:rgba(220,38,38,.16);color:#991B1B}
.t-tag.bl .t-tag-x:hover{background:rgba(220,38,38,.32)}
.t-empty{font-size:12px;color:#94A3B8;font-family:'DM Mono',monospace;padding:6px 0;font-style:italic}
.t-dd-list::-webkit-scrollbar{width:4px}
.t-dd-list::-webkit-scrollbar-track{background:transparent}
.t-dd-list::-webkit-scrollbar-thumb{background:#CBD0E0;border-radius:2px}
@media (max-width:1180px){.t-lists{grid-template-columns:1fr}.t-col:first-child{border-right:none;border-bottom:1px solid #E2E4EE}.video-event-row{grid-template-columns:1fr}}
@media (max-width:760px){.targeting-topline{flex-wrap:wrap;gap:8px}.t-lists{grid-template-columns:1fr}.video-event-row{grid-template-columns:1fr}}
`;

type TargetingListSection = {
  title: string;
  input: string;
  setInput: (value: string) => void;
  whitelistKey: string;
  blacklistKey: string;
  placeholder: string;
  note?: string;
  iconBg: string;
  iconType: "carrier" | "iab" | "lang" | "loc";
};

type TargetingDeliveryStepProps = {
  form: any;
  connectionOptions: string[];
  browserOptions: string[];
  adPositionOptions: string[];
  toggleArrayValue: (key: any, value: string) => void;
  carrierInput: string;
  setCarrierInput: (value: string) => void;
  iabInput: string;
  setIabInput: (value: string) => void;
  languageInput: string;
  setLanguageInput: (value: string) => void;
  locationInput: string;
  setLocationInput: (value: string) => void;
  setTargetEntryModes: (value: any) => void;
  applyPendingTargetCsv: (sectionTitle: string, key: any) => void;
  pushTag: (key: any, value: string) => void;
  uploadPendingTargetCsv: (sectionTitle: string, file: File | null) => void;
  pendingTargetFiles: Record<string, { name: string; url: string; csvText: string }>;
  clearPendingTargetFile: (sectionTitle: string) => void;
  uploadedTargetFiles: Record<string, { name: string; url: string; csvText: string }>;
  clearUploadedTargetFile: (key: any) => void;
  targetingErrors: Record<string, string>;
  setForm: (value: any) => void;
  removeTag: (key: any, value: string) => void;
  updateField: (key: any, value: any) => void;
  hyperlocalPlaceInput: string;
  setHyperlocalPlaceInput: (value: string) => void;
  hyperlocalRadiusInput: string;
  setHyperlocalRadiusInput: (value: string) => void;
  hyperlocalCoordinateInput: string;
  setHyperlocalCoordinateInput: (value: string) => void;
  hyperlocalCoordinateRadiusInput: string;
  setHyperlocalCoordinateRadiusInput: (value: string) => void;
  addHyperlocalPlace: () => void;
  hyperlocalMapPoints: Array<{ lat: number; lng: number }>;
  defaultGeoAnchor: { lat: number; lng: number };
  removeHyperlocalEntry: (id: string) => void;
  addPixel: () => void;
  updatePixel: (id: string, patch: any) => void;
  removePixel: (id: string) => void;
};

function SectionCard({
  title,
  children,
  collapsible = false,
  defaultCollapsed = false,
}: {
  title: string;
  children: React.ReactNode;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
}) {
  const [expanded, setExpanded] = useState(!defaultCollapsed);
  return (
    <Card className="rounded-[18px] border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <CardHeader className="w-full pb-2.5">
        <div className="flex w-full items-center justify-between gap-3">
          <CardTitle className="text-[14px] font-semibold uppercase tracking-[0.12em] text-slate-600">{title}</CardTitle>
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

function TargetingIcon({ type }: { type: "carrier" | "iab" | "lang" | "loc" }) {
  if (type === "carrier") {
    return (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <line x1="9" y1="4" x2="9" y2="14" stroke="#2563EB" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="6.2" y1="7.2" x2="9" y2="4" stroke="#2563EB" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="11.8" y1="7.2" x2="9" y2="4" stroke="#2563EB" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="5.5" y1="14" x2="12.5" y2="14" stroke="#2563EB" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M5.5 10.8 a4.8 4.8 0 0 1 7 0" stroke="#2563EB" strokeWidth="1.2" strokeLinecap="round" fill="none" opacity=".55" />
        <path d="M3.2 8.8 a8 8 0 0 1 11.6 0" stroke="#2563EB" strokeWidth="1" strokeLinecap="round" fill="none" opacity=".28" />
      </svg>
    );
  }
  if (type === "iab") {
    return (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <rect x="2" y="3" width="14" height="3" rx="1.5" fill="#059669" opacity=".9" />
        <rect x="2" y="7.5" width="10" height="2.5" rx="1.25" fill="#059669" opacity=".6" />
        <rect x="2" y="11.5" width="6.5" height="2.5" rx="1.25" fill="#059669" opacity=".35" />
        <circle cx="14.5" cy="12.75" r="2" fill="#D1FAE5" stroke="#059669" strokeWidth="1.2" />
        <path d="M13.7 12.75h1.6M14.5 12l.7.75-.7.75" stroke="#059669" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (type === "lang") {
    return (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <rect x="1.5" y="2" width="9.5" height="6.5" rx="2" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.2" />
        <path d="M3.5 8.5v1.8l2.2-1.8" stroke="#D97706" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <line x1="3.5" y1="4.5" x2="9" y2="4.5" stroke="#D97706" strokeWidth="1" strokeLinecap="round" opacity=".5" />
        <line x1="3.5" y1="6.5" x2="7.5" y2="6.5" stroke="#D97706" strokeWidth="1" strokeLinecap="round" opacity=".5" />
        <rect x="7" y="8" width="9.5" height="6.5" rx="2" fill="#FEF9C3" stroke="#D97706" strokeWidth="1.2" />
        <path d="M14.5 14.5v1.8l-2.2-1.8" stroke="#D97706" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <line x1="9" y1="10.2" x2="14.5" y2="10.2" stroke="#D97706" strokeWidth="1" strokeLinecap="round" opacity=".5" />
        <line x1="9" y1="12.2" x2="12.5" y2="12.2" stroke="#D97706" strokeWidth="1" strokeLinecap="round" opacity=".5" />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <ellipse cx="9" cy="14.5" rx="5.5" ry="1.5" stroke="#DC2626" strokeWidth="1" fill="none" opacity=".18" />
      <ellipse cx="9" cy="14.5" rx="3" ry=".9" stroke="#DC2626" strokeWidth="1" fill="none" opacity=".38" />
      <path d="M9 2.5C7 2.5 5.2 4.2 5.2 6.3c0 2.8 3.8 7.7 3.8 7.7s3.8-4.9 3.8-7.7C12.8 4.2 11 2.5 9 2.5z" fill="#FEE2E2" stroke="#DC2626" strokeWidth="1.3" />
      <circle cx="9" cy="6.3" r="1.7" fill="#DC2626" />
      <circle cx="9" cy="6.3" r=".7" fill="#fff" />
    </svg>
  );
}

function TargetingPickList({
  section,
  form,
  removeTag,
  setSectionState,
  activeSection,
  sectionQueries,
  setSectionQueries,
  setForm,
}: {
  section: TargetingListSection;
  form: any;
  removeTag: (key: any, value: string) => void;
  setSectionState: (section: string | null) => void;
  activeSection: string | null;
  sectionQueries: Record<string, string>;
  setSectionQueries: (patch: Record<string, string>) => void;
  setForm: (value: any) => void;
}) {
  const [highlightIndex, setHighlightIndex] = useState<Record<"wl" | "bl", number>>({ wl: -1, bl: -1 });
  const searchRefs = {
    wl: useRef<HTMLInputElement | null>(null),
    bl: useRef<HTMLInputElement | null>(null),
  };
  const wlItems = form[section.whitelistKey] ?? [];
  const blItems = form[section.blacklistKey] ?? [];
  const wlCount = wlItems.length;
  const blCount = blItems.length;
  const getQuery = (list: "wl" | "bl") => sectionQueries[`${section.title}-${list}`] || "";
  const filteredFor = (list: "wl" | "bl") =>
    targetingOptions[section.title].filter((value) => {
      const query = getQuery(list).toLowerCase().trim();
      const listItems = list === "wl" ? wlItems : blItems;
      return !listItems.includes(value) && value.toLowerCase().includes(query);
    });
  const dropdownOpenFor = (list: "wl" | "bl") => activeSection === `${section.title}-${list}`;
  const [dropdownPos, setDropdownPos] = useState<Record<"wl" | "bl", { top: number; left: number; width: number; maxHeight: number } | null>>({ wl: null, bl: null });
  const applyTag = (list: "whitelistKey" | "blacklistKey", item: string) => {
    setForm((current: any) => {
      const targetKey = section[list];
      const oppositeKey = list === "whitelistKey" ? section.blacklistKey : section.whitelistKey;
      const currentTarget = current[targetKey] ?? [];
      const currentOpposite = current[oppositeKey] ?? [];
      const nextTarget = currentTarget.includes(item) ? currentTarget : [...currentTarget, item];
      return {
        ...current,
        [oppositeKey]: currentOpposite.filter((entry: string) => entry !== item),
        [targetKey]: nextTarget,
      };
    });
    setSectionQueries({ ...sectionQueries, [`${section.title}-${list === "whitelistKey" ? "wl" : "bl"}`]: "" });
    setSectionState(null);
    setHighlightIndex({ wl: -1, bl: -1 });
  };

  useEffect(() => {
    const updatePosition = () => {
      (["wl", "bl"] as const).forEach((list) => {
        const input = searchRefs[list].current;
        const query = getQuery(list).trim();
        if (!input || activeSection !== `${section.title}-${list}` || !query) {
          setDropdownPos((current) => ({ ...current, [list]: null }));
          return;
        }
        const rect = input.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom - 12;
        const spaceAbove = rect.top - 12;
        const maxHeight = Math.max(160, Math.min(230, (spaceBelow >= 160 ? spaceBelow : spaceAbove) - 8));
        const openUp = spaceBelow < 180 && spaceAbove > spaceBelow;
        setDropdownPos((current) => ({
          ...current,
          [list]: {
            top: openUp ? Math.max(12, rect.top - Math.min(maxHeight, 230) - 4) : rect.bottom + 4,
            left: rect.left,
            width: rect.width,
            maxHeight,
          },
        }));
      });
    };
    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [activeSection, section.title, sectionQueries, wlItems, blItems]);

  return (
    <div className="t-block">
      <div className="t-hd">
        <div className="t-hd-icon" style={{ background: section.iconBg }}>
          <TargetingIcon type={section.iconType} />
        </div>
        <div className="t-hd-text">
          <div className="t-hd-label">{section.title}</div>
          {section.note ? <div className="t-hd-note">{section.note}</div> : null}
        </div>
        <div className="t-hd-counts">
          <span className="count-pill count-wl" style={{ display: wlCount ? "inline" : "none" }}>{wlCount} Whitelisted</span>
          <span className="count-pill count-bl" style={{ display: blCount ? "inline" : "none" }}>{blCount} Blacklisted</span>
        </div>
      </div>

      <div className="t-lists">
        {(["wl", "bl"] as const).map((list) => (
          <div key={list} className="t-col">
            <div className="t-search-row" style={{ margin: "-14px -20px 14px", borderBottom: "1px solid #E2E4EE", background: "#F8FAFC" }}>
              <div className="t-search-wrap">
                <svg className="t-search-ico" width="15" height="15" viewBox="0 0 20 20" fill="none"><path d="M17 17l-3.5-3.5M15 9.5a5.5 5.5 0 11-11 0 5.5 5.5 0 0111 0z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
                <input
                  ref={searchRefs[list]}
                  className="t-search"
                  type="text"
                  placeholder={`${list === "wl" ? "Whitelist" : "Blacklist"} search — ${section.placeholder.replace(/^Search\s+/i, "")}`}
                  value={sectionQueries[`${section.title}-${list}`] || ""}
                  onChange={(event) => {
                    setSectionQueries({ ...sectionQueries, [`${section.title}-${list}`]: event.target.value });
                    setSectionState(`${section.title}-${list}`);
                    setHighlightIndex({ ...highlightIndex, [list]: -1 });
                  }}
                  onFocus={() => {
                    if ((sectionQueries[`${section.title}-${list}`] || "").trim()) {
                      setSectionState(`${section.title}-${list}`);
                      setHighlightIndex({ ...highlightIndex, [list]: -1 });
                    }
                  }}
                  onBlur={() => window.setTimeout(() => {
                    setSectionState(null);
                    setHighlightIndex({ wl: -1, bl: -1 });
                  }, 180)}
                  onKeyDown={(event) => {
                    const rows = Array.from(event.currentTarget.parentElement?.querySelectorAll(".t-dd-item") ?? []);
                    const currentIndex = highlightIndex[list];
                    if (event.key === "ArrowDown") {
                      event.preventDefault();
                      setHighlightIndex((current) => ({ ...current, [list]: Math.min(current[list] + 1, rows.length - 1) }));
                    } else if (event.key === "ArrowUp") {
                      event.preventDefault();
                      setHighlightIndex((current) => ({ ...current, [list]: Math.max(current[list] - 1, 0) }));
                    } else if (event.key === "Enter") {
                      event.preventDefault();
                      const activeRow = currentIndex >= 0 ? rows[currentIndex] : rows.length === 1 ? rows[0] : null;
                      if (activeRow) {
                        const value = activeRow.querySelector(".t-dd-name")?.textContent || "";
                        if (value) {
                          applyTag(list === "wl" ? "whitelistKey" : "blacklistKey", value);
                        }
                      }
                    } else if (event.key === "Escape") {
                      setSectionState(null);
                      setHighlightIndex({ wl: -1, bl: -1 });
                    }
                  }}
                />
                {dropdownOpenFor(list) && (sectionQueries[`${section.title}-${list}`] || "").trim() && dropdownPos[list] && typeof document !== "undefined"
                  ? createPortal(
                      <div
                        className="t-dd open"
                        style={{
                          position: "fixed",
                          top: dropdownPos[list]!.top,
                          left: dropdownPos[list]!.left,
                          width: dropdownPos[list]!.width,
                          maxWidth: "calc(100vw - 24px)",
                          zIndex: 90,
                        }}
                      >
                        <div className="t-dd-list" style={{ maxHeight: dropdownPos[list]!.maxHeight }}>
                          {filteredFor(list).length ? (
                            filteredFor(list).map((item, index) => {
                              return (
                                <div
                                  key={item}
                                  className={`t-dd-item ${highlightIndex[list] === index ? "hi" : ""}`}
                                  onMouseDown={(event) => {
                                    event.preventDefault();
                                    applyTag(list === "wl" ? "whitelistKey" : "blacklistKey", item);
                                  }}
                                >
                                  <span className="t-dd-name">{item}</span>
                                </div>
                              );
                            })
                          ) : (
                            <div className="t-dd-empty">{`No results for "${sectionQueries[`${section.title}-${list}`]}"`}</div>
                          )}
                        </div>
                      </div>,
                      document.body
                    )
                  : null}
              </div>
            </div>
            <div className="t-col-hd">
              <span className={`t-col-title ${list}`}>
                <span className={`tdot ${list}`} />
                {list === "wl" ? "Whitelist" : "Blacklist"}
              </span>
              <button
                type="button"
                className="rm-all"
                onClick={() => setForm((current: any) => ({ ...current, [list === "wl" ? section.whitelistKey : section.blacklistKey]: [] }))}
                disabled={!(list === "wl" ? wlItems : blItems).length}
              >
                Remove all
              </button>
            </div>
            <div className="t-tags">
              {form[list === "wl" ? section.whitelistKey : section.blacklistKey].length ? (
                form[list === "wl" ? section.whitelistKey : section.blacklistKey].map((item: string) => (
                  <span key={item} className={`t-tag ${list}`}>
                    <span className="t-tag-body">{item}</span>
                    <button
                      type="button"
                      className="t-tag-x"
                      onMouseDown={(event) => {
                        event.preventDefault();
                        removeTag(list === "wl" ? section.whitelistKey : section.blacklistKey, item);
                      }}
                      title="Remove"
                    >
                      <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                        <path d="M1.5 1.5l5 5M6.5 1.5l-5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                      </svg>
                    </button>
                  </span>
                ))
              ) : (
                <span className="t-empty">No items added</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function TargetingDeliveryStep(props: TargetingDeliveryStepProps) {
  const {
    form,
    connectionOptions,
    browserOptions,
    adPositionOptions,
    toggleArrayValue,
    carrierInput,
    setCarrierInput,
    iabInput,
    setIabInput,
    languageInput,
    setLanguageInput,
    locationInput,
    setLocationInput,
    setTargetEntryModes,
    applyPendingTargetCsv,
    pushTag,
    uploadPendingTargetCsv,
    pendingTargetFiles,
    clearPendingTargetFile,
    uploadedTargetFiles,
    clearUploadedTargetFile,
    targetingErrors,
    setForm,
    removeTag,
    updateField,
    hyperlocalPlaceInput,
    setHyperlocalPlaceInput,
    hyperlocalRadiusInput,
    setHyperlocalRadiusInput,
    hyperlocalCoordinateInput,
    setHyperlocalCoordinateInput,
    hyperlocalCoordinateRadiusInput,
    setHyperlocalCoordinateRadiusInput,
    addHyperlocalPlace,
    hyperlocalMapPoints,
    defaultGeoAnchor,
    removeHyperlocalEntry,
    addPixel,
    updatePixel,
    removePixel,
  } = props;

  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [sectionQueries, setSectionQueries] = useState<Record<string, string>>({
    "Carrier-wl": carrierInput,
    "Carrier-bl": carrierInput,
    "IAB Categories-wl": iabInput,
    "IAB Categories-bl": iabInput,
    "Language-wl": languageInput,
    "Language-bl": languageInput,
    "Location-wl": locationInput,
    "Location-bl": locationInput,
  });

  const listSections: TargetingListSection[] = [
    { title: "Carrier", input: carrierInput, setInput: setCarrierInput, whitelistKey: "carrierWhitelist", blacklistKey: "carrierBlacklist", placeholder: "Search carrier — Airtel, Jio, T-Mobile, Vodafone…", iconBg: "#EEF4FF", iconType: "carrier" },
    { title: "IAB Categories", input: iabInput, setInput: setIabInput, whitelistKey: "iabWhitelist", blacklistKey: "iabBlacklist", placeholder: "Search IAB category — Finance, Sports, Technology, Travel…", iconBg: "#F0FDF4", iconType: "iab" },
    { title: "Language", input: languageInput, setInput: setLanguageInput, whitelistKey: "languageWhitelist", blacklistKey: "languageBlacklist", placeholder: "Search language — English, Hindi, Spanish, Arabic…", note: "Publisher content & device preference language", iconBg: "#FFFBEB", iconType: "lang" },
    { title: "Location", input: locationInput, setInput: setLocationInput, whitelistKey: "locationWhitelist", blacklistKey: "locationBlacklist", placeholder: "Search country, state or city — India, Mumbai, California…", iconBg: "#FFF1F2", iconType: "loc" },
  ];

  return (
    <div className="grid gap-4">
      <style>{TARGETING_HTML_CSS}</style>
      <SectionCard title="Connection / Browser / Ad Position" collapsible>
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-3 text-[13px] font-semibold uppercase tracking-[0.12em] text-slate-600">Connection</div>
            <div className="flex flex-wrap gap-2">{connectionOptions.map((option) => <SelectionPill key={option} active={form.connections.includes(option)} onClick={() => toggleArrayValue("connections", option)}>{option}</SelectionPill>)}</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-3 text-[13px] font-semibold uppercase tracking-[0.12em] text-slate-600">Browser</div>
            <div className="flex flex-wrap gap-2">{browserOptions.map((option) => <SelectionPill key={option} active={form.browsers.includes(option)} onClick={() => toggleArrayValue("browsers", option)}>{option}</SelectionPill>)}</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-3 text-[13px] font-semibold uppercase tracking-[0.12em] text-slate-600">Ad Position</div>
            <div className="flex flex-wrap gap-2">{adPositionOptions.map((option) => <SelectionPill key={option} active={form.adPositions.includes(option)} onClick={() => toggleArrayValue("adPositions", option)}>{option}</SelectionPill>)}</div>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Carrier / IAB Categories / Language / Location" collapsible defaultCollapsed>
        <div className="targeting-reference">
          {listSections.map((section) => (
            <TargetingPickList
              key={section.title}
              section={section}
              form={form}
              removeTag={removeTag}
              setSectionState={setActiveSection}
              activeSection={activeSection}
              sectionQueries={sectionQueries}
              setSectionQueries={setSectionQueries}
              setForm={setForm}
            />
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Hyperlocal Targeting" collapsible defaultCollapsed>
        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-[14px] text-slate-600">
          Hyperlocal Targeting section will roll out shortly.
        </div>
      </SectionCard>

      <SectionCard title="Segmentation">
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-[14px] text-slate-600">
            Segmentation section will roll out shortly.
          </div>
        </div>
      </SectionCard>

      <SectionCard title="3rd Party Tracking Pixels">
        <div className="space-y-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <button type="button" onClick={addPixel} className="inline-flex items-center gap-1 text-sm font-medium text-blue-700 transition hover:text-blue-800"><Plus className="h-4 w-4" /> Add Pixel</button>
          </div>
          <div className="space-y-3">
            {form.pixels.map((pixel: any) => (
              <div key={pixel.id} className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 xl:grid-cols-[0.9fr_0.7fr_1.9fr_auto]">
                <select value={pixel.label} onChange={(event) => updatePixel(pixel.id, { label: event.target.value })} className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400">
                  <option value="Impression Pixel">Impression Pixel</option>
                  <option value="Click Pixel">Click Pixel</option>
                </select>
                <select value={pixel.type} onChange={(event) => updatePixel(pixel.id, { type: event.target.value })} className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400"><option value="URL">URL</option><option value="JS">JS</option></select>
                <textarea value={pixel.value} onChange={(event) => updatePixel(pixel.id, { value: event.target.value })} rows={2} placeholder="Enter tracking URL or JS" className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-400" />
                <button type="button" onClick={() => removePixel(pixel.id)} className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-600 transition hover:bg-red-100"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
