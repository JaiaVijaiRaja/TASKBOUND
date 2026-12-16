import { isSupabaseConfigured, supabase } from '../../services/supabaseClient.js'
import { formatSupabaseError } from '../../services/supabaseErrors.js'

const NOT_CONFIGURED_MESSAGE =
  'Supabase is not configured. Copy .env.example to .env and add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'

/**
 * Centralized Supabase Authentication service.
 */
export const authService = {
  isConfigured() {
    return isSupabaseConfigured
  },

  async getSession() {
    if (!supabase) return { session: null, error: null }
    const { data, error } = await supabase.auth.getSession()
    return {
      session: data?.session ?? null,
      error: error ? formatSupabaseError(error) : null,
    }
  },

  onAuthStateChange(callback) {
    if (!supabase) return () => {}
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      callback(session)
    })
    return () => subscription.unsubscribe()
  },

  async signUp({ fullName, email, password }) {
    if (!supabase) {
      return { ok: false, user: null, session: null, message: NOT_CONFIGURED_MESSAGE }
    }

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          display_name: fullName.trim(),
        },
      },
    })

    if (error) {
      return { ok: false, user: null, session: null, message: formatSupabaseError(error) }
    }

    return {
      ok: true,
      user: data.user,
      session: data.session,
      message: data.session
        ? 'Account created! Redirecting to onboarding...'
        : 'Account created! Check your email to confirm your address before signing in.',
    }
  },

  async signIn({ email, password }) {
    if (!supabase) {
      return { ok: false, user: null, session: null, message: NOT_CONFIGURED_MESSAGE }
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    if (error) {
      return { ok: false, user: null, session: null, message: formatSupabaseError(error) }
    }

    return {
      ok: true,
      user: data.user,
      session: data.session,
      message: 'Signed in successfully.',
    }
  },

  async signOut() {
    if (!supabase) return { ok: true, error: null }
    const { error } = await supabase.auth.signOut()
    if (error) {
      return { ok: false, error: formatSupabaseError(error) }
    }
    return { ok: true, error: null }
  },

  async sendPasswordReset({ email, redirectTo }) {
    if (!supabase) {
      return { ok: false, message: NOT_CONFIGURED_MESSAGE }
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo,
    })

    if (error) {
      return { ok: false, message: formatSupabaseError(error) }
    }

    return {
      ok: true,
      message: `If an account exists for ${email.trim()}, a password recovery link has been sent.`,
    }
  },

  async updatePassword({ password }) {
    if (!supabase) {
      return { ok: false, message: NOT_CONFIGURED_MESSAGE }
    }

    const { error } = await supabase.auth.updateUser({ password })
    if (error) {
      return { ok: false, message: formatSupabaseError(error) }
    }

    return {
      ok: true,
      message: 'Password updated successfully. You may now sign in.',
    }
  },
}
