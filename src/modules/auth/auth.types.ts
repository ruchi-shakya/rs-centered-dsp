export type AuthThemeOption =
  | "classic"
  | "mint"
  | "royal"
  | "darkSlate"
  | "darkRoyal"
  | "darkEmerald"
  | "darkRoyalSapphire";

export type LoginAccessRole =
  | "Super Admin"
  | "Admin"
  | "Operations"
  | "Finance"
  | "Advertiser"
  | "Publisher / SSP / Exchange"
  | "Agency";

export type LoginPageProps = {
  onLoginSuccess: (profile: { role: LoginAccessRole; name: string; email: string }) => void;
  selectedTheme: AuthThemeOption;
  onThemeChange: (theme: AuthThemeOption) => void;
};

export type AuthRoute =
  | "login"
  | "forgot-password"
  | "request-access"
  | "privacy-policy"
  | "terms-and-conditions";
