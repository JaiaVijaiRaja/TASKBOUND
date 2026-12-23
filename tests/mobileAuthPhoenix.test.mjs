import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

function readSrc(relPath) {
  return fs.readFileSync(path.resolve(relPath), 'utf8')
}

test('MobileAuthLayout uses actual BrandMark and black-and-gold ivory styling', () => {
  const source = readSrc('src/features/authentication/MobileAuthLayout.jsx')
  assert.ok(source.includes('<BrandMark />'))
  assert.ok(source.includes('bg-[#090806]'))
  assert.ok(source.includes('bg-[#FAF0D7]'))
  assert.ok(source.includes('font-serif'))
})

test('Sign-In and Sign-Up apply black-and-gold MobileAuthLayout on isMobile || isTablet and preserve Desktop AuthLayout', () => {
  const loginSource = readSrc('src/pages/auth/LoginPage.jsx')
  const signUpSource = readSrc('src/pages/auth/SignUpPage.jsx')

  assert.ok(loginSource.includes('useResponsiveExperience'))
  assert.ok(loginSource.includes('if (isMobile || isTablet)'))
  assert.ok(loginSource.includes('{isMobile && <PhantomCompanion />}'))
  assert.ok(loginSource.includes('<MobileAuthLayout'))
  assert.ok(loginSource.includes('<AuthLayout'))
  assert.ok(loginSource.includes('<DragonCompanion />'))
  assert.ok(loginSource.includes('ROUTES.FORGOT_PASSWORD'))

  assert.ok(signUpSource.includes('useResponsiveExperience'))
  assert.ok(signUpSource.includes('if (isMobile || isTablet)'))
  assert.ok(signUpSource.includes('{isMobile && <PhantomCompanion />}'))
  assert.ok(signUpSource.includes('<MobileAuthLayout'))
  assert.ok(signUpSource.includes('<AuthLayout'))
  assert.ok(signUpSource.includes('<DragonCompanion />'))
})

test('Mobile auth UI excludes Continue with Google, Vault, 2FA, and Sync', () => {
  const files = [
    'src/features/authentication/MobileAuthLayout.jsx',
    'src/features/authentication/MobileAuthFields.jsx',
    'src/pages/auth/LoginPage.jsx',
    'src/pages/auth/SignUpPage.jsx',
  ]

  const forbiddenTerms = ['Continue with Google', 'Vault', '2FA', 'Sync']
  for (const file of files) {
    const content = readSrc(file)
    for (const term of forbiddenTerms) {
      assert.equal(
        content.includes(term),
        false,
        `Expected ${file} not to contain "${term}"`,
      )
    }
  }
})

test('Sign-Up page and validation exclude Terms & Conditions across all experiences', async () => {
  const { validateSignUpForm } = await import(
    '../src/features/authentication/authValidation.js'
  )
  const signUpSource = readSrc('src/pages/auth/SignUpPage.jsx')
  assert.equal(signUpSource.includes('Terms & Conditions'), false)
  assert.equal(signUpSource.includes('acceptedTerms'), false)

  const errors = validateSignUpForm({
    fullName: 'Aria Vance',
    email: 'aria@example.com',
    password: 'StrongPassword123',
    confirmPassword: 'StrongPassword123',
  })
  assert.deepEqual(errors, {})
})

test('Forgot Password uses MobileAuthLayout on isMobile || isTablet and preserves Desktop AuthLayout', () => {
  const forgotSource = readSrc('src/pages/auth/ForgotPasswordPage.jsx')

  assert.ok(forgotSource.includes('useResponsiveExperience'))
  assert.ok(forgotSource.includes('if (isMobile || isTablet)'))
  assert.ok(forgotSource.includes('<MobileAuthLayout'))
  assert.ok(forgotSource.includes('<AuthLayout'))
  assert.ok(forgotSource.includes('authService.sendPasswordReset'))
  assert.ok(forgotSource.includes('buildPasswordResetRedirectUrl'))
  assert.ok(forgotSource.includes('ROUTES.LOGIN'))

  for (const term of ['Continue with Google', 'Vault', '2FA', 'Sync']) {
    assert.equal(forgotSource.includes(term), false)
  }
})
