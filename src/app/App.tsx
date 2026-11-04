import { useState } from "react";
import DspControlCenter from "../DspControlCenter";
import LoginPage from "../modules/auth/LoginPage";
import AppProviders from "./providers";
import AutoDismissMessages from "../components/AutoDismissMessages";
import type { LoginAccessRole } from "../modules/auth/auth.types";

const AUTH_STORAGE_KEY = "dsp_auth_session_v1";
const AUTH_ROLE_STORAGE_KEY = "dsp_auth_role_v1";
const AUTH_NAME_STORAGE_KEY = "dsp_auth_name_v1";
const AUTH_EMAIL_STORAGE_KEY = "dsp_auth_email_v1";
const THEME_STORAGE_KEY = "dsp_theme_v1";

export type ThemeOption =
  | "classic"
  | "mint"
  | "royal"
  | "darkSlate"
  | "darkRoyal"
  | "darkEmerald"
  | "darkRoyalSapphire";

function resolveStoredTheme() {
  if (typeof window === "undefined") return "classic" as ThemeOption;
  const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
  return stored === "classic"
    || stored === "mint"
    || stored === "royal"
    || stored === "darkSlate"
    || stored === "darkRoyal"
    || stored === "darkEmerald"
    || stored === "darkRoyalSapphire"
    ? stored
    : "classic";
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.localStorage.getItem(AUTH_STORAGE_KEY) === "true";
  });
  const [authRole, setAuthRole] = useState<LoginAccessRole>(() => {
    if (typeof window === "undefined") return "Admin";
    const stored = window.localStorage.getItem(AUTH_ROLE_STORAGE_KEY);
    return stored === "Super Admin"
      || stored === "Admin"
      || stored === "Operations"
      || stored === "Finance"
      || stored === "Advertiser"
      || stored === "Publisher / SSP / Exchange"
      || stored === "Agency"
      ? stored
      : "Admin";
  });
  const [authName, setAuthName] = useState<string>(() => {
    if (typeof window === "undefined") return "Ruchi";
    return window.localStorage.getItem(AUTH_NAME_STORAGE_KEY) ?? "Ruchi";
  });
  const [authEmail, setAuthEmail] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    return window.localStorage.getItem(AUTH_EMAIL_STORAGE_KEY) ?? "";
  });
  const [selectedTheme, setSelectedTheme] = useState<ThemeOption>(resolveStoredTheme);

  if (typeof document !== "undefined") {
    document.documentElement.setAttribute("data-theme", selectedTheme);
  }

  const handleLoginSuccess = (profile: { role: LoginAccessRole; name: string; email: string }) => {
    setIsAuthenticated(true);
    window.localStorage.setItem(AUTH_STORAGE_KEY, "true");
    setAuthRole(profile.role);
    setAuthName(profile.name);
    setAuthEmail(profile.email);
    window.localStorage.setItem(AUTH_ROLE_STORAGE_KEY, profile.role);
    window.localStorage.setItem(AUTH_NAME_STORAGE_KEY, profile.name);
    window.localStorage.setItem(AUTH_EMAIL_STORAGE_KEY, profile.email);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    window.localStorage.removeItem(AUTH_ROLE_STORAGE_KEY);
    window.localStorage.removeItem(AUTH_NAME_STORAGE_KEY);
    window.localStorage.removeItem(AUTH_EMAIL_STORAGE_KEY);
  };

  const handleThemeChange = (nextTheme: ThemeOption) => {
    setSelectedTheme(nextTheme);
    window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  };

  return (
    <AppProviders>
      <AutoDismissMessages />
      {isAuthenticated ? (
        <DspControlCenter onLogout={handleLogout} currentUserRole={authRole} currentUserName={authName} currentUserEmail={authEmail} />
      ) : (
        <LoginPage
          onLoginSuccess={handleLoginSuccess}
          selectedTheme={selectedTheme}
          onThemeChange={handleThemeChange}
        />
      )}
    </AppProviders>
  );
}
