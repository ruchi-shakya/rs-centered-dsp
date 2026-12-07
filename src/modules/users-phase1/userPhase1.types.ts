export type UserPhase1Role = "Super Admin" | "Admin" | "Operations" | "Finance" | "Advertiser" | "Publisher / SSP / Exchange" | "Agency";
export type UserPhase1Status = "Active" | "Invited" | "Paused";
export type OperationsLine = "perf" | "web" | "brand";

export type UserPhase1Row = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserPhase1Role;
  operationsLine?: OperationsLine;
  operationsLines?: OperationsLine[];
  moduleAssignments: string[];
  assignments: string[];
  created: string;
  status: UserPhase1Status;
};

export type UserPhase1Form = {
  fullName: string;
  email: string;
  phone: string;
  role: UserPhase1Role | "";
  operationsLine?: OperationsLine;
  operationsLines?: OperationsLine[];
  moduleAssignments: string[];
  assignments: string[];
};

export type UserPhase1FormErrors = Partial<Record<"fullName" | "email" | "phone" | "role" | "assignments" | "operationsLine", string>>;
