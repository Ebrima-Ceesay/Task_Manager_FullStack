import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import type { UserRole } from "../types";

export function RequireAuth() {
  const { session } = useAuth();
  const location = useLocation();

  if (!session) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return <Outlet />;
}

export function RequireRole({ role }: { role: UserRole }) {
  const { session } = useAuth();
  if (!session) return <Navigate to="/login" replace />;
  // This guard is for navigation UX; the API independently enforces the same role.
  if (session.user.role !== role) {
    return <Navigate to={session.user.role === "admin" ? "/admin/users" : "/tasks"} replace />;
  }
  return <Outlet />;
}
