import { Navigate } from "react-router-dom";
import type { Role } from "../types";
import { useAuth } from "../providers/AuthProvider";

interface RoleGuardProps {
  children: React.ReactNode;
  roles: Role[];
}

export function RoleGuard({ children, roles }: RoleGuardProps) {
  const { user } = useAuth();

  if (!user || !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
