
import { useCallback, useEffect, useState } from "react";
import { MapPin, RefreshCw, Send } from "lucide-react";
import {
  platformApi,
  type AvailableRequest,
} from "./Shared/platform.api";
import { formatDate, getErrorMessage } from "./Shared/platform.utils";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "./Shared/WorkspaceState";

export default function VolunteerAvailablePage() {
  const [requests, setRequests] = useState<AvailableRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setRequests(await platformApi.getAvailableRequests());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const claim = async (requestId: string) => {
    setBusyId(requestId);
    setError("");
    setMessage("");

    try {
      await platformApi.claimRequest(requestId);
      setRequests((current) =>
        current.filter((request) => request.id !== requestId),
      );
      setMessage("Request claimed. It is now awaiting caregiver approval.");
    } catch (err) {
      setError(getErrorMessage(err));
      await load();
    } finally {
      setBusyId("");
    }
  };

  return (
    <main className="space-y-7 text-white">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-400">Volunteer workspace</p>
          <h1 className="mt-1 text-3xl font-semibold">Available requests</h1>
          <p className="mt-2 text-sm text-slate-400">
            Find approved assistance requests in your community.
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
      ) : requests.length === 0 ? (
        <EmptyState message="There are no available requests right now. Check back later." />
      ) : (
        <section className="grid gap-4 lg:grid-cols-2">
          {requests.map((request) => (
            <article
              key={request.id}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-sky-400">
                    Assistance request
                  </p>
                  <h2 className="mt-2 text-xl font-semibold">
                    {request.taskType}
                  </h2>
                </div>
                <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs text-emerald-300">
                  Approved
                </span>
              </div>

              <div className="mt-5 space-y-3 text-sm text-slate-300">
                <p className="flex items-center gap-2">
                  <MapPin size={16} className="text-sky-400" />
                  {request.area}
                </p>
                <p className="text-xs text-slate-500">
                  Posted {formatDate(request.createdAt)}
                </p>
              </div>

              <p className="mt-4 rounded-xl bg-white/[0.03] p-3 text-xs text-slate-400">
                The private address is shared only through authorized
                caregiver/elderly workflows. It is not available in this
                volunteer listing.
              </p>

              <button
                disabled={busyId === request.id}
                onClick={() => void claim(request.id)}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-3 text-sm font-semibold hover:bg-sky-400 disabled:opacity-50"
              >
                <Send size={16} /> Claim request
              </button>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
