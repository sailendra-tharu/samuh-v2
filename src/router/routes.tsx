import { lazy } from "react";
import { createBrowserRouter } from "react-router";
const Login = lazy(() => import("@/pages/auth/login"));
export const router = createBrowserRouter([
  {
    path: "/login",
    element: <Login />
  }
]);