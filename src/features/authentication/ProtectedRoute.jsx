import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { LoadingIndicator } from '../../components/ui/LoadingIndicator.jsx'
import { ROUTES } from '../../constants/app.js'
import { useAuth } from '../../hooks/useAuth.js'

/**
 * Route guard protecting authenticated application routes when Supabase is configured.
 * When Supabase env vars are absent, allows local development preview without crashing.
 */
export function ProtectedRoute() {
  const { isConfigured, isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (!isConfigured) {
    return <Outlet />
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg-primary">
        <LoadingIndicator size="lg" label="Restoring session..." />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />
  }

  return <Outlet />
}
