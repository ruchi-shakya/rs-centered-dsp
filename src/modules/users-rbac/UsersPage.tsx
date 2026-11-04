import { Plus, Search, X } from "lucide-react";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  SearchableSelect,
} from "../../components/ui/primitives";
import UserTableRow from "./UserTableRow";

type UsersPageProps = {
  createRolePermissionMatrix: (role: any) => any;
  selectedMatrixRole: any;
  userAccounts: any[];
  usersView: "list" | "matrix";
  setUsersView: (value: "list" | "matrix") => void;
  openCreateUserModal: () => void;
  filteredUsers: any[];
  userSearchTerm: string;
  setUserSearchTerm: (value: string) => void;
  userRoleFilter: any;
  roleSearchableOptions: any[];
  setUserRoleFilter: (value: any) => void;
  userStatusFilter: any;
  userStatusSearchableOptions: any[];
  setUserStatusFilter: (value: any) => void;
  userAssignmentFilter: string;
  userAssignmentSearchableOptions: any[];
  setUserAssignmentFilter: (value: string) => void;
  openEditUserModal: (user: any) => void;
  setUserActionIntent: (value: any) => void;
  userRoles: any[];
  setSelectedMatrixRole: (value: any) => void;
  permissionColumns: Array<{ key: string; label: string }>;
  usersPermissionModules: string[];
  updateRoleMatrixPermission: (role: any, module: any, key: any, checked: boolean) => void;
  userModalOpen: boolean;
  editingUserId: string | null;
  setUserModalOpen: (value: boolean) => void;
  userForm: any;
  setUserForm: (value: any) => void;
  applyRolePresetToForm: (role: any) => void;
  resolveScopedAssignments: (role: any) => string[];
  toggleUserAssignment: (entry: string) => void;
  updateUserPermission: (module: any, key: any, checked: boolean) => void;
  saveUserForm: () => void;
  userActionIntent: any;
  setUserAccounts: (value: any) => void;
  userName: string;
  userRole: string;
};

export default function UsersPage(props: UsersPageProps) {
  const {
    createRolePermissionMatrix,
    selectedMatrixRole,
    userAccounts,
    usersView,
    setUsersView,
    openCreateUserModal,
    filteredUsers,
    userSearchTerm,
    setUserSearchTerm,
    userRoleFilter,
    roleSearchableOptions,
    setUserRoleFilter,
    userStatusFilter,
    userStatusSearchableOptions,
    setUserStatusFilter,
    userAssignmentFilter,
    userAssignmentSearchableOptions,
    setUserAssignmentFilter,
    openEditUserModal,
    setUserActionIntent,
    userRoles,
    setSelectedMatrixRole,
    permissionColumns,
    usersPermissionModules,
    updateRoleMatrixPermission,
    userModalOpen,
    editingUserId,
    setUserModalOpen,
    userForm,
    setUserForm,
    applyRolePresetToForm,
    resolveScopedAssignments,
    toggleUserAssignment,
    updateUserPermission,
    saveUserForm,
    userActionIntent,
    setUserAccounts,
    userName,
    userRole,
  } = props;

  const selectedRoleMatrix = createRolePermissionMatrix(selectedMatrixRole);
  const sampleUserForRole = userAccounts.find((user) => user.role === selectedMatrixRole);
  const effectiveMatrix = sampleUserForRole?.permissions ?? selectedRoleMatrix;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-end">
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setUsersView("list")} className={usersView === "list" ? "rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-[14px] font-semibold text-blue-700" : "rounded-xl border border-slate-200 bg-white px-4 py-2 text-[14px] font-medium text-slate-600 transition hover:bg-slate-50"}>Users</button>
          <button type="button" onClick={() => setUsersView("matrix")} className={usersView === "matrix" ? "rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-[14px] font-semibold text-blue-700" : "rounded-xl border border-slate-200 bg-white px-4 py-2 text-[14px] font-medium text-slate-600 transition hover:bg-slate-50"}>Role Matrix</button>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-4">
        {[
          { label: "Total Users", value: String(userAccounts.length), tone: "text-slate-950" },
          { label: "Active", value: String(userAccounts.filter((user) => user.status === "Active").length), tone: "text-emerald-700" },
          { label: "Invited", value: String(userAccounts.filter((user) => user.status === "Invited").length), tone: "text-amber-700" },
          { label: "Scoped Roles", value: String(userAccounts.filter((user) => user.role === "Advertiser" || user.role === "Publisher").length), tone: "text-blue-700" },
        ].map((metric) => (
          <Card key={metric.label} className="rounded-[20px]">
            <CardContent className="p-5">
              <div className="text-[12px] font-medium uppercase tracking-[0.12em] text-slate-500">{metric.label}</div>
              <div className={`mt-2 text-[28px] font-semibold ${metric.tone}`}>{metric.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {usersView === "list" ? (
        <>
          <Card className="rounded-[22px] p-4 md:p-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-wrap items-center gap-3">
                <Button className="h-11 rounded-[14px] px-4 text-[14px]" onClick={openCreateUserModal}>
                  <Plus className="mr-2 h-4 w-4" />
                  Create User
                </Button>
                <div className="inline-flex h-11 items-center px-1 text-[20px] font-semibold tracking-tight text-slate-950">
                  {filteredUsers.length} Users
                </div>
              </div>
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-end">
                <div className="relative w-full md:max-w-[310px]">
                  <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input value={userSearchTerm} onChange={(event) => setUserSearchTerm(event.target.value)} placeholder="Search by user, email, or ID" className="h-11 w-full rounded-2xl border border-slate-200 bg-white pl-12 pr-4 text-[14px] text-slate-700 outline-none transition focus:border-blue-400" />
                </div>
                <SearchableSelect value={userRoleFilter} options={roleSearchableOptions} onChange={setUserRoleFilter} searchPlaceholder="Search role" className="md:min-w-[170px]" triggerClassName="h-11 rounded-2xl px-4 text-[14px]" />
                <SearchableSelect value={userStatusFilter} options={userStatusSearchableOptions} onChange={setUserStatusFilter} searchPlaceholder="Search status" className="md:min-w-[160px]" triggerClassName="h-11 rounded-2xl px-4 text-[14px]" />
                <SearchableSelect value={userAssignmentFilter} options={userAssignmentSearchableOptions} onChange={setUserAssignmentFilter} searchPlaceholder="Search assignment" className="md:min-w-[220px]" triggerClassName="h-11 rounded-2xl px-4 text-[14px]" />
              </div>
            </div>
          </Card>

          <Card className="overflow-hidden rounded-[22px]">
            <div className="border-b border-slate-200 bg-slate-50 px-4 py-4">
              <div className="grid grid-cols-[1.2fr,1.35fr,0.95fr,1.25fr,1fr,0.9fr,0.8fr,1.1fr] gap-4 text-[14px] font-semibold text-slate-600">
                <div>User</div>
                <div>Email</div>
                <div>Role</div>
                <div>Assigned Advertiser / Publisher</div>
                <div>Last Login</div>
                <div>Created</div>
                <div>Status</div>
                <div className="text-right">Actions</div>
              </div>
            </div>
            <div>
              {filteredUsers.length ? filteredUsers.map((user) => (
                <UserTableRow
                  key={user.id}
                  user={user}
                  onView={openEditUserModal}
                  onEdit={openEditUserModal}
                  setUserActionIntent={setUserActionIntent}
                />
              )) : <div className="px-4 py-10 text-center text-sm text-slate-500">No users match the current filters.</div>}
            </div>
          </Card>
        </>
      ) : (
        <Card className="overflow-hidden rounded-[22px]">
          <CardHeader className="border-b border-slate-200 bg-white">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <CardTitle>Role & Permission Matrix</CardTitle>
                <CardDescription>Control module-level access by role without leaving the DSP shell.</CardDescription>
              </div>
              <SearchableSelect value={selectedMatrixRole} options={userRoles.map((role) => ({ value: role, label: role, searchText: role }))} onChange={setSelectedMatrixRole} searchPlaceholder="Search role" className="md:min-w-[190px]" triggerClassName="h-10 px-4 text-[14px]" />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="min-w-full text-left">
                <thead className="border-b border-slate-200 bg-slate-50 text-[13px] font-semibold text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Module</th>
                    {permissionColumns.map((column) => <th key={column.key} className="px-3 py-3 text-center">{column.label}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {usersPermissionModules.map((module) => (
                    <tr key={module} className="border-b border-slate-100 text-[13px]">
                      <td className="px-4 py-3 font-medium text-slate-900">{module}</td>
                      {permissionColumns.map((column) => (
                        <td key={column.key} className="px-3 py-3 text-center">
                          <input type="checkbox" checked={effectiveMatrix[module][column.key]} onChange={(event) => updateRoleMatrixPermission(selectedMatrixRole, module, column.key, event.target.checked)} className="h-4 w-4 rounded border-slate-300 text-blue-600" />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {userModalOpen ? (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-sm">
          <div className="w-full max-w-[1180px] overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.22)]">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h2 className="text-[22px] font-semibold text-slate-950">{editingUserId ? "Edit User" : "Create User"}</h2>
                <p className="mt-1 text-[14px] text-slate-500">Manage basic information, role assignment, scoped access, and permission controls.</p>
              </div>
              <button onClick={() => setUserModalOpen(false)} className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"><X className="h-5 w-5" /></button>
            </div>
            <div className="max-h-[78vh] overflow-y-auto p-6">
              <div className="space-y-6">
                <div className="rounded-2xl border border-slate-200 bg-slate-50/40 p-4">
                  <div className="mb-3 text-[16px] font-semibold text-slate-900">Basic Information</div>
                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    <label className="space-y-2"><span className="text-[15px] font-semibold text-slate-700">Full Name</span><input value={userForm.fullName} onChange={(e) => setUserForm((current: any) => ({ ...current, fullName: e.target.value }))} className="h-11 w-full rounded-xl border border-slate-200 px-4 text-sm" /></label>
                    <label className="space-y-2"><span className="text-[15px] font-semibold text-slate-700">Email</span><input value={userForm.email} onChange={(e) => setUserForm((current: any) => ({ ...current, email: e.target.value }))} className="h-11 w-full rounded-xl border border-slate-200 px-4 text-sm" /></label>
                    <label className="space-y-2"><span className="text-[15px] font-semibold text-slate-700">Phone</span><input value={userForm.phone} onChange={(e) => setUserForm((current: any) => ({ ...current, phone: e.target.value }))} className="h-11 w-full rounded-xl border border-slate-200 px-4 text-sm" /></label>
                    <label className="space-y-2"><span className="text-[15px] font-semibold text-slate-700">Status</span><select value={userForm.status} onChange={(e) => setUserForm((current: any) => ({ ...current, status: e.target.value }))} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm"><option>Active</option><option>Paused</option><option>Invited</option></select></label>
                  </div>
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <label className="space-y-2"><span className="text-[15px] font-semibold text-slate-700">Password</span><input type="password" value={userForm.password} onChange={(e) => setUserForm((current: any) => ({ ...current, password: e.target.value }))} placeholder={userForm.inviteOnly ? "Invite flow enabled" : "Enter temporary password"} className="h-11 w-full rounded-xl border border-slate-200 px-4 text-sm" /></label>
                    <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3"><input type="checkbox" checked={userForm.inviteOnly} onChange={(e) => setUserForm((current: any) => ({ ...current, inviteOnly: e.target.checked }))} className="h-4 w-4 rounded border-slate-300 text-blue-600" /><span className="text-[14px] font-medium text-slate-700">Invite User instead of setting a password now</span></label>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50/40 p-4">
                  <div className="mb-3 text-[16px] font-semibold text-slate-900">Role Selection</div>
                  <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                    {userRoles.map((role) => (
                      <button key={role} type="button" onClick={() => applyRolePresetToForm(role)} className={userForm.role === role ? "rounded-2xl border border-blue-200 bg-blue-50 p-4 text-left" : "rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:bg-blue-50"}>
                        <div className="text-[15px] font-semibold text-slate-900">{role}</div>
                        <div className="mt-1 text-[13px] leading-5 text-slate-500">{role === "Super Admin" ? "Global platform access across all modules and settings." : role === "Admin" ? "Broad admin access with controlled system governance." : role === "Operations" ? "Campaign, creative, IO, and operational workflow access." : role === "Finance" ? "Billing, invoices, payouts, and revenue reporting." : role === "Publisher" ? "Only publisher or inventory analytics assigned to this user." : "Only advertiser-level dashboard, campaigns, creatives, IOs, and reports."}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50/40 p-4">
                  <div className="mb-3 text-[16px] font-semibold text-slate-900">Access Assignment</div>
                  {userForm.role === "Super Admin" ? (
                    <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-[14px] text-blue-700">Super Admin receives global access automatically across all advertisers, publishers, reports, billing, users, permissions, and platform settings.</div>
                  ) : (
                    <div className="space-y-3">
                      <div className="text-[13px] font-medium uppercase tracking-[0.12em] text-slate-500">{userForm.role === "Advertiser" ? "Assign Advertisers" : userForm.role === "Publisher" ? "Assign Publishers / Inventory Partners" : "Assign Modules"}</div>
                      <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
                        {resolveScopedAssignments(userForm.role).map((entry) => {
                          const selected = userForm.assignments.includes(entry);
                          return (
                            <button key={entry} type="button" onClick={() => toggleUserAssignment(entry)} className={selected ? "rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-left text-[14px] font-medium text-blue-700" : "rounded-xl border border-slate-200 bg-white px-4 py-3 text-left text-[14px] font-medium text-slate-700 transition hover:bg-slate-50"}>
                              {entry}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50/40 p-4">
                  <div className="mb-3 text-[16px] font-semibold text-slate-900">Permission Configuration</div>
                  <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                    <table className="min-w-full text-left">
                      <thead className="border-b border-slate-200 bg-slate-50 text-[12px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                        <tr>
                          <th className="px-4 py-3">Module</th>
                          <th className="px-3 py-3 text-center">View</th>
                          <th className="px-3 py-3 text-center">Create</th>
                          <th className="px-3 py-3 text-center">Edit</th>
                          <th className="px-3 py-3 text-center">Delete</th>
                          <th className="px-3 py-3 text-center">Approve</th>
                          <th className="px-3 py-3 text-center">Export</th>
                          <th className="px-3 py-3 text-center">Billing</th>
                          <th className="px-3 py-3 text-center">User Mgmt</th>
                        </tr>
                      </thead>
                      <tbody>
                        {usersPermissionModules.map((module) => (
                          <tr key={module} className="border-b border-slate-100 text-[13px] last:border-b-0">
                            <td className="px-4 py-3 font-medium text-slate-900">{module}</td>
                            {(["view", "create", "edit", "delete", "approve", "export", "billingAccess", "userManagementAccess"] as const).map((key) => (
                              <td key={key} className="px-3 py-3 text-center">
                                <input type="checkbox" checked={userForm.permissions[module][key]} onChange={(event) => updateUserPermission(module, key, event.target.checked)} className="h-4 w-4 rounded border-slate-300 text-blue-600" />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {editingUserId ? (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/40 p-4">
                    <div className="mb-3 text-[16px] font-semibold text-slate-900">Audit Trail</div>
                    <div className="space-y-2">
                      {(userAccounts.find((user) => user.id === editingUserId)?.auditTrail ?? []).map((entry: any) => (
                        <div key={`${entry.at}-${entry.action}`} className="rounded-xl border border-slate-200 bg-white px-4 py-3">
                          <div className="text-[14px] font-medium text-slate-900">{entry.action}</div>
                          <div className="mt-1 text-[12px] text-slate-500">{entry.at} • {entry.actor}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 border-t border-slate-100 px-6 py-4">
              <Button variant="secondary" className="h-11 rounded-2xl px-6" onClick={() => setUserModalOpen(false)}>Cancel</Button>
              <Button className="h-11 rounded-2xl px-6" onClick={saveUserForm}>{editingUserId ? "Update User" : "Create User"}</Button>
            </div>
          </div>
        </div>
      ) : null}

      {userActionIntent ? (
        <div className="fixed inset-0 z-[91] flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <h3 className="text-[20px] font-semibold tracking-tight text-slate-950">Confirm Action</h3>
            <p className="mt-2 text-[14px] leading-relaxed text-slate-600">
              {userActionIntent.action === "resetPassword"
                ? `Send a reset password flow for ${userActionIntent.label}?`
                : userActionIntent.action === "pause"
                  ? `Pause ${userActionIntent.label}?`
                  : `Activate ${userActionIntent.label}?`}
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button type="button" onClick={() => setUserActionIntent(null)} className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-4 text-[13px] font-medium text-slate-700 transition hover:bg-slate-50">Cancel</button>
              <button
                type="button"
                onClick={() => {
                  if (userActionIntent.action === "resetPassword") {
                    setUserAccounts((current: any[]) => current.map((user) => user.id === userActionIntent.userId ? { ...user, auditTrail: [{ at: "2026-05-25 18:08 IST", actor: `${userName} (${userRole})`, action: "Password reset flow initiated" }, ...user.auditTrail] } : user));
                  } else {
                    setUserAccounts((current: any[]) => current.map((user) => user.id === userActionIntent.userId ? { ...user, status: userActionIntent.action === "activate" ? "Active" : "Paused", auditTrail: [{ at: "2026-05-25 18:08 IST", actor: `${userName} (${userRole})`, action: `User ${userActionIntent.action === "activate" ? "activated" : "paused"}` }, ...user.auditTrail] } : user));
                  }
                  setUserActionIntent(null);
                }}
                className={["inline-flex h-9 items-center rounded-lg px-4 text-[13px] font-semibold text-white transition", userActionIntent.action === "resetPassword" ? "bg-blue-600 hover:bg-blue-700" : userActionIntent.action === "pause" ? "bg-amber-600 hover:bg-amber-700" : "bg-emerald-600 hover:bg-emerald-700"].join(" ")}
              >
                {userActionIntent.action === "resetPassword" ? "Send Reset" : userActionIntent.action === "pause" ? "Pause" : "Activate"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
