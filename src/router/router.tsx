/* eslint-disable react-refresh/only-export-components -- route modules export lazy page references and the router instance. */
import { lazy } from "react";
import { createBrowserRouter, Navigate, Outlet } from "react-router";

import { SavingsProvider } from "@/context/savingcontext";
import { LoanProvider } from "@/context/loancontext";
import { PrivateRoutes, PublicRoutes } from "@/layout/protectedRoutes";

const Login = lazy(() => import("@/pages/auth/login"));
const Dashboard = lazy(() => import("@/pages/dashboard/dashboard"));
const Member = lazy(() => import("@/pages/member/member"));
const MemberDetail = lazy(() => import("@/pages/member/memberDetail"));
const Savings = lazy(() => import("@/pages/savings/savings"));
const SavingDetail = lazy(() => import("@/pages/savings/savingDetail"));
const Loan = lazy(() => import("@/pages/loan/loan"));
const LoanDetail = lazy(() => import("@/pages/loan/loanDetail"));
const Investment = lazy(() => import("@/pages/investment/investment"));
const ProfitLoss = lazy(() => import("@/pages/profit-loss/profitLoss"));
const Generate = lazy(() => import("@/pages/generate/generate"));
const Account = lazy(() => import("@/pages/account/account"));
const SamuhAccount = lazy(() => import("@/pages/account/samuhAccount.tsx"));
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
    element: (
      <SavingsProvider>
        <LoanProvider>
          <PrivateRoutes />
        </LoanProvider>
      </SavingsProvider>
    ),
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
            path: "/members/:memberId",
            element: <MemberDetail />,
          },
          {
            path: "/savings",
            element: <Savings />,
          },
          {
            path: "/savings/:savingId",
            element: <SavingDetail />,
          },
          {
            path: "/loans",
            element: <Loan />,
          },
          {
            path: "/loans/:loanId",
            element: <LoanDetail />,
          },
          {
            path: "/investment",
            element: <Investment />,
          },
          {
            path: "/profit-loss",
            element: <ProfitLoss />,
          },
          {
            path: "/generate",
            element: <Generate />,
          },
          {
            path: "/account",
            element: <Outlet />,
            children: [
              { index: true, element: <Account /> },
              { path: "samuh", element: <SamuhAccount /> },
            ],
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
