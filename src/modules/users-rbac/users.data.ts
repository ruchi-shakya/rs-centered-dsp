import type {
  RolePermissionMatrix,
  UserAccountRow,
  UserPermissionModule,
  UserPermissionSet,
  UserRole,
} from "./users.types";

export const userRoles: UserRole[] = ["Super Admin", "Admin", "Operations", "Finance", "Publisher", "Advertiser"];

export const permissionColumns: Array<{ key: "view" | "create" | "edit" | "delete" | "approve" | "export" | "fullAccess"; label: string }> = [
  { key: "view", label: "View" },
  { key: "create", label: "Create" },
  { key: "edit", label: "Edit" },
  { key: "delete", label: "Delete" },
  { key: "approve", label: "Approve" },
  { key: "export", label: "Export" },
  { key: "fullAccess", label: "Full Access" },
];

export const usersPermissionModules: UserPermissionModule[] = [
  "Dashboard",
  "Advertisers",
  "Insertion Orders",
  "Campaigns",
  "Creatives",
  "Audiences",
  "Lists",
  "Reports",
  "Supply Partners",
  "Publishers / Inventory",
  "Billing",
  "Invoices",
  "Payouts",
  "Users & RBAC",
  "Settings",
];

export function createEmptyPermissionSet(): UserPermissionSet {
  return {
    view: false,
    create: false,
    edit: false,
    delete: false,
    approve: false,
    export: false,
    fullAccess: false,
    billingAccess: false,
    userManagementAccess: false,
  };
}

export function createBlankRolePermissionMatrix(): RolePermissionMatrix {
  return usersPermissionModules.reduce((acc, module) => {
    acc[module] = createEmptyPermissionSet();
    return acc;
  }, {} as RolePermissionMatrix);
}

export function createRolePermissionMatrix(role: UserRole): RolePermissionMatrix {
  const matrix = createBlankRolePermissionMatrix();
  const setModules = (modules: UserPermissionModule[], values: Partial<UserPermissionSet>) => {
    modules.forEach((module) => {
      matrix[module] = { ...matrix[module], ...values };
    });
  };

  if (role === "Super Admin") {
    setModules(usersPermissionModules, {
      view: true,
      create: true,
      edit: true,
      delete: true,
      approve: true,
      export: true,
      fullAccess: true,
      billingAccess: true,
      userManagementAccess: true,
    });
    return matrix;
  }

  if (role === "Admin") {
    setModules(usersPermissionModules.filter((module) => module !== "Settings"), {
      view: true,
      create: true,
      edit: true,
      approve: true,
      export: true,
    });
    setModules(["Users & RBAC", "Advertisers", "Insertion Orders", "Campaigns", "Creatives", "Reports", "Supply Partners"], { delete: true });
    setModules(["Billing", "Invoices", "Payouts", "Users & RBAC"], { billingAccess: true, userManagementAccess: true });
    return matrix;
  }

  if (role === "Operations") {
    setModules(["Dashboard", "Advertisers", "Insertion Orders", "Campaigns", "Creatives", "Audiences", "Lists", "Reports", "Supply Partners"], {
      view: true,
      create: true,
      edit: true,
      approve: true,
      export: true,
    });
    setModules(["Campaigns", "Creatives", "Insertion Orders"], { delete: true });
    return matrix;
  }

  if (role === "Finance") {
    setModules(["Dashboard", "Reports", "Billing", "Invoices", "Payouts"], {
      view: true,
      create: true,
      edit: true,
      export: true,
      billingAccess: true,
    });
    setModules(["Invoices", "Payouts"], { approve: true });
    return matrix;
  }

  if (role === "Publisher") {
    setModules(["Dashboard", "Reports", "Publishers / Inventory", "Supply Partners"], {
      view: true,
      export: true,
    });
    return matrix;
  }

  setModules(["Dashboard", "Insertion Orders", "Campaigns", "Creatives", "Audiences", "Lists", "Reports"], {
    view: true,
    create: true,
    edit: true,
    export: true,
  });
  return matrix;
}

export const userAccountRows: UserAccountRow[] = [
  {
    id: "USR-1001",
    fullName: "Ruchi Sharma",
    email: "ruchi@apptomizer.com",
    phone: "+91 98765 21001",
    role: "Super Admin",
    assignments: ["Global Platform"],
    status: "Active",
    lastLogin: "2026-05-25 10:12 IST",
    created: "2025-01-12",
    inviteOnly: false,
    permissions: createRolePermissionMatrix("Super Admin"),
    auditTrail: [
      { at: "2026-05-20 11:20 IST", actor: "System", action: "Super Admin access synced to all modules" },
      { at: "2026-03-12 09:10 IST", actor: "OpenAI Ops", action: "Profile phone updated" },
    ],
  },
  {
    id: "USR-1002",
    fullName: "Aman Verma",
    email: "aman.admin@apptomizer.com",
    phone: "+91 98765 21002",
    role: "Admin",
    assignments: ["TrendCart", "FinPeak", "Inventory Partners"],
    status: "Active",
    lastLogin: "2026-05-24 19:45 IST",
    created: "2025-02-18",
    inviteOnly: true,
    permissions: createRolePermissionMatrix("Admin"),
    auditTrail: [
      { at: "2026-05-18 16:40 IST", actor: "Ruchi Sharma", action: "Assigned additional advertiser FinPeak" },
    ],
  },
  {
    id: "USR-1003",
    fullName: "Neha Kulkarni",
    email: "neha.ops@apptomizer.com",
    phone: "+91 98765 21003",
    role: "Operations",
    assignments: ["Campaign Ops", "Creative Ops"],
    status: "Active",
    lastLogin: "2026-05-25 08:34 IST",
    created: "2025-04-06",
    inviteOnly: false,
    permissions: createRolePermissionMatrix("Operations"),
    auditTrail: [
      { at: "2026-05-11 14:00 IST", actor: "Aman Verma", action: "Enabled approval access for campaigns" },
    ],
  },
  {
    id: "USR-1004",
    fullName: "Karan Mehta",
    email: "karan.finance@apptomizer.com",
    phone: "+91 98765 21004",
    role: "Finance",
    assignments: ["Billing", "Invoices", "Payouts"],
    status: "Active",
    lastLogin: "2026-05-23 13:05 IST",
    created: "2025-05-19",
    inviteOnly: false,
    permissions: createRolePermissionMatrix("Finance"),
    auditTrail: [
      { at: "2026-05-02 12:35 IST", actor: "Ruchi Sharma", action: "Granted payout approval permission" },
    ],
  },
  {
    id: "USR-1005",
    fullName: "Olivia Hart",
    email: "olivia.publisher@pubflux.com",
    phone: "+1 415 555 0911",
    role: "Publisher",
    assignments: ["Pubflux", "OpenX"],
    status: "Invited",
    lastLogin: "Pending invite acceptance",
    created: "2026-05-10",
    inviteOnly: true,
    permissions: createRolePermissionMatrix("Publisher"),
    auditTrail: [
      { at: "2026-05-10 18:22 IST", actor: "Aman Verma", action: "User invited with publisher-scoped analytics access" },
    ],
  },
  {
    id: "USR-1006",
    fullName: "Daniel Reed",
    email: "daniel@trendcart.com",
    phone: "+1 646 555 3006",
    role: "Advertiser",
    assignments: ["TrendCart", "WanderMiles"],
    status: "Paused",
    lastLogin: "2026-05-17 17:48 IST",
    created: "2025-11-02",
    inviteOnly: false,
    permissions: createRolePermissionMatrix("Advertiser"),
    auditTrail: [
      { at: "2026-05-21 10:45 IST", actor: "Neha Kulkarni", action: "User paused due to contract renewal hold" },
    ],
  },
];
