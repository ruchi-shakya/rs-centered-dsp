import { type RefObject } from "react";
import type { ModuleKey } from "../app/routes";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  SearchableSelect,
  type SearchableSelectOption,
} from "../components/ui/primitives";

type AlertItem = {
  title: string;
  detail: string;
  time: string;
  tone: "blue" | "amber" | "red";
};

type AvatarTheme = {
  background: string;
  ring: string;
};

type BreadcrumbItem = {
  label: string;
  onClick?: () => void;
  isCurrent?: boolean;
};

type HeaderProps = {
  breadcrumbItems: BreadcrumbItem[];
  globalAdvertiser: string;
  advertiserOptions: SearchableSelectOption[];
  onGlobalAdvertiserChange: (value: string) => void;
  showGlobalAdvertiser?: boolean;
  selectedModule: ModuleKey;
  alertsOpen: boolean;
  setAlertsOpen: (value: boolean | ((current: boolean) => boolean)) => void;
  alerts: AlertItem[];
  profileMenuOpen: boolean;
  setProfileMenuOpen: (value: boolean | ((current: boolean) => boolean)) => void;
  profileMenuRef: RefObject<HTMLDivElement | null>;
  userAvatarTheme: AvatarTheme;
  userInitial: string;
  userName: string;
  userRole: string;
  operationLines?: string[];
  onNavigateModule: (module: ModuleKey) => void;
  onLogout?: () => void;
};

export default function Header({
  breadcrumbItems,
  globalAdvertiser,
  advertiserOptions,
  onGlobalAdvertiserChange,
  showGlobalAdvertiser = true,
  selectedModule,
  alertsOpen,
  setAlertsOpen,
  alerts,
  profileMenuOpen,
  setProfileMenuOpen,
  profileMenuRef,
  userAvatarTheme,
  userInitial,
  userName,
  userRole,
  operationLines = [],
  onNavigateModule,
  onLogout,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="flex h-14 items-center gap-4 px-4 lg:px-6">
        <div className="min-w-0">
          <nav className="flex min-w-0 items-center gap-1.5 tracking-[0.08em] text-slate-500">
            {breadcrumbItems.map((item, index) => (
              <span key={`${item.label}-${index}`} className="min-w-0">
                {index > 0 ? <span className="mr-1 text-slate-300">{">"}</span> : null}
                {item.onClick ? (
                  <button
                    type="button"
                    onClick={item.onClick}
                    className={item.isCurrent ? "breadcrumb-active inline-flex items-center truncate" : "breadcrumb-hint breadcrumb-parent inline-flex items-center truncate"}
                  >
                    {item.label}
                  </button>
                ) : (
                  <span className="breadcrumb-active truncate">{item.label}</span>
                )}
              </span>
            ))}
          </nav>
        </div>
        {showGlobalAdvertiser ? (
          <div className="w-full max-w-[290px]">
            <SearchableSelect
              value={globalAdvertiser}
              options={advertiserOptions}
              onChange={onGlobalAdvertiserChange}
              searchPlaceholder="Search advertiser or ADV ID"
              triggerClassName="h-9 text-[12px] font-medium"
            />
          </div>
        ) : null}

        <div className="ml-auto flex items-center gap-2 md:gap-3">
          <div className="hidden items-center gap-3 border-l border-slate-200 pl-3 md:flex">
            <div ref={profileMenuRef as RefObject<HTMLDivElement>} className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((current) => !current)}
                className="flex items-center gap-3 rounded-2xl px-2 py-1.5 text-left transition hover:bg-slate-50"
              >
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-full text-[21px] font-semibold text-white shadow-sm"
                  style={{ backgroundColor: userAvatarTheme.background, boxShadow: `0 0 0 4px ${userAvatarTheme.ring}` }}
                >
                  {userInitial}
                </div>
                <div className="flex min-w-0 flex-col justify-center">
                  <div className="truncate text-[15px] font-semibold leading-5 text-slate-950">{userName}</div>
                  <div className="mt-1 inline-flex max-w-[220px] items-center gap-1 truncate rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold leading-5 text-[#2F6FB6]" title={operationLines.join(', ')}>{userRole}{operationLines.length ? ` · ${operationLines[0]}${operationLines.length > 1 ? ` +${operationLines.length - 1}` : ''}` : ''}</div>
                </div>
              </button>
              {profileMenuOpen ? (
                <div className="absolute right-0 top-[calc(100%+10px)] z-40 w-[220px] rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_16px_40px_rgba(15,23,42,0.14)]">
                  {operationLines.length ? <div className="px-3 pb-3 pt-2"><div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Operations business lines</div><div className="mt-1 text-[13px] font-medium text-slate-700">{operationLines.join(' · ')}</div></div> : null}
                  <div className="flex flex-col gap-1 rounded-xl bg-slate-50 p-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        onNavigateModule("users");
                      }}
                      className="rounded-lg px-2.5 py-2 text-left text-[14px] font-medium leading-5 text-slate-700 transition hover:bg-blue-100 hover:text-blue-700"
                    >
                      Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        onLogout?.();
                      }}
                      className="rounded-lg px-2.5 py-2 text-left text-[14px] font-medium leading-5 text-slate-700 transition hover:bg-red-50 hover:text-red-600"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
            <div className="sr-only">User actions</div>
          </div>
        </div>
      </div>
    </header>
  );
}
