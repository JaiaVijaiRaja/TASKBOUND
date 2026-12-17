/**
 * Pure route access evaluator for ProtectedRoute.
 */
export function evaluateProtectedAccess({
  isConfigured,
  isLoading,
  isAuthenticated,
  isEmailVerified,
}) {
  if (!isConfigured) return { status: 'allow' }
  if (isLoading) return { status: 'loading' }
  if (!isAuthenticated) return { status: 'redirect_login' }
  if (!isEmailVerified) return { status: 'redirect_verify' }
  return { status: 'allow' }
}
