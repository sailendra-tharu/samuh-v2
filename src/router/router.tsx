
/* eslint-disable react-refresh/only-export-components -- route modules export lazy page references and the router instance. */
import { lazy } from "react";
import { createBrowserRouter, Navigate } from "react-router";

import { PrivateRoutes, PublicRoutes } from "@/layout/protectedRoutes";

const Login = lazy(() => import("@/pages/auth/login"));
const Dashboard = lazy(() => import("@/pages/dashboard/dashboard"));
const Member = lazy(() => import("@/pages/member/member"));
const Savings = lazy(() => import("@/pages/savings/savings"));
const Loan = lazy(() => import("@/pages/loan/loan"));
const Investment = lazy(() => import("@/pages/investment/investment"));
const ProfitLoss = lazy(() => import("@/pages/profit-loss/profitLoss"));
const AppLayout = lazy(() => import("@/layout/appLayout"));
const NotFound = lazy(() => import("@/pages/not-found"));

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/login" replace />,
  },
  {
    element: <PublicRoutes />,
    children: [
      {
        path: "/login",
        element: <Login />,
      },
    ],
  },
  {
    element: <PrivateRoutes />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            path: "/dashboard",
            element: <Dashboard />,
          },
          {
            path: "/members",
            element: <Member />,
          },
          {
            path: "/savings",
            element: <Savings />,
          },
          {
            path: "/loans",
            element: <Loan />,
          },
          {
            path: "/investment",
            element: <Investment />,
          },
          {
            path: "/profit-loss",
            element: <ProfitLoss />,
          },
        ],
      },
    ],
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);

export default router;
