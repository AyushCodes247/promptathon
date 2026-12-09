import {
  CalendarDays,
  MapPin,
  Clock3,
  CheckCircle2,
  XCircle,
  Ban,
  LoaderCircle,
} from "lucide-react";

import type { AssistanceRequest } from "./request.api";

interface RequestCardProps {
  request: AssistanceRequest;
  onCancel?: (requestId: string) => void;
  isCancelling?: boolean;
}

const statusStyles = {
  pending: "border-amber-500/20 bg-amber-500/10 text-amber-400",
  approved: "border-blue-500/20 bg-blue-500/10 text-blue-400",
  completed: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
  cancelled: "border-red-500/20 bg-red-500/10 text-red-400",
};

const RequestCard = ({
  request,
  onCancel,
  isCancelling = false,
}: RequestCardProps) => {
  const date = new Date(request.createdAt);

  const formattedDate = Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });

  const StatusIcon =
    request.status === "completed"
      ? CheckCircle2
      : request.status === "cancelled"
        ? XCircle
        : request.status === "pending"
          ? Clock3
          : CheckCircle2;

  return (
    <article className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 transition hover:border-slate-700">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="font-semibold capitalize text-white">
            {request.taskType}
          </h3>

          <p className="mt-2 flex items-center gap-2 text-sm text-slate-400">
            <MapPin size={15} />
            {request.area}
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium capitalize ${
            statusStyles[request.status]
          }`}
        >
          <StatusIcon size={13} />
          {request.status}
        </span>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
        <p className="flex items-center gap-2 text-xs text-slate-500">
          <CalendarDays size={14} />
          Created {formattedDate}
        </p>

        {request.status === "pending" && onCancel && (
          <button
            type="button"
            disabled={isCancelling}
            onClick={() => onCancel(request.id)}
            className="inline-flex items-center gap-2 rounded-lg border border-red-500/20 px-3 py-2 text-xs font-medium text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isCancelling ? (
              <LoaderCircle size={14} className="animate-spin" />
            ) : (
              <Ban size={14} />
            )}

            {isCancelling ? "Cancelling..." : "Cancel Request"}
          </button>
        )}
      </div>
    </article>
  );
};

export default RequestCard;
