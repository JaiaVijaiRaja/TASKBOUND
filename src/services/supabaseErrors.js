/**
 * Maps Supabase auth, network, and database errors into safe user-facing messages
 * without ever exposing internal database schema, constraint names, or tokens.
 */
export function formatSupabaseError(
  error,
  fallback = 'An unexpected error occurred. Please try again.',
) {
  if (!error) return fallback

  const message = String(error.message || '')
  const lower = message.toLowerCase()

  if (lower.includes('failed to fetch') || lower.includes('network')) {
    return 'Network error: Unable to reach TASKBOUND servers. Check your connection.'
  }
  if (lower.includes('invalid login credentials')) {
    return 'Invalid email or password.'
  }
  if (lower.includes('email not confirmed')) {
    return 'Please confirm your email address before signing in. Check your inbox or request a new verification link.'
  }
  if (lower.includes('otp_expired') || lower.includes('expired') || lower.includes('invalid token')) {
    return 'This verification link has expired or has already been used. Please request a new one.'
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Too many email requests. Please wait a moment before trying again.'
  }
  if (lower.includes('user already registered')) {
    return 'An account with this email already exists.'
  }
  if (lower.includes('password should be at least')) {
    return 'Password does not meet minimum length requirements.'
  }
  if (lower.includes('jwt expired') || lower.includes('session')) {
    return 'Your session has expired. Please sign in again.'
  }
  if (error.code === '23505') {
    return 'This record has already been recorded.'
  }
  if (error.code === '42501') {
    return 'You do not have permission to perform this action.'
  }

  return fallback
}
