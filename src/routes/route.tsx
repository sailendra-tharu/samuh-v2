import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from '@/layouts/app-layout'
import { routes } from '@/config/routes'
import { LoadingScreen } from '@/components/loading-screen'
import { PublicRoute } from '@/routes/public-route'
import { PrivateRoute } from '@/routes/private-route'

const Dashboard = lazy(() => import('@/pages/dashboard/dashboard'))
const Login = lazy(() => import('@/pages/login/login'))
const Members = lazy(() => import('@/pages/members/members'))
const PlaceholderPage = lazy(() => import('@/pages/placeholder-page'))

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          <Route element={<PublicRoute />}>
            <Route path={routes.login} element={<Login />} />
          </Route>

          <Route element={<PrivateRoute />}>
            <Route element={<AppLayout />}>
              <Route path={routes.dashboard} element={<Dashboard />} />
              <Route path={routes.members} element={<Members />} />
              <Route
                path={routes.savings}
                element={<PlaceholderPage title="Savings" description="Review savings accounts, contributions, and balances." />}
              />
              <Route
                path={routes.loans}
                element={<PlaceholderPage title="Loans" description="Manage loan applications, repayments, and balances." />}
              />
              <Route
                path={routes.investment}
                element={<PlaceholderPage title="Investment" description="Review investment plans and portfolio performance." />}
              />
              <Route
                path={routes.profitAndLoss}
                element={<PlaceholderPage title="Profit & Loss" description="View financial performance and account summaries." />}
              />
              <Route path="*" element={<Navigate to={routes.dashboard} replace />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
