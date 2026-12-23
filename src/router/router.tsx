/* eslint-disable react-refresh/only-export-components -- route modules export lazy page references and the router instance. */
import { lazy } from "react";
import { createBrowserRouter, Navigate, Outlet } from "react-router";

import { SavingsProvider } from "@/context/savingcontext";
import { LoanProvider } from "@/context/loancontext";
import { PermissionRoute, PrivateRoutes, PublicRoutes } from "@/layout/protectedRoutes";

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
const AccountSettings = lazy(() => import("@/pages/account/settings.tsx"));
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
            element: <PermissionRoute module="dashboard"><Dashboard /></PermissionRoute>,
          },
          {
            path: "/members",
            element: <PermissionRoute module="members"><Member /></PermissionRoute>,
          },
          {
            path: "/members/:memberId",
            element: <PermissionRoute module="members"><MemberDetail /></PermissionRoute>,
          },
          {
            path: "/savings",
            element: <PermissionRoute module="savings"><Savings /></PermissionRoute>,
          },
          {
            path: "/savings/:savingId",
            element: <PermissionRoute module="savings"><SavingDetail /></PermissionRoute>,
          },
          {
            path: "/loans",
            element: <PermissionRoute module="loans"><Loan /></PermissionRoute>,
          },
          {
            path: "/loans/:loanId",
            element: <PermissionRoute module="loans"><LoanDetail /></PermissionRoute>,
          },
          {
            path: "/investment",
            element: <PermissionRoute module="investment"><Investment /></PermissionRoute>,
          },
          {
            path: "/profit-loss",
            element: <PermissionRoute module="profit-loss"><ProfitLoss /></PermissionRoute>,
          },
          {
            path: "/generate",
            element: <PermissionRoute module="generate"><Generate /></PermissionRoute>,
          },
          {
            path: "/account",
            element: <PermissionRoute module="account"><Outlet /></PermissionRoute>,
            children: [
              { index: true, element: <Account /> },
              { path: "samuh", element: <SamuhAccount /> },
              { path: "settings", element: <AccountSettings /> },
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
