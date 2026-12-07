import { Eye, EyeOff, Lock, Mail, Phone, ShieldCheck, User } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import type { AuthRoute, LoginAccessRole, LoginPageProps } from "./auth.types";
import { findUserPhase1ByEmail, findUserPhase1ByEmailAndRole } from "../users-phase1/userPhase1.data";
import {
  AUTH_ROUTE_HASHES,
  COMPANY_TYPE_OPTIONS,
  COUNTRY_OPTIONS,
  LOGIN_EMAIL_STORAGE_KEY,
  LOGIN_PASSWORD_STORAGE_KEY,
  VALID_EMAIL,
  VALID_PASSWORD,
  isValidEmail,
  isValidPhoneNumber,
} from "./auth.utils";

const PRIVACY_POLICY_URL = "https://apptomizer.com/privacy-policy";
const TERMS_AND_CONDITIONS_URL = "https://apptomizer.com/terms-and-conditions";
const RECAPTCHA_TEST_SITE_KEY = "6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI";

declare global {
  interface Window {
    grecaptcha?: {
      render: (container: HTMLElement | string, parameters: Record<string, unknown>) => number;
      reset: (widgetId?: number) => void;
    };
    __apptomizerRecaptchaReady?: () => void;
  }
}

type ForgotPasswordForm = {
  email: string;
  newPassword: string;
  confirmPassword: string;
};

type RequestAccessForm = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  companyName: string;
  companyType: string;
  phoneNumber: string;
  country: string;
  acceptedPrivacy: boolean;
  acceptedTerms: boolean;
  captchaChecked: boolean;
};

const AUTH_COPY: Record<AuthRoute, { eyebrow: string; title: string; subtitle: string }> = {
  login: {
    eyebrow: "Secure Access Portal",
    title: "Welcome back",
    subtitle: "Sign in to your Apptomizer workspace",
  },
  "forgot-password": {
    eyebrow: "Account Recovery",
    title: "Reset password",
    subtitle: "Update your password and get back into your workspace",
  },
  "request-access": {
    eyebrow: "New Account Request",
    title: "Request access",
    subtitle: "Tell us about your company and create your Apptomizer account",
  },
  "privacy-policy": {
    eyebrow: "Legal Information",
    title: "Privacy Policy",
    subtitle: "How Apptomizer collects, uses, and safeguards account information",
  },
  "terms-and-conditions": {
    eyebrow: "Legal Information",
    title: "Terms & Conditions",
    subtitle: "The usage terms that apply to access and services on the platform",
  },
};

const defaultForgotPasswordForm: ForgotPasswordForm = {
  email: "",
  newPassword: "",
  confirmPassword: "",
};

const defaultRequestAccessForm: RequestAccessForm = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  companyName: "",
  companyType: "",
  phoneNumber: "",
  country: "",
  acceptedPrivacy: false,
  acceptedTerms: false,
  captchaChecked: false,
};

const LOGIN_ACCESS_ROLE_OPTIONS: LoginAccessRole[] = [
  "Super Admin",
  "Admin",
  "Operations",
  "Finance",
  "Advertiser",
  "Publisher / SSP / Exchange",
  "Agency",
];

const PASSWORDLESS_TEST_LOGIN_ROLES: Record<string, LoginAccessRole> = {
  "ruchi@ventesavenues.net": "Advertiser",
  "agency@ventesavenues.in": "Agency",
  "publisher@ventesavenues.in": "Publisher / SSP / Exchange",
  "ruchi@ventusavenues.in": "Operations",
  "ruchi@ventusavenue.net": "Operations",
};

function resolveAuthRouteFromHash(hashValue: string): AuthRoute {
  switch (hashValue) {
    case AUTH_ROUTE_HASHES.forgotPassword:
      return "forgot-password";
    case AUTH_ROUTE_HASHES.requestAccess:
      return "request-access";
    case AUTH_ROUTE_HASHES.privacyPolicy:
      return "privacy-policy";
    case AUTH_ROUTE_HASHES.termsAndConditions:
      return "terms-and-conditions";
    default:
      return "login";
  }
}

function updateAuthHash(route: AuthRoute) {
  if (typeof window === "undefined") return;
  const nextHash = route === "login"
    ? AUTH_ROUTE_HASHES.login
    : route === "forgot-password"
      ? AUTH_ROUTE_HASHES.forgotPassword
      : route === "request-access"
        ? AUTH_ROUTE_HASHES.requestAccess
        : route === "privacy-policy"
          ? AUTH_ROUTE_HASHES.privacyPolicy
          : AUTH_ROUTE_HASHES.termsAndConditions;
  window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}${nextHash}`);
}

function AuthFieldLabel({ children }: { children: ReactNode }) {
  return <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#3a4f7a]">{children}</span>;
}

function AuthTextInput({
  icon,
  type = "text",
  value,
  onChange,
  placeholder,
  error,
}: {
  icon?: ReactNode;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  error?: string;
}) {
  return (
    <div className="relative">
      {icon ? <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#8699c2]">{icon}</div> : null}
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={[
          "h-12 w-full rounded-[10px] border-[1.5px] bg-[#f8faff] text-[14.5px] text-[#03163d] outline-none transition focus:border-[#013db9] focus:bg-white",
          icon ? "pl-11 pr-4" : "px-4",
          error ? "border-red-300 bg-red-50/40" : "border-[#c5d4f0]",
        ].join(" ")}
      />
    </div>
  );
}

function AuthPasswordInput({
  value,
  onChange,
  placeholder,
  showPassword,
  onToggleShowPassword,
  error,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  showPassword: boolean;
  onToggleShowPassword: () => void;
  error?: string;
}) {
  return (
    <div className="relative">
      <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8699c2]" />
      <input
        type={showPassword ? "text" : "password"}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={[
          "h-12 w-full rounded-[10px] border-[1.5px] bg-[#f8faff] pl-11 pr-11 text-[14.5px] text-[#03163d] outline-none transition focus:border-[#013db9] focus:bg-white",
          error ? "border-red-300 bg-red-50/40" : "border-[#c5d4f0]",
        ].join(" ")}
      />
      <button
        type="button"
        onClick={onToggleShowPassword}
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-[#8699c2] transition hover:text-[#013db9]"
        aria-label={showPassword ? "Hide password" : "Show password"}
      >
        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

function AuthSelect({
  value,
  onChange,
  options,
  placeholder,
  error,
}: {
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
  placeholder: string;
  error?: string;
}) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={[
        "h-12 w-full rounded-[10px] border-[1.5px] bg-[#f8faff] px-4 text-[14.5px] text-[#03163d] outline-none transition focus:border-[#013db9] focus:bg-white",
        error ? "border-red-300 bg-red-50/40" : "border-[#c5d4f0]",
      ].join(" ")}
    >
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option key={option} value={option}>{option}</option>
      ))}
    </select>
  );
}

function FieldError({ message }: { message?: string }) {
  return message ? <div className="text-[12px] font-medium text-red-500">{message}</div> : null;
}

function LegalPage({
  title,
  sections,
  onBack,
}: {
  title: string;
  sections: Array<{ heading: string; body: string }>;
  onBack: () => void;
}) {
  return (
    <div className="space-y-5">
      <div className="rounded-[10px] border border-[#d9e4f7] bg-[#f8faff] p-4">
        <h3 className="text-[18px] font-bold tracking-[-0.02em] text-[#03163d]">{title}</h3>
        <div className="mt-3 space-y-4 text-[13.5px] leading-6 text-[#3a4f7a]">
          {sections.map((section) => (
            <div key={section.heading}>
              <div className="font-semibold text-[#03163d]">{section.heading}</div>
              <p className="mt-1">{section.body}</p>
            </div>
          ))}
        </div>
      </div>
      <button type="button" onClick={onBack} className="text-[13.5px] font-semibold text-[#013db9] hover:underline">
        Back to Login
      </button>
    </div>
  );
}

export default function LoginPage({ onLoginSuccess, selectedTheme, onThemeChange }: LoginPageProps) {
  const [route, setRoute] = useState<AuthRoute>(() => (typeof window === "undefined" ? "login" : resolveAuthRouteFromHash(window.location.hash)));
  const [email, setEmail] = useState(() => (typeof window === "undefined" ? "" : window.localStorage.getItem(LOGIN_EMAIL_STORAGE_KEY) ?? ""));
  const [password, setPassword] = useState(() => (typeof window === "undefined" ? "" : window.localStorage.getItem(LOGIN_PASSWORD_STORAGE_KEY) ?? ""));
  const [loginRole, setLoginRole] = useState<LoginAccessRole>(() => {
    if (typeof window === "undefined") return "Admin";
    const stored = window.localStorage.getItem("dsp_login_role_v1");
    return LOGIN_ACCESS_ROLE_OPTIONS.includes(stored as LoginAccessRole) ? (stored as LoginAccessRole) : "Admin";
  });
  const [loginError, setLoginError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [showForgotConfirmPassword, setShowForgotConfirmPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [forgotPasswordForm, setForgotPasswordForm] = useState<ForgotPasswordForm>(defaultForgotPasswordForm);
  const [forgotPasswordErrors, setForgotPasswordErrors] = useState<Partial<Record<keyof ForgotPasswordForm, string>>>({});
  const [forgotPasswordNotice, setForgotPasswordNotice] = useState("");
  const [requestAccessForm, setRequestAccessForm] = useState<RequestAccessForm>(defaultRequestAccessForm);
  const [requestAccessErrors, setRequestAccessErrors] = useState<Partial<Record<keyof RequestAccessForm, string>>>({});
  const [requestAccessNotice, setRequestAccessNotice] = useState("");
  const [recaptchaLoaded, setRecaptchaLoaded] = useState(false);
  const [recaptchaMessage, setRecaptchaMessage] = useState("");
  const recaptchaContainerRef = useRef<HTMLDivElement | null>(null);
  const recaptchaWidgetIdRef = useRef<number | null>(null);
  const recaptchaExpireTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const syncFromHash = () => setRoute(resolveAuthRouteFromHash(window.location.hash));
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.grecaptcha) {
      setRecaptchaLoaded(true);
      return;
    }
    const existingScript = document.querySelector<HTMLScriptElement>('script[data-recaptcha-script="apptomizer"]');
    if (existingScript) return;

    window.__apptomizerRecaptchaReady = () => setRecaptchaLoaded(true);
    const script = document.createElement("script");
    script.src = "https://www.google.com/recaptcha/api.js?onload=__apptomizerRecaptchaReady&render=explicit";
    script.async = true;
    script.defer = true;
    script.setAttribute("data-recaptcha-script", "apptomizer");
    document.body.appendChild(script);
  }, []);

  useEffect(() => {
    if (route !== "request-access") return;
    if (!recaptchaLoaded || !window.grecaptcha || !recaptchaContainerRef.current) return;
    if (recaptchaWidgetIdRef.current !== null) return;

    recaptchaWidgetIdRef.current = window.grecaptcha.render(recaptchaContainerRef.current, {
      sitekey: RECAPTCHA_TEST_SITE_KEY,
      theme: "light",
      callback: () => {
        setRequestAccessForm((current) => ({ ...current, captchaChecked: true }));
        setRequestAccessErrors((current) => ({ ...current, captchaChecked: undefined }));
        setRecaptchaMessage("");
        if (recaptchaExpireTimerRef.current) window.clearTimeout(recaptchaExpireTimerRef.current);
        recaptchaExpireTimerRef.current = window.setTimeout(() => {
          if (window.grecaptcha && recaptchaWidgetIdRef.current !== null) {
            window.grecaptcha.reset(recaptchaWidgetIdRef.current);
          }
          setRequestAccessForm((current) => ({ ...current, captchaChecked: false }));
          setRecaptchaMessage("Verification expired. Check the checkbox again.");
        }, 15000);
      },
      "expired-callback": () => {
        setRequestAccessForm((current) => ({ ...current, captchaChecked: false }));
        setRecaptchaMessage("Verification expired. Check the checkbox again.");
      },
      "error-callback": () => {
        setRequestAccessForm((current) => ({ ...current, captchaChecked: false }));
        setRecaptchaMessage("Verification could not be completed. Please try again.");
      },
    });
  }, [recaptchaLoaded, route]);

  useEffect(() => () => {
    if (recaptchaExpireTimerRef.current) window.clearTimeout(recaptchaExpireTimerRef.current);
  }, []);

  const goToRoute = (nextRoute: AuthRoute) => {
    setRoute(nextRoute);
    updateAuthHash(nextRoute);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    const matchedPhase1User = findUserPhase1ByEmail(email);
    const matchedPhase1Role = matchedPhase1User?.role;
    const aliasLoginRole = PASSWORDLESS_TEST_LOGIN_ROLES[normalizedEmail];
    const resolvedPhase1Role = matchedPhase1Role ?? aliasLoginRole;
    const isSharedAdminLogin = normalizedEmail === VALID_EMAIL && password === VALID_PASSWORD && (loginRole === "Super Admin" || loginRole === "Admin");
    const isPhase1PasswordlessLogin =
      (aliasLoginRole === "Operations" && resolvedPhase1Role === "Operations") ||
      resolvedPhase1Role === "Advertiser"
      || resolvedPhase1Role === "Publisher / SSP / Exchange"
      || resolvedPhase1Role === "Agency";
    const canUsePasswordForPhase1Role = Boolean(matchedPhase1User) && password === VALID_PASSWORD;
    const loginProfileRole = resolvedPhase1Role ?? loginRole;

    if (isSharedAdminLogin || isPhase1PasswordlessLogin || canUsePasswordForPhase1Role) {
      setLoginError("");
      window.localStorage.setItem(LOGIN_EMAIL_STORAGE_KEY, email.trim());
      window.localStorage.setItem(LOGIN_PASSWORD_STORAGE_KEY, password);
      window.localStorage.setItem("dsp_login_role_v1", loginProfileRole);
      onLoginSuccess({
        role: matchedPhase1User?.role ?? loginProfileRole,
        email: matchedPhase1User?.email ?? email.trim(),
        name: matchedPhase1User?.fullName ?? (
          loginProfileRole === "Advertiser"
            ? "Advertiser User"
            : loginProfileRole === "Publisher / SSP / Exchange"
              ? "Publisher User"
              : loginProfileRole === "Operations"
                ? "Operations User"
                : loginProfileRole === "Finance"
                  ? "Finance User"
                  : loginProfileRole === "Super Admin"
                  ? "Super Admin"
                    : loginProfileRole === "Agency"
                      ? "Agency User"
                    : "Admin User"
        ),
      });
      return;
    }
    setLoginError(loginRole === "Super Admin" || loginRole === "Admin"
      ? "Invalid credentials. Please use the shared login details."
      : matchedPhase1User
        ? "Invalid credentials. Please use your registered email address."
        : "Invalid credentials. Please use your registered email address.");
  };

  const validateForgotPassword = () => {
    const nextErrors: Partial<Record<keyof ForgotPasswordForm, string>> = {};
    if (!forgotPasswordForm.email.trim()) nextErrors.email = "Email is required.";
    else if (!isValidEmail(forgotPasswordForm.email)) nextErrors.email = "Enter a valid email address.";
    if (!forgotPasswordForm.newPassword.trim()) nextErrors.newPassword = "New password is required.";
    if (!forgotPasswordForm.confirmPassword.trim()) nextErrors.confirmPassword = "Confirm password is required.";
    if (
      forgotPasswordForm.newPassword.trim()
      && forgotPasswordForm.confirmPassword.trim()
      && forgotPasswordForm.newPassword !== forgotPasswordForm.confirmPassword
    ) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }
    setForgotPasswordErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleForgotPasswordSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validateForgotPassword()) return;
    setForgotPasswordNotice("Your password has been reset successfully. Please sign in with the new password.");
    setForgotPasswordErrors({});
  };

  const validateRequestAccess = () => {
    const nextErrors: Partial<Record<keyof RequestAccessForm, string>> = {};
    if (!requestAccessForm.firstName.trim()) nextErrors.firstName = "First name is required.";
    if (!requestAccessForm.lastName.trim()) nextErrors.lastName = "Last name is required.";
    if (!requestAccessForm.email.trim()) nextErrors.email = "Email is required.";
    else if (!isValidEmail(requestAccessForm.email)) nextErrors.email = "Enter a valid email address.";
    if (!requestAccessForm.password.trim()) nextErrors.password = "Password is required.";
    if (!requestAccessForm.companyName.trim()) nextErrors.companyName = "Company name is required.";
    if (!requestAccessForm.companyType.trim()) nextErrors.companyType = "Company type is required.";
    if (!requestAccessForm.phoneNumber.trim()) nextErrors.phoneNumber = "Phone number is required.";
    else if (!isValidPhoneNumber(requestAccessForm.phoneNumber)) nextErrors.phoneNumber = "Enter a valid phone number.";
    if (!requestAccessForm.country.trim()) nextErrors.country = "Country is required.";
    if (!requestAccessForm.acceptedPrivacy) nextErrors.acceptedPrivacy = "Please accept the Privacy Policy.";
    if (!requestAccessForm.acceptedTerms) nextErrors.acceptedTerms = "Please accept the Terms & Conditions.";
    if (!requestAccessForm.captchaChecked) nextErrors.captchaChecked = "Please confirm you are not a robot.";
    setRequestAccessErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleRequestAccessSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validateRequestAccess()) return;
    setRequestAccessNotice("Your access request has been submitted successfully. Our team will review it shortly.");
    setRequestAccessErrors({});
  };

  const pageCopy = AUTH_COPY[route];

  const authPanelContent = useMemo(() => {
    if (route === "privacy-policy") {
      return (
        <LegalPage
          title="Privacy Policy"
          onBack={() => goToRoute("request-access")}
          sections={[
            {
              heading: "Information We Collect",
              body: "We collect account details, company information, contact data, and usage information needed to provide secure access to the platform and maintain customer support.",
            },
            {
              heading: "How We Use It",
              body: "Information is used to manage access, verify identity, deliver services, respond to support requests, and improve operational reliability across the platform.",
            },
            {
              heading: "Data Protection",
              body: "Apptomizer applies access controls, secure storage practices, and operational safeguards designed to protect account information from unauthorized access or misuse.",
            },
          ]}
        />
      );
    }

    if (route === "terms-and-conditions") {
      return (
        <LegalPage
          title="Terms & Conditions"
          onBack={() => goToRoute("request-access")}
          sections={[
            {
              heading: "Platform Access",
              body: "Accounts are issued for authorized business use only. You are responsible for maintaining the confidentiality of your login information and for all activity under your account.",
            },
            {
              heading: "Service Usage",
              body: "By using the platform, you agree to comply with operational policies, billing obligations, campaign policies, and all applicable regulatory requirements for your business.",
            },
            {
              heading: "Support & Changes",
              body: "Apptomizer may update services, features, or operational policies over time. Material updates will be reflected in the platform experience or customer communications where appropriate.",
            },
          ]}
        />
      );
    }

    if (route === "forgot-password") {
      return (
        <form onSubmit={handleForgotPasswordSubmit} className="mt-4 space-y-4">
          <label className="block space-y-1.5">
            <AuthFieldLabel>Email</AuthFieldLabel>
            <AuthTextInput
              icon={<Mail className="h-4 w-4" />}
              type="email"
              value={forgotPasswordForm.email}
              onChange={(value) => {
                setForgotPasswordForm((current) => ({ ...current, email: value }));
                setForgotPasswordNotice("");
              }}
              placeholder="you@company.com"
              error={forgotPasswordErrors.email}
            />
            <FieldError message={forgotPasswordErrors.email} />
          </label>

          <label className="block space-y-1.5">
            <AuthFieldLabel>New Password</AuthFieldLabel>
            <AuthPasswordInput
              value={forgotPasswordForm.newPassword}
              onChange={(value) => {
                setForgotPasswordForm((current) => ({ ...current, newPassword: value }));
                setForgotPasswordNotice("");
              }}
              placeholder="Enter new password"
              showPassword={showForgotPassword}
              onToggleShowPassword={() => setShowForgotPassword((current) => !current)}
              error={forgotPasswordErrors.newPassword}
            />
            <FieldError message={forgotPasswordErrors.newPassword} />
          </label>

          <label className="block space-y-1.5">
            <AuthFieldLabel>Confirm Password</AuthFieldLabel>
            <AuthPasswordInput
              value={forgotPasswordForm.confirmPassword}
              onChange={(value) => {
                setForgotPasswordForm((current) => ({ ...current, confirmPassword: value }));
                setForgotPasswordNotice("");
              }}
              placeholder="Confirm new password"
              showPassword={showForgotConfirmPassword}
              onToggleShowPassword={() => setShowForgotConfirmPassword((current) => !current)}
              error={forgotPasswordErrors.confirmPassword}
            />
            <FieldError message={forgotPasswordErrors.confirmPassword} />
          </label>

          {forgotPasswordNotice ? (
            <div className="rounded-[10px] border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
              {forgotPasswordNotice}
            </div>
          ) : null}

          <button
            type="submit"
            className="inline-flex h-12 w-full items-center justify-center rounded-[10px] bg-[#013db9] px-4 text-[15px] font-bold text-white transition hover:bg-[#012d8a]"
          >
            Reset Password
          </button>
          <button type="button" onClick={() => goToRoute("login")} className="w-full text-center text-[13.5px] font-semibold text-[#013db9] hover:underline">
            Back to Login
          </button>
        </form>
      );
    }

    if (route === "request-access") {
      return (
        <form onSubmit={handleRequestAccessSubmit} className="mt-4 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block space-y-1.5">
              <AuthFieldLabel>First Name</AuthFieldLabel>
              <AuthTextInput
                icon={<User className="h-4 w-4" />}
                value={requestAccessForm.firstName}
                onChange={(value) => {
                  setRequestAccessForm((current) => ({ ...current, firstName: value }));
                  setRequestAccessNotice("");
                }}
                placeholder="First name"
                error={requestAccessErrors.firstName}
              />
              <FieldError message={requestAccessErrors.firstName} />
            </label>
            <label className="block space-y-1.5">
              <AuthFieldLabel>Last Name</AuthFieldLabel>
              <AuthTextInput
                icon={<User className="h-4 w-4" />}
                value={requestAccessForm.lastName}
                onChange={(value) => {
                  setRequestAccessForm((current) => ({ ...current, lastName: value }));
                  setRequestAccessNotice("");
                }}
                placeholder="Last name"
                error={requestAccessErrors.lastName}
              />
              <FieldError message={requestAccessErrors.lastName} />
            </label>
          </div>

          <label className="block space-y-1.5">
            <AuthFieldLabel>Email</AuthFieldLabel>
            <AuthTextInput
              icon={<Mail className="h-4 w-4" />}
              type="email"
              value={requestAccessForm.email}
              onChange={(value) => {
                setRequestAccessForm((current) => ({ ...current, email: value }));
                setRequestAccessNotice("");
              }}
              placeholder="you@company.com"
              error={requestAccessErrors.email}
            />
            <FieldError message={requestAccessErrors.email} />
          </label>

          <label className="block space-y-1.5">
            <AuthFieldLabel>Password</AuthFieldLabel>
            <AuthPasswordInput
              value={requestAccessForm.password}
              onChange={(value) => {
                setRequestAccessForm((current) => ({ ...current, password: value }));
                setRequestAccessNotice("");
              }}
              placeholder="Create password"
              showPassword={showSignupPassword}
              onToggleShowPassword={() => setShowSignupPassword((current) => !current)}
              error={requestAccessErrors.password}
            />
            <FieldError message={requestAccessErrors.password} />
          </label>

          <label className="block space-y-1.5">
            <AuthFieldLabel>Company Name</AuthFieldLabel>
            <AuthTextInput
              value={requestAccessForm.companyName}
              onChange={(value) => {
                setRequestAccessForm((current) => ({ ...current, companyName: value }));
                setRequestAccessNotice("");
              }}
              placeholder="Company name"
              error={requestAccessErrors.companyName}
            />
            <FieldError message={requestAccessErrors.companyName} />
          </label>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="block space-y-1.5">
              <AuthFieldLabel>Company Type</AuthFieldLabel>
              <AuthSelect
                value={requestAccessForm.companyType}
                onChange={(value) => {
                  setRequestAccessForm((current) => ({ ...current, companyType: value }));
                  setRequestAccessNotice("");
                }}
                options={COMPANY_TYPE_OPTIONS}
                placeholder="Select company type"
                error={requestAccessErrors.companyType}
              />
              <FieldError message={requestAccessErrors.companyType} />
            </label>
            <label className="block space-y-1.5">
              <AuthFieldLabel>Country</AuthFieldLabel>
              <AuthSelect
                value={requestAccessForm.country}
                onChange={(value) => {
                  setRequestAccessForm((current) => ({ ...current, country: value }));
                  setRequestAccessNotice("");
                }}
                options={COUNTRY_OPTIONS}
                placeholder="Select country"
                error={requestAccessErrors.country}
              />
              <FieldError message={requestAccessErrors.country} />
            </label>
          </div>

          <label className="block space-y-1.5">
            <AuthFieldLabel>Phone Number</AuthFieldLabel>
            <AuthTextInput
              icon={<Phone className="h-4 w-4" />}
              value={requestAccessForm.phoneNumber}
              onChange={(value) => {
                setRequestAccessForm((current) => ({ ...current, phoneNumber: value }));
                setRequestAccessNotice("");
              }}
              placeholder="+91 98765 43210"
              error={requestAccessErrors.phoneNumber}
            />
            <FieldError message={requestAccessErrors.phoneNumber} />
          </label>

          <div className="space-y-3 rounded-[10px] border border-[#d9e4f7] bg-[#f8faff] p-4">
            <label className="flex items-start gap-3 text-[13.5px] text-[#3a4f7a]">
              <input
                type="checkbox"
                checked={requestAccessForm.acceptedPrivacy}
                onChange={(event) => setRequestAccessForm((current) => ({ ...current, acceptedPrivacy: event.target.checked }))}
                className="mt-0.5 h-4 w-4 rounded border-[#c5d4f0] text-[#013db9]"
              />
              <span>
                I have read and accepted the{" "}
                <a href={PRIVACY_POLICY_URL} target="_blank" rel="noreferrer" className="font-semibold text-[#013db9] hover:underline">
                  Privacy Policy
                </a>
              </span>
            </label>
            <FieldError message={requestAccessErrors.acceptedPrivacy} />

            <label className="flex items-start gap-3 text-[13.5px] text-[#3a4f7a]">
              <input
                type="checkbox"
                checked={requestAccessForm.acceptedTerms}
                onChange={(event) => setRequestAccessForm((current) => ({ ...current, acceptedTerms: event.target.checked }))}
                className="mt-0.5 h-4 w-4 rounded border-[#c5d4f0] text-[#013db9]"
              />
              <span>
                By clicking here and signing up for our services, you confirm you have read and agreed to our{" "}
                <a href={TERMS_AND_CONDITIONS_URL} target="_blank" rel="noreferrer" className="font-semibold text-[#013db9] hover:underline">
                  Terms & Conditions
                </a>
                .
              </span>
            </label>
            <FieldError message={requestAccessErrors.acceptedTerms} />
          </div>

          <div className="rounded-[10px] border border-[#d9e4f7] bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div ref={recaptchaContainerRef} className="min-h-[78px]" />
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-right">
                <div className="flex items-center gap-2 text-[12px] font-semibold text-slate-700">
                  <ShieldCheck className="h-4 w-4 text-[#013db9]" />
                  reCAPTCHA v2
                </div>
                <div className="mt-0.5 text-[10px] text-slate-500">verification enabled</div>
              </div>
            </div>
            {recaptchaMessage ? <div className="mt-2 text-[12px] font-medium text-amber-600">{recaptchaMessage}</div> : null}
            <FieldError message={requestAccessErrors.captchaChecked} />
          </div>

          {requestAccessNotice ? (
            <div className="rounded-[10px] border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
              {requestAccessNotice}
            </div>
          ) : null}

          <button
            type="submit"
            className="inline-flex h-12 w-full items-center justify-center rounded-[10px] bg-[#013db9] px-4 text-[15px] font-bold text-white transition hover:bg-[#012d8a]"
          >
            Sign Up
          </button>

          <p className="text-center text-[13.5px] text-[#8699c2]">
            Already have an account?{" "}
            <button type="button" onClick={() => goToRoute("login")} className="font-semibold text-[#013db9] hover:underline">
              LOGIN
            </button>
          </p>
        </form>
      );
    }

    return (
      <>
        <div className="mt-5">
          <label className="block space-y-1.5">
            <AuthFieldLabel>Theme</AuthFieldLabel>
            <select
              value={selectedTheme}
              onChange={(event) => onThemeChange(event.target.value as LoginPageProps["selectedTheme"])}
              className="h-12 w-full rounded-[10px] border-[1.5px] border-[#c5d4f0] bg-[#f8faff] px-3 text-[14.5px] text-[#03163d] outline-none transition focus:border-[#013db9] focus:bg-white"
            >
              <option value="classic">Classic Blue</option>
              <option value="mint">Mint Light</option>
              <option value="royal">Royal Premium</option>
              <option value="darkSlate">Dark Slate</option>
              <option value="darkRoyal">Dark Royal</option>
              <option value="darkEmerald">Dark Emerald</option>
              <option value="darkRoyalSapphire">Royal Sapphire</option>
            </select>
          </label>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <label className="block space-y-1.5">
            <AuthFieldLabel>Login As</AuthFieldLabel>
            <AuthSelect
              value={loginRole}
              onChange={(value) => setLoginRole(value as LoginAccessRole)}
              options={LOGIN_ACCESS_ROLE_OPTIONS}
              placeholder="Select access role"
            />
          </label>

          <label className="block space-y-1.5">
            <AuthFieldLabel>Work Email</AuthFieldLabel>
            <AuthTextInput
              icon={<Mail className="h-4 w-4" />}
              type="email"
              value={email}
              onChange={setEmail}
              placeholder="you@company.com"
            />
          </label>

          <label className="block space-y-1.5">
            <AuthFieldLabel>Password</AuthFieldLabel>
            <AuthPasswordInput
              value={password}
              onChange={setPassword}
              placeholder="Enter password"
              showPassword={showPassword}
              onToggleShowPassword={() => setShowPassword((prev) => !prev)}
            />
          </label>

          {loginError ? (
            <div className="rounded-[10px] border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
              {loginError}
            </div>
          ) : null}

          <div className="flex items-center justify-between text-[13.5px]">
            <label className="flex cursor-pointer items-center gap-2 text-[#3a4f7a]">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 rounded border-[#c5d4f0] text-[#013db9]" />
              Remember this device
            </label>
            <button type="button" onClick={() => goToRoute("forgot-password")} className="text-[#013db9] hover:underline">Forgot password?</button>
          </div>

          <button
            type="submit"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-[#013db9] px-4 text-[15px] font-bold text-white transition hover:bg-[#012d8a]"
          >
            Sign In to Apptomizer
          </button>
          <div className="h-[2px] w-full rounded bg-gradient-to-r from-[#00c896] to-[#00c896]/10" />
          <p className="text-center text-[13.5px] text-[#8699c2]">
            New to Apptomizer?{" "}
            <button type="button" onClick={() => goToRoute("request-access")} className="font-semibold text-[#013db9] hover:underline">
              Request Access →
            </button>
          </p>
        </form>
      </>
    );
  }, [
    email,
    forgotPasswordErrors,
    forgotPasswordForm,
    forgotPasswordNotice,
    handleForgotPasswordSubmit,
    loginError,
    onLoginSuccess,
    password,
    remember,
    loginRole,
    requestAccessErrors,
    requestAccessForm,
    requestAccessNotice,
    route,
    selectedTheme,
    showForgotConfirmPassword,
    showForgotPassword,
    showPassword,
    showSignupPassword,
  ]);

  return (
    <div className="min-h-screen bg-[#f2f6ff]">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
        <div className="relative hidden overflow-hidden bg-[linear-gradient(158deg,#013db9_0%,#012070_55%,#010e40_100%)] px-16 py-14 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(56,189,248,0.34)_0,transparent_42%),radial-gradient(circle_at_80%_75%,rgba(52,211,153,0.22)_0,transparent_40%)]" />
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] bg-[size:36px_36px] opacity-20" />
          <div className="relative z-10">
            <div className="brand-logo">
              <div className="text-[28px] font-bold leading-none tracking-[-0.02em] text-white">Apptomizer</div>
              <div className="mt-1 text-xs text-white/60">by Ventes Avenues</div>
            </div>
            <h1 className="mt-20 max-w-[420px] text-[40px] font-bold leading-[1.15] tracking-[-0.02em]">
              Demand-Side<br />Intelligence,<br /><span className="text-[#00c896]">Redefined.</span>
            </h1>
            <p className="mt-6 max-w-[380px] text-[15px] leading-7 text-white/70">
              Unlock precision targeting, real-time bidding, and unified campaign analytics — all in one powerful platform built for performance marketers.
            </p>
            <div className="mt-8 grid max-w-[540px] grid-cols-3 gap-3.5">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                <p className="text-[26px] font-bold leading-none text-white">12B+</p>
                <p className="mt-1 text-xs text-white/60">Daily impressions</p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                <p className="text-[26px] font-bold leading-none text-white">98.6%</p>
                <p className="mt-1 text-xs text-white/60">Uptime SLA</p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                <p className="text-[26px] font-bold leading-none text-white">180+</p>
                <p className="mt-1 text-xs text-white/60">Markets covered</p>
              </div>
            </div>
            <div className="mt-20 text-xs text-white/45">
              © 2025 Ventes Avenues. All rights reserved.<br />
              Privacy Policy · Terms of Service
            </div>
          </div>
        </div>

        <div className="relative flex items-center justify-center bg-white px-7 py-10 sm:px-12">
          <div className="w-full max-w-[520px]">
            <div className="mb-7">
              <p className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#013db9]">
                <span className="inline-block h-[2px] w-[18px] rounded bg-[#00c896]" />
                {pageCopy.eyebrow}
              </p>
              <h2 className="text-[26px] font-bold tracking-[-0.02em] text-[#03163d]">{pageCopy.title}</h2>
              <p className="mt-1.5 text-[13.5px] text-[#3a4f7a]">{pageCopy.subtitle}</p>
            </div>

            {authPanelContent}

            {route === "login" ? (
              <div className="mt-6 flex flex-wrap items-center justify-center gap-4 border-t border-[#c5d4f0] pt-5 text-[11.5px] text-[#8699c2]">
                <a href={PRIVACY_POLICY_URL} target="_blank" rel="noreferrer" className="hover:text-[#013db9]">Privacy Policy</a>
                <a href={TERMS_AND_CONDITIONS_URL} target="_blank" rel="noreferrer" className="hover:text-[#013db9]">Terms of Service</a>
                <button type="button" className="hover:text-[#013db9]">Support</button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
