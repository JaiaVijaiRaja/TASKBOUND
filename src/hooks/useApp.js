import { useContext } from 'react'
import { AppContext } from '../contexts/appContext.js'

/**
 * Reads global application context values.
 */
export function useApp() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp must be used within an AppProvider')
  }
  return context
}
