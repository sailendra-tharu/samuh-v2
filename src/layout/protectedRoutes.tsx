import { Navigate, Outlet } from "react-router";
import { useAuth } from "@/provider/useAuth";
import AccessDenied from "@/components/access-denied";
import { usePagePermissions } from "@/lib/usePagePermissions";
import type { PermissionModule } from "@/lib/permissions";
import type { ReactNode } from "react";

export const PrivateRoutes = () => {
  const { isAuthenticated } = useAuth();

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
};

export const PublicRoutes = () => {
  const { isAuthenticated } = useAuth();

  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <Outlet />;
};

export const PermissionRoute = ({
  module,
  children,
}: {
  module: PermissionModule;
  children: ReactNode;
}) => {
  const { canView } = usePagePermissions(module);
  return canView ? children : <AccessDenied />;
};
