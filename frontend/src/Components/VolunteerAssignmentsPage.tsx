
import { useCallback, useEffect, useState } from "react";
import { Check, RefreshCw, X } from "lucide-react";
import {
  platformApi,
  type AssignmentWithRequest,
} from "./Shared/platform.api";
import { formatDate, getErrorMessage } from "./Shared/platform.utils";
import StatusBadge from "./Shared/StatusBadge";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "./Shared/WorkspaceState";

export default function VolunteerAssignmentsPage() {
  const [items, setItems] = useState<AssignmentWithRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setItems(await platformApi.getMyAssignments());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const performAction = async (
    item: AssignmentWithRequest,
    action: "accept" | "decline" | "complete",
  ) => {
    const { requestId, volunteerId } = item.assignment;
    const key = `${requestId}:${volunteerId}`;
    setBusyId(key);
    setError("");
    setMessage("");

    try {
      if (action === "accept") {
        await platformApi.acceptAssignment(requestId, volunteerId);
        setMessage("Assignment accepted.");
      } else if (action === "decline") {
        await platformApi.declineAssignment(requestId, volunteerId);
        setMessage("Assignment declined.");
      } else {
        await platformApi.completeAssignment(requestId, volunteerId);
        setMessage("Assignment marked as completed.");
      }
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId("");
    }
  };

  const invitations = items.filter(
    ({ assignment }) =>
      assignment.status === "pending_volunteer_acceptance",
  );
  const awaitingCaregiver = items.filter(
    ({ assignment }) =>
      assignment.status === "pending_caregiver_approval",
  );
  const active = items.filter(
    ({ assignment }) => assignment.status === "approved",
  );
  const history = items.filter(({ assignment }) =>
    ["rejected", "cancelled", "completed"].includes(assignment.status),
  );

  const renderItem = (item: AssignmentWithRequest) => {
    const { assignment, request } = item;
    const key = `${assignment.requestId}:${assignment.volunteerId}`;

    return (
      <article
        key={key}
        className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-semibold">{request.taskType}</h3>
            <p className="mt-1 text-sm text-slate-400">{request.area}</p>
          </div>
          <StatusBadge status={assignment.status} />
        </div>

        <div className="mt-4 space-y-1 text-xs text-slate-500">
          <p>Request ID: {request.id}</p>
          <p>Assigned: {formatDate(assignment.createdAt)}</p>
          <p>
            Type:{" "}
            {assignment.assignmentType === "volunteer_claim"
              ? "Your claim"
              : "Caregiver invitation"}
          </p>
        </div>

        {assignment.status === "pending_volunteer_acceptance" && (
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              disabled={busyId === key}
              onClick={() => void performAction(item, "accept")}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-medium hover:bg-emerald-400 disabled:opacity-50"
            >
              <Check size={16} /> Accept
            </button>
            <button
              disabled={busyId === key}
              onClick={() => void performAction(item, "decline")}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-400/20 px-4 py-2 text-sm text-rose-300 hover:bg-rose-400/10 disabled:opacity-50"
            >
              <X size={16} /> Decline
            </button>
          </div>
        )}

        {assignment.status === "approved" && (
          <button
            disabled={busyId === key}
            onClick={() => {
              if (
                window.confirm(
                  "Mark this assistance assignment as completed?",
                )
              ) {
                void performAction(item, "complete");
              }
            }}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-sky-500 px-4 py-2 text-sm font-medium hover:bg-sky-400 disabled:opacity-50"
          >
            <Check size={16} /> Mark completed
          </button>
        )}

        {assignment.status === "pending_caregiver_approval" && (
          <p className="mt-4 text-sm text-amber-300">
            Your claim is waiting for caregiver approval.
          </p>
        )}
      </article>
    );
  };

  return (
    <main className="space-y-7 text-white">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-400">Volunteer workspace</p>
          <h1 className="mt-1 text-3xl font-semibold">My assignments</h1>
          <p className="mt-2 text-sm text-slate-400">
            Manage invitations, claimed requests and completed work.
          </p>
        </div>
        <button
          onClick={() => void load()}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm hover:bg-white/5"
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </header>

      {error && <ErrorState message={error} />}
      {message && (
        <p className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-3 text-sm text-emerald-300">
          {message}
        </p>
      )}

      {loading ? (
        <LoadingState />
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ["Invitations", invitations.length],
              ["Awaiting caregiver", awaitingCaregiver.length],
              ["Active assignments", active.length],
              ["History", history.length],
            ].map(([label, count]) => (
              <div
                key={label}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
              >
                <p className="text-3xl font-semibold">{count}</p>
                <p className="mt-1 text-sm text-slate-400">{label}</p>
              </div>
            ))}
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-semibold">Invitations</h2>
            {invitations.length === 0 ? (
              <EmptyState message="You have no pending invitations." />
            ) : (
              invitations.map(renderItem)
            )}
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-semibold">Awaiting caregiver approval</h2>
            {awaitingCaregiver.length === 0 ? (
              <EmptyState message="You have no claims awaiting approval." />
            ) : (
              awaitingCaregiver.map(renderItem)
            )}
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-semibold">Active assignments</h2>
            {active.length === 0 ? (
              <EmptyState message="You have no active assignments." />
            ) : (
              active.map(renderItem)
            )}
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-semibold">Assignment history</h2>
            {history.length === 0 ? (
              <EmptyState message="Completed and declined assignments will appear here." />
            ) : (
              history.map(renderItem)
            )}
          </section>
        </>
      )}
    </main>
  );
}
