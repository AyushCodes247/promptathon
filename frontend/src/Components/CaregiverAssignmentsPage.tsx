
import { useCallback, useEffect, useState } from "react";
import { Check, RefreshCw, UserPlus, X } from "lucide-react";
import {
  platformApi,
  type AssignmentWithRequest,
  type AssistanceRequest,
} from "./Shared/platform.api";
import { getErrorMessage } from "./Shared/platform.utils";
import StatusBadge from "./Shared/StatusBadge";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "./Shared/WorkspaceState";

export default function CaregiverAssignmentsPage() {
  const [assignments, setAssignments] = useState<AssignmentWithRequest[]>([]);
  const [requests, setRequests] = useState<AssistanceRequest[]>([]);
  const [requestId, setRequestId] = useState("");
  const [volunteerId, setVolunteerId] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [assignmentData, requestData] = await Promise.all([
        platformApi.getMyAssignments(),
        platformApi.getRequests(),
      ]);
      setAssignments(assignmentData);
      setRequests(requestData);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleClaim = async (
    item: AssignmentWithRequest,
    action: "approve" | "reject",
  ) => {
    const { requestId, volunteerId } = item.assignment;
    const key = `${requestId}:${volunteerId}`;
    setBusyId(key);
    setError("");
    setMessage("");

    try {
      if (action === "approve") {
        await platformApi.approveClaim(requestId, volunteerId);
        setMessage("Volunteer claim approved.");
      } else {
        await platformApi.rejectClaim(requestId, volunteerId);
        setMessage("Volunteer claim rejected.");
      }
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId("");
    }
  };

  const handleDirectAssignment = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    if (!requestId || !volunteerId.trim()) {
      setError("Select a request and enter a volunteer profile UUID.");
      return;
    }

    setBusyId("direct");
    setError("");
    setMessage("");

    try {
      await platformApi.directlyAssignVolunteer(
        requestId,
        volunteerId.trim(),
      );
      setMessage("Assignment created. Awaiting volunteer acceptance.");
      setVolunteerId("");
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId("");
    }
  };

  const pendingClaims = assignments.filter(
    (item) =>
      item.assignment.assignmentType === "volunteer_claim" &&
      item.assignment.status === "pending_caregiver_approval",
  );

  const availableForDirectAssignment = requests.filter(
    (request) => request.status === "approved",
  );

  return (
    <main className="space-y-7 text-white">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-400">Caregiver workspace</p>
          <h1 className="mt-1 text-3xl font-semibold">Volunteer assignments</h1>
          <p className="mt-2 text-sm text-slate-400">
            Review volunteer claims and coordinate assistance.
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
          <section className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold">Volunteer claims</h2>
              <p className="mt-1 text-sm text-slate-400">
                Volunteers who have requested to take an approved task.
              </p>
            </div>

            {pendingClaims.length === 0 ? (
              <EmptyState message="No volunteer claims are awaiting your approval." />
            ) : (
              pendingClaims.map((item) => {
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
                        <p className="mt-1 text-sm text-slate-400">
                          {request.area}
                        </p>
                      </div>
                      <StatusBadge status={assignment.status} />
                    </div>

                    <div className="mt-4 space-y-1 text-sm text-slate-400">
                      <p>Volunteer ID: {assignment.volunteerId}</p>
                      <p>Request ID: {request.id}</p>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-3">
                      <button
                        disabled={busyId === key}
                        onClick={() => void handleClaim(item, "approve")}
                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-medium hover:bg-emerald-400 disabled:opacity-50"
                      >
                        <Check size={16} /> Approve
                      </button>
                      <button
                        disabled={busyId === key}
                        onClick={() => void handleClaim(item, "reject")}
                        className="inline-flex items-center gap-2 rounded-xl border border-rose-400/20 px-4 py-2 text-sm text-rose-300 hover:bg-rose-400/10 disabled:opacity-50"
                      >
                        <X size={16} /> Reject
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </section>

          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <div className="mb-5">
              <h2 className="flex items-center gap-2 text-xl font-semibold">
                <UserPlus size={20} className="text-sky-400" />
                Directly assign a volunteer
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                The volunteer must have a verified account and will need to
                accept the assignment.
              </p>
            </div>

            <form onSubmit={handleDirectAssignment} className="space-y-4">
              <label className="block space-y-2 text-sm">
                <span className="text-slate-300">Approved assistance request</span>
                <select
                  value={requestId}
                  onChange={(event) => setRequestId(event.target.value)}
                  required
                  className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none focus:border-sky-400"
                >
                  <option value="">Select an approved request</option>
                  {availableForDirectAssignment.map((request) => (
                    <option key={request.id} value={request.id}>
                      {request.taskType} — {request.area}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-2 text-sm">
                <span className="text-slate-300">Verified volunteer profile UUID</span>
                <input
                  value={volunteerId}
                  onChange={(event) => setVolunteerId(event.target.value)}
                  placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                  required
                  className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none focus:border-sky-400"
                />
              </label>

              <button
                type="submit"
                disabled={busyId === "direct"}
                className="rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold hover:bg-sky-400 disabled:opacity-50"
              >
                Create assignment
              </button>
            </form>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-semibold">Assignment history</h2>
            {assignments.length === 0 ? (
              <EmptyState message="Assignments for your connected elderly users will appear here." />
            ) : (
              assignments.map(({ assignment, request }) => (
                <article
                  key={`${assignment.requestId}:${assignment.volunteerId}`}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5"
                >
                  <div>
                    <p className="font-medium">{request.taskType}</p>
                    <p className="mt-1 text-sm text-slate-400">
                      {request.area}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Volunteer: {assignment.volunteerId}
                    </p>
                  </div>
                  <StatusBadge status={assignment.status} />
                </article>
              ))
            )}
          </section>
        </>
      )}
    </main>
  );
}
