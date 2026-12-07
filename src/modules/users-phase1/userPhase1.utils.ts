import { advertiserDefaultModuleAssignments } from "./userPhase1.data";
import type { UserPhase1Form, UserPhase1FormErrors, UserPhase1Role, UserPhase1Row } from "./userPhase1.types";

export function createEmptyUserPhase1Form(role: UserPhase1Role | "" = "") : UserPhase1Form {
  return {
    fullName: "",
    email: "",
    phone: "",
    role,
    moduleAssignments: role === "Advertiser" ? [...advertiserDefaultModuleAssignments] : [],
    assignments: [],
  };
}

export function createUserPhase1FormFromRow(user: UserPhase1Row): UserPhase1Form {
  return {
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: user.role,
    operationsLine: user.operationsLine,
    operationsLines: user.operationsLines ?? (user.operationsLine ? [user.operationsLine] : []),
    moduleAssignments: [...user.moduleAssignments],
    assignments: [...user.assignments],
  };
}

export function updateUserPhase1FormField<T extends keyof UserPhase1Form>(current: UserPhase1Form, field: T, value: UserPhase1Form[T]): UserPhase1Form {
  return { ...current, [field]: value };
}

export function toggleUserPhase1Assignment(current: UserPhase1Form, value: string): UserPhase1Form {
  return {
    ...current,
    assignments: current.assignments.includes(value)
      ? current.assignments.filter((item) => item !== value)
      : [...current.assignments, value],
  };
}

export function validateUserPhase1Form(form: UserPhase1Form): UserPhase1FormErrors {
  const errors: UserPhase1FormErrors = {};
  if (!form.fullName.trim()) errors.fullName = "Full name is required.";
  if (!form.email.trim()) errors.email = "Email is required.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = "Enter a valid email address.";
  if (!form.phone.trim()) errors.phone = "Phone number is required.";
  if (!form.role) errors.role = "Role is required.";
  if (form.role === "Operations" && !(form.operationsLines?.length || form.operationsLine)) errors.operationsLine = "Select at least one Operations business line.";
  if (form.role === "Advertiser" && !form.moduleAssignments.length) {
    errors.assignments = "Select at least one module.";
  }
  if ((form.role === "Operations" || form.role === "Advertiser" || form.role === "Agency") && !form.assignments.length) {
    errors.assignments = "Select at least one advertiser.";
  }
  if (form.role === "Publisher / SSP / Exchange" && !form.assignments.length) {
    errors.assignments = "Select at least one inventory partner.";
  }
  return errors;
}
