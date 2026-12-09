import { useEffect, useRef } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

// Public
import HomePage from "./Components/HomePage";

// Authentication
import LoginPage from "./Components/Auth/pages/LoginPage";
import RegisterPage from "./Components/Auth/pages/RegisterPage";
import ProtectedRoute from "./Components/ProtectedRoute";
import RoleGuard from "./Components/RoleGuard";

// Elderly
import ElderlyLayout from "./Components/DashBoard/Elderly/ElderlyLayout";
import ElderlyDashboard from "./Components/DashBoard/Elderly/ElderlyDashboard";
import CreateRequestPage from "./Components/DashBoard/Elderly/CreateRequestPage";
import MyRequestsPage from "./Components/DashBoard/Elderly/MyRequestsPage";

// Caregiver
import WorkspaceLayout from "./Components/Shared/WorkspaceLayout";
import CaregiverDashboard from "./Components/DashBoard/CareGiver/CaregiverDashboard";
import CaregiverConnectionsPage from "./Components/DashBoard/CaregiverConnectionsPage";
import CaregiverRequestsPage from "./Components/CaregiverRequestsPage";
import CaregiverAssignmentsPage from "./Components/CaregiverAssignmentsPage";

// Volunteer
import VolunteerDashboard from "./Components/DashBoard/VolunteerDashboard";
import VolunteerAvailablePage from "./Components/VolunteerAvailablePage";
import VolunteerAssignmentsPage from "./Components/VolunteerAssignmentsPage";

// Care links
import CaregiversPage from "./Components/DashBoard/CareLink/CaregiversPage";
import ConnectCaregiverPage from "./Components/DashBoard/CareLink/ConnectCaregiverPage";

// Shared pages
import ProfilePage from "./Components/ProfilePage";
import SettingsPage from "./Components/SettingsPage";

// Redux
import { useAppDispatch, useAppSelector } from "./hooks/hooks";
import { restoreSession } from "./Components/Auth/auth.slice";

const DashboardRedirect = () => {
  const profile = useAppSelector((state) => state.auth.profile);

  if (!profile) {
    return <Navigate to="/login" replace />;
  }

  switch (profile.role) {
    case "elderly":
      return <Navigate to="/elderly/dashboard" replace />;

    case "caregiver":
      return <Navigate to="/caregiver/dashboard" replace />;

    case "volunteer":
      return <Navigate to="/volunteer/dashboard" replace />;

    default:
      return <Navigate to="/login" replace />;
  }
};

const App = () => {
  const dispatch = useAppDispatch();

  const isInitialized = useAppSelector((state) => state.auth.isInitialized);

  const restoreStarted = useRef(false);

  useEffect(() => {
    if (!restoreStarted.current) {
      restoreStarted.current = true;
      void dispatch(restoreSession());
    }
  }, [dispatch]);

  if (!isInitialized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-slate-700 border-t-blue-500" />
          <p className="text-sm text-slate-400">Restoring your session...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Protected routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardRedirect />} />

        {/* ELDERLY ROUTES */}
        <Route element={<RoleGuard allowedRoles={["elderly"]} />}>
          <Route path="/elderly" element={<ElderlyLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />

            <Route path="dashboard" element={<ElderlyDashboard />} />
            <Route path="requests" element={<MyRequestsPage />} />
            <Route path="requests/new" element={<CreateRequestPage />} />
            <Route path="caregivers" element={<CaregiversPage />} />
            <Route
              path="caregivers/connect"
              element={<ConnectCaregiverPage />}
            />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Route>

        {/* CAREGIVER ROUTES */}
        <Route element={<RoleGuard allowedRoles={["caregiver"]} />}>
          <Route
            path="/caregiver"
            element={<WorkspaceLayout role="caregiver" />}
          >
            <Route index element={<Navigate to="dashboard" replace />} />

            <Route path="dashboard" element={<CaregiverDashboard />} />
            <Route path="connections" element={<CaregiverConnectionsPage />} />
            <Route path="requests" element={<CaregiverRequestsPage />} />
            <Route path="assignments" element={<CaregiverAssignmentsPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Route>

        {/* VOLUNTEER ROUTES */}
        <Route element={<RoleGuard allowedRoles={["volunteer"]} />}>
          <Route
            path="/volunteer"
            element={<WorkspaceLayout role="volunteer" />}
          >
            <Route index element={<Navigate to="dashboard" replace />} />

            <Route path="dashboard" element={<VolunteerDashboard />} />
            <Route path="available" element={<VolunteerAvailablePage />} />
            <Route path="assignments" element={<VolunteerAssignmentsPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default App;
