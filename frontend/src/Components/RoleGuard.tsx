
import { Navigate, Outlet } from "react-router-dom";

import { useAppSelector } from "../hooks/hooks";
import type { UserRole } from "./Auth/auth.types";

interface RoleGuardProps {
  allowedRoles: UserRole[];
}

const RoleGuard = ({ allowedRoles }: RoleGuardProps) => {
  const { isAuthenticated, isInitialized, profile } = useAppSelector(
    (state) => state.auth
  );

  if (!isInitialized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-slate-600 border-t-blue-500" />

          <p className="text-sm text-slate-400">
            Checking permissions...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !profile) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(profile.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default RoleGuard;
