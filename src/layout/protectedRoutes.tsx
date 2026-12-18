import { Navigate, Outlet } from "react-router";

// Replace this with your actual Auth Context or state hook
const useAuth = () => {
  const token = localStorage.getItem("token");
  return Boolean(token);
};

export const PrivateRoutes = () => {
  const isAuth = useAuth();
  return isAuth ? <Outlet /> : <Navigate to="/login" replace />;
};

export const PublicRoutes = () => {
  const isAuth = useAuth();
  return isAuth ? <Navigate to="/dashboard" replace /> : <Outlet />;
};
