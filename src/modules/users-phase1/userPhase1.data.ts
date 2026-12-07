import type { UserPhase1Role, UserPhase1Row, UserPhase1Status } from "./userPhase1.types";
import { inventoryPartnerRows } from "../supply-partners/supplyPartners.data";
import { advertiserAccountRows } from "../advertisers/advertisers.data";
import { userAccountRows } from "../users-rbac/users.data";
import operationSamples from "../../../public/demand-accounts/operations-samples.json";

export const USER_PHASE1_STORAGE_KEY = "dsp_user_phase1_rows_v1";

export const userPhase1Roles: UserPhase1Role[] = [
  "Super Admin",
  "Admin",
  "Operations",
  "Finance",
  "Advertiser",
  "Publisher / SSP / Exchange",
  "Agency",
];

export const userPhase1StatusOptions: UserPhase1Status[] = ["Active", "Invited", "Paused"];

export const advertiserAssignmentOptions = [
  ...advertiserAccountRows.map((advertiser) => advertiser.name),
];

export const moduleAssignmentOptions = [
  "Dashboard",
  "Advertisers",
  "Insertion Orders",
  "Campaigns",
  "Creatives",
  "Audiences",
  "Lists",
  "Reports",
];

export const advertiserDefaultModuleAssignments = [
  "Dashboard",
  "Advertisers",
  "Insertion Orders",
  "Campaigns",
  "Creatives",
  "Reports",
];

export const inventoryPartnerAssignmentOptions = inventoryPartnerRows.map((partner) => partner.name);

function normalizeAdvertiserModules(moduleAssignments: string[]) {
  const required = new Set(advertiserDefaultModuleAssignments);
  const normalized = [...new Set(moduleAssignments.filter((module) => moduleAssignmentOptions.includes(module) || required.has(module)))];
  advertiserDefaultModuleAssignments.forEach((module) => {
    if (!normalized.includes(module)) normalized.push(module);
  });
  return normalized.filter((module) => module !== "Audiences" && module !== "Lists");
}

function deriveModuleAssignments(role: UserPhase1Role): string[] {
  if (role === "Super Admin" || role === "Admin") {
    return [...new Set([...moduleAssignmentOptions])];
  }
  if (role === "Operations") {
    return ["Dashboard", "Advertisers", "Insertion Orders", "Campaigns", "Creatives", "Audiences", "Lists", "Reports"];
  }
  if (role === "Advertiser") {
    return [...advertiserDefaultModuleAssignments];
  }
  return [];
}

function mapUserAccountRowToPhase1Row(row: (typeof userAccountRows)[number]): UserPhase1Row {
  const role: UserPhase1Role = row.role === "Publisher" ? "Publisher / SSP / Exchange" : row.role;
  return {
    id: row.id,
    fullName: row.fullName,
    email: row.email,
    phone: row.phone,
    role,
    moduleAssignments: deriveModuleAssignments(role),
    assignments:
      role === "Super Admin"
        ? ["Global Platform"]
        : role === "Publisher / SSP / Exchange"
          ? ["Inventory Partners"]
          : [...row.assignments],
    created: row.created,
    status: row.status === "Invited" ? "Invited" : row.status === "Paused" ? "Paused" : "Active",
  };
}

const operationDemoUsers: UserPhase1Row[] = ([['perf','performance'],['web','web'],['brand','openrtb']] as const).map(([line,label]) => ({ id:`DEMO-OPS-${line}`, fullName:`Demo ${label} operations`, email:`demo.${label}@example.com`, phone:'0000000000', role:'Operations', operationsLine:line, moduleAssignments:deriveModuleAssignments('Operations'), assignments:operationSamples.filter(sample=>sample.line===line).map(sample=>sample.name), created:'2026-01-01', status:'Active' }));
operationDemoUsers.push(
  { id:'DEMO-OPS-RUCHI-PERF', fullName:'Ruchi', email:'ruchi@ventusavenues.in', phone:'0000000000', role:'Operations', operationsLines:['perf'], moduleAssignments:deriveModuleAssignments('Operations'), assignments:operationSamples.filter(sample=>sample.line==='perf').map(sample=>sample.name), created:'2026-01-01', status:'Active' },
  { id:'DEMO-OPS-RUCHI-ALL', fullName:'Ruchi', email:'ruchi@ventusavenue.net', phone:'0000000000', role:'Operations', operationsLines:['perf','web','brand'], moduleAssignments:deriveModuleAssignments('Operations'), assignments:operationSamples.map(sample=>sample.name), created:'2026-01-01', status:'Active' },
);
export const userPhase1Rows: UserPhase1Row[] = [...userAccountRows.map(mapUserAccountRowToPhase1Row), ...operationDemoUsers];

export function readPersistedUserPhase1Rows(): UserPhase1Row[] {
  if (typeof window === "undefined") return userPhase1Rows;
  const stored = window.localStorage.getItem(USER_PHASE1_STORAGE_KEY);
  if (!stored) return userPhase1Rows;
  try {
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) return userPhase1Rows;
    const normalized = parsed
      .filter((row): row is UserPhase1Row => Boolean(row && typeof row.id === "string" && typeof row.email === "string" && typeof row.role === "string"))
      .map((row) => {
        const roleValue = row.role as string;
        const normalizedRole = roleValue === "Publisher" ? "Publisher / SSP / Exchange" : (roleValue as UserPhase1Role);
        const normalizedRow: UserPhase1Row = {
          ...row,
          role: normalizedRole,
          moduleAssignments:
            normalizedRole === "Advertiser"
              ? normalizeAdvertiserModules(row.moduleAssignments ?? [])
              : normalizedRole === "Super Admin" || normalizedRole === "Admin"
                ? [...new Set(moduleAssignmentOptions)]
                : row.moduleAssignments?.length
                  ? [...row.moduleAssignments]
                  : deriveModuleAssignments(normalizedRole),
        };
        return normalizedRow;
      });
    return [...normalized, ...operationDemoUsers.filter(demo => !normalized.some(user => user.email.toLowerCase() === demo.email.toLowerCase()))];
  } catch {
    return userPhase1Rows;
  }
}

export function findUserPhase1ByEmailAndRole(email: string, role: UserPhase1Role): UserPhase1Row | null {
  const normalizedEmail = email.trim().toLowerCase();
  return readPersistedUserPhase1Rows().find((user) => user.email.trim().toLowerCase() === normalizedEmail && user.role === role) ?? null;
}

export function findUserPhase1ByEmail(email: string): UserPhase1Row | null {
  const normalizedEmail = email.trim().toLowerCase();
  return readPersistedUserPhase1Rows().find((user) => user.email.trim().toLowerCase() === normalizedEmail) ?? null;
}
