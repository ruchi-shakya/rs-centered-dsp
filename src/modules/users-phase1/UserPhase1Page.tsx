import { Check, ChevronDown, Eye, Pencil, Pause, Play, Plus, Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Badge, Button, Card, SearchableSelect } from "../../components/ui/primitives";
import { advertiserDefaultModuleAssignments, inventoryPartnerAssignmentOptions, moduleAssignmentOptions, readPersistedUserPhase1Rows, userPhase1Roles, userPhase1Rows, userPhase1StatusOptions, USER_PHASE1_STORAGE_KEY } from "./userPhase1.data";
import type { UserPhase1Form, UserPhase1FormErrors, UserPhase1Role, UserPhase1Row } from "./userPhase1.types";
import { createEmptyUserPhase1Form, createUserPhase1FormFromRow, updateUserPhase1FormField, validateUserPhase1Form } from "./userPhase1.utils";
import operationSamples from "../../../public/demand-accounts/operations-samples.json";

const PAGE_SIZE = 10;

type ActionIntent = { action: "pause" | "activate"; userId: string; label: string } | null;

function statusClasses(status: UserPhase1Row["status"]) {
  return status === "Active"
    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
    : status === "Invited"
      ? "border-amber-200 bg-amber-50 text-amber-700"
      : "border-slate-200 bg-slate-100 text-slate-600";
}

type MultiSelectProps = {
  value: string[];
  onChange: (next: string[]) => void;
  options: string[];
  placeholder: string;
  searchPlaceholder: string;
  emptyMessage: string;
  disabled?: boolean;
  error?: string;
};

function MultiSelectDropdown({
  value,
  onChange,
  options,
  placeholder,
  searchPlaceholder,
  emptyMessage,
  disabled = false,
  error,
}: MultiSelectProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const filteredOptions = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return options;
    return options.filter((option) => option.toLowerCase().includes(normalized));
  }, [options, query]);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (!containerRef.current) return;
      if (!containerRef.current.contains(event.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          if (!disabled) setOpen((current) => !current);
        }}
        className="flex h-11 w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 text-left text-[14px] text-slate-700 transition focus:border-blue-400 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
      >
        <span className="truncate">{value.length ? `${value.length} selected` : placeholder}</span>
        <ChevronDown className={["h-4 w-4 shrink-0 text-slate-400 transition", open ? "rotate-180" : ""].join(" ")} />
      </button>
      {error ? <div className="mt-1 text-[12px] text-red-600">{error}</div> : null}
      {open ? (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-40 rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_16px_40px_rgba(15,23,42,0.14)]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={searchPlaceholder}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-[14px] text-slate-700 outline-none transition focus:border-blue-400 focus:bg-white"
            />
          </div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <button type="button" onClick={() => onChange(options)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-[12px] font-medium text-slate-700 transition hover:bg-slate-50">
              Select All
            </button>
            <button type="button" onClick={() => onChange([])} className="rounded-lg border border-slate-200 px-3 py-1.5 text-[12px] font-medium text-slate-700 transition hover:bg-slate-50">
              Deselect All
            </button>
          </div>
          <div className="mt-2 max-h-64 overflow-y-auto">
            {filteredOptions.length ? (
              filteredOptions.map((option) => {
                const selected = value.includes(option);
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => onChange(selected ? value.filter((item) => item !== option) : [...value, option])}
                    className={[
                      "flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-[14px] transition",
                      selected ? "bg-blue-50 text-blue-700" : "text-slate-700 hover:bg-blue-50 hover:text-blue-700",
                    ].join(" ")}
                  >
                    <span className="truncate">{option}</span>
                    {selected ? <Check className="h-4 w-4 shrink-0" /> : null}
                  </button>
                );
              })
            ) : (
              <div className="px-3 py-3 text-[13px] text-slate-500">{emptyMessage}</div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

type UserPhase1PageProps = {
  advertiserOptions: string[];
};

export default function UserPhase1Page({ advertiserOptions }: UserPhase1PageProps) {
  const [users, setUsers] = useState<UserPhase1Row[]>(() => readPersistedUserPhase1Rows());
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("All roles");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewOnly, setViewOnly] = useState(false);
  const [form, setForm] = useState<UserPhase1Form>(createEmptyUserPhase1Form());
  const [errors, setErrors] = useState<UserPhase1FormErrors>({});
  const [actionIntent, setActionIntent] = useState<ActionIntent>(null);
  const roleLocked = Boolean(editingId) || viewOnly;

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(USER_PHASE1_STORAGE_KEY, JSON.stringify(users));
  }, [users]);

  useEffect(() => setPage(1), [searchTerm, roleFilter, statusFilter]);

  const filteredUsers = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();
    return users.filter((user) => {
      const matchesSearch = !normalizedSearch || `${user.fullName} ${user.email}`.toLowerCase().includes(normalizedSearch);
      const matchesRole = roleFilter === "All roles" || user.role === roleFilter;
      const matchesStatus = statusFilter === "All statuses" || user.status === statusFilter;
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, searchTerm, roleFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedUsers = filteredUsers.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const isAdvertiserRole = form.role === "Advertiser";
  const isOperationsRole = form.role === "Operations";
  const operationsAdvertisers = useMemo(() => {
    const lines = form.operationsLines ?? (form.operationsLine ? [form.operationsLine] : []);
    if (!lines.length) return [];
    const matches = operationSamples.filter((sample) => lines.includes(sample.line as "perf" | "web" | "brand")).map((sample) => sample.name);
    try {
      const stored = JSON.parse(window.localStorage.getItem("udsp-demand-accounts-v1") ?? "{}");
      if (Array.isArray(stored.advertisers)) stored.advertisers.forEach((account: { n?: string; lines?: Record<string, { status?: string } | null> }) => { if (!account.n) return; const index = matches.indexOf(account.n); const active = lines.some(line => account.lines?.[line]?.status === "Active"); if (active && index < 0) matches.push(account.n); else if (!active && index >= 0) matches.splice(index, 1); });
    } catch { return matches; }
    return matches;
  }, [form.operationsLine, form.operationsLines]);
  useEffect(() => {
    if (!isOperationsRole) return;
    setForm(current => {
      const assignments = current.assignments.filter(name => operationsAdvertisers.includes(name));
      return assignments.length === current.assignments.length ? current : { ...current, assignments };
    });
  }, [isOperationsRole, operationsAdvertisers]);
  const isAgencyRole = form.role === "Agency";
  const isPublisherRole = form.role === "Publisher / SSP / Exchange";
  const showAdvertiserAssignment = isOperationsRole || isAdvertiserRole || isAgencyRole;
  const showInventoryAssignment = isPublisherRole;
  const showModuleAssignment = isAdvertiserRole;

  const openCreate = () => {
    setEditingId(null);
    setViewOnly(false);
    setErrors({});
    setForm(createEmptyUserPhase1Form());
    setModalOpen(true);
  };

  const openEdit = (user: UserPhase1Row, readOnly = false) => {
    setEditingId(user.id);
    setViewOnly(readOnly);
    setErrors({});
    setForm(createUserPhase1FormFromRow(user));
    setModalOpen(true);
  };

  const applyRoleChange = (role: UserPhase1Role) => {
    if (roleLocked) return;
    setForm((current) => ({
      ...current,
      role,
      operationsLine: role === current.role ? current.operationsLine : undefined,
      operationsLines: role === current.role ? current.operationsLines : [],
      moduleAssignments:
        role === current.role
          ? current.moduleAssignments
          : role === "Advertiser"
            ? [...advertiserDefaultModuleAssignments]
            : [],
      assignments: role === current.role ? current.assignments : [],
    }));
    setErrors((current) => ({ ...current, role: undefined, assignments: undefined }));
  };

  const saveForm = () => {
    if (viewOnly) {
      setModalOpen(false);
      return;
    }
    const nextErrors = validateUserPhase1Form(form);
    const normalizedEmail = form.email.trim().toLowerCase();
    const duplicateEmail = users.find((user) => user.email.trim().toLowerCase() === normalizedEmail && user.id !== editingId);
    if (duplicateEmail) {
      nextErrors.email = "This email address is already registered with another user. Please use a different email address.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const normalizedAssignments =
      form.role === "Publisher / SSP / Exchange"
        ? [...form.assignments]
        : form.role === "Super Admin"
          ? ["Global Platform"]
          : [...form.assignments];

    if (editingId) {
      setUsers((current) =>
        current.map((user) =>
          user.id === editingId
            ? {
                ...user,
                fullName: form.fullName.trim(),
                email: form.email.trim(),
                phone: form.phone.trim(),
                role: form.role as UserPhase1Role,
                operationsLine: form.role === "Operations" ? form.operationsLine : undefined,
                operationsLines: form.role === "Operations" ? form.operationsLines : undefined,
                moduleAssignments: [...form.moduleAssignments],
                assignments: normalizedAssignments,
              }
            : user,
        ),
      );
    } else {
      setUsers((current) => [
        {
          id: `USR-P1-${String(Date.now()).slice(-6)}`,
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          role: form.role as UserPhase1Role,
          operationsLine: form.role === "Operations" ? form.operationsLine : undefined,
          operationsLines: form.role === "Operations" ? form.operationsLines : undefined,
          moduleAssignments: [...form.moduleAssignments],
          assignments: normalizedAssignments,
          created: new Date().toISOString().slice(0, 10),
          status: "Active",
        },
        ...current,
      ]);
    }

    setModalOpen(false);
  };

  const confirmAction = () => {
    if (!actionIntent) return;
    setUsers((current) => current.map((user) => (user.id === actionIntent.userId ? { ...user, status: actionIntent.action === "pause" ? "Paused" : "Active" } : user)));
    setActionIntent(null);
  };

  return (
    <div className="space-y-5">
      <Card className="rounded-[22px] p-4 md:p-5">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center gap-3">
            <Button className="h-11 rounded-[14px] px-4 text-[14px]" onClick={openCreate}>
              <Plus className="mr-2 h-4 w-4" />
              Create User
            </Button>
            <div className="inline-flex h-11 items-center px-1 text-[20px] font-semibold tracking-tight text-slate-950">{filteredUsers.length} Users</div>
          </div>
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-end">
            <div className="relative w-full md:max-w-[310px]">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search by User / Email"
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white pl-12 pr-4 text-[14px] text-slate-700 outline-none transition focus:border-blue-400"
              />
            </div>
            <SearchableSelect
              value={roleFilter}
              options={["All roles", ...userPhase1Roles].map((role) => ({ value: role, label: role, searchText: role }))}
              onChange={setRoleFilter}
              searchPlaceholder="Search role"
              className="md:min-w-[220px]"
              triggerClassName="h-11 rounded-2xl px-4 text-[14px]"
            />
            <SearchableSelect
              value={statusFilter}
              options={["All statuses", ...userPhase1StatusOptions].map((status) => ({ value: status, label: status, searchText: status }))}
              onChange={setStatusFilter}
              searchPlaceholder="Search status"
              className="md:min-w-[180px]"
              triggerClassName="h-11 rounded-2xl px-4 text-[14px]"
            />
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden rounded-[22px]">
        <div className="border-b border-slate-200 bg-slate-50 px-4 py-4">
          <div className="grid grid-cols-[1.35fr,1.65fr,1.1fr,1.3fr,1.3fr,1.8fr,1fr,0.9fr,0.9fr] gap-4 text-[14px] font-semibold text-slate-600">
            <div>User</div>
            <div>Email</div>
            <div>Role</div>
            <div>Business line</div>
            <div>Module Assigned</div>
            <div>Assigned Advertiser / Publisher</div>
            <div>Created</div>
            <div>Status</div>
            <div className="text-right">Action</div>
          </div>
        </div>
        <div>
          {paginatedUsers.length ? (
            paginatedUsers.map((user) => (
              <div key={user.id} className="grid grid-cols-[1.35fr,1.65fr,1.1fr,1.3fr,1.3fr,1.8fr,1fr,0.9fr,0.9fr] items-center gap-4 border-b border-slate-100 px-4 py-4 text-[14px] text-slate-700 last:border-b-0 hover:bg-slate-50/70">
                <div>
                  <div className="font-semibold text-slate-900">{user.fullName}</div>
                  <div className="mt-1 text-[12px] text-slate-500">{user.phone}</div>
                </div>
                <div className="break-all text-slate-600">{user.email}</div>
                <div className="font-medium text-slate-700">{user.role}</div>
                <div className="text-slate-600">{user.role === "Operations" ? (user.operationsLines ?? (user.operationsLine ? [user.operationsLine] : [])).map(line => ({perf:"Performance",web:"Web",brand:"OpenRTB"})[line]).join(", ") || "—" : "—"}</div>
                <div className="group relative min-w-0 text-slate-600">
                  <div className="truncate">{(user.moduleAssignments.join(", ") || "—").slice(0, 30)}{user.moduleAssignments.join(", ").length > 30 ? "..." : ""}</div>
                  {user.moduleAssignments.join(", ").length > 30 ? (
                    <div className="pointer-events-none absolute left-0 top-full z-20 mt-1.5 hidden max-w-[260px] rounded-lg border border-blue-100 bg-blue-50 px-2.5 py-1.5 text-[12px] font-medium text-blue-700 shadow-lg group-hover:block">
                      {user.moduleAssignments.join(", ")}
                    </div>
                  ) : null}
                </div>
                <div className="group relative min-w-0 text-slate-600">
                  <div className="truncate">{(user.assignments.join(", ") || "—").slice(0, 30)}{user.assignments.join(", ").length > 30 ? "..." : ""}</div>
                  {user.assignments.join(", ").length > 30 ? (
                    <div className="pointer-events-none absolute left-0 top-full z-20 mt-1.5 hidden max-w-[260px] rounded-lg border border-blue-100 bg-blue-50 px-2.5 py-1.5 text-[12px] font-medium text-blue-700 shadow-lg group-hover:block">
                      {user.assignments.join(", ")}
                    </div>
                  ) : null}
                </div>
                <div className="text-slate-600">{user.created}</div>
                <div>
                  <Badge className={statusClasses(user.status)}>{user.status}</Badge>
                </div>
                <div className="flex items-center justify-end gap-1.5">
                  <button type="button" title="View User" onClick={() => openEdit(user, true)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-950">
                    <Eye className="h-4 w-4" />
                  </button>
                  <button type="button" title="Edit User" onClick={() => openEdit(user, false)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-950">
                    <Pencil className="h-4 w-4" />
                  </button>
                  {user.status === "Active" ? (
                    <button type="button" title="Pause User" onClick={() => setActionIntent({ action: "pause", userId: user.id, label: user.fullName })} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-700 transition hover:bg-amber-100">
                      <Pause className="h-4 w-4" />
                    </button>
                  ) : (
                    <button type="button" title="Activate User" onClick={() => setActionIntent({ action: "activate", userId: user.id, label: user.fullName })} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100">
                      <Play className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="px-4 py-10 text-center text-sm text-slate-500">No users match the current filters.</div>
          )}
        </div>
      </Card>

      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 md:flex-row md:items-center md:justify-between">
        <div className="text-[14px] text-slate-600">
          {filteredUsers.length ? `Showing ${(currentPage - 1) * PAGE_SIZE + 1}-${Math.min(currentPage * PAGE_SIZE, filteredUsers.length)} of ${filteredUsers.length} users` : "Showing 0 users"}
        </div>
        <div className="flex items-center gap-2">
          <select value={PAGE_SIZE} disabled className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-[14px] text-slate-700">
            <option value={10}>10 / page</option>
          </select>
          <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={currentPage === 1} className="h-9 rounded-lg border border-slate-200 px-3 text-[14px] text-slate-700 disabled:cursor-not-allowed disabled:opacity-50">
            Prev
          </button>
          <span className="px-2 text-[14px] text-slate-600">
            {currentPage} / {totalPages}
          </span>
          <button type="button" onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={currentPage === totalPages} className="h-9 rounded-lg border border-slate-200 px-3 text-[14px] text-slate-700 disabled:cursor-not-allowed disabled:opacity-50">
            Next
          </button>
        </div>
      </div>

      {modalOpen ? (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-sm">
          <div className="w-full max-w-[1100px] overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.22)]">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h2 className="text-[22px] font-semibold text-slate-950">{viewOnly ? "View User" : editingId ? "Edit User" : "Create User"}</h2>
                <p className="mt-1 text-[14px] text-slate-500">Manage basic information, role assignment, and scoped access in Phase 1.</p>
              </div>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="max-h-[78vh] overflow-y-auto p-6">
              <div className="space-y-6">
                <div className="rounded-2xl border border-slate-200 bg-slate-50/40 p-4">
                  <div className="mb-3 text-[16px] font-semibold text-slate-900">Basic Information</div>
                  <div className="grid gap-4 md:grid-cols-3">
                    {(["fullName", "email", "phone"] as const).map((field) => (
                      <label key={field} className="space-y-2">
                        <span className="text-[15px] font-semibold text-slate-700">{field === "fullName" ? "Full Name" : field === "email" ? "Email" : "Phone Number"}</span>
                        <input
                          value={form[field]}
                          disabled={viewOnly}
                          onChange={(event) => setForm((current) => updateUserPhase1FormField(current, field, event.target.value))}
                          className={[
                            "h-11 w-full rounded-xl border bg-white px-4 text-sm outline-none transition focus:border-blue-400",
                            viewOnly ? "cursor-not-allowed bg-slate-100 text-slate-500" : "border-slate-200 text-slate-700",
                            errors[field] ? "border-red-300" : "border-slate-200",
                          ].join(" ")}
                        />
                        {errors[field] ? <div className="text-[12px] text-red-600">{errors[field]}</div> : null}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50/40 p-4">
                  <div className="mb-3 text-[16px] font-semibold text-slate-900">Role Selection</div>
                  <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                    {userPhase1Roles.map((role) => {
                      const selected = form.role === role;
                      return (
                        <button
                          key={role}
                          type="button"
                          disabled={roleLocked}
                          onClick={() => applyRoleChange(role)}
                          className={[
                            "rounded-2xl border p-4 text-left transition",
                            selected ? "border-blue-200 bg-blue-50" : "border-slate-200 bg-white hover:bg-blue-50",
                            roleLocked ? "cursor-not-allowed opacity-90" : "",
                          ].join(" ")}
                        >
                          <div className="text-[15px] font-semibold text-slate-900">{role}</div>
                          <div className="mt-1 text-[13px] leading-5 text-slate-500">
                            {role === "Super Admin"
                              ? "Global platform access across all modules and settings."
                              : role === "Admin"
                                ? "Broad administrative access with no extra configuration in Phase 1."
                                : role === "Operations"
                                  ? "Assign advertisers for operational access."
                                  : role === "Finance"
                                    ? "Finance access with no extra configuration in Phase 1."
                                    : role === "Advertiser"
                                      ? "Assign modules and advertisers to this user."
                                      : role === "Publisher / SSP / Exchange"
                                        ? "Assign inventory partners to this user."
                                        : "Assign one or more advertisers to this agency user."}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  {errors.role ? <div className="mt-2 text-[12px] text-red-600">{errors.role}</div> : null}
                </div>

                {isOperationsRole ? (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/40 p-4">
                    <div className="mb-3 text-[16px] font-semibold text-slate-900">Operations business line</div>
                    <MultiSelectDropdown value={(form.operationsLines ?? (form.operationsLine ? [form.operationsLine] : [])).map(line => ({perf:"Performance",web:"Web",brand:"OpenRTB"})[line])} options={["Performance", "Web", "OpenRTB"]} onChange={(next) => { const lines=next.map(value => ({Performance:"perf",Web:"web",OpenRTB:"brand"} as const)[value as "Performance" | "Web" | "OpenRTB"]); setForm(current=>({...current,operationsLine:undefined,operationsLines:lines})); setErrors(current=>({...current,operationsLine:undefined,assignments:undefined})); }} placeholder="Select business lines" searchPlaceholder="Search business lines" emptyMessage="No matching business lines" disabled={viewOnly} />
                    {errors.operationsLine ? <div className="mt-2 text-[12px] text-red-600">{errors.operationsLine}</div> : null}
                  </div>
                ) : null}
                {showModuleAssignment ? (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/40 p-4">
                    <div className="mb-3 text-[16px] font-semibold text-slate-900">Module Assignment</div>
                    <MultiSelectDropdown
                      value={form.moduleAssignments}
                      onChange={(next) => {
                        if (viewOnly) return;
                        setForm((current) => ({ ...current, moduleAssignments: next }));
                      }}
                      options={moduleAssignmentOptions}
                      placeholder="Select modules"
                      searchPlaceholder="Search modules"
                      emptyMessage="No matching modules"
                      disabled={viewOnly}
                    />
                  </div>
                ) : null}

                {showAdvertiserAssignment ? (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/40 p-4">
                    <div className="mb-3 text-[16px] font-semibold text-slate-900">Advertiser Assignment</div>
                    <MultiSelectDropdown
                      value={form.assignments}
                      onChange={(next) => {
                        if (viewOnly) return;
                        setForm((current) => ({ ...current, assignments: next }));
                        setErrors((current) => ({ ...current, assignments: undefined }));
                      }}
                      options={isOperationsRole ? operationsAdvertisers : advertiserOptions}
                      placeholder="Select advertisers"
                      searchPlaceholder="Search advertisers"
                      emptyMessage="No matching advertisers"
                      disabled={viewOnly}
                      error={errors.assignments}
                    />
                  </div>
                ) : null}

                {showInventoryAssignment ? (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/40 p-4">
                    <div className="mb-3 text-[16px] font-semibold text-slate-900">Inventory Partner Assignment</div>
                    <MultiSelectDropdown
                      value={form.assignments}
                      onChange={(next) => {
                        if (viewOnly) return;
                        setForm((current) => ({ ...current, assignments: next }));
                        setErrors((current) => ({ ...current, assignments: undefined }));
                      }}
                      options={inventoryPartnerAssignmentOptions}
                      placeholder="Select inventory partners"
                      searchPlaceholder="Search inventory partners"
                      emptyMessage="No matching inventory partners"
                      disabled={viewOnly}
                      error={errors.assignments}
                    />
                  </div>
                ) : null}
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 border-t border-slate-100 px-6 py-4">
              <Button variant="secondary" className="h-11 rounded-2xl px-6" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              {!viewOnly ? (
                <Button className="h-11 rounded-2xl px-6" onClick={saveForm}>
                  {editingId ? "Update User" : "Create User"}
                </Button>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {actionIntent ? (
        <div className="fixed inset-0 z-[91] flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <h3 className="text-[20px] font-semibold tracking-tight text-slate-950">Confirm Action</h3>
            <p className="mt-2 text-[14px] leading-relaxed text-slate-600">{actionIntent.action === "pause" ? `Pause ${actionIntent.label}?` : `Activate ${actionIntent.label}?`}</p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button type="button" onClick={() => setActionIntent(null)} className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-4 text-[13px] font-medium text-slate-700 transition hover:bg-slate-50">
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmAction}
                className={["inline-flex h-9 items-center rounded-lg px-4 text-[13px] font-semibold text-white transition", actionIntent.action === "pause" ? "bg-amber-600 hover:bg-amber-700" : "bg-emerald-600 hover:bg-emerald-700"].join(" ")}
              >
                {actionIntent.action === "pause" ? "Pause" : "Activate"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
