import { createContext } from 'react'
import { THEMES } from '../features/settings/settingsConstants.js'

export const ThemeContext = createContext(null)

/**
 * Pure helper resolving theme preference to 'light' or 'dark' (defaults to 'dark').
 */
export function resolveThemePreference(theme) {
  return theme === THEMES.LIGHT ? THEMES.LIGHT : THEMES.DARK
}
