import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {
  MAX_PHANTOM_SIZE,
  MIN_PHANTOM_SIZE,
  PHANTOM_MESSAGES,
  PORTRAIT_CORNER_ORDER,
  clampPhantomPosition,
  computePhantomSize,
  computeRoamingPlan,
  getBubblePlacement,
  getNextCornerIndex,
  isPhantomSpaceSafe,
  pickNextPhantomMessage,
} from '../src/features/authentication/components/phantomUtils.js'

function readSrc(relPath) {
  return fs.readFileSync(path.resolve(relPath), 'utf8')
}

test('1-6. Dynamic sizing and 4-corner portrait roaming stay within bounds across all viewports', () => {
  const viewports = [
    [320, 640],
    [360, 740],
    [375, 812],
    [390, 844],
    [412, 915],
    [430, 932],
    [480, 900],
    [667, 375],
  ]

  for (const [w, h] of viewports) {
    const size = computePhantomSize(w, h)
    assert.ok(size >= Math.min(MIN_PHANTOM_SIZE, Math.floor(Math.min(w, h) * 0.4)))
    assert.ok(size <= MAX_PHANTOM_SIZE)

    const plan = computeRoamingPlan({
      availableWidth: w,
      availableHeight: h,
      size,
    })
    assert.equal(plan.allCorners.length, 4)
    assert.deepEqual(
      plan.allCorners.map((c) => c.zone),
      PORTRAIT_CORNER_ORDER,
    )

    for (const c of plan.allCorners) {
      assert.ok(c.x >= 0, `x >= 0 for ${w}x${h}`)
      assert.ok(c.x + size <= w, `x + size <= w for ${w}x${h}`)
      assert.ok(c.y >= 0, `y >= 0 for ${w}x${h}`)
      assert.ok(c.y + size <= h, `y + size <= h for ${w}x${h}`)
    }
  }
})

test('7-11. Clamping after resize/orientation change keeps Phantom strictly inside viewport', () => {
  const oversizedPos = { x: 450, y: 890, zone: 'bottom-right' }
  const clamped = clampPhantomPosition(oversizedPos, {
    availableWidth: 320,
    availableHeight: 568,
    size: 46,
  })
  assert.ok(clamped.x >= 0 && clamped.x + 46 <= 320)
  assert.ok(clamped.y >= 0 && clamped.y + 46 <= 568)

  const negativeClamped = clampPhantomPosition(
    { x: -25, y: -15 },
    { availableWidth: 375, availableHeight: 667, size: 50 },
  )
  assert.equal(negativeClamped.x, 0)
  assert.equal(negativeClamped.y, 0)
})

test('12-14. Blocked content rectangles filter overlapping corners and cycle safely', () => {
  const plan = computeRoamingPlan({
    availableWidth: 375,
    availableHeight: 667,
    size: 50,
    // Simulate a form card covering the bottom half corners
    blockedRects: [{ left: 10, top: 260, right: 365, bottom: 660 }],
  })
  assert.deepEqual(
    plan.safeCorners.map((c) => c.zone),
    ['top-left', 'top-right'],
  )

  let idx = 0
  idx = getNextCornerIndex(idx, 4)
  assert.equal(idx, 1)
  idx = getNextCornerIndex(idx, 4)
  assert.equal(idx, 2)
  idx = getNextCornerIndex(idx, 4)
  assert.equal(idx, 3)
  idx = getNextCornerIndex(idx, 4)
  assert.equal(idx, 0)
})

test('15-18. Speech bubble placement, non-repeating messages, and safe space checks', () => {
  for (const prev of PHANTOM_MESSAGES) {
    const next = pickNextPhantomMessage(prev, () => 0.5)
    assert.notEqual(next, prev)
  }

  const topRight = getBubblePlacement({ x: 320, y: 12, zone: 'top-right' }, 390, 844, 56)
  assert.equal(topRight.horizontalClass, 'right-0')
  assert.ok(topRight.verticalClass.includes('top-full'))

  const bottomLeft = getBubblePlacement({ x: 12, y: 760, zone: 'bottom-left' }, 390, 844, 56)
  assert.equal(bottomLeft.horizontalClass, 'left-0')
  assert.ok(bottomLeft.verticalClass.includes('bottom-full'))

  assert.equal(isPhantomSpaceSafe({ viewportWidth: 768, viewportHeight: 1024 }), false)
  assert.equal(isPhantomSpaceSafe({ viewportWidth: 1280, viewportHeight: 800 }), false)
  assert.equal(isPhantomSpaceSafe({ viewportWidth: 390, viewportHeight: 844, isKeyboardOpen: true }), false)
  assert.equal(isPhantomSpaceSafe({ viewportWidth: 390, viewportHeight: 844, isInputFocused: true }), false)
})

test('19-20. Gesture controls (long-press menu, no permanent buttons), cleanup, reduced-motion, and route scope', () => {
  const phantomSrc = readSrc('src/features/authentication/components/PhantomCompanion.jsx')
  assert.ok(phantomSrc.includes('LONG_PRESS_MS'))
  assert.ok(phantomSrc.includes('suppressNextTapRef'))
  assert.ok(phantomSrc.includes('Pause Phantom'))
  assert.ok(phantomSrc.includes('Resume Phantom'))
  assert.ok(phantomSrc.includes('Hide Phantom'))
  assert.ok(phantomSrc.includes('Show Phantom'))
  assert.ok(phantomSrc.includes('orientationchange'))
  assert.ok(phantomSrc.includes('visualViewport'))
  assert.ok(phantomSrc.includes('prefers-reduced-motion: reduce'))
  assert.ok(phantomSrc.includes('clearAllTimers'))

  const loginSrc = readSrc('src/pages/auth/LoginPage.jsx')
  const signUpSrc = readSrc('src/pages/auth/SignUpPage.jsx')
  assert.ok(loginSrc.includes('<PhantomCompanion />') && loginSrc.includes('<DragonCompanion />'))
  assert.ok(signUpSrc.includes('<PhantomCompanion />') && signUpSrc.includes('<DragonCompanion />'))

  for (const file of [
    'src/pages/auth/ForgotPasswordPage.jsx',
    'src/pages/auth/ResetPasswordPage.jsx',
    'src/pages/auth/VerifyEmailPage.jsx',
    'src/pages/OnboardingPage.jsx',
    'src/pages/PetSelectionPage.jsx',
  ]) {
    assert.equal(readSrc(file).includes('PhantomCompanion'), false)
  }
})
