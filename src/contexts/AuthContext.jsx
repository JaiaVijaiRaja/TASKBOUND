import { useCallback, useEffect, useMemo, useState } from 'react'
import { authService, isUserEmailVerified } from '../features/authentication/authService.js'
import { isSupabaseConfigured } from '../services/supabaseClient.js'
import { clearUserLocalCaches } from '../services/userCacheManager.js'
import { AuthContext } from './authContext.js'

/**
 * Centralized authentication provider managing Supabase session restoration and auth state.
 */
export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [isRecoverySession, setIsRecoverySession] = useState(false)
  const [isLoading, setIsLoading] = useState(isSupabaseConfigured)
  const [authError, setAuthError] = useState(null)

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined

    let active = true
    authService.getSession().then(({ session: initialSession, error }) => {
      if (!active) return
      setSession(initialSession)
      setAuthError(error)
      setIsLoading(false)
    })

    const unsubscribe = authService.onAuthStateChange((nextSession, event) => {
      setSession(nextSession)
      if (event === 'PASSWORD_RECOVERY' && nextSession) {
        setIsRecoverySession(true)
      } else if (
        event === 'SIGNED_OUT' ||
        event === 'USER_UPDATED' ||
        !nextSession
      ) {
        setIsRecoverySession(false)
      }
      setIsLoading(false)
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  const authorizeRecoverySession = useCallback((verifiedSession) => {
    if (verifiedSession) {
      setSession(verifiedSession)
      setIsRecoverySession(true)
    }
  }, [])

  const clearRecoverySession = useCallback(() => {
    setIsRecoverySession(false)
    setSession(null)
  }, [])

  const signOut = useCallback(async () => {
    const result = await authService.signOut()
    if (!result.ok) {
      setAuthError(result.error)
      return result
    }
    clearUserLocalCaches()
    setIsRecoverySession(false)
    setSession(null)
    setAuthError(null)
    return result
  }, [])

  const value = useMemo(
    () => ({
      isConfigured: isSupabaseConfigured,
      session,
      user: session?.user ?? null,
      isAuthenticated: Boolean(session?.user),
      isEmailVerified: isUserEmailVerified(session?.user),
      isRecoverySession: Boolean(isRecoverySession && session?.user),
      authorizeRecoverySession,
      clearRecoverySession,
      isLoading,
      authError,
      signOut,
    }),
    [
      session,
      isRecoverySession,
      authorizeRecoverySession,
      clearRecoverySession,
      isLoading,
      authError,
      signOut,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
