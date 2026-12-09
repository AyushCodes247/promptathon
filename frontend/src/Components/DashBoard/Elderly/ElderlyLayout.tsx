import { Outlet } from "react-router-dom";
import Sidebar from "./SideBar";
import Header from "./Header";

const ElderlyLayout = () => {
  return (
    <div className="flex min-h-screen bg-slate-950">
      <div className="hidden md:block">
        <Sidebar />
      </div>

      <main className="min-w-0 flex-1">
        <Header />

        <div className="p-5 sm:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default ElderlyLayout;
