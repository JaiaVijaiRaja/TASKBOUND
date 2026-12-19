import { useContext } from 'react'
import {
  getViewportInfo,
  ResponsiveContext,
} from '../contexts/responsiveContext.js'

const FALLBACK_VIEWPORT = getViewportInfo(1280, 800)

/**
 * Hook returning the active responsive presentation experience and viewport flags:
 * { experience, width, height, orientation, isMobile, isTablet, isDesktop, isPortrait, isLandscape }
 */
export function useResponsiveExperience() {
  const context = useContext(ResponsiveContext)
  return context ?? FALLBACK_VIEWPORT
}
