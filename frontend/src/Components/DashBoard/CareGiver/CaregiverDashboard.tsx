import { Link } from "react-router-dom";
import { ArrowRight, ClipboardList, HeartHandshake, Users } from "lucide-react";
import { useAppSelector } from "../../../hooks/hooks";

const cards = [
  {
    title: "Care connections",
    description: "Review and manage elderly-caregiver connections.",
    to: "/caregiver/connections",
    icon: Users,
  },
  {
    title: "Assistance requests",
    description: "Review and approve requests from connected elderly users.",
    to: "/caregiver/requests",
    icon: ClipboardList,
  },
  {
    title: "Volunteer assignments",
    description: "Approve claims and coordinate volunteers.",
    to: "/caregiver/assignments",
    icon: HeartHandshake,
  },
];

export default function CaregiverDashboard() {
  const profile = useAppSelector((state) => state.auth.profile);

  return (
    <main className="space-y-8 text-white">
      <section>
        <p className="text-sm text-sky-400">Caregiver dashboard</p>
        <h1 className="mt-2 text-3xl font-semibold">
          Hello, {profile?.name || "Caregiver"}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
          Coordinate assistance, support your connected elderly users and
          oversee volunteer assignments from one place.
        </p>
      </section>

      <section className="rounded-2xl border border-sky-400/20 bg-gradient-to-br from-sky-500/10 to-transparent p-6">
        <p className="text-sm text-sky-300">Your responsibility</p>
        <h2 className="mt-2 text-xl font-semibold">
          Reliable support starts with coordination.
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          Review pending requests, approve volunteer claims and keep track of
          assistance activities.
        </p>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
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
            <p className="mt-2 min-h-12 text-sm leading-6 text-slate-400">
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
