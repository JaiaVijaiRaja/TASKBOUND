import { useEffect } from 'react'
import { APP_CONFIG } from '../constants/app.js'

/**
 * Synchronizes the browser document title with the active view.
 *
 * @param {string} [title]
 */
export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} — ${APP_CONFIG.name}` : APP_CONFIG.name
  }, [title])
}
