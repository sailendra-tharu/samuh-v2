import { Navigate, Outlet } from "react-router";
import { useAuth } from "@/provider/authContext";

export const PrivateRoutes = () => {
  const { isAuthenticated } = useAuth();

  return isAuthenticated
    ? <Outlet />
    : <Navigate to="/login" replace />;
};

export const PublicRoutes = () => {
  const { isAuthenticated } = useAuth();

  return isAuthenticated
    ? <Navigate to="/dashboard" replace />
    : <Outlet />;
};