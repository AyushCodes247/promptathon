
import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAppSelector } from "../hooks/hooks";

const ProtectedRoute = () => {
  const { isAuthenticated, isInitialized } = useAppSelector(
    (state) => state.auth
  );

  const location = useLocation();

  if (!isInitialized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-slate-600 border-t-blue-500" />

          <p className="text-sm text-slate-400">
            Restoring your session...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  return <Outlet />;
};

export default ProtectedRoute;
