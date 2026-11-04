import { createRolePermissionMatrix } from "./users.data";
import type {
  AccessToggleKey,
  PermissionColumnKey,
  RolePermissionMatrix,
  UserAccountRow,
  UserFormState,
  UserPermissionModule,
  UserRole,
} from "./users.types";

export function createEmptyUserForm(role: UserRole = "Advertiser"): UserFormState {
  return {
    fullName: "",
    email: "",
    phone: "",
    password: "",
    inviteOnly: true,
    status: "Active",
    role,
    assignments: [],
    permissions: createRolePermissionMatrix(role),
  };
}

export function createUserFormFromAccount(user: UserAccountRow): UserFormState {
  return {
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    password: "",
    inviteOnly: user.inviteOnly,
    status: user.status,
    role: user.role,
    assignments: [...user.assignments],
    permissions: JSON.parse(JSON.stringify(user.permissions)) as RolePermissionMatrix,
  };
}

export function applyRolePresetToUserForm(current: UserFormState, role: UserRole): UserFormState {
  return {
    ...current,
    role,
    permissions: createRolePermissionMatrix(role),
    assignments: role === "Super Admin" ? ["Global Platform"] : [],
  };
}

export function toggleUserAssignmentValue(current: UserFormState, value: string): UserFormState {
  return {
    ...current,
    assignments: current.assignments.includes(value)
      ? current.assignments.filter((item) => item !== value)
      : [...current.assignments, value],
  };
}

export function updateUserFormPermission(
  current: UserFormState,
  module: UserPermissionModule,
  key: AccessToggleKey,
  checked: boolean,
): UserFormState {
  const nextPermissions = JSON.parse(JSON.stringify(current.permissions)) as RolePermissionMatrix;
  nextPermissions[module][key] = checked;
  if (key === "fullAccess") {
    nextPermissions[module].view = checked;
    nextPermissions[module].create = checked;
    nextPermissions[module].edit = checked;
    nextPermissions[module].delete = checked;
    nextPermissions[module].approve = checked;
    nextPermissions[module].export = checked;
  }
  return {
    ...current,
    permissions: nextPermissions,
  };
}

export function createSavedUserAccount(params: {
  nextId: string;
  userForm: UserFormState;
  auditEntry: { at: string; actor: string; action: string };
  createdDate: string;
}): UserAccountRow {
  const { nextId, userForm, auditEntry, createdDate } = params;
  return {
    id: nextId,
    fullName: userForm.fullName.trim(),
    email: userForm.email.trim(),
    phone: userForm.phone.trim(),
    role: userForm.role,
    assignments: userForm.role === "Super Admin" ? ["Global Platform"] : userForm.assignments,
    status: userForm.status,
    lastLogin: userForm.inviteOnly ? "Pending invite acceptance" : "Never logged in",
    created: createdDate,
    inviteOnly: userForm.inviteOnly,
    permissions: userForm.permissions,
    auditTrail: [auditEntry],
  };
}

export function mergeUserAccountWithForm(
  user: UserAccountRow,
  userForm: UserFormState,
  auditEntry: { at: string; actor: string; action: string },
): UserAccountRow {
  return {
    ...user,
    fullName: userForm.fullName.trim(),
    email: userForm.email.trim(),
    phone: userForm.phone.trim(),
    role: userForm.role,
    assignments: userForm.role === "Super Admin" ? ["Global Platform"] : userForm.assignments,
    status: userForm.status,
    inviteOnly: userForm.inviteOnly,
    permissions: userForm.permissions,
    auditTrail: [auditEntry, ...user.auditTrail],
  };
}

export function updateRoleMatrixForUser(
  user: UserAccountRow,
  module: UserPermissionModule,
  key: PermissionColumnKey,
  checked: boolean,
  auditEntry: { at: string; actor: string; action: string },
): UserAccountRow {
  const nextPermissions = JSON.parse(JSON.stringify(user.permissions)) as RolePermissionMatrix;
  nextPermissions[module][key] = checked;
  if (key === "fullAccess") {
    nextPermissions[module].view = checked;
    nextPermissions[module].create = checked;
    nextPermissions[module].edit = checked;
    nextPermissions[module].delete = checked;
    nextPermissions[module].approve = checked;
    nextPermissions[module].export = checked;
  }
  return {
    ...user,
    permissions: nextPermissions,
    auditTrail: [auditEntry, ...user.auditTrail],
  };
}
