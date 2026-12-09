import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Activity,
  ClipboardList,
  HeartHandshake,
  LayoutDashboard,
  LogOut,
  Settings,
  UserRound,
  Users,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "../../hooks/hooks";
import { logoutUser } from "../Auth/auth.slice";

type WorkspaceRole = "caregiver" | "volunteer";

const navigation = {
  caregiver: [
    { to: "/caregiver/dashboard", label: "Overview", icon: LayoutDashboard },
    { to: "/caregiver/connections", label: "Care connections", icon: Users },
    { to: "/caregiver/requests", label: "Requests", icon: ClipboardList },
    {
      to: "/caregiver/assignments",
      label: "Assignments",
      icon: HeartHandshake,
    },
    { to: "/caregiver/profile", label: "Profile", icon: UserRound },
    { to: "/caregiver/settings", label: "Settings", icon: Settings },
  ],
  volunteer: [
    { to: "/volunteer/dashboard", label: "Overview", icon: LayoutDashboard },
    {
      to: "/volunteer/available",
      label: "Available requests",
      icon: ClipboardList,
    },
    {
      to: "/volunteer/assignments",
      label: "My assignments",
      icon: HeartHandshake,
    },
    { to: "/volunteer/profile", label: "Profile", icon: UserRound },
    { to: "/volunteer/settings", label: "Settings", icon: Settings },
  ],
};

export default function WorkspaceLayout({ role }: { role: WorkspaceRole }) {
  const profile = useAppSelector((state) => state.auth.profile);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate("/login", { replace: true });
  };

  const title = role === "caregiver" ? "CareConnect" : "CareVolunteer";

  return (
    <div className="min-h-screen bg-[#080b12] text-white md:flex">
      <aside className="w-full border-b border-white/10 bg-[#0d111b] p-5 md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0 md:border-b-0 md:border-r">
        <div className="mb-7 flex items-center gap-3">
          <div className="rounded-xl bg-sky-500/15 p-2 text-sky-400">
            <Activity size={22} />
          </div>
          <div>
            <p className="font-semibold">{title}</p>
            <p className="text-xs capitalize text-slate-500">{role} portal</p>
          </div>
        </div>

        <nav className="flex gap-2 overflow-x-auto md:flex-col">
          {navigation[role].map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${
                  isActive
                    ? "bg-sky-500/15 text-sky-300"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">
              {profile?.name || "Account"}
            </p>
            <p className="text-xs capitalize text-slate-500">{role}</p>
          </div>
          <button
            onClick={() => void handleLogout()}
            title="Log out"
            className="rounded-lg p-2 text-slate-400 hover:bg-rose-400/10 hover:text-rose-300"
          >
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="border-b border-white/10 px-5 py-4 md:px-8">
          <p className="text-sm text-slate-400">
            Welcome back,{" "}
            <span className="font-medium text-white">
              {profile?.name || "there"}
            </span>
          </p>
        </header>
        <main className="mx-auto max-w-7xl p-5 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
