import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute } from "./ProtectedRoute";
import { RoleGuard } from "./RoleGuard";
import { useAuth } from "../providers/AuthProvider";
import { LoginPage } from "../pages/auth/LoginPage";
import { DashboardPage } from "../pages/dashboard/DashboardPage";
import { EventsPage } from "../pages/events/EventsPage";
import { EventFormPage } from "../pages/events/EventFormPage";
import { EventDetailPage } from "../pages/events/EventDetailPage";
import { ParticipantsPage } from "../pages/participants/ParticipantsPage";
import { ParticipantFormPage } from "../pages/participants/ParticipantFormPage";
import { ParticipantDetailPage } from "../pages/participants/ParticipantDetailPage";
import { ScanPage } from "../pages/attendance/ScanPage";
import { AttendancePage } from "../pages/attendance/AttendancePage";
import { UsersPage } from "../pages/users/UsersPage";
import NotFoundPage from "../pages/NotFoundPage";
import { PublicRegisterPage } from "../pages/public/PublicRegisterPage";



function PublicRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return null;
  if (user) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            <PublicRoute>
              <LoginPage />
            </PublicRoute>
          }
        />
        <Route path="/register/:slug" element={<PublicRegisterPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <RoleGuard roles={["SUPER_ADMIN", "ADMIN"]}>
                <DashboardPage />
              </RoleGuard>
            </ProtectedRoute>
          }
        />

        <Route
          path="/events"
          element={
            <ProtectedRoute>
              <RoleGuard roles={["SUPER_ADMIN", "ADMIN"]}>
                <EventsPage />
              </RoleGuard>
            </ProtectedRoute>
          }
        />
        <Route
          path="/events/new"
          element={
            <ProtectedRoute>
              <RoleGuard roles={["SUPER_ADMIN", "ADMIN"]}>
                <EventFormPage />
              </RoleGuard>
            </ProtectedRoute>
          }
        />
        <Route
          path="/events/:id"
          element={
            <ProtectedRoute>
              <RoleGuard roles={["SUPER_ADMIN", "ADMIN"]}>
                <EventDetailPage />
              </RoleGuard>
            </ProtectedRoute>
          }
        />
        <Route
          path="/events/:id/edit"
          element={
            <ProtectedRoute>
              <RoleGuard roles={["SUPER_ADMIN", "ADMIN"]}>
                <EventFormPage />
              </RoleGuard>
            </ProtectedRoute>
          }
        />

        <Route
          path="/participants"
          element={
            <ProtectedRoute>
              <RoleGuard roles={["SUPER_ADMIN", "ADMIN"]}>
                <ParticipantsPage />
              </RoleGuard>
            </ProtectedRoute>
          }
        />
        <Route
          path="/participants/new"
          element={
            <ProtectedRoute>
              <RoleGuard roles={["SUPER_ADMIN", "ADMIN"]}>
                <ParticipantFormPage />
              </RoleGuard>
            </ProtectedRoute>
          }
        />
        <Route
          path="/participants/:id"
          element={
            <ProtectedRoute>
              <RoleGuard roles={["SUPER_ADMIN", "ADMIN"]}>
                <ParticipantDetailPage />
              </RoleGuard>
            </ProtectedRoute>
          }
        />
        <Route
          path="/participants/:id/edit"
          element={
            <ProtectedRoute>
              <RoleGuard roles={["SUPER_ADMIN", "ADMIN"]}>
                <ParticipantFormPage />
              </RoleGuard>
            </ProtectedRoute>
          }
        />

        <Route
          path="/attendance/scan"
          element={
            <ProtectedRoute>
              <ScanPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/attendance"
          element={
            <ProtectedRoute>
              <RoleGuard roles={["SUPER_ADMIN", "ADMIN"]}>
                <AttendancePage />
              </RoleGuard>
            </ProtectedRoute>
          }
        />

        <Route
          path="/users"
          element={
            <ProtectedRoute>
              <RoleGuard roles={["SUPER_ADMIN"]}>
                <UsersPage />
              </RoleGuard>
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
