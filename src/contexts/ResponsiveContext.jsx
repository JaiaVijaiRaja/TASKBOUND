import { useEffect, useState } from 'react'
import {
  getViewportInfo,
  ResponsiveContext,
} from './responsiveContext.js'

function readWindowViewport() {
  if (typeof window === 'undefined') {
    return getViewportInfo(1280, 800)
  }
  return getViewportInfo(window.innerWidth, window.innerHeight)
}

/**
 * Provides centralized viewport-based responsive experience detection
 * ('desktop' | 'tablet' | 'mobile') across the entire TASKBOUND application.
 */
export function ResponsiveProvider({ children }) {
  const [viewport, setViewport] = useState(readWindowViewport)

  useEffect(() => {
    if (typeof window === 'undefined') return undefined

    let frameId = null

    const handleResize = () => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId)
      }
      frameId = window.requestAnimationFrame(() => {
        frameId = null
        const next = readWindowViewport()
        setViewport((prev) => {
          if (
            prev.experience === next.experience &&
            prev.orientation === next.orientation &&
            prev.width === next.width &&
            prev.height === next.height
          ) {
            return prev
          }
          return next
        })
      })
    }

    window.addEventListener('resize', handleResize, { passive: true })
    window.addEventListener('orientationchange', handleResize, { passive: true })

    return () => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId)
      }
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('orientationchange', handleResize)
    }
  }, [])

  return (
    <ResponsiveContext.Provider value={viewport}>
      {children}
    </ResponsiveContext.Provider>
  )
}
