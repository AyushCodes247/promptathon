
import { useCallback, useEffect, useState } from "react";
import { Check, MapPin, RefreshCw } from "lucide-react";
import {
  platformApi,
  type AssistanceRequest,
} from "./Shared/platform.api";
import { formatDate, getErrorMessage } from "./Shared/platform.utils";
import StatusBadge from "./Shared/StatusBadge";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "./Shared/WorkspaceState";

export default function CaregiverRequestsPage() {
  const [requests, setRequests] = useState<AssistanceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setRequests(await platformApi.getRequests());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  const approve = async (requestId: string) => {
    setBusyId(requestId);
    setError("");
    try {
      const updated = await platformApi.approveRequest(requestId);
      setRequests((current) =>
        current.map((request) =>
          request.id === requestId ? updated : request,
        ),
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId("");
    }
  };

  const pending = requests.filter((request) => request.status === "pending");
  const processed = requests.filter((request) => request.status !== "pending");

  return (
    <main className="space-y-7 text-white">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-400">Caregiver workspace</p>
          <h1 className="mt-1 text-3xl font-semibold">Assistance requests</h1>
          <p className="mt-2 text-sm text-slate-400">
            Review requests from your approved care connections.
          </p>
        </div>
        <button
          onClick={() => void loadRequests()}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm hover:bg-white/5"
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </header>

      {error && <ErrorState message={error} />}

      {loading ? (
        <LoadingState />
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-3">
            {[
              ["Total requests", requests.length],
              ["Awaiting review", pending.length],
              ["Processed", processed.length],
            ].map(([label, value]) => (
              <div
                key={label}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
              >
                <p className="text-3xl font-semibold">{value}</p>
                <p className="mt-1 text-sm text-slate-400">{label}</p>
              </div>
            ))}
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-semibold">Awaiting approval</h2>
            {pending.length === 0 ? (
              <EmptyState message="No assistance requests are waiting for approval." />
            ) : (
              pending.map((request) => (
                <article
                  key={request.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold">
                        {request.taskType}
                      </h3>
                      <p className="mt-1 text-sm text-slate-400">
                        Elderly ID: {request.elderId}
                      </p>
                    </div>
                    <StatusBadge status={request.status} />
                  </div>

                  <div className="mt-4 space-y-2 text-sm text-slate-300">
                    <p className="flex items-center gap-2">
                      <MapPin size={16} className="text-sky-400" />
                      {request.area}
                    </p>
                    <p className="text-slate-400">
                      Private address: {request.privateAddress || "Not provided"}
                    </p>
                    <p className="text-xs text-slate-500">
                      Created {formatDate(request.createdAt)}
                    </p>
                  </div>

                  <button
                    disabled={busyId === request.id}
                    onClick={() => void approve(request.id)}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-sky-500 px-4 py-2 text-sm font-medium hover:bg-sky-400 disabled:opacity-50"
                  >
                    <Check size={16} /> Approve request
                  </button>
                </article>
              ))
            )}
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-semibold">Previously processed</h2>
            {processed.length === 0 ? (
              <EmptyState message="Processed requests will appear here." />
            ) : (
              processed.map((request) => (
                <article
                  key={request.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5"
                >
                  <div>
                    <p className="font-medium">{request.taskType}</p>
                    <p className="mt-1 text-sm text-slate-400">
                      {request.area}
                    </p>
                  </div>
                  <StatusBadge status={request.status} />
                </article>
              ))
            )}
          </section>
        </>
      )}
    </main>
  );
}
