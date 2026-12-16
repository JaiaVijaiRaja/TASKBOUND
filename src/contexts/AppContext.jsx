import { useMemo, useState } from 'react'
import { APP_CONFIG } from '../constants/app.js'
import { AppContext } from './appContext.js'

/**
 * Root application context provider holding global config and in-memory session state
 * (displayName and selected activePet) until backend persistence is added.
 */
export function AppProvider({ children }) {
  const [displayName, setDisplayName] = useState('')
  const [activePet, setActivePet] = useState(null)

  const value = useMemo(
    () => ({
      appName: APP_CONFIG.name,
      version: APP_CONFIG.version,
      displayName,
      setDisplayName,
      activePet,
      setActivePet,
    }),
    [displayName, activePet],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
