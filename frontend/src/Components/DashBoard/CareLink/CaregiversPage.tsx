import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Plus,
  RefreshCw,
  CheckCircle2,
  Clock3,
  AlertCircle,
} from "lucide-react";

import CaregiverCard from "./CaregiverCard";
import { careLinkApi, type CareLink } from "./care-link.api";

const CaregiversPage = () => {
  const [links, setLinks] = useState<CareLink[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRemoving, setIsRemoving] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadCareLinks = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await careLinkApi.getMyCareLinks();
      setLinks(result);
    } catch (err) {
      console.error("Unable to load care links:", err);
      setError("Unable to load your caregiver connections.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCareLinks();
  }, [loadCareLinks]);

  const approvedLinks = useMemo(
    () => links.filter((link) => link.approved),
    [links],
  );

  const pendingLinks = useMemo(
    () => links.filter((link) => !link.approved),
    [links],
  );

  const handleRemove = async (caregiverId: string) => {
    if (
      !window.confirm(
        "Are you sure you want to remove this caregiver connection?",
      )
    ) {
      return;
    }

    setIsRemoving(caregiverId);
    setError(null);
    setSuccess(null);

    try {
      await careLinkApi.removeCareLink(caregiverId);

      setLinks((current) =>
        current.filter((link) => link.caregiverId !== caregiverId),
      );

      setSuccess("Caregiver connection removed successfully.");
    } catch (err) {
      console.error("Unable to remove caregiver:", err);
      setError("Unable to remove this connection. Please try again.");
    } finally {
      setIsRemoving(null);
    }
  };

  return (
    <main className="space-y-8 p-6 text-white md:p-8">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold">My Caregivers</h1>
          <p className="mt-2 text-slate-400">
            Manage the people connected to your care.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => void loadCareLinks()}
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-slate-300 hover:text-white disabled:opacity-50"
          >
            <RefreshCw size={16} className={isLoading ? "animate-spin" : ""} />
            Refresh
          </button>

          <Link
            to="/elderly/caregivers/connect"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold transition hover:bg-blue-500"
          >
            <Plus size={18} />
            Connect caregiver
          </Link>
        </div>
      </section>

      {success && (
        <div
          role="status"
          className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-400"
        >
          {success}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
        >
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <article className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <Users className="text-blue-400" size={22} />
          <p className="mt-4 text-sm text-slate-400">Total connections</p>
          <p className="mt-2 text-3xl font-bold">
            {isLoading ? "—" : links.length}
          </p>
        </article>

        <article className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <CheckCircle2 className="text-emerald-400" size={22} />
          <p className="mt-4 text-sm text-slate-400">Approved</p>
          <p className="mt-2 text-3xl font-bold">
            {isLoading ? "—" : approvedLinks.length}
          </p>
        </article>

        <article className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <Clock3 className="text-amber-400" size={22} />
          <p className="mt-4 text-sm text-slate-400">Awaiting approval</p>
          <p className="mt-2 text-3xl font-bold">
            {isLoading ? "—" : pendingLinks.length}
          </p>
        </article>
      </section>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="h-40 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/60"
            />
          ))}
        </div>
      ) : (
        <>
          <section>
            <h2 className="mb-4 text-lg font-semibold">Approved Caregivers</h2>

            {approvedLinks.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {approvedLinks.map((link) => (
                  <CaregiverCard
                    key={link.caregiverId}
                    link={link}
                    onRemove={handleRemove}
                    isRemoving={isRemoving === link.caregiverId}
                  />
                ))}
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-slate-800 p-8 text-center text-sm text-slate-500">
                No approved caregiver connections yet.
              </p>
            )}
          </section>

          <section>
            <h2 className="mb-4 text-lg font-semibold">Pending Connections</h2>

            {pendingLinks.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {pendingLinks.map((link) => (
                  <CaregiverCard
                    key={link.caregiverId}
                    link={link}
                    onRemove={handleRemove}
                    isRemoving={isRemoving === link.caregiverId}
                  />
                ))}
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-slate-800 p-8 text-center text-sm text-slate-500">
                No pending caregiver connections.
              </p>
            )}
          </section>
        </>
      )}
    </main>
  );
};

export default CaregiversPage;
