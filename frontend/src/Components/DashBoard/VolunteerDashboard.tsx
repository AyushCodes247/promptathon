
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ClipboardList,
  HeartHandshake,
  ShieldCheck,
} from "lucide-react";
import { useAppSelector } from "../../hooks/hooks";

export default function VolunteerDashboard() {
  const profile = useAppSelector((state) => state.auth.profile);

  const cards = [
    {
      title: "Find assistance requests",
      description: "Explore approved requests that need volunteer support.",
      to: "/volunteer/available",
      icon: ClipboardList,
    },
    {
      title: "My assignments",
      description: "Respond to invitations and manage your active assignments.",
      to: "/volunteer/assignments",
      icon: HeartHandshake,
    },
  ];

  return (
    <main className="space-y-8 text-white">
      <section>
        <p className="text-sm text-sky-400">Volunteer dashboard</p>
        <h1 className="mt-2 text-3xl font-semibold">
          Welcome, {profile?.name || "Volunteer"}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
          Find opportunities to help people in your community and keep your
          assistance commitments organized.
        </p>
      </section>

      <section className="rounded-2xl border border-emerald-400/20 bg-gradient-to-br from-emerald-500/10 to-transparent p-6">
        <div className="flex items-center gap-3">
          <ShieldCheck className="text-emerald-300" size={24} />
          <p className="font-medium text-emerald-200">
            Volunteer account status
          </p>
        </div>
        <p className="mt-3 text-sm text-slate-400">
          {profile?.verified
            ? "Your account is verified. You can browse and claim available requests."
            : "Your account is not verified yet. Request claiming and assignment acceptance require a verified account."}
        </p>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        {cards.map(({ title, description, to, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="group rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition hover:-translate-y-1 hover:border-sky-400/30 hover:bg-white/[0.05]"
          >
            <div className="mb-5 inline-flex rounded-xl bg-sky-400/10 p-3 text-sky-300">
              <Icon size={22} />
            </div>
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              {description}
            </p>
            <span className="mt-5 inline-flex items-center gap-2 text-sm text-sky-300">
              Open section
              <ArrowRight
                size={16}
                className="transition group-hover:translate-x-1"
              />
            </span>
          </Link>
        ))}
      </section>
    </main>
  );
}
