
import {
  UserRound,
  Mail,
  ShieldCheck,
  ShieldAlert,
  CalendarDays,
  Fingerprint,
  ArrowLeft,
  Copy,
  Check,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import { useAppSelector } from "../hooks/hooks";

const ProfilePage = () => {
  const profile = useAppSelector((state) => state.auth.profile);
  const [copied, setCopied] = useState(false);

  if (!profile) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-slate-950 text-white">
        <p className="text-slate-400">Profile information unavailable.</p>
      </main>
    );
  }

  const initials = profile.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const roleLabel =
    profile.role.charAt(0).toUpperCase() + profile.role.slice(1);

  const createdAt = new Date(profile.createdAt);

  const formattedDate = Number.isNaN(createdAt.getTime())
    ? "Not available"
    : createdAt.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(profile.publicId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      console.error("Unable to copy profile ID.");
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-8 text-white md:px-10">
      <div className="mx-auto max-w-5xl space-y-8">
        <Link
          to={`/${profile.role}/dashboard`}
          className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <header>
          <p className="text-sm font-medium text-blue-400">
            Account Settings
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            My Profile
          </h1>
          <p className="mt-2 text-slate-400">
            View your account information and verification status.
          </p>
        </header>

        <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60">
          <div className="h-32 bg-gradient-to-r from-blue-600/30 via-indigo-500/20 to-purple-500/20" />

          <div className="px-6 pb-7">
            <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-end gap-4">
                <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-slate-900 bg-blue-600 text-3xl font-bold text-white shadow-xl">
                  {initials || <UserRound size={34} />}
                </div>

                <div className="pb-1">
                  <h2 className="text-2xl font-bold">
                    {profile.name}
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    {roleLabel} account
                  </p>
                </div>
              </div>

              <div
                className={`mb-1 inline-flex w-fit items-center gap-2 rounded-full border px-3 py-2 text-sm ${
                  profile.verified
                    ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                    : "border-amber-500/20 bg-amber-500/10 text-amber-400"
                }`}
              >
                {profile.verified ? (
                  <ShieldCheck size={17} />
                ) : (
                  <ShieldAlert size={17} />
                )}
                {profile.verified ? "Verified" : "Not verified"}
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold">Personal Information</h2>
            <p className="mt-1 text-sm text-slate-400">
              Your registered account details.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
              <div className="flex items-center gap-3 text-blue-400">
                <UserRound size={20} />
                <span className="text-sm font-medium">Full Name</span>
              </div>
              <p className="mt-4 text-lg font-semibold">
                {profile.name}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
              <div className="flex items-center gap-3 text-blue-400">
                <Mail size={20} />
                <span className="text-sm font-medium">Email Address</span>
              </div>
              <p className="mt-4 break-all text-lg font-semibold">
                {profile.email}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
              <div className="flex items-center gap-3 text-blue-400">
                <ShieldCheck size={20} />
                <span className="text-sm font-medium">Account Role</span>
              </div>
              <p className="mt-4 text-lg font-semibold">{roleLabel}</p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
              <div className="flex items-center gap-3 text-blue-400">
                <CalendarDays size={20} />
                <span className="text-sm font-medium">Member Since</span>
              </div>
              <p className="mt-4 text-lg font-semibold">{formattedDate}</p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <div className="flex items-center gap-3">
            <Fingerprint className="text-blue-400" size={22} />
            <div>
              <h2 className="font-semibold">Profile Identifier</h2>
              <p className="mt-1 text-sm text-slate-400">
                Your unique account ID.
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-950 p-4 sm:flex-row sm:items-center sm:justify-between">
            <code className="break-all text-sm text-slate-300">
              {profile.publicId}
            </code>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm transition hover:bg-slate-800"
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? "Copied" : "Copy ID"}
            </button>
          </div>

          <p className="mt-3 text-xs leading-5 text-slate-500">
            Share your profile ID only with people you intend to connect
            with through the platform.
          </p>
        </section>
      </div>
    </main>
  );
};

export default ProfilePage;
