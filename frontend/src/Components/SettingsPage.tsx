import {
  Settings,
  UserRound,
  Mail,
  ShieldCheck,
  ShieldAlert,
  Bell,
  LockKeyhole,
  CalendarDays,
  ChevronRight,
} from "lucide-react";

import { Link } from "react-router-dom";
import { useAppSelector } from "../hooks/hooks";

const SettingsPage = () => {
  const profile = useAppSelector((state) => state.auth.profile);

  if (!profile) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        Account information unavailable.
      </main>
    );
  }

  const roleLabel =
    profile.role.charAt(0).toUpperCase() + profile.role.slice(1);

  const createdAt = new Date(profile.createdAt);

  const memberSince = Number.isNaN(createdAt.getTime())
    ? "Not available"
    : createdAt.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-8 text-white md:px-10">
      <div className="mx-auto max-w-5xl space-y-8">
        {/* Header */}
        <header>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
            <Settings size={25} />
          </div>

          <h1 className="mt-5 text-3xl font-bold">Settings</h1>

          <p className="mt-2 text-slate-400">
            Manage your account information, privacy, and security.
          </p>
        </header>

        {/* Account information */}
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold">Account Information</h2>
            <p className="mt-1 text-sm text-slate-400">
              Your registered account details.
            </p>
          </div>

          <div className="divide-y divide-slate-800 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60">
            <div className="flex items-center gap-4 p-5">
              <UserRound className="text-blue-400" size={21} />
              <div className="min-w-0 flex-1">
                <p className="text-sm text-slate-400">Full name</p>
                <p className="mt-1 font-medium">{profile.name}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-5">
              <Mail className="text-blue-400" size={21} />
              <div className="min-w-0 flex-1">
                <p className="text-sm text-slate-400">Email address</p>
                <p className="mt-1 break-all font-medium">{profile.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-5">
              <ShieldCheck className="text-blue-400" size={21} />
              <div className="min-w-0 flex-1">
                <p className="text-sm text-slate-400">Account role</p>
                <p className="mt-1 font-medium">{roleLabel}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-5">
              <CalendarDays className="text-blue-400" size={21} />
              <div className="min-w-0 flex-1">
                <p className="text-sm text-slate-400">Member since</p>
                <p className="mt-1 font-medium">{memberSince}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-5">
              {profile.verified ? (
                <ShieldCheck className="text-emerald-400" size={21} />
              ) : (
                <ShieldAlert className="text-amber-400" size={21} />
              )}

              <div className="min-w-0 flex-1">
                <p className="text-sm text-slate-400">Verification status</p>
                <p
                  className={`mt-1 font-medium ${
                    profile.verified ? "text-emerald-400" : "text-amber-400"
                  }`}
                >
                  {profile.verified ? "Verified" : "Not verified"}
                </p>
              </div>
            </div>
          </div>

          <Link
            to={`/${profile.role}/profile`}
            className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 p-4 transition hover:border-blue-500/40"
          >
            <span className="text-sm font-medium">View complete profile</span>
            <ChevronRight size={19} className="text-slate-400" />
          </Link>
        </section>

        {/* Privacy */}
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold">Privacy and Security</h2>
            <p className="mt-1 text-sm text-slate-400">
              Information about protecting your account.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <div className="flex items-start gap-4">
              <LockKeyhole className="mt-1 text-blue-400" size={22} />

              <div>
                <h3 className="font-semibold">Account Security</h3>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Your account uses authenticated sessions. Never share your
                  password or account credentials with other users.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <div className="flex items-start gap-4">
              <ShieldCheck className="mt-1 text-emerald-400" size={22} />

              <div>
                <h3 className="font-semibold">Private Information</h3>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Your private address is intended only for authorized care
                  coordination. Share personal information only with trusted
                  connections.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Notifications */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="flex items-start gap-4">
            <Bell className="mt-1 text-blue-400" size={22} />

            <div>
              <h2 className="font-semibold">Notifications</h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Notification preferences are not configurable yet. Notification
                management can be added when the notification service is
                integrated.
              </p>
            </div>
          </div>
        </section>

        {/* Footer */}
        <p className="text-center text-xs text-slate-600">
          CareConnect · Elderly Assistance Platform
        </p>
      </div>
    </main>
  );
};

export default SettingsPage;
