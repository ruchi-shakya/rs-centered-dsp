import {
  Building2,
  Clapperboard,
  CalendarClock,
  FileStack,
  LineChart as LineChartIcon,
  ListFilter,
  Megaphone,
  PanelsTopLeft,
  PlugZap,
  Target,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { moduleLabels, sidebarGroups, type ModuleKey } from "../app/routes";

const sidebarIcons: Record<ModuleKey, LucideIcon> = {
  dashboard: PanelsTopLeft,
  dashboardPhase1: PanelsTopLeft,
  insertionOrders: FileStack,
  advertisers: Building2,
  demandAccounts: Building2,
  campaigns: Megaphone,
  creatives: Clapperboard,
  lists: ListFilter,
  audiences: Target,
  reports: LineChartIcon,
  newReports: LineChartIcon,
  reportingPhase1: LineChartIcon,
  createCustomReport: CalendarClock,
  supplyPartners: PlugZap,
  supplyCatalogue: PlugZap,
  accounting: Wallet,
  accountingPhase1: Wallet,
  users: Users,
  usersPhase1: Users,
};

type SidebarProps = {
  collapsed: boolean;
  selectedModule: ModuleKey;
  onSelectModule: (module: ModuleKey) => void;
  onHoverChange: (hovered: boolean) => void;
  visibleModules?: ModuleKey[];
  moduleLabelOverrides?: Partial<Record<ModuleKey, string>>;
};

export default function Sidebar({
  collapsed,
  selectedModule,
  onSelectModule,
  onHoverChange,
  visibleModules,
  moduleLabelOverrides,
}: SidebarProps) {
  const groupedSidebarItems = sidebarGroups
    .map((group) => {
      const keys = group.keys.filter((key) => !visibleModules || visibleModules.includes(key));
      return { ...group, keys };
    })
    .filter((group) => group.keys.length > 0);

  return (
    <aside
      onMouseEnter={() => onHoverChange(true)}
      onMouseLeave={() => onHoverChange(false)}
      className="theme-sidebar hidden min-h-screen border-r border-slate-200 bg-white transition-all duration-200 xl:flex xl:flex-col"
    >
      <div className="flex items-center gap-3 px-4 pb-1 pt-5">
        <div className="theme-sidebar-logo grid h-11 w-11 shrink-0 place-items-center rounded-[14px] border border-[#dbe5f4] bg-white shadow-[0_12px_28px_rgba(29,78,216,0.08)]">
          <div className="theme-sidebar-logo-mark grid h-7 w-7 place-items-center rounded-[10px] bg-[#1d4ed8] text-sm font-bold text-white">A</div>
        </div>
        {!collapsed ? <img src="/apptomizer-logo.png" alt="Apptomizer" className="theme-sidebar-brand block h-auto w-[152px] max-w-full rounded-lg bg-white px-2 py-1" /> : null}
      </div>

      <div className="flex-1 px-4 pb-5 pt-4">
        <div className="space-y-6">
          {groupedSidebarItems.map((group) => (
            <div key={group.label} className="space-y-2.5">
              {!collapsed ? <div className="px-3 text-[11px] font-bold uppercase tracking-[0.22em] text-[#98a2b3]">{group.label}</div> : null}
              <div className="space-y-1.5">
                {group.keys.map((key) => {
                  const Icon = sidebarIcons[key];
                  const isActive = key === selectedModule;
                  return (
                    <button
                      key={key}
                      onClick={() => onSelectModule(key)}
                      className={[
                        "flex h-[50px] w-full items-center gap-4 rounded-[18px] px-5 text-left text-[16px] font-medium transition",
                        isActive
                          ? "theme-sidebar-active border border-[#dde7fb] bg-[#f2f6ff] text-[#1d4ed8] shadow-[0_10px_24px_rgba(29,78,216,0.05)]"
                          : "theme-sidebar-idle text-[#475467] hover:bg-[#f8fbff] hover:text-slate-900",
                        collapsed ? "justify-center px-0" : "justify-start",
                      ].join(" ")}
                    >
                      <Icon className="h-[18px] w-[18px]" />
                      {!collapsed ? <span>{moduleLabelOverrides?.[key] ?? moduleLabels[key]}</span> : null}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-auto px-4 pb-5" />
    </aside>
  );
}
