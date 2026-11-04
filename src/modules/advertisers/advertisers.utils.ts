import type { AdvertiserAccountRow, AdvertiserFormErrors, AdvertiserFormState } from "./advertisers.types";

export function createEmptyAdvertiserForm(): AdvertiserFormState {
  return {
    name: "",
    domain: "",
    category: "",
    currency: "USD",
  };
}

export function createAdvertiserFormFromRow(row: AdvertiserAccountRow): AdvertiserFormState {
  return {
    name: row.name,
    domain: row.domain,
    category: row.category,
    currency: row.currency,
  };
}

export function updateAdvertiserFormField(
  current: AdvertiserFormState,
  field: keyof AdvertiserFormState,
  value: string,
): AdvertiserFormState {
  return {
    ...current,
    [field]: value,
  };
}

function isValidHttpUrl(value: string) {
  return /^(https?:\/\/)/i.test(value.trim());
}

export function validateAdvertiserDomain(value: string, requiredMessage: string) {
  const trimmed = value.trim();
  if (!trimmed) return requiredMessage;
  return isValidHttpUrl(trimmed)
    ? "Advertiser Domain must not include http:// or https://."
    : "";
}

export function validateAdvertiserFormValues(advertiserForm: AdvertiserFormState): AdvertiserFormErrors {
  const nextErrors: AdvertiserFormErrors = {};
  if (!advertiserForm.name.trim()) nextErrors.name = "Advertiser name is required.";
  const domainError = validateAdvertiserDomain(advertiserForm.domain, "Advertiser Domain is missing.");
  if (domainError) nextErrors.domain = domainError;
  if (!advertiserForm.currency.trim()) nextErrors.currency = "Currency is required.";
  return nextErrors;
}
