import { Plus } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/primitives";

type CoreSetupStepProps = {
  advertiserLocked: boolean;
  form: any;
  updateField: (key: any, value: any) => void;
  errors: Record<string, string | undefined>;
  advertisers: any[];
  initialCampaign: any;
  availableIoOptions: any[];
  defaultAdvertiser: string;
  setNewIoForm: (value: any) => void;
  setNewIoFormErrors: (value: any) => void;
  setCreateIoOpen: (value: boolean) => void;
  selectedIo: any;
  formatDateRange: (startDate: string, endDate: string) => string;
  formatMoney: (value: number) => string;
};

function SectionCard({ title, description, children }: { title: React.ReactNode; description?: string; children: React.ReactNode }) {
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

const allowDecimalInput = (value: string) => value.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1");

const strategyCopy: Record<"smartCPM" | "CPM" | "CPC" | "CPA" | "CPCV", { title: string; description: string; label: string }> = {
  smartCPM: {
    title: "Smart CPM Bid",
    description: "Optimize bids around your target CPM while maintaining auction flexibility.",
    label: "Smart CPM Value",
  },
  CPM: {
    title: "CPM Bid",
    description: "Set the amount you are willing to pay per 1,000 impressions.",
    label: "CPM Value",
  },
  CPC: {
    title: "CPC Bid",
    description: "Set the amount you are willing to pay for each click.",
    label: "CPC Value",
  },
  CPA: {
    title: "CPA Bid",
    description: "Set the target amount you are willing to pay for each conversion.",
    label: "CPA Value",
  },
  CPCV: {
    title: "CPCV Bid",
    description: "Set the amount you are willing to pay for each qualified video view.",
    label: "CPCV Value",
  },
};

export default function CoreSetupStep(props: CoreSetupStepProps) {
  const {
    advertiserLocked,
    form,
    updateField,
    errors,
    advertisers,
    initialCampaign,
    availableIoOptions,
    defaultAdvertiser,
    setNewIoForm,
    setNewIoFormErrors,
    setCreateIoOpen,
    selectedIo,
    formatDateRange,
    formatMoney,
  } = props;

  const pricingModelOptions = [
    { value: "smartCPM", label: "Smart CPM" },
    { value: "CPM", label: "CPM" },
    { value: "CPC", label: "CPC" },
    { value: "CPA", label: "CPA" },
    { value: "CPCV", label: "CPCV" },
  ] as const;
  const selectedStrategy = (form.biddingStrategy || "smartCPM") as keyof typeof strategyCopy;
  const selectedStrategyMeta = strategyCopy[selectedStrategy] ?? strategyCopy.smartCPM;

  return (
    <>
      <SectionCard title="Campaign Core Settings" description="Define ownership, flighting, pricing, pacing, and supply mapping.">
        <div className="grid gap-4 xl:grid-cols-2">
          <label className="space-y-2">
            <span className="text-[14px] font-semibold text-slate-700">
              Advertiser <span className="text-red-500">*</span>
            </span>
            <select
              disabled={advertiserLocked}
              value={form.advertiser}
              onChange={(event) => {
                updateField("advertiser", event.target.value);
                updateField("insertionOrderId", "");
              }}
              className={[
                "h-12 w-full rounded-2xl border bg-white px-4 pr-7 text-sm text-slate-700 outline-none transition focus:border-blue-400 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500",
                errors.advertiser ? "border-red-300 bg-red-50/40" : "border-slate-200",
              ].join(" ")}
            >
              {!advertiserLocked ? <option value="">Select Advertiser</option> : null}
              {advertisers
                .filter((row) => row.status !== "Draft")
                .map((row) => (
                  <option key={row.id} value={row.name}>
                    {row.name}
                  </option>
                ))}
            </select>
            {errors.advertiser ? <div className="text-xs font-medium text-red-500">{errors.advertiser}</div> : null}
          </label>

          <label className="space-y-2">
            <span className="text-[14px] font-semibold text-slate-700">
              Insertion Order <span className="text-red-500">*</span>
            </span>
            <div className="flex items-center gap-2">
              <select
                disabled={!form.advertiser || Boolean(initialCampaign)}
                value={form.insertionOrderId}
                onChange={(event) => updateField("insertionOrderId", event.target.value)}
                className={[
                  "h-12 min-w-0 flex-1 rounded-2xl border bg-white px-4 pr-7 text-sm text-slate-700 outline-none transition focus:border-blue-400 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500",
                  errors.insertionOrderId ? "border-red-300 bg-red-50/40" : "border-slate-200",
                ].join(" ")}
              >
                <option value="">{form.advertiser ? "Select Insertion Order" : "Select Advertiser first"}</option>
                {availableIoOptions.map((row) => (
                  <option key={row.id} value={row.id}>
                    {row.name} • {row.id}
                  </option>
                ))}
              </select>
              {!initialCampaign ? (
                <button
                  type="button"
                  onClick={() => {
                    setNewIoForm((current: any) => ({ ...current, advertiser: form.advertiser || defaultAdvertiser }));
                    setNewIoFormErrors({});
                    setCreateIoOpen(true);
                  }}
                  className="inline-flex h-12 items-center justify-center gap-1 rounded-2xl border border-slate-200 bg-white px-3 text-[14px] font-semibold text-slate-700 transition hover:bg-blue-50"
                >
                  <Plus className="h-4 w-4" />
                  IO
                </button>
              ) : null}
            </div>
            {errors.insertionOrderId ? <div className="text-xs font-medium text-red-500">{errors.insertionOrderId}</div> : null}
          </label>

          <label className="space-y-2">
            <span className="text-[14px] font-semibold text-slate-700">
              Campaign Name <span className="text-red-500">*</span>
            </span>
            <input
              value={form.campaignName}
              onChange={(event) => updateField("campaignName", event.target.value)}
              placeholder="Amazon Shopping BR_DE_PB_Event"
              className={[
                "h-12 w-full rounded-2xl border px-4 text-sm text-slate-700 outline-none transition focus:border-blue-400",
                errors.campaignName ? "border-red-300 bg-red-50/40" : "border-slate-200",
              ].join(" ")}
            />
            {errors.campaignName ? <div className="text-xs font-medium text-red-500">{errors.campaignName}</div> : null}
          </label>

          <label className="space-y-2">
            <span className="text-[14px] font-semibold text-slate-700">Campaign Tag</span>
            <input
              value={form.campaignTag}
              onChange={(event) => updateField("campaignTag", event.target.value)}
              placeholder="Campaign tag"
              className="h-12 w-full rounded-2xl border border-slate-200 px-4 text-sm text-slate-700 outline-none transition focus:border-blue-400"
            />
          </label>

          <label className="space-y-2">
            <span className="text-[14px] font-semibold text-slate-700">
              Start Date <span className="text-red-500">*</span>
            </span>
            <input
              type="date"
              value={form.startDate}
              onClick={(event) => event.currentTarget.showPicker?.()}
              onFocus={(event) => event.currentTarget.showPicker?.()}
              onChange={(event) => updateField("startDate", event.target.value)}
              className={[
                "h-12 w-full cursor-pointer rounded-2xl border px-4 text-sm text-slate-700 outline-none transition focus:border-blue-400",
                errors.startDate ? "border-red-300 bg-red-50/40" : "border-slate-200",
              ].join(" ")}
            />
            {errors.startDate ? <div className="text-xs font-medium text-red-500">{errors.startDate}</div> : null}
          </label>

          <label className="space-y-2">
            <span className="text-[14px] font-semibold text-slate-700">
              End Date <span className="text-red-500">*</span>
            </span>
            <input
              type="date"
              value={form.endDate}
              onClick={(event) => event.currentTarget.showPicker?.()}
              onFocus={(event) => event.currentTarget.showPicker?.()}
              onChange={(event) => updateField("endDate", event.target.value)}
              className={[
                "h-12 w-full cursor-pointer rounded-2xl border px-4 text-sm text-slate-700 outline-none transition focus:border-blue-400",
                errors.endDate ? "border-red-300 bg-red-50/40" : "border-slate-200",
              ].join(" ")}
            />
            {errors.endDate ? <div className="text-xs font-medium text-red-500">{errors.endDate}</div> : null}
          </label>

          <label className="space-y-2">
            <span className="text-[14px] font-semibold text-slate-700">Timezone</span>
            <select
              value={form.timezone}
              onChange={(event) => updateField("timezone", event.target.value)}
              className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 pr-7 text-sm text-slate-700 outline-none transition focus:border-blue-400"
            >
              <option>GMT</option>
              <option>IST</option>
              <option>UTC</option>
              <option>EST</option>
            </select>
          </label>
        </div>
      </SectionCard>

      <SectionCard title={<>Bidding Strategy <span className="text-red-500">*</span></>} description="Premium pill selector with separate Bid and Distribution panels.">
        <div className="mb-4 flex flex-wrap gap-2">
          {pricingModelOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => updateField("biddingStrategy", option.value)}
              className={[
                "inline-flex h-11 items-center justify-center rounded-full border px-4 text-sm font-semibold transition",
                form.biddingStrategy === option.value
                  ? "border-blue-300 bg-blue-50 text-blue-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-blue-50",
              ].join(" ")}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.85fr)_minmax(0,1.15fr)]">
          <div>
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="mb-3 flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-950">{selectedStrategyMeta.title}</h3>
                    <p className="mt-1 text-[13px] text-slate-500">{selectedStrategyMeta.description}</p>
                  </div>
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold text-blue-700">Required</span>
                </div>
                <label className="space-y-2">
                  <span className="text-[13px] font-semibold leading-5 text-slate-700">{selectedStrategyMeta.label}</span>
                  <div className={["flex items-center rounded-2xl border bg-white px-4 py-0.5 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100", errors.pricingBidValue ? "border-red-300 bg-red-50/40" : "border-slate-200"].join(" ")}>
                    <span className="mr-2 text-sm font-semibold text-slate-500">$</span>
                    <input
                      inputMode="decimal"
                      value={form.pricingBidValues?.[selectedStrategy] ?? ""}
                      onChange={(event) =>
                        updateField("pricingBidValues", {
                          ...form.pricingBidValues,
                          [selectedStrategy]: allowDecimalInput(event.target.value),
                        })
                      }
                      placeholder="0.01"
                      className="h-10 w-full border-0 bg-transparent px-0 text-sm text-slate-700 outline-none"
                    />
                  </div>
                  {errors.pricingBidValue ? <div className="text-[11px] font-medium leading-4 text-red-500">{errors.pricingBidValue}</div> : null}
                </label>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="text-sm font-semibold uppercase tracking-tight text-slate-950">Budget &amp; Impression Distribution</div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <label className="space-y-2">
                    <span className="text-[13px] font-semibold leading-5 text-slate-700">
                      Total Budget <span className="text-red-500">*</span>
                    </span>
                    <div className="flex items-center rounded-2xl border border-slate-200 bg-white px-4 py-0.5 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100">
                      <span className="mr-2 text-sm font-semibold text-slate-500">$</span>
                      <input
                        inputMode="decimal"
                        value={form.totalBudget}
                        onChange={(event) => updateField("totalBudget", allowDecimalInput(event.target.value))}
                        className="h-10 w-full border-0 bg-transparent px-0 text-sm text-slate-700 outline-none"
                      />
                    </div>
                    {errors.totalBudget ? <div className="whitespace-nowrap text-[11px] font-medium leading-4 text-red-500">{errors.totalBudget}</div> : null}
                  </label>
                  <label className="space-y-2">
                    <span className="text-[13px] font-semibold leading-5 text-slate-700">Daily Budget</span>
                    <div className="flex items-center rounded-2xl border border-slate-200 bg-white px-4 py-0.5 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100">
                      <span className="mr-2 text-sm font-semibold text-slate-500">$</span>
                      <input
                        inputMode="decimal"
                        value={form.dailyBudget}
                        onChange={(event) => updateField("dailyBudget", allowDecimalInput(event.target.value))}
                        className="h-10 w-full border-0 bg-transparent px-0 text-sm text-slate-700 outline-none"
                      />
                    </div>
                    {errors.dailyBudget ? <div className="text-xs font-medium text-red-500">{errors.dailyBudget}</div> : null}
                  </label>
                  <label className="space-y-2">
                    <span className="whitespace-nowrap text-[13px] font-semibold leading-5 text-slate-700">Impression Total Cap</span>
                    <input
                      inputMode="decimal"
                      value={form.impressionTotalCap}
                      onChange={(event) => updateField("impressionTotalCap", allowDecimalInput(event.target.value))}
                      className={[
                        "h-12 w-full rounded-2xl border px-4 text-sm text-slate-700 outline-none transition focus:border-blue-400",
                        errors.impressionTotalCap ? "border-red-300 bg-red-50/40" : "border-slate-200",
                      ].join(" ")}
                    />
                    {errors.impressionTotalCap ? <div className="text-xs font-medium text-red-500">{errors.impressionTotalCap}</div> : null}
                  </label>
                  <label className="space-y-2">
                    <span className="whitespace-nowrap text-[13px] font-semibold leading-5 text-slate-700">Impression Daily Cap</span>
                    <input
                      inputMode="decimal"
                      value={form.impressionDailyCap}
                      onChange={(event) => updateField("impressionDailyCap", allowDecimalInput(event.target.value))}
                      className={[
                        "h-12 w-full rounded-2xl border px-4 text-sm text-slate-700 outline-none transition focus:border-blue-400",
                        errors.impressionDailyCap ? "border-red-300 bg-red-50/40" : "border-slate-200",
                      ].join(" ")}
                    />
                    {errors.impressionDailyCap ? <div className="text-xs font-medium text-red-500">{errors.impressionDailyCap}</div> : null}
                  </label>
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-[10px] border border-amber-200 bg-amber-50 px-3 py-2 text-[12px] leading-5 text-amber-800">
              The entered campaign budget should remain within the budget available in the linked Insertion Order.
            </div>
          </div>

          <aside
            className="relative flex h-fit self-start flex-col overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
            style={{ fontFamily: "inherit", marginTop: "-48px" }}
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="text-sm font-semibold uppercase tracking-tight text-slate-950">Linked IO Summary</div>
              <span className="rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold text-blue-700">Auto-synced</span>
            </div>
            {selectedIo ? (
              <div className="flex flex-1 flex-col text-sm text-slate-600">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5">
                    <span className="font-medium text-slate-500">Insertion Order</span>
                    <span className="font-semibold text-slate-900">{selectedIo.name}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5">
                    <span className="font-medium text-slate-500">IO ID</span>
                    <span className="font-semibold text-slate-900">{selectedIo.id}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5">
                    <span className="font-medium text-slate-500">Flight</span>
                    <span className="font-semibold text-slate-900">{formatDateRange(selectedIo.startDate, selectedIo.endDate)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5">
                    <span className="font-medium text-slate-500">Total Budget</span>
                    <span className="font-semibold text-slate-900">{formatMoney(selectedIo.budget)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5">
                    <span className="font-medium text-slate-500">Daily Budget</span>
                    <span className="font-semibold text-slate-900">{formatMoney(selectedIo.dailyBudget)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5">
                    <span className="font-medium text-slate-500">Status</span>
                    <span className="font-semibold text-slate-900">{selectedIo.status ?? "Active"}</span>
                  </div>
                </div>
                <div className="mt-3 rounded-[10px] border border-amber-200 bg-amber-50 px-3 py-2 text-[12px] leading-5 text-amber-800">
                  Automatically populated from the IO selected above.
                </div>
              </div>
            ) : null}
          </aside>
        </div>
      </SectionCard>
    </>
  );
}
