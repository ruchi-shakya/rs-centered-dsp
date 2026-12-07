import { type ReactNode } from "react";
import type { ModuleKey } from "../app/routes";
import Header from "./Header";
import Sidebar from "./Sidebar";
import type { SearchableSelectOption } from "../components/ui/primitives";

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

type DashboardLayoutProps = {
  sidebarCollapsed: boolean;
  onSidebarHoverChange: (hovered: boolean) => void;
  selectedModule: ModuleKey;
  onSelectModule: (module: ModuleKey) => void;
  breadcrumbItems: Array<{ label: string; onClick?: () => void }>;
  globalAdvertiser: string;
  advertiserOptions: SearchableSelectOption[];
  onGlobalAdvertiserChange: (value: string) => void;
  alertsOpen: boolean;
  setAlertsOpen: (value: boolean | ((current: boolean) => boolean)) => void;
  alerts: AlertItem[];
  profileMenuOpen: boolean;
  setProfileMenuOpen: (value: boolean | ((current: boolean) => boolean)) => void;
  profileMenuRef: React.RefObject<HTMLDivElement | null>;
  userAvatarTheme: AvatarTheme;
  userInitial: string;
  userName: string;
  userRole: string;
  operationLines?: string[];
  onLogout?: () => void;
  isAdvertiserContextLoading: boolean;
  showGlobalAdvertiser?: boolean;
  visibleModules?: ModuleKey[];
  moduleLabelOverrides?: Partial<Record<ModuleKey, string>>;
  children: ReactNode;
};

export default function DashboardLayout(props: DashboardLayoutProps) {
  const {
    sidebarCollapsed,
    onSidebarHoverChange,
    selectedModule,
    onSelectModule,
    breadcrumbItems,
    globalAdvertiser,
    advertiserOptions,
    onGlobalAdvertiserChange,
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
    operationLines,
    onLogout,
    isAdvertiserContextLoading,
    showGlobalAdvertiser = true,
    visibleModules,
    moduleLabelOverrides,
    children,
  } = props;

  return (
    <div className="min-h-screen text-slate-900">
      <div className="grid min-h-screen transition-[grid-template-columns] duration-200" style={{ gridTemplateColumns: sidebarCollapsed ? "80px 1fr" : "240px 1fr" }}>
        <Sidebar
          collapsed={sidebarCollapsed}
          selectedModule={selectedModule}
          onSelectModule={onSelectModule}
          onHoverChange={onSidebarHoverChange}
          visibleModules={visibleModules}
          moduleLabelOverrides={moduleLabelOverrides}
        />

        <div className="min-w-0 flex-1">
          <div className="mx-auto w-full max-w-[1720px]">
            <Header
              breadcrumbItems={breadcrumbItems}
              globalAdvertiser={globalAdvertiser}
              advertiserOptions={advertiserOptions}
              onGlobalAdvertiserChange={onGlobalAdvertiserChange}
              showGlobalAdvertiser={showGlobalAdvertiser}
              selectedModule={selectedModule}
              alertsOpen={alertsOpen}
              setAlertsOpen={setAlertsOpen}
              alerts={alerts}
              profileMenuOpen={profileMenuOpen}
              setProfileMenuOpen={setProfileMenuOpen}
              profileMenuRef={profileMenuRef}
              userAvatarTheme={userAvatarTheme}
              userInitial={userInitial}
              userName={userName}
              userRole={userRole}
              operationLines={operationLines}
              onNavigateModule={onSelectModule}
              onLogout={onLogout}
            />

            <main className={["px-4 py-3.5 lg:px-5 lg:py-4", isAdvertiserContextLoading ? "opacity-70 transition-opacity" : ""].join(" ")}>
              {children}
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}
