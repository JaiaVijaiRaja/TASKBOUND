import { handleAppError } from './errors/errorHandler.js'

/**
 * Delegates Supabase error formatting to the centralized error handler
 * so all services share one normalized mapping and diagnostic pipeline.
 */
export function formatSupabaseError(
  error,
  fallbackOrContext = 'An unexpected error occurred. Please try again.',
) {
  const context =
    typeof fallbackOrContext === 'string'
      ? { fallback: fallbackOrContext, feature: 'app', operation: 'supabase' }
      : { feature: 'app', operation: 'supabase', ...fallbackOrContext }

  return handleAppError(error, context).message
}
