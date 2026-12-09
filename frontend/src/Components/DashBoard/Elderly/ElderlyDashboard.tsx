
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ClipboardList,
  Clock3,
  CheckCircle2,
  Plus,
  Users,
  RefreshCw,
} from "lucide-react";

import { useAppSelector } from "../../../hooks/hooks";
import RequestCard from "./RequestCard";
import {
  requestApi,
  type AssistanceRequest,
} from "./request.api";

const ElderlyDashboard = () => {
  const profile = useAppSelector((state) => state.auth.profile);

  const [requests, setRequests] = useState<AssistanceRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadRequests = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await requestApi.getMyRequests();
      setRequests(result);
    } catch (err) {
      console.error("Unable to load assistance requests:", err);
      setError("Unable to load your requests. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  const totalRequests = requests.length;

  const pendingRequests = requests.filter(
    (request) => request.status === "pending"
  ).length;

  const completedRequests = requests.filter(
    (request) => request.status === "completed"
  ).length;

  const recentRequests = [...requests]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  const stats = [
    {
      title: "Total Requests",
      value: totalRequests,
      description: "Your assistance requests",
      icon: ClipboardList,
    },
    {
      title: "Pending Requests",
      value: pendingRequests,
      description: "Waiting for caregiver approval",
      icon: Clock3,
    },
    {
      title: "Completed Requests",
      value: completedRequests,
      description: "Successfully completed",
      icon: CheckCircle2,
    },
  ];

  return (
    <main className="space-y-8 p-6 text-white md:p-8">
      {/* Welcome section */}
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="mb-3 text-sm font-medium text-blue-400">
            Your personal assistance space
          </p>

          <h1 className="text-3xl font-bold">
            Welcome, {profile?.name?.split(" ")[0] || "there"}!
          </h1>

          <p className="mt-2 text-slate-400">
            We're here to make everyday life a little easier.
          </p>
        </div>

        <Link
          to="/elderly/requests/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-medium transition hover:bg-blue-500"
        >
          <Plus size={19} />
          Request Assistance
        </Link>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <article
              key={stat.title}
              className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-400">
                  {stat.title}
                </p>

                <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
                  <Icon size={21} />
                </div>
              </div>

              <p className="mt-6 text-3xl font-bold">
                {isLoading ? "—" : stat.value}
              </p>

              <p className="mt-2 text-sm text-slate-500">
                {stat.description}
              </p>
            </article>
          );
        })}
      </section>

      {/* Quick Actions */}
      <section>
        <h2 className="mb-4 text-lg font-semibold">
          Quick Actions
        </h2>

        <div className="grid gap-4 md:grid-cols-2">
          <Link
            to="/elderly/requests/new"
            className="group flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-5 transition hover:border-blue-500/50"
          >
            <div className="flex items-center gap-4">
              <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
                <Plus size={23} />
              </div>

              <div>
                <h3 className="font-semibold">
                  Request Assistance
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Get help with everyday tasks.
                </p>
              </div>
            </div>

            <ArrowRight className="text-slate-500 transition group-hover:translate-x-1 group-hover:text-blue-400" />
          </Link>

          <Link
            to="/elderly/caregivers"
            className="group flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-5 transition hover:border-purple-500/50"
          >
            <div className="flex items-center gap-4">
              <div className="rounded-xl bg-purple-500/10 p-3 text-purple-400">
                <Users size={23} />
              </div>

              <div>
                <h3 className="font-semibold">
                  My Caregivers
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Manage your care connections.
                </p>
              </div>
            </div>

            <ArrowRight className="text-slate-500 transition group-hover:translate-x-1 group-hover:text-purple-400" />
          </Link>
        </div>
      </section>

      {/* Recent Requests */}
      <section>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">
              Recent Requests
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Keep track of your assistance requests.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadRequests()}
            disabled={isLoading}
            className="inline-flex items-center gap-2 text-sm text-blue-400 transition hover:text-blue-300 disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={isLoading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {error ? (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-8 text-center">
            <p className="text-sm text-red-400">{error}</p>

            <button
              type="button"
              onClick={() => void loadRequests()}
              className="mt-4 text-sm font-medium text-blue-400 hover:text-blue-300"
            >
              Try again
            </button>
          </div>
        ) : isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-28 animate-pulse rounded-xl border border-slate-800 bg-slate-900/60"
              />
            ))}
          </div>
        ) : recentRequests.length > 0 ? (
          <div className="space-y-3">
            {recentRequests.map((request) => (
              <RequestCard
                key={request.id}
                request={request}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 px-6 py-14 text-center">
            <ClipboardList
              size={34}
              className="mx-auto text-slate-500"
            />

            <h3 className="mt-4 font-semibold">
              No requests yet
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Your assistance requests will appear here.
            </p>

            <Link
              to="/elderly/requests/new"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium transition hover:bg-blue-500"
            >
              <Plus size={16} />
              Create your first request
            </Link>
          </div>
        )}
      </section>
    </main>
  );
};

export default ElderlyDashboard;
