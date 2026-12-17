/* eslint-disable react-refresh/only-export-components */

import { createElement, lazy } from "react";
import { createBrowserRouter } from "react-router";

const Login = lazy(() => import("@/pages/auth/login"));

export const router = createBrowserRouter([
  {
    path: "/login",
    element: createElement(Login),
  },
]);