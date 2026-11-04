export type UserRole = "Super Admin" | "Admin" | "Operations" | "Finance" | "Publisher" | "Advertiser";
export type UserStatus = "Active" | "Paused" | "Invited";
export type PermissionColumnKey = "view" | "create" | "edit" | "delete" | "approve" | "export" | "fullAccess";
export type AccessToggleKey = PermissionColumnKey | "billingAccess" | "userManagementAccess";

export type UserPermissionModule =
  | "Dashboard"
  | "Advertisers"
  | "Insertion Orders"
  | "Campaigns"
  | "Creatives"
  | "Audiences"
  | "Lists"
  | "Reports"
  | "Supply Partners"
  | "Publishers / Inventory"
  | "Billing"
  | "Invoices"
  | "Payouts"
  | "Users & RBAC"
  | "Settings";

export type UserPermissionSet = Record<AccessToggleKey, boolean>;
export type RolePermissionMatrix = Record<UserPermissionModule, UserPermissionSet>;

export type UserAccountRow = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  assignments: string[];
  status: UserStatus;
  lastLogin: string;
  created: string;
  inviteOnly: boolean;
  permissions: RolePermissionMatrix;
  auditTrail: Array<{ at: string; actor: string; action: string }>;
};

export type UserFormState = {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  inviteOnly: boolean;
  status: UserStatus;
  role: UserRole;
  assignments: string[];
  permissions: RolePermissionMatrix;
};
