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

    const unsubscribe = authService.onAuthStateChange((nextSession) => {
      setSession(nextSession)
      setIsLoading(false)
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  const signOut = useCallback(async () => {
    const result = await authService.signOut()
    if (!result.ok) {
      setAuthError(result.error)
      return result
    }
    clearUserLocalCaches()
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
      isLoading,
      authError,
      signOut,
    }),
    [session, isLoading, authError, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
