import test from 'node:test'
import assert from 'node:assert/strict'
import {
  BREAKPOINTS,
  EXPERIENCES,
  ORIENTATIONS,
  getViewportInfo,
  resolveExperienceFromWidth,
  resolveOrientation,
} from '../src/contexts/responsiveContext.js'

test('resolveExperienceFromWidth maps mobile widths (< 768px) to mobile experience', () => {
  const mobileWidths = [320, 360, 375, 390, 412, 430, 480, 600, 767]
  for (const width of mobileWidths) {
    assert.equal(
      resolveExperienceFromWidth(width),
      EXPERIENCES.MOBILE,
      `Expected ${width}px to resolve to mobile`,
    )
  }
})

test('resolveExperienceFromWidth maps tablet widths (768px - 1023px) to tablet experience', () => {
  const tabletWidths = [768, 820, 912, 1023]
  for (const width of tabletWidths) {
    assert.equal(
      resolveExperienceFromWidth(width),
      EXPERIENCES.TABLET,
      `Expected ${width}px to resolve to tablet`,
    )
  }
})

test('resolveExperienceFromWidth maps desktop widths (>= 1024px) to desktop experience', () => {
  const desktopWidths = [1024, 1280, 1366, 1440, 1920]
  for (const width of desktopWidths) {
    assert.equal(
      resolveExperienceFromWidth(width),
      EXPERIENCES.DESKTOP,
      `Expected ${width}px to resolve to desktop`,
    )
  }
})

test('resolveExperienceFromWidth falls back safely to desktop on invalid widths', () => {
  for (const invalid of [undefined, null, NaN, -100, 0]) {
    assert.equal(resolveExperienceFromWidth(invalid), EXPERIENCES.DESKTOP)
  }
})

test('resolveOrientation detects portrait and landscape accurately', () => {
  assert.equal(resolveOrientation(375, 812), ORIENTATIONS.PORTRAIT)
  assert.equal(resolveOrientation(768, 1024), ORIENTATIONS.PORTRAIT)
  assert.equal(resolveOrientation(1024, 768), ORIENTATIONS.LANDSCAPE)
  assert.equal(resolveOrientation(1440, 900), ORIENTATIONS.LANDSCAPE)
})

test('getViewportInfo exposes consistent helper flags for each breakpoint boundary', () => {
  const mobile = getViewportInfo(BREAKPOINTS.MOBILE_MAX, 800)
  assert.equal(mobile.experience, EXPERIENCES.MOBILE)
  assert.equal(mobile.isMobile, true)
  assert.equal(mobile.isTablet, false)
  assert.equal(mobile.isDesktop, false)
  assert.equal(mobile.isPortrait, true)

  const tablet = getViewportInfo(BREAKPOINTS.TABLET_MIN, 1024)
  assert.equal(tablet.experience, EXPERIENCES.TABLET)
  assert.equal(tablet.isMobile, false)
  assert.equal(tablet.isTablet, true)
  assert.equal(tablet.isDesktop, false)
  assert.equal(tablet.isPortrait, true)

  const desktop = getViewportInfo(BREAKPOINTS.DESKTOP_MIN, 768)
  assert.equal(desktop.experience, EXPERIENCES.DESKTOP)
  assert.equal(desktop.isMobile, false)
  assert.equal(desktop.isTablet, false)
  assert.equal(desktop.isDesktop, true)
  assert.equal(desktop.isLandscape, true)
})
