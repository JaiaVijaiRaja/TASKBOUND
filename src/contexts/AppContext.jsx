import { useMemo } from 'react'
import { APP_CONFIG } from '../constants/app.js'
import { AppContext } from './appContext.js'

/**
 * Root application context provider for global configuration and future session state.
 */
export function AppProvider({ children }) {
  const value = useMemo(
    () => ({
      appName: APP_CONFIG.name,
      version: APP_CONFIG.version,
    }),
    [],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
