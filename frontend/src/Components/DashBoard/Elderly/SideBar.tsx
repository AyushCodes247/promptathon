import {
  LayoutDashboard,
  ClipboardList,
  Users,
  UserRound,
  Settings,
  LogOut,
  HeartHandshake,
} from "lucide-react";

import { NavLink } from "react-router-dom";
import { useAppDispatch } from "../../../hooks/hooks";
import { logoutUser } from "../../Auth/auth.slice";

const navigation = [
  {
    label: "Overview",
    path: "/elderly/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "My Requests",
    path: "/elderly/requests",
    icon: ClipboardList,
  },
  {
    label: "Caregivers",
    path: "/elderly/caregivers",
    icon: Users,
  },
  {
    label: "My Profile",
    path: "/elderly/profile",
    icon: UserRound,
  },
  {
    label: "Settings",
    path: "/elderly/settings",
    icon: Settings,
  },
];

const Sidebar = () => {
  const dispatch = useAppDispatch();

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-white/10 bg-slate-950 p-5">
      <div className="mb-10 flex items-center gap-3 px-2">
        <div className="rounded-xl bg-blue-500 p-2">
          <HeartHandshake className="h-6 w-6 text-white" />
        </div>

        <div>
          <h1 className="font-semibold text-white">CareConnect</h1>
          <p className="text-xs text-slate-500">Elderly Assistance</p>
        </div>
      </div>

      <p className="mb-4 px-3 text-xs font-medium uppercase tracking-wider text-slate-500">
        Menu
      </p>

      <nav className="flex-1 space-y-2">
        {navigation.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/elderly/dashboard"}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                isActive
                  ? "bg-blue-500/15 text-blue-400"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`
            }
          >
            <Icon className="h-5 w-5" />
            {label}
          </NavLink>
        ))}
      </nav>

      <button
        onClick={() => dispatch(logoutUser())}
        className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-400 transition hover:bg-red-500/10"
      >
        <LogOut className="h-5 w-5" />
        Logout
      </button>
    </aside>
  );
};

export default Sidebar;