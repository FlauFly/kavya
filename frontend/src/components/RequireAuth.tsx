import { useSession } from "../lib/auth-client";
import { Navigate, Outlet } from "react-router";
import { Loading } from "./Loading";

export function RequireAuth() {
  const { data: session, isPending } = useSession();

  if (isPending) return <Loading message="Checking session" />;
  if (!session) return <Navigate to="/auth" replace />;
  return <Outlet />;
}
