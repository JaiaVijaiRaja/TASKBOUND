import { useContext } from 'react'
import { ThemeContext } from '../contexts/themeContext.js'

/**
 * Accesses the main application theme state and controls.
 */
export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}
