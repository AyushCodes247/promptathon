
import { useCallback, useEffect, useState } from "react";
import { Check, RefreshCw, Trash2, Users } from "lucide-react";
import { useAppSelector } from "../../hooks/hooks";
import { platformApi, type CareLink } from "../Shared/platform.api";
import { getErrorMessage } from "../Shared/platform.utils";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "../Shared/WorkspaceState";

export default function CaregiverConnectionsPage() {
  const profile = useAppSelector((state) => state.auth.profile);
  const [links, setLinks] = useState<CareLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");

  const loadLinks = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setLinks(await platformApi.getCareLinks());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadLinks();
  }, [loadLinks]);

  const approve = async (elderId: string) => {
    setBusyId(elderId);
    setError("");
    try {
      await platformApi.approveCareLink(elderId);
      await loadLinks();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId("");
    }
  };

  const remove = async (elderId: string) => {
    if (!window.confirm("Remove this care connection?")) return;

    setBusyId(elderId);
    setError("");
    try {
      await platformApi.removeCareLink(elderId);
      setLinks((current) =>
        current.filter((link) => link.elderId !== elderId),
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId("");
    }
  };

  const incoming = links.filter(
    (link) => link.caregiverId === profile?.publicId && !link.approved,
  );
  const connected = links.filter(
    (link) => link.caregiverId === profile?.publicId && link.approved,
  );

  return (
    <main className="space-y-8 text-white">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-400">Caregiver workspace</p>
          <h1 className="mt-1 text-3xl font-semibold">Care connections</h1>
          <p className="mt-2 text-sm text-slate-400">
            Review connection requests and manage the elderly people you support.
          </p>
        </div>
        <button
          onClick={() => void loadLinks()}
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
          <section className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <Users className="mb-3 text-sky-400" />
              <p className="text-3xl font-semibold">{connected.length}</p>
              <p className="mt-1 text-sm text-slate-400">Active connections</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <Users className="mb-3 text-amber-300" />
              <p className="text-3xl font-semibold">{incoming.length}</p>
              <p className="mt-1 text-sm text-slate-400">Pending approvals</p>
            </div>
          </section>

          <section className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold">Pending requests</h2>
              <p className="mt-1 text-sm text-slate-400">
                Approve requests initiated by elderly users.
              </p>
            </div>
            {incoming.length === 0 ? (
              <EmptyState message="There are no pending connection requests." />
            ) : (
              incoming.map((link) => (
                <article
                  key={link.elderId}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5"
                >
                  <div>
                    <p className="font-medium">Elderly profile</p>
                    <p className="mt-1 break-all text-sm text-slate-400">
                      {link.elderId}
                    </p>
                    <p className="mt-2 text-xs text-slate-500">
                      Requested {new Date(link.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    disabled={busyId === link.elderId}
                    onClick={() => void approve(link.elderId)}
                    className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-4 py-2 text-sm font-medium text-white hover:bg-sky-400 disabled:opacity-50"
                  >
                    <Check size={16} /> Approve
                  </button>
                </article>
              ))
            )}
          </section>

          <section className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold">Connected elderly</h2>
              <p className="mt-1 text-sm text-slate-400">
                Approved care relationships.
              </p>
            </div>
            {connected.length === 0 ? (
              <EmptyState message="No approved care connections yet." />
            ) : (
              connected.map((link) => (
                <article
                  key={link.elderId}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5"
                >
                  <div>
                    <p className="font-medium">Elderly profile</p>
                    <p className="mt-1 break-all text-sm text-slate-400">
                      {link.elderId}
                    </p>
                  </div>
                  <button
                    disabled={busyId === link.elderId}
                    onClick={() => void remove(link.elderId)}
                    className="inline-flex items-center gap-2 rounded-xl border border-rose-400/20 px-4 py-2 text-sm text-rose-300 hover:bg-rose-400/10 disabled:opacity-50"
                  >
                    <Trash2 size={16} /> Remove
                  </button>
                </article>
              ))
            )}
          </section>
        </>
      )}
    </main>
  );
}
