import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { AppLayout } from '@/layouts/app-layout'
import Dashboard from '@/pages/dashboard/dashboard'
import Login from '@/pages/login/login'
import PlaceholderPage from '@/pages/placeholder-page'
import { routes } from '@/config/routes'
import { useAuth } from '@/providers/auth-provider'

function LoadingScreen() {
  return (
    <main className="grid min-h-svh place-items-center bg-samuh-app-bg">
      <div className="size-8 animate-spin rounded-full border-4 border-samuh-border border-t-samuh-green" aria-label="Loading" />
    </main>
  )
}

function PublicOnlyRoute() {
  const { session, isLoading } = useAuth()
  if (isLoading) return <LoadingScreen />
  return session ? <Navigate to={routes.dashboard} replace /> : <Outlet />
}

function ProtectedRoute() {
  const { session, isLoading } = useAuth()
  if (isLoading) return <LoadingScreen />
  return session ? <Outlet /> : <Navigate to={routes.login} replace />
}

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicOnlyRoute />}>
          <Route path={routes.login} element={<Login />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path={routes.dashboard} element={<Dashboard />} />
            <Route
              path={routes.members}
              element={<PlaceholderPage title="Members" description="Manage member profiles and community membership." />}
            />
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
    </BrowserRouter>
  )
}
