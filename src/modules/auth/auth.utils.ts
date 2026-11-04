export const VALID_EMAIL = "ruchi@ventesavenues.in";
export const VALID_PASSWORD = "ruchi123";
export const LOGIN_EMAIL_STORAGE_KEY = "dsp_login_email_v1";
export const LOGIN_PASSWORD_STORAGE_KEY = "dsp_login_password_v1";

export const AUTH_ROUTE_HASHES = {
  login: "#login",
  forgotPassword: "#forgot-password",
  requestAccess: "#request-access",
  privacyPolicy: "#privacy-policy",
  termsAndConditions: "#terms-and-conditions",
} as const;

export const COMPANY_TYPE_OPTIONS = [
  "Advertiser",
  "Agency",
  "Publisher",
  "Technology Provider",
  "Other",
] as const;

export const COUNTRY_OPTIONS = [
  "India",
  "United States",
  "United Kingdom",
  "Singapore",
  "United Arab Emirates",
  "Australia",
  "Canada",
] as const;

export function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function isValidPhoneNumber(value: string) {
  return /^\+?[0-9\s()-]{7,15}$/.test(value.trim());
}
