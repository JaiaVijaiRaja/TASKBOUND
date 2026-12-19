import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { THEMES } from '../features/settings/settingsConstants.js'
import { useApp } from '../hooks/useApp.js'
import { resolveThemePreference, ThemeContext } from './themeContext.js'

/**
 * Centralized theme provider backed by AppContext settings persistence.
 * Supports Light and Dark themes only, scoped to the main authenticated AppLayout,
 * and coordinates the GPU-accelerated hanging-bulb radial transition.
 */
export function ThemeProvider({ children }) {
  const { settings, updateSettings } = useApp()
  const resolvedTheme = resolveThemePreference(settings?.theme)

  const [transitionState, setTransitionState] = useState(null)
  const timersRef = useRef([])
  const isTransitioningRef = useRef(false)
  const transitionIdRef = useRef(0)

  const clearTransitionTimers = useCallback(() => {
    for (const id of timersRef.current) {
      clearTimeout(id)
    }
    timersRef.current = []
  }, [])

  useEffect(() => clearTransitionTimers, [clearTransitionTimers])

  const setTheme = useCallback(
    (nextTheme) => {
      updateSettings({ theme: resolveThemePreference(nextTheme) })
    },
    [updateSettings],
  )

  const cycleTheme = useCallback(() => {
    const next = resolvedTheme === THEMES.DARK ? THEMES.LIGHT : THEMES.DARK
    updateSettings({ theme: next })
  }, [resolvedTheme, updateSettings])

  const triggerBulbTransition = useCallback(
    (origin) => {
      if (isTransitioningRef.current) return

      const nextTheme = resolvedTheme === THEMES.DARK ? THEMES.LIGHT : THEMES.DARK
      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

      if (prefersReducedMotion || typeof window === 'undefined') {
        updateSettings({ theme: nextTheme })
        return
      }

      isTransitioningRef.current = true
      const originX = origin?.x ?? 180
      const originY = origin?.y ?? 32
      const maxRadius =
        Math.hypot(
          Math.max(originX, window.innerWidth - originX),
          Math.max(originY, window.innerHeight - originY),
        ) + 48

      const direction = nextTheme === THEMES.LIGHT ? 'to-light' : 'to-dark'
      const transitionId = ++transitionIdRef.current

      clearTransitionTimers()
      setTransitionState({
        id: transitionId,
        direction,
        originX,
        originY,
        maxRadius,
      })

      if (direction === 'to-light') {
        updateSettings({ theme: nextTheme })
      } else {
        const switchTimer = window.setTimeout(() => {
          updateSettings({ theme: nextTheme })
        }, 260)
        timersRef.current.push(switchTimer)
      }

      const cleanupTimer = window.setTimeout(
        () => {
          setTransitionState(null)
          isTransitioningRef.current = false
        },
        direction === 'to-light' ? 500 : 520,
      )
      timersRef.current.push(cleanupTimer)
    },
    [resolvedTheme, updateSettings, clearTransitionTimers],
  )

  const value = useMemo(
    () => ({
      theme: resolvedTheme,
      resolvedTheme,
      setTheme,
      cycleTheme,
      transitionState,
      isTransitioning: Boolean(transitionState),
      triggerBulbTransition,
    }),
    [
      resolvedTheme,
      setTheme,
      cycleTheme,
      transitionState,
      triggerBulbTransition,
    ],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
