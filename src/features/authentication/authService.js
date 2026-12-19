import { ROUTES } from '../../constants/app.js'
import { isSupabaseConfigured, supabase } from '../../services/supabaseClient.js'
import { formatSupabaseError } from '../../services/supabaseErrors.js'

const NOT_CONFIGURED_MESSAGE =
  'Supabase is not configured. Copy .env.example to .env and add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'

export function buildEmailRedirectUrl(origin) {
  const base =
    origin ||
    (typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : '')
  return base ? `${base}${ROUTES.VERIFY_EMAIL}` : ROUTES.VERIFY_EMAIL
}

export function buildPasswordResetRedirectUrl(origin) {
  const base =
    origin ||
    (typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : '')
  return base ? `${base}${ROUTES.RESET_PASSWORD}` : ROUTES.RESET_PASSWORD
}

export function parseRecoveryCallbackParams(search = '', hash = '') {
  const queryParams = new URLSearchParams(search)
  const hashParams = new URLSearchParams(hash.startsWith('#') ? hash.slice(1) : hash)

  const errorCode =
    queryParams.get('error_code') || hashParams.get('error_code') || ''
  const error = queryParams.get('error') || hashParams.get('error') || ''
  const errorDescription =
    queryParams.get('error_description') ||
    hashParams.get('error_description') ||
    ''

  if (error || errorCode) {
    return {
      hasError: true,
      errorMessage: formatSupabaseError(
        { message: `${errorCode} ${errorDescription} ${error}` },
        'This password recovery link is invalid, expired, or has already been used. Please request a new one.',
      ),
      tokenHash: '',
      code: '',
      hasRecoveryHashToken: false,
    }
  }

  const queryType = queryParams.get('type') || ''
  const hashType = hashParams.get('type') || ''
  const tokenHash =
    queryType === 'recovery' ? queryParams.get('token_hash') || '' : ''
  const code = queryParams.get('code') || ''
  const hasRecoveryHashToken =
    hashType === 'recovery' && Boolean(hashParams.get('access_token'))

  return {
    hasError: false,
    errorMessage: '',
    tokenHash,
    code,
    hasRecoveryHashToken,
  }
}

export function isUserEmailVerified(user) {
  return Boolean(user?.email_confirmed_at || user?.confirmed_at)
}

export function parseVerificationUrlParams(search = '', hash = '') {
  const queryParams = new URLSearchParams(search)
  const hashParams = new URLSearchParams(hash.startsWith('#') ? hash.slice(1) : hash)

  const errorCode =
    queryParams.get('error_code') || hashParams.get('error_code') || ''
  const error = queryParams.get('error') || hashParams.get('error') || ''
  const errorDescription =
    queryParams.get('error_description') ||
    hashParams.get('error_description') ||
    ''

  if (error || errorCode) {
    return {
      hasError: true,
      errorMessage: formatSupabaseError(
        { message: `${errorCode} ${errorDescription} ${error}` },
        'Verification link is invalid, expired, or has already been used.',
      ),
    }
  }

  return { hasError: false, errorMessage: '' }
}

/**
 * Factory creating the auth service (supports client injection for automated testing).
 */
export function createAuthService(client = supabase, configured = isSupabaseConfigured) {
  return {
    isConfigured() {
      return configured
    },

    async getSession() {
      if (!client) return { session: null, error: null }
      const { data, error } = await client.auth.getSession()
      return {
        session: data?.session ?? null,
        error: error ? formatSupabaseError(error) : null,
      }
    },

    onAuthStateChange(callback) {
      if (!client) return () => {}
      const {
        data: { subscription },
      } = client.auth.onAuthStateChange((event, session) => {
        callback(session, event)
      })
      return () => subscription.unsubscribe()
    },

    async signUp({ fullName, email, password, emailRedirectTo }) {
      if (!client) {
        return {
          ok: false,
          user: null,
          session: null,
          needsEmailConfirmation: false,
          message: NOT_CONFIGURED_MESSAGE,
        }
      }

      const redirectUrl = emailRedirectTo || buildEmailRedirectUrl()

      const { data, error } = await client.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            display_name: fullName.trim(),
          },
        },
      })

      if (error) {
        return {
          ok: false,
          user: null,
          session: null,
          needsEmailConfirmation: false,
          message: formatSupabaseError(error, { feature: 'auth', operation: 'signup' }),
        }
      }

      const isVerifiedSession = Boolean(data?.session && isUserEmailVerified(data?.user))
      const needsEmailConfirmation = !isVerifiedSession

      return {
        ok: true,
        user: data?.user ?? null,
        session: data?.session ?? null,
        needsEmailConfirmation,
        message: isVerifiedSession
          ? 'Account created! Redirecting to onboarding...'
          : 'Account created! Please check your email and click the verification link to activate your account.',
      }
    },

    async resendVerificationEmail({ email, emailRedirectTo }) {
      if (!client) {
        return { ok: false, message: NOT_CONFIGURED_MESSAGE }
      }

      const trimmedEmail = (email || '').trim()
      if (!trimmedEmail) {
        return { ok: false, message: 'Enter your email address to resend verification.' }
      }

      const redirectUrl = emailRedirectTo || buildEmailRedirectUrl()

      const { error } = await client.auth.resend({
        type: 'signup',
        email: trimmedEmail,
        options: {
          emailRedirectTo: redirectUrl,
        },
      })

      if (error) {
        return { ok: false, message: formatSupabaseError(error) }
      }

      return {
        ok: true,
        message: `Verification email sent to ${trimmedEmail}. Please check your inbox and spam folder.`,
      }
    },

    async signIn({ email, password }) {
      if (!client) {
        return { ok: false, user: null, session: null, message: NOT_CONFIGURED_MESSAGE }
      }

      const { data, error } = await client.auth.signInWithPassword({
        email: email.trim(),
        password,
      })

      if (error) {
        return { ok: false, user: null, session: null, message: formatSupabaseError(error) }
      }

      if (!isUserEmailVerified(data?.user)) {
        return {
          ok: false,
          user: data?.user ?? null,
          session: null,
          needsEmailConfirmation: true,
          message: 'Please verify your email address before signing in.',
        }
      }

      return {
        ok: true,
        user: data.user,
        session: data.session,
        message: 'Signed in successfully.',
      }
    },

    async signOut() {
      if (!client) return { ok: true, error: null }
      const { error } = await client.auth.signOut()
      if (error) {
        return { ok: false, error: formatSupabaseError(error) }
      }
      return { ok: true, error: null }
    },

    async sendPasswordReset({ email, redirectTo }) {
      if (!client) {
        return { ok: false, message: NOT_CONFIGURED_MESSAGE }
      }

      const trimmedEmail = (email || '').trim()
      if (!trimmedEmail) {
        return { ok: false, message: 'Email address is required.' }
      }

      const targetRedirect = redirectTo || buildPasswordResetRedirectUrl()
      const { error } = await client.auth.resetPasswordForEmail(trimmedEmail, {
        redirectTo: targetRedirect,
      })

      if (error) {
        return {
          ok: false,
          message: formatSupabaseError(error, {
            feature: 'auth',
            operation: 'password_reset_request',
          }),
        }
      }

      return {
        ok: true,
        message:
          'If an account exists for this email address, a password recovery link will be sent.',
      }
    },

    async verifyRecoveryToken({ tokenHash }) {
      if (!client) {
        return { ok: false, session: null, message: NOT_CONFIGURED_MESSAGE }
      }
      if (!tokenHash) {
        return {
          ok: false,
          session: null,
          message:
            'This password recovery link is invalid, expired, or has already been used.',
        }
      }

      const { data, error } = await client.auth.verifyOtp({
        token_hash: tokenHash,
        type: 'recovery',
      })

      if (error || !data?.session) {
        return {
          ok: false,
          session: null,
          message: formatSupabaseError(
            error || { message: 'otp_expired' },
            {
              feature: 'auth',
              operation: 'recovery_verify',
              fallback:
                'This password recovery link is invalid, expired, or has already been used.',
            },
          ),
        }
      }

      return {
        ok: true,
        session: data.session,
        message: '',
      }
    },

    async updatePassword({ password, isRecoveryVerified = false }) {
      if (!client) {
        return { ok: false, message: NOT_CONFIGURED_MESSAGE }
      }

      if (!isRecoveryVerified) {
        return {
          ok: false,
          message:
            'Password recovery verification is required before updating your password. Please use the recovery link sent to your email.',
        }
      }

      const { error } = await client.auth.updateUser({ password })
      if (error) {
        return {
          ok: false,
          message: formatSupabaseError(error, {
            feature: 'auth',
            operation: 'password_update',
          }),
        }
      }

      // Invalidate the temporary recovery session so the link/session cannot be reused.
      await client.auth.signOut().catch(() => {})

      return {
        ok: true,
        message:
          'Your password has been updated. Please sign in with your new password.',
      }
    },
  }
}

export const authService = createAuthService()
