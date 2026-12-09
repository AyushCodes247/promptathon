import { Bell } from "lucide-react";
import { useAppSelector } from "../../../hooks/hooks";

const Header = () => {
  const { profile } = useAppSelector((state) => state.auth);

  return (
    <header className="flex h-20 items-center justify-between border-b border-white/10 px-5 sm:px-8">
      <div>
        <h2 className="text-lg font-semibold text-white">Dashboard</h2>
        <p className="text-sm text-slate-500">
          Manage your assistance and connections.
        </p>
      </div>

      <div className="flex items-center gap-5">
        <button
          type="button"
          aria-label="Notifications"
          className="rounded-xl border border-white/10 p-2.5 text-slate-400 hover:bg-white/5"
        >
          <Bell className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-500/20 font-semibold text-blue-400">
            {profile?.name?.charAt(0).toUpperCase() || "U"}
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-medium text-white">
              {profile?.name || "User"}
            </p>
            <p className="text-xs capitalize text-slate-500">
              {profile?.role || "Elderly"}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
