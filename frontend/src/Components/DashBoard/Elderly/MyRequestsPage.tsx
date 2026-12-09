
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  RefreshCw,
  ClipboardList,
  AlertCircle,
} from "lucide-react";

import RequestCard from "./RequestCard";
import RequestFilters, {
  type RequestFilter,
} from "./RequestFilters";

import {
  requestApi,
  type AssistanceRequest,
  type RequestStatus,
} from "./request.api";

const MyRequestsPage = () => {
  const [requests, setRequests] = useState<AssistanceRequest[]>([]);
  const [activeFilter, setActiveFilter] =
    useState<RequestFilter>("all");
  const [search, setSearch] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isCancelling, setIsCancelling] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadRequests = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await requestApi.getMyRequests();
      setRequests(result);
    } catch (err) {
      console.error("Failed to load requests:", err);
      setError("Unable to load your requests. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  const counts = useMemo(() => {
    const result: Record<RequestFilter, number> = {
      all: requests.length,
      pending: 0,
      approved: 0,
      completed: 0,
      cancelled: 0,
    };

    requests.forEach((request) => {
      result[request.status] += 1;
    });

    return result;
  }, [requests]);

  const filteredRequests = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return [...requests]
      .filter((request) => {
        const matchesStatus =
          activeFilter === "all" ||
          request.status === activeFilter;

        const matchesSearch =
          !normalizedSearch ||
          request.taskType.toLowerCase().includes(normalizedSearch) ||
          request.area.toLowerCase().includes(normalizedSearch);

        return matchesStatus && matchesSearch;
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      );
  }, [requests, activeFilter, search]);

  const handleCancel = async (requestId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this assistance request?"
    );

    if (!confirmed) return;

    setIsCancelling(requestId);
    setError(null);
    setSuccessMessage(null);

    try {
      await requestApi.cancelRequest(requestId);

      setRequests((current) =>
        current.map((request) =>
          request.id === requestId
            ? { ...request, status: "cancelled" as RequestStatus }
            : request
        )
      );

      setSuccessMessage("Your request was cancelled successfully.");
    } catch (err) {
      console.error("Failed to cancel request:", err);
      setError("Unable to cancel this request. Please try again.");
    } finally {
      setIsCancelling(null);
    }
  };

  return (
    <main className="min-h-full space-y-8 p-6 text-white md:p-8">
      {/* Page header */}
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <Link
            to="/elderly/dashboard"
            className="mb-5 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>

          <h1 className="text-3xl font-bold">
            My Requests
          </h1>

          <p className="mt-2 text-slate-400">
            Track and manage your assistance requests.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => void loadRequests()}
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm font-medium text-slate-300 transition hover:border-slate-700 hover:text-white disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={isLoading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <Link
            to="/elderly/requests/new"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold transition hover:bg-blue-500"
          >
            <Plus size={18} />
            New Request
          </Link>
        </div>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Total", value: counts.all },
          { label: "Pending", value: counts.pending },
          { label: "Approved", value: counts.approved },
          { label: "Completed", value: counts.completed },
        ].map((item) => (
          <article
            key={item.label}
            className="rounded-xl border border-slate-800 bg-slate-900/60 p-5"
          >
            <p className="text-sm text-slate-400">{item.label}</p>
            <p className="mt-3 text-2xl font-bold">
              {isLoading ? "—" : item.value}
            </p>
          </article>
        ))}
      </section>

      {/* Notifications */}
      {successMessage && (
        <div
          role="status"
          className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-400"
        >
          {successMessage}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4"
        >
          <div className="flex items-center gap-2 text-sm text-red-400">
            <AlertCircle size={18} />
            {error}
          </div>

          <button
            type="button"
            onClick={() => void loadRequests()}
            className="text-sm font-medium text-white hover:text-red-300"
          >
            Retry
          </button>
        </div>
      )}

      {/* Filters and list */}
      <section className="space-y-6">
        <div>
          <h2 className="mb-2 text-lg font-semibold">
            All Assistance Requests
          </h2>

          <p className="mb-5 text-sm text-slate-500">
            Find a request or filter it by its current status.
          </p>

          <RequestFilters
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
            search={search}
            onSearchChange={setSearch}
            counts={counts}
          />
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-32 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/60"
              />
            ))}
          </div>
        ) : !error && filteredRequests.length > 0 ? (
          <div className="space-y-4">
            {filteredRequests.map((request) => (
              <RequestCard
                key={request.id}
                request={request}
                onCancel={handleCancel}
                isCancelling={isCancelling === request.id}
              />
            ))}
          </div>
        ) : !error ? (
          <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 px-6 py-16 text-center">
            <ClipboardList
              size={38}
              className="mx-auto text-slate-500"
            />

            <h3 className="mt-4 text-lg font-semibold">
              {search || activeFilter !== "all"
                ? "No matching requests"
                : "No requests yet"}
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              {search || activeFilter !== "all"
                ? "Try changing your search or selected filter."
                : "Your assistance requests will appear here once created."}
            </p>

            {search || activeFilter !== "all" ? (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setActiveFilter("all");
                }}
                className="mt-5 text-sm font-medium text-blue-400 hover:text-blue-300"
              >
                Clear filters
              </button>
            ) : (
              <Link
                to="/elderly/requests/new"
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium transition hover:bg-blue-500"
              >
                <Plus size={16} />
                Create Request
              </Link>
            )}
          </div>
        ) : null}
      </section>
    </main>
  );
};

export default MyRequestsPage;
