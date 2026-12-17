import { useCallback, useMemo } from 'react'
import { THEMES } from '../features/settings/settingsConstants.js'
import { useApp } from '../hooks/useApp.js'
import { resolveThemePreference, ThemeContext } from './themeContext.js'

/**
 * Centralized theme provider backed by AppContext settings persistence.
 * Supports Light and Dark themes only, scoped to the main authenticated AppLayout.
 * Never mutates global <html> or <body> classes so standalone Auth, Onboarding,
 * and Pet Selection pages remain strictly isolated.
 */
export function ThemeProvider({ children }) {
  const { settings, updateSettings } = useApp()
  const resolvedTheme = resolveThemePreference(settings?.theme)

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

  const value = useMemo(
    () => ({
      theme: resolvedTheme,
      resolvedTheme,
      setTheme,
      cycleTheme,
    }),
    [resolvedTheme, setTheme, cycleTheme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
