import { Navigate, Outlet } from 'react-router-dom'
import { LoadingScreen } from '@/components/loading-screen'
import { routes } from '@/config/routes'
import { useAuth } from '@/providers/auth-provider'

export function PrivateRoute() {
  const { session, isLoading } = useAuth()

  if (isLoading) return <LoadingScreen />

  return session ? <Outlet /> : <Navigate to={routes.login} replace />
}
