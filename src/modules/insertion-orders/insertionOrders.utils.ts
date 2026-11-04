import type { CreateIoForm, InsertionOrderRow, IoFormErrors } from "./insertionOrders.types";

export function createEmptyIoForm(scopedAdvertiser: string): CreateIoForm {
  return {
    name: "",
    advertiser: scopedAdvertiser,
    startDate: "",
    endDate: "",
    totalBudget: "",
    dailyBudget: "",
    kpiGoals: "",
  };
}

export function createIoFormFromRow(row: InsertionOrderRow): CreateIoForm {
  return {
    name: row.name,
    advertiser: row.advertiser,
    startDate: row.startDate,
    endDate: row.endDate,
    totalBudget: String(row.totalBudget),
    dailyBudget: String(row.dailyBudget),
    kpiGoals: row.kpiGoals ?? "",
  };
}

export function resolveScopedIoAdvertiser(globalAdvertiser: string, advertiserOptions: string[]): string {
  return globalAdvertiser !== "All advertisers"
    ? globalAdvertiser
    : advertiserOptions[0] ?? "Northstar Retail";
}

export function updateIoFormField(
  current: CreateIoForm,
  field: keyof CreateIoForm,
  value: string,
): CreateIoForm {
  return {
    ...current,
    [field]: value,
  };
}

export function validateIoFormValues(ioForm: CreateIoForm): IoFormErrors {
  const nextErrors: IoFormErrors = {};
  if (!ioForm.name.trim()) nextErrors.name = "IO name is required.";
  if (!ioForm.advertiser.trim()) nextErrors.advertiser = "Advertiser is required.";
  if (!ioForm.startDate) nextErrors.startDate = "Start date is required.";
  if (!ioForm.endDate) nextErrors.endDate = "End date is required.";
  if (!ioForm.totalBudget || Number(ioForm.totalBudget) <= 0) nextErrors.totalBudget = "Enter a valid total budget.";
  return nextErrors;
}
