import { createContext } from 'react'

export const EXPERIENCES = Object.freeze({
  MOBILE: 'mobile',
  TABLET: 'tablet',
  DESKTOP: 'desktop',
})

export const BREAKPOINTS = Object.freeze({
  MOBILE_MAX: 767,
  TABLET_MIN: 768,
  TABLET_MAX: 1023,
  DESKTOP_MIN: 1024,
})

export const ORIENTATIONS = Object.freeze({
  PORTRAIT: 'portrait',
  LANDSCAPE: 'landscape',
})

/**
 * Resolves the responsive presentation experience from a viewport width in pixels.
 * - Mobile: < 768px
 * - Tablet: 768px to 1023px
 * - Desktop: >= 1024px
 */
export function resolveExperienceFromWidth(width) {
  const safeWidth =
    typeof width === 'number' && Number.isFinite(width) && width > 0
      ? width
      : BREAKPOINTS.DESKTOP_MIN

  if (safeWidth < BREAKPOINTS.TABLET_MIN) {
    return EXPERIENCES.MOBILE
  }
  if (safeWidth < BREAKPOINTS.DESKTOP_MIN) {
    return EXPERIENCES.TABLET
  }
  return EXPERIENCES.DESKTOP
}

/**
 * Resolves viewport orientation from width and height.
 */
export function resolveOrientation(width, height) {
  if (
    typeof width === 'number' &&
    typeof height === 'number' &&
    Number.isFinite(width) &&
    Number.isFinite(height) &&
    height > 0
  ) {
    return width >= height ? ORIENTATIONS.LANDSCAPE : ORIENTATIONS.PORTRAIT
  }
  return ORIENTATIONS.LANDSCAPE
}

/**
 * Builds the full responsive state object from viewport dimensions.
 */
export function getViewportInfo(width, height) {
  const experience = resolveExperienceFromWidth(width)
  const orientation = resolveOrientation(width, height)

  return {
    experience,
    width: typeof width === 'number' && Number.isFinite(width) ? width : BREAKPOINTS.DESKTOP_MIN,
    height: typeof height === 'number' && Number.isFinite(height) ? height : 768,
    orientation,
    isMobile: experience === EXPERIENCES.MOBILE,
    isTablet: experience === EXPERIENCES.TABLET,
    isDesktop: experience === EXPERIENCES.DESKTOP,
    isPortrait: orientation === ORIENTATIONS.PORTRAIT,
    isLandscape: orientation === ORIENTATIONS.LANDSCAPE,
  }
}

export const ResponsiveContext = createContext(null)
