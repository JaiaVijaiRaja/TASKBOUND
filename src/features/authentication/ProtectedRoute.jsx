import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { LoadingIndicator } from '../../components/ui/LoadingIndicator.jsx'
import { ROUTES } from '../../constants/app.js'
import { useAuth } from '../../hooks/useAuth.js'
import { evaluateProtectedAccess } from './protectedRouteUtils.js'

/**
 * Route guard protecting authenticated & email-verified application routes when Supabase is configured.
 */
export function ProtectedRoute() {
  const { isConfigured, isAuthenticated, isEmailVerified, isLoading } = useAuth()
  const location = useLocation()

  const decision = evaluateProtectedAccess({
    isConfigured,
    isLoading,
    isAuthenticated,
    isEmailVerified,
  })

  if (decision.status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg-primary">
        <LoadingIndicator size="lg" label="Restoring session..." />
      </div>
    )
  }

  if (decision.status === 'redirect_login') {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />
  }

  if (decision.status === 'redirect_verify') {
    return <Navigate to={ROUTES.VERIFY_EMAIL} replace />
  }

  return <Outlet />
}
