import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { getViewportInfo } from '../src/contexts/responsiveContext.js'

function readSrc(relativePath) {
  return fs.readFileSync(path.resolve(process.cwd(), relativePath), 'utf8')
}

test('Session 53: Responsive breakpoints preserve Mobile (<768), Tablet (768-1023), and Desktop (>=1024)', () => {
  for (const width of [320, 360, 375, 390, 412, 430, 480]) {
    const vp = getViewportInfo(width, 844)
    assert.equal(vp.experience, 'mobile')
    assert.equal(vp.isMobile, true)
    assert.equal(vp.isTablet, false)
  }

  for (const [w, h, orient] of [
    [768, 1024, 'portrait'],
    [800, 1280, 'portrait'],
    [820, 1180, 'portrait'],
    [834, 1194, 'portrait'],
    [1023, 768, 'landscape'],
  ]) {
    const vp = getViewportInfo(w, h)
    assert.equal(vp.experience, 'tablet')
    assert.equal(vp.isTablet, true)
    assert.equal(vp.orientation, orient)
  }

  for (const [w, h] of [
    [1024, 768],
    [1280, 800],
    [1440, 900],
    [1920, 1080],
  ]) {
    const vp = getViewportInfo(w, h)
    assert.equal(vp.experience, 'desktop')
    assert.equal(vp.isDesktop, true)
  }
})

test('Session 53: Black-and-Gold CSS theme is strictly scoped to [data-app-experience="tablet"]', () => {
  const css = readSrc('src/styles/index.css')
  assert.ok(css.includes('[data-app-experience="tablet"]'))
  assert.ok(css.includes('[data-app-experience="tablet"].taskbound-theme-light'))
  assert.ok(css.includes('--color-bg-primary: #090806;'))
  assert.ok(css.includes('--color-accent-primary: #c99b3b;'))
  assert.ok(css.includes('--color-bg-primary: #fcf8ef;'))
  // Desktop & Mobile default @theme palette remains untouched
  assert.ok(css.includes('--color-bg-primary: #070b14;'))
  assert.ok(css.includes('--color-accent-primary: #3b82f6;'))
})

test('Session 53: TabletShell and AppLayout apply unified black-and-gold tablet experience without altering MobileShell/DesktopShell', () => {
  const tabletShell = readSrc('src/components/layout/TabletShell.jsx')
  assert.ok(tabletShell.includes('data-tablet-experience="unified-black-gold"'))
  assert.ok(tabletShell.includes('HangingBulbToggle'))
  assert.ok(tabletShell.includes('bg-accent-primary'))

  const appLayout = readSrc('src/components/layout/AppLayout.jsx')
  assert.ok(appLayout.includes('data-app-experience={experience}'))
  assert.ok(appLayout.includes('rgba(212,175,95,0.10)'))
})

test('Session 53: Authentication, Onboarding, and Pet Selection unify Tablet with Mobile while keeping Phantom mobile-only', () => {
  for (const file of [
    'src/pages/auth/LoginPage.jsx',
    'src/pages/auth/SignUpPage.jsx',
    'src/pages/auth/ForgotPasswordPage.jsx',
    'src/pages/auth/ResetPasswordPage.jsx',
    'src/pages/auth/VerifyEmailPage.jsx',
    'src/features/onboarding/OnboardingLayout.jsx',
  ]) {
    const src = readSrc(file)
    assert.ok(src.includes('if (isMobile || isTablet)'), `Expected ${file} to unify isMobile || isTablet`)
  }

  for (const file of ['src/pages/auth/LoginPage.jsx', 'src/pages/auth/SignUpPage.jsx']) {
    const src = readSrc(file)
    assert.ok(src.includes('{isMobile && <PhantomCompanion />}'), `Expected PhantomCompanion mobile-only in ${file}`)
  }

  for (const file of [
    'src/pages/PetSelectionPage.jsx',
    'src/features/pets/PetCard.jsx',
    'src/features/pets/PetPreviewPanel.jsx',
    'src/features/pets/PetConfirmationModal.jsx',
    'src/features/onboarding/StepWelcome.jsx',
    'src/features/onboarding/StepHowItWorks.jsx',
    'src/features/onboarding/StepProfile.jsx',
    'src/features/onboarding/StepReady.jsx',
  ]) {
    const src = readSrc(file)
    assert.ok(src.includes('isUnifiedNebula = isMobile || isTablet'), `Expected ${file} to use isUnifiedNebula`)
  }
})
