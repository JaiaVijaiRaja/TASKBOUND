import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {
  PHANTOM_MESSAGES,
  computePhantomSize,
  getBubblePlacement,
  getPhantomSafeWaypoints,
  isPhantomSpaceSafe,
  pickNextPhantomMessage,
  pickNextWaypoint,
} from '../src/features/authentication/components/phantomUtils.js'

function readSrc(relPath) {
  return fs.readFileSync(path.resolve(relPath), 'utf8')
}

test('Phantom message picker never repeats the previous message immediately', () => {
  for (const prev of PHANTOM_MESSAGES) {
    for (const r of [0, 0.25, 0.5, 0.75, 0.99]) {
      const next = pickNextPhantomMessage(prev, () => r)
      assert.notEqual(next, prev)
      assert.ok(PHANTOM_MESSAGES.includes(next))
    }
  }
})

test('Phantom visibility & safe-space checks enforce mobile-only, keyboard, and short landscape protection', () => {
  // Desktop & tablet excluded
  assert.equal(
    isPhantomSpaceSafe({ viewportWidth: 768, viewportHeight: 1024 }),
    false,
  )
  assert.equal(
    isPhantomSpaceSafe({ viewportWidth: 1280, viewportHeight: 800 }),
    false,
  )

  // Short landscape (667x375) hidden
  assert.equal(
    isPhantomSpaceSafe({ viewportWidth: 667, viewportHeight: 375 }),
    false,
  )

  // Focused input or open virtual keyboard hides Phantom
  assert.equal(
    isPhantomSpaceSafe({
      viewportWidth: 390,
      viewportHeight: 844,
      isInputFocused: true,
    }),
    false,
  )
  assert.equal(
    isPhantomSpaceSafe({
      viewportWidth: 390,
      viewportHeight: 844,
      isKeyboardOpen: true,
    }),
    false,
  )

  // Standard mobile portrait safe
  for (const width of [320, 360, 375, 390, 412, 430, 480]) {
    assert.equal(
      isPhantomSpaceSafe({ viewportWidth: width, viewportHeight: 720 }),
      true,
    )
  }
})

test('Phantom waypoints and bubble alignment stay within viewport bounds across mobile sizes', () => {
  for (const width of [320, 360, 375, 390, 412, 430, 480]) {
    const size = computePhantomSize(width, 800)
    const waypoints = getPhantomSafeWaypoints({
      viewportWidth: width,
      viewportHeight: 800,
      size,
    })
    assert.ok(waypoints.length >= 2)
    for (const wp of waypoints) {
      assert.ok(wp.x >= 10)
      assert.ok(wp.x + size <= width - 10)
      assert.ok(wp.y >= 10)
      assert.ok(wp.y + size <= 800 - 10)
    }

    const nextWp = pickNextWaypoint(waypoints, 'top-left', () => 0)
    assert.notEqual(nextWp.zone, 'top-left')

    const rightPlacement = getBubblePlacement({ x: width - size - 10, y: 18, zone: 'top-right' }, width)
    assert.equal(rightPlacement.horizontalClass, 'right-0')
    assert.ok(rightPlacement.verticalClass.includes('top-full'))
  }
})

test('Phantom is mounted only on mobile Sign-In and Sign-Up and preserves Desktop DragonCompanion', () => {
  const loginSrc = readSrc('src/pages/auth/LoginPage.jsx')
  const signUpSrc = readSrc('src/pages/auth/SignUpPage.jsx')
  assert.ok(loginSrc.includes('<PhantomCompanion />'))
  assert.ok(loginSrc.includes('<DragonCompanion />'))
  assert.ok(signUpSrc.includes('<PhantomCompanion />'))
  assert.ok(signUpSrc.includes('<DragonCompanion />'))

  // Excluded from all other pages
  for (const file of [
    'src/pages/auth/ForgotPasswordPage.jsx',
    'src/pages/auth/ResetPasswordPage.jsx',
    'src/pages/auth/VerifyEmailPage.jsx',
    'src/pages/OnboardingPage.jsx',
    'src/pages/PetSelectionPage.jsx',
  ]) {
    assert.equal(readSrc(file).includes('PhantomCompanion'), false, `Unexpected Phantom in ${file}`)
  }
})

test('PhantomCompanion cleans up timers/listeners and respects reduced-motion', () => {
  const phantomSrc = readSrc('src/features/authentication/components/PhantomCompanion.jsx')
  assert.ok(phantomSrc.includes('prefers-reduced-motion: reduce'))
  assert.ok(phantomSrc.includes('visibilitychange'))
  assert.ok(phantomSrc.includes('clearAllTimers'))
  assert.ok(phantomSrc.includes('Hide Phantom companion'))
  assert.ok(phantomSrc.includes('Pause Phantom animations'))
})
