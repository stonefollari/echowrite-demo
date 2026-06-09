import { Navigate, Outlet } from "react-router-dom";
import type { User } from "../../appTypes";

export function PublicLayout({ user }: { user: User | null }) {
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
