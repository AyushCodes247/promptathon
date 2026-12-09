import type { AssignmentStatus, RequestStatus } from "./platform.api";

type Status = AssignmentStatus | RequestStatus;

const styles: Record<Status, string> = {
  pending: "bg-amber-400/10 text-amber-300 border-amber-400/20",
  approved: "bg-emerald-400/10 text-emerald-300 border-emerald-400/20",
  cancelled: "bg-slate-500/10 text-slate-400 border-slate-500/20",
  completed: "bg-sky-400/10 text-sky-300 border-sky-400/20",
  pending_caregiver_approval:
    "bg-amber-400/10 text-amber-300 border-amber-400/20",
  pending_volunteer_acceptance:
    "bg-violet-400/10 text-violet-300 border-violet-400/20",
  rejected: "bg-rose-400/10 text-rose-300 border-rose-400/20",
};

const labels: Record<Status, string> = {
  pending: "Pending",
  approved: "Approved",
  cancelled: "Cancelled",
  completed: "Completed",
  pending_caregiver_approval: "Awaiting caregiver",
  pending_volunteer_acceptance: "Awaiting volunteer",
  rejected: "Rejected",
};

export default function StatusBadge({ status }: { status: Status }) {
  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}
