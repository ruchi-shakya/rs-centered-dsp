import { Eye, KeyRound, Pause, Pencil, Play } from "lucide-react";
import type { UserAccountRow } from "./users.types";

type UserActionIntent = { userId: string; action: "activate" | "pause" | "resetPassword"; label: string };

type UserTableRowProps = {
  user: UserAccountRow;
  onView: (user: UserAccountRow) => void;
  onEdit: (user: UserAccountRow) => void;
  setUserActionIntent: (value: UserActionIntent) => void;
};

export default function UserTableRow(props: UserTableRowProps) {
  const { user, onView, onEdit, setUserActionIntent } = props;

  return (
    <div className="grid grid-cols-[1.2fr,1.35fr,0.95fr,1.25fr,1fr,0.9fr,0.8fr,1.1fr] items-center gap-4 border-b border-slate-200 px-4 py-3.5 transition hover:bg-blue-50/70 last:border-b-0">
      <div className="min-w-0">
        <div className="text-[15px] font-semibold text-slate-950">{user.fullName}</div>
        <div className="mt-0.5 text-[12px] text-slate-500">{user.id}</div>
      </div>
      <div className="truncate text-[14px] text-slate-700">{user.email}</div>
      <div><span className="inline-flex rounded-full bg-blue-50 px-2.5 py-1 text-[12px] font-medium text-blue-700">{user.role}</span></div>
      <div className="text-[13px] text-slate-700">{user.assignments.join(", ")}</div>
      <div className="text-[13px] text-slate-600">{user.lastLogin}</div>
      <div className="text-[13px] text-slate-600">{user.created}</div>
      <div><span className={user.status === "Active" ? "inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-[12px] font-medium text-emerald-700" : user.status === "Paused" ? "inline-flex rounded-full bg-amber-50 px-2.5 py-1 text-[12px] font-medium text-amber-700" : "inline-flex rounded-full bg-violet-50 px-2.5 py-1 text-[12px] font-medium text-violet-700"}>{user.status}</span></div>
      <div className="flex justify-end gap-1.5">
        <button type="button" title="View" aria-label={`View ${user.fullName}`} onClick={() => onView(user)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-blue-700 transition hover:bg-blue-100">
          <Eye className="h-4 w-4" />
        </button>
        <button type="button" title="Edit" aria-label={`Edit ${user.fullName}`} onClick={() => onEdit(user)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-950">
          <Pencil className="h-4 w-4" />
        </button>
        <button
          type="button"
          title={user.status === "Active" ? "Pause" : "Activate"}
          aria-label={`${user.status === "Active" ? "Pause" : "Activate"} ${user.fullName}`}
          onClick={() => setUserActionIntent({ userId: user.id, action: user.status === "Active" ? "pause" : "activate", label: user.fullName })}
          className={user.status === "Active"
            ? "inline-flex h-8 w-8 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-700 transition hover:bg-amber-100"
            : "inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100"}
        >
          {user.status === "Active" ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>
        <button type="button" title="Reset Password" aria-label={`Reset password for ${user.fullName}`} onClick={() => setUserActionIntent({ userId: user.id, action: "resetPassword", label: user.fullName })} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700 transition hover:bg-rose-100">
          <KeyRound className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
