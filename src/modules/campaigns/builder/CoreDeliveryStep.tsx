import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";
import { Fragment } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  SearchableSelect,
} from "../../../components/ui/primitives";

type CoreDeliveryStepProps = {
  form: any;
  updateField: (key: any, value: any) => void;
  updateFrequencyCapCount: (key: any, value: string) => void;
  nudgeFrequencyCapCount: (key: any, delta: number, value: string) => void;
  dayOptions: string[];
  toggleArrayValue: (key: any, value: string) => void;
  schedulingDayOptions: string[];
  schedulingHourOptions: string[];
  toggleSchedulingDay: (day: string) => void;
  toggleSchedulingHourColumn: (hour: string) => void;
  isScheduleDragging: boolean;
  setIsScheduleDragging: (value: boolean) => void;
  scheduleDragSelectValue: boolean;
  setScheduleDragSelectValue: (value: boolean) => void;
  setForm: (value: any) => void;
  setHourlyScheduleCell: (day: string, hour: string, shouldSelect: boolean) => void;
  toggleHourlySchedule: (day: string, hour: string) => void;
  pendingSupplyPartner: string;
  availableSupplyPartnerOptions: any[];
  setPendingSupplyPartner: (value: string) => void;
  availableSupplyPartners: string[];
  addSupplyPartner: () => void;
  totalSupplyBudget: number;
  updateSupplyPartnerBudget: (ssp: string, value: string) => void;
  removeSupplyPartner: (ssp: string) => void;
  errors: Record<string, string | undefined>;
  addDealMapping: () => void;
  updateDealMapping: (id: string, patch: any) => void;
  exchangeOptions: string[];
  removeDealMapping: (id: string) => void;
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

export default function CoreDeliveryStep(props: CoreDeliveryStepProps) {
  const {
    form,
    updateField,
    updateFrequencyCapCount,
    nudgeFrequencyCapCount,
    dayOptions,
    toggleArrayValue,
    schedulingDayOptions,
    schedulingHourOptions,
    toggleSchedulingDay,
    toggleSchedulingHourColumn,
    isScheduleDragging,
    setIsScheduleDragging,
    scheduleDragSelectValue,
    setScheduleDragSelectValue,
    setForm,
    setHourlyScheduleCell,
    toggleHourlySchedule,
    pendingSupplyPartner,
    availableSupplyPartnerOptions,
    setPendingSupplyPartner,
    availableSupplyPartners,
    addSupplyPartner,
    totalSupplyBudget,
    updateSupplyPartnerBudget,
    removeSupplyPartner,
    errors,
    addDealMapping,
    updateDealMapping,
    exchangeOptions,
    removeDealMapping,
  } = props;

  return (
    <div className="grid gap-4">
      <SectionCard title="Pacing" description="Control delivery speed against the planned budget.">
        <div className="space-y-4">
          <div className="flex gap-2">
            {(["ASAP", "Even"] as const).map((option) => <SelectionPill key={option} active={form.pacing === option} onClick={() => updateField("pacing", option)}>{option}</SelectionPill>)}
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Frequency Cap" description="Define max exposure per user by time window.">
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <SelectionPill active={form.frequencyCapMode === "system"} onClick={() => updateField("frequencyCapMode", "system")}>System Optimized</SelectionPill>
            <SelectionPill active={form.frequencyCapMode === "custom"} onClick={() => updateField("frequencyCapMode", "custom")}>Custom</SelectionPill>
          </div>
          {form.frequencyCapMode === "custom" ? (
            <div className="space-y-3 rounded-[20px] border border-slate-200 bg-slate-50 p-4">
              <div className="grid gap-3 lg:grid-cols-2">
                {[
                  { key: "hour", title: "per Hour", note: "Limit ad exposure within every rolling hour.", enabled: form.frequencyCapHourEnabled, value: form.frequencyCapHourCount, unit: "Hour" },
                  { key: "day", title: "per Day", note: "Control how many times a user sees the campaign each day.", enabled: form.frequencyCapDayEnabled, value: form.frequencyCapDayCount, unit: "Day" },
                  { key: "week", title: "per Week", note: "Set a weekly exposure threshold for each user.", enabled: form.frequencyCapWeekEnabled, value: form.frequencyCapWeekCount, unit: "Week" },
                  { key: "lifetime", title: "LifeTime Cap", note: "Restrict total campaign exposure across the full flight.", enabled: form.frequencyCapLifetimeEnabled, value: form.frequencyCapLifetimeCount, unit: "Lifetime" },
                ].map((cap) => (
                  <div key={cap.key} className="rounded-[18px] border border-slate-200 bg-white p-4 shadow-[0_6px_18px_rgba(15,23,42,0.05)]">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="text-[14px] font-semibold text-slate-900">{cap.title}</div>
                        <div className="mt-0.5 text-[12px] leading-5 text-slate-500">{cap.note}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (cap.key === "hour") updateField("frequencyCapHourEnabled", !form.frequencyCapHourEnabled);
                          if (cap.key === "day") updateField("frequencyCapDayEnabled", !form.frequencyCapDayEnabled);
                          if (cap.key === "week") updateField("frequencyCapWeekEnabled", !form.frequencyCapWeekEnabled);
                          if (cap.key === "lifetime") updateField("frequencyCapLifetimeEnabled", !form.frequencyCapLifetimeEnabled);
                        }}
                        className={["relative inline-flex h-7 w-12 rounded-full transition", cap.enabled ? "bg-blue-600" : "bg-slate-300"].join(" ")}
                        aria-label={cap.title}
                      >
                        <span className={["absolute top-1 h-5 w-5 rounded-full bg-white shadow-[0_3px_10px_rgba(15,23,42,0.22)] transition", cap.enabled ? "left-6" : "left-1"].join(" ")} />
                      </button>
                    </div>
                    <div className={["mt-3 grid grid-cols-[1fr_auto_auto] items-center gap-2 rounded-[14px] border px-3 py-2", cap.enabled ? "border-slate-200 bg-slate-50" : "border-slate-200 bg-slate-100"].join(" ")}>
                      <input value={cap.value} onChange={(event) => updateFrequencyCapCount(cap.key, event.target.value)} placeholder="0" disabled={!cap.enabled} className="h-9 w-full border-0 bg-transparent px-0 text-[18px] font-semibold text-slate-900 outline-none placeholder:text-slate-400 disabled:text-slate-400" />
                      <div className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white">
                        <button type="button" disabled={!cap.enabled} onClick={() => nudgeFrequencyCapCount(cap.key, 1, cap.value)} className="inline-flex h-4 w-6 items-center justify-center text-slate-500 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40"><ChevronUp className="h-3 w-3" /></button>
                        <button type="button" disabled={!cap.enabled} onClick={() => nudgeFrequencyCapCount(cap.key, -1, cap.value)} className="inline-flex h-4 w-6 items-center justify-center border-t border-slate-200 text-slate-500 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40"><ChevronDown className="h-3 w-3" /></button>
                      </div>
                      <span className="rounded-[11px] bg-blue-50 px-2.5 py-1.5 text-[11px] font-semibold text-blue-700">{cap.unit}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </SectionCard>

      <SectionCard title="Scheduling" description="Control run-days and hour-level delivery windows.">
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(["24/7", "Custom"] as const).map((option) => (
              <SelectionPill
                key={option}
                active={form.scheduleMode === option}
                onClick={() => {
                  if (option === "Custom") {
                    setForm((current: any) => ({ ...current, scheduleMode: "Custom", selectedDays: [], hourlySchedule: [] }));
                    return;
                  }
                  updateField("scheduleMode", option);
                }}
              >
                {option}
              </SelectionPill>
            ))}
          </div>
          {form.scheduleMode === "Custom" ? (
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div>
                <div className="mb-2 text-xs font-medium uppercase tracking-[0.08em] text-slate-500">Days</div>
                <div className="flex flex-wrap gap-2">{dayOptions.map((day) => <SelectionPill key={day} active={form.selectedDays.includes(day)} onClick={() => toggleArrayValue("selectedDays", day)}>{day}</SelectionPill>)}</div>
              </div>
              <div>
                <div className="mb-2 text-xs font-medium uppercase tracking-[0.08em] text-slate-500">Hour-by-Hour Scheduling</div>
                <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white" onMouseLeave={() => setIsScheduleDragging(false)} onMouseUp={() => setIsScheduleDragging(false)}>
                  <div className="grid min-w-[1180px] grid-cols-[88px_repeat(24,minmax(44px,1fr))]">
                    <div className="border-b border-r border-slate-200 bg-slate-50 px-3 py-3 text-sm font-semibold text-slate-600">Day / Time</div>
                    {schedulingHourOptions.map((hour) => (
                      <button key={hour} type="button" onClick={() => toggleSchedulingHourColumn(hour)} className="border-b border-r border-slate-200 bg-slate-50 px-2 py-3 text-center text-[13px] font-normal text-slate-500 transition hover:bg-blue-50 hover:text-blue-700 last:border-r-0">
                        {hour}
                      </button>
                    ))}
                    {schedulingDayOptions.map((day) => {
                      const daySelected = form.selectedDays.includes(day);
                      return (
                        <Fragment key={day}>
                          <button type="button" onClick={() => toggleSchedulingDay(day)} className={["border-r border-slate-200 px-3 py-3 text-left text-sm font-semibold transition hover:bg-blue-50", daySelected ? "bg-slate-50 text-slate-700" : "bg-slate-50 text-slate-400"].join(" ")}>
                            {day}
                          </button>
                          {schedulingHourOptions.map((hour) => {
                            const cellId = `${day}-${hour}`;
                            const active = form.hourlySchedule.includes(cellId);
                            return (
                              <button
                                key={cellId}
                                type="button"
                                onMouseDown={() => {
                                  const shouldSelect = !active;
                                  setIsScheduleDragging(true);
                                  setScheduleDragSelectValue(shouldSelect);
                                  if (!form.selectedDays.includes(day)) {
                                    setForm((current: any) => ({ ...current, selectedDays: [...current.selectedDays, day] }));
                                  }
                                  setHourlyScheduleCell(day, hour, shouldSelect);
                                }}
                                onMouseEnter={() => {
                                  if (!isScheduleDragging) return;
                                  if (!form.selectedDays.includes(day)) {
                                    setForm((current: any) => ({ ...current, selectedDays: [...current.selectedDays, day] }));
                                  }
                                  setHourlyScheduleCell(day, hour, scheduleDragSelectValue);
                                }}
                                onMouseUp={() => setIsScheduleDragging(false)}
                                onClick={() => toggleHourlySchedule(day, hour)}
                                className={["h-11 border-r border-t border-slate-200 transition last:border-r-0", active ? "bg-blue-500 hover:bg-blue-600" : "bg-white hover:bg-blue-50"].join(" ")}
                                aria-label={`${day} ${hour}`}
                              />
                            );
                          })}
                        </Fragment>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </SectionCard>

      <SectionCard title="SSP / Exchange Mapping" description="Select supply partners and set daily budget caps.">
        <div className="space-y-4">
          <div>
            <div className="mx-auto grid w-full max-w-[980px] gap-3 md:grid-cols-2">
              <button type="button" onClick={() => updateField("sspMode", "system")} className={["flex items-start gap-3 rounded-2xl border p-4 text-left transition", form.sspMode === "system" ? "border-blue-200 bg-blue-50" : "border-slate-200 bg-white hover:bg-blue-50"].join(" ")}>
                <span className={["mt-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2", form.sspMode === "system" ? "border-blue-600" : "border-slate-300"].join(" ")}><span className={["h-2.5 w-2.5 rounded-full", form.sspMode === "system" ? "bg-blue-600" : "bg-transparent"].join(" ")} /></span>
                <span><span className="block text-sm font-semibold text-slate-900">System Enabled SPO</span><span className="mt-1 block text-xs leading-5 text-slate-500">Let the DSP auto-prioritize efficient supply paths based on win rate, pricing, quality, and delivery.</span></span>
              </button>
              <button type="button" onClick={() => updateField("sspMode", "custom")} className={["flex items-start gap-3 rounded-2xl border p-4 text-left transition", form.sspMode === "custom" ? "border-blue-200 bg-blue-50" : "border-slate-200 bg-white hover:bg-blue-50"].join(" ")}>
                <span className={["mt-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2", form.sspMode === "custom" ? "border-blue-600" : "border-slate-300"].join(" ")}><span className={["h-2.5 w-2.5 rounded-full", form.sspMode === "custom" ? "bg-blue-600" : "bg-transparent"].join(" ")} /></span>
                <span><span className="block text-sm font-semibold text-slate-900">Custom Supply Selection</span><span className="mt-1 block text-xs leading-5 text-slate-500">Manually select SSPs and control daily budget allocation partner-wise.</span></span>
              </button>
            </div>
            {form.sspMode === "custom" ? (
              <div className="mx-auto mt-4 w-full max-w-[980px] space-y-4">
                <div className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 lg:flex-row lg:items-end lg:justify-start lg:gap-3">
                  <label className="block w-full max-w-[320px] space-y-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">Add Supply Partner</span>
                    <SearchableSelect value={pendingSupplyPartner} options={availableSupplyPartnerOptions} onChange={setPendingSupplyPartner} disabled={!availableSupplyPartners.length} placeholder="No more partners available" searchPlaceholder="Search supply partner" emptyMessage="No more partners available" triggerClassName="h-10 text-[13px]" />
                  </label>
                  <button type="button" onClick={addSupplyPartner} disabled={!availableSupplyPartners.length} className="inline-flex h-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0066cc] to-[#1e40af] px-4 text-[13px] font-medium text-white transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50">+ Add Partner</button>
                </div>

                <div className="grid gap-2 md:grid-cols-3">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3"><div className="text-[13px] font-normal text-slate-500">Selected Partners</div><div className="mt-0.5 text-[18px] font-semibold text-slate-950">{form.selectedSsps.length}</div></div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3"><div className="text-[13px] font-normal text-slate-500">Total Daily Supply Budget</div><div className="mt-0.5 text-[18px] font-semibold text-slate-950">${totalSupplyBudget}</div></div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3"><div className="text-[13px] font-normal text-slate-500">Optimization Mode</div><div className="mt-0.5 text-[18px] font-semibold text-slate-950">Custom</div></div>
                </div>

                <div className="mx-auto grid w-full max-w-[980px] gap-2 lg:grid-cols-2">
                  {form.selectedSsps.map((ssp: string) => (
                    <div key={ssp} className="grid grid-cols-[1fr_170px_auto] items-end gap-3 rounded-xl border border-slate-200 bg-white p-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-blue-50 text-[11px] font-bold text-blue-700">{ssp.split(" ").map((part) => part[0]).join("").slice(0, 2)}</div>
                        <div className="min-w-0"><div className="truncate text-[13px] font-semibold text-slate-900">{ssp}</div><div className="text-[13px] font-normal text-slate-500">Active SSP</div></div>
                      </div>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">Daily Budget</span>
                        <input value={form.supplyPartnerBudgets[ssp] ?? "0"} onChange={(event) => updateSupplyPartnerBudget(ssp, event.target.value.replace(/[^\d]/g, ""))} className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-700 outline-none transition focus:border-emerald-400" />
                      </label>
                      <button type="button" onClick={() => removeSupplyPartner(ssp)} className="mb-[1px] inline-flex h-9 w-9 items-center justify-center self-end rounded-lg border border-red-200 bg-red-50 text-red-600 transition hover:bg-red-100"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  ))}
                </div>
                {errors.sspDailyBudget ? <div className="text-xs font-medium text-red-500">{errors.sspDailyBudget}</div> : null}

                <div className="rounded-[10px] border border-amber-200 bg-amber-50 px-3 py-2 text-[12px] leading-5 text-amber-800">
                  <span className="font-semibold">Note:</span> System Enabled Supply-Path Optimization automatically routes spend to the most efficient and transparent supply paths. In Custom mode, each selected SSP can have its own daily budget cap.
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Deal Mapping" description="Map deal IDs to exchanges for preferred supply routing.">
        <div className="space-y-2.5">
          <div>
            <div className="mb-2 flex items-center justify-between gap-3">
              <button type="button" onClick={addDealMapping} className="inline-flex items-center gap-1 text-sm font-medium text-blue-700 transition hover:text-blue-800"><Plus className="h-4 w-4" /> Add Deal</button>
            </div>
            <div className="mx-auto grid w-full max-w-[980px] gap-2.5">
              {form.dealMappings.map((row: any) => (
                <div key={row.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-2.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                  <div className="grid gap-2.5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1.1fr)_minmax(0,1.2fr)_minmax(0,1fr)_auto]">
                    <label className="block min-w-0 space-y-1.5">
                      <span className="block text-[14px] font-semibold text-slate-700">Select Inventory Partner</span>
                      <select value={row.exchange} onChange={(event) => updateDealMapping(row.id, { exchange: event.target.value })} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 pr-7 text-[13px] text-slate-700 outline-none transition focus:border-blue-400">{exchangeOptions.map((option) => <option key={option}>{option}</option>)}</select>
                    </label>
                    <label className="block min-w-0 space-y-1.5">
                      <span className="block text-[14px] font-semibold text-slate-700">Deal Type</span>
                      <select value={row.dealType ?? "PD"} onChange={(event) => updateDealMapping(row.id, { dealType: event.target.value })} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 pr-7 text-[13px] text-slate-700 outline-none transition focus:border-blue-400">
                        {[
                          ["PD", "Preferred Deal"],
                          ["PG", "Programmatic Guaranteed"],
                          ["PMP", "Private Marketplace"],
                        ].map(([value]) => <option key={value} value={value}>{value}</option>)}
                      </select>
                    </label>
                    <label className="block min-w-0 space-y-1.5">
                      <span className="block text-[14px] font-semibold text-slate-700">Deal ID</span>
                      <input value={row.dealId} onChange={(event) => updateDealMapping(row.id, { dealId: event.target.value })} placeholder="Deal ID" className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-700 outline-none transition focus:border-blue-400" />
                    </label>
                    <label className="block min-w-0 space-y-1.5">
                      <span className="block text-[14px] font-semibold text-slate-700">Deal Floor Price ($)</span>
                      <input inputMode="decimal" value={row.dealFloorPrice ?? ""} onChange={(event) => updateDealMapping(row.id, { dealFloorPrice: event.target.value.replace(/[^\d.]/g, "") })} placeholder="0.00" className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-700 outline-none transition focus:border-blue-400" />
                    </label>
                    <button type="button" onClick={() => removeDealMapping(row.id)} className="inline-flex h-9 w-9 items-center justify-center self-end rounded-lg border border-red-200 bg-red-50 text-red-600 transition hover:bg-red-100"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
