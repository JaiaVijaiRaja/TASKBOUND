import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildPasswordResetRedirectUrl,
  createAuthService,
  parseRecoveryCallbackParams,
} from '../src/features/authentication/authService.js'
import {
  validateForgotPasswordForm,
  validateResetPasswordForm,
} from '../src/features/authentication/authValidation.js'
import { evaluateRecoveryAccess } from '../src/features/authentication/recoveryAccessUtils.js'

test('1. Forgot Password form validation rejects empty/invalid emails and accepts valid email', () => {
  assert.equal(
    validateForgotPasswordForm({ email: '' }).email,
    'Email address is required.',
  )
  assert.equal(
    validateForgotPasswordForm({ email: 'not-an-email' }).email,
    'Enter a valid email address.',
  )
  assert.deepEqual(validateForgotPasswordForm({ email: 'player@taskbound.app' }), {})
})

test('2 & 3. Recovery email request invokes resetPasswordForEmail with /reset-password and returns neutral message', async () => {
  const calls = []
  const mockClient = {
    auth: {
      async resetPasswordForEmail(email, options) {
        calls.push({ email, options })
        return { error: null }
      },
    },
  }

  const service = createAuthService(mockClient, true)
  const redirectTo = buildPasswordResetRedirectUrl('https://taskbound-vert.vercel.app')
  assert.equal(redirectTo, 'https://taskbound-vert.vercel.app/reset-password')

  const result = await service.sendPasswordReset({
    email: '  player@example.com  ',
    redirectTo,
  })

  assert.equal(result.ok, true)
  assert.equal(calls.length, 1)
  assert.equal(calls[0].email, 'player@example.com')
  assert.equal(calls[0].options.redirectTo, 'https://taskbound-vert.vercel.app/reset-password')
  assert.equal(
    result.message,
    'If an account exists for this email address, a password recovery link will be sent.',
  )
  // Neutrality check: must not echo email or confirm account existence
  assert.equal(result.message.includes('player@example.com'), false)
})

test('4. Valid recovery callback & onAuthStateChange forward PASSWORD_RECOVERY event and verifyOtp', async () => {
  let receivedEvent = ''
  let receivedSession = null
  const recoverySession = { user: { id: 'u-1', email: 'player@example.com' } }

  const mockClient = {
    auth: {
      onAuthStateChange(cb) {
        cb('PASSWORD_RECOVERY', recoverySession)
        return { data: { subscription: { unsubscribe() {} } } }
      },
      async verifyOtp({ token_hash, type }) {
        assert.equal(token_hash, 'valid_hash_123')
        assert.equal(type, 'recovery')
        return { data: { session: recoverySession }, error: null }
      },
    },
  }

  const service = createAuthService(mockClient, true)
  const unsubscribe = service.onAuthStateChange((session, event) => {
    receivedSession = session
    receivedEvent = event
  })
  unsubscribe()

  assert.equal(receivedEvent, 'PASSWORD_RECOVERY')
  assert.deepEqual(receivedSession, recoverySession)

  const parsed = parseRecoveryCallbackParams('?token_hash=valid_hash_123&type=recovery', '')
  assert.equal(parsed.tokenHash, 'valid_hash_123')
  assert.equal(parsed.hasError, false)

  const verified = await service.verifyRecoveryToken({ tokenHash: parsed.tokenHash })
  assert.equal(verified.ok, true)
  assert.deepEqual(verified.session, recoverySession)
})

test('5 & 6. Invalid and expired recovery tokens are rejected cleanly', async () => {
  const expiredParams = parseRecoveryCallbackParams(
    '',
    '#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired',
  )
  assert.equal(expiredParams.hasError, true)
  assert.ok(expiredParams.errorMessage.length > 0)

  const mockClient = {
    auth: {
      async verifyOtp() {
        return {
          data: { session: null },
          error: { message: 'Token has expired or is invalid' },
        }
      },
    },
  }
  const service = createAuthService(mockClient, true)

  const missingTokenResult = await service.verifyRecoveryToken({ tokenHash: '' })
  assert.equal(missingTokenResult.ok, false)

  const invalidTokenResult = await service.verifyRecoveryToken({ tokenHash: 'bad_token' })
  assert.equal(invalidTokenResult.ok, false)
  assert.ok(invalidTokenResult.message.length > 0)

  const access = evaluateRecoveryAccess({
    isConfigured: true,
    isLoading: false,
    isRecoverySession: false,
    isAuthenticated: false,
    callbackInfo: expiredParams,
  })
  assert.equal(access.status, 'rejected')
})

test('7 & 8. Direct reset-route access and normal authenticated sessions cannot authorize password reset', async () => {
  // Direct visit while logged out
  const loggedOutAccess = evaluateRecoveryAccess({
    isConfigured: true,
    isLoading: false,
    isRecoverySession: false,
    isAuthenticated: false,
    callbackInfo: parseRecoveryCallbackParams('', ''),
  })
  assert.equal(loggedOutAccess.status, 'unauthorized')

  // Normal logged-in session (NOT a PASSWORD_RECOVERY session)
  const normalSessionAccess = evaluateRecoveryAccess({
    isConfigured: true,
    isLoading: false,
    isRecoverySession: false,
    isAuthenticated: true,
    callbackInfo: parseRecoveryCallbackParams('', ''),
  })
  assert.equal(normalSessionAccess.status, 'unauthorized')

  // Service layer defense-in-depth rejects updatePassword without isRecoveryVerified
  let updateCalled = false
  const mockClient = {
    auth: {
      async updateUser() {
        updateCalled = true
        return { error: null }
      },
    },
  }
  const service = createAuthService(mockClient, true)
  const blockedResult = await service.updatePassword({
    password: 'NewStrongPassword123',
    isRecoveryVerified: false,
  })
  assert.equal(blockedResult.ok, false)
  assert.equal(updateCalled, false)
})

test('9. Password mismatch and policy violations are rejected by reset validation', () => {
  const shortErrors = validateResetPasswordForm({
    password: 'short',
    confirmPassword: 'short',
  })
  assert.equal(shortErrors.password, 'Password must be at least 8 characters.')

  const mismatchErrors = validateResetPasswordForm({
    password: 'ValidPassword123',
    confirmPassword: 'DifferentPassword123',
  })
  assert.equal(mismatchErrors.confirmPassword, 'Passwords do not match.')

  const validErrors = validateResetPasswordForm({
    password: 'ValidPassword123',
    confirmPassword: 'ValidPassword123',
  })
  assert.deepEqual(validErrors, {})
})

test('10, 11 & 12. Verified recovery session updates password, cleans up recovery session, and blocks reuse', async () => {
  const events = []
  const mockClient = {
    auth: {
      async updateUser({ password }) {
        events.push(`updateUser:${password.length}`)
        return { error: null }
      },
      async signOut() {
        events.push('signOut')
        return { error: null }
      },
    },
  }

  const authorizedAccess = evaluateRecoveryAccess({
    isConfigured: true,
    isLoading: false,
    isRecoverySession: true,
    isAuthenticated: true,
    callbackInfo: parseRecoveryCallbackParams('', ''),
  })
  assert.equal(authorizedAccess.status, 'authorized')

  const service = createAuthService(mockClient, true)
  const updateResult = await service.updatePassword({
    password: 'NewSecurePassword!99',
    isRecoveryVerified: true,
  })

  assert.equal(updateResult.ok, true)
  assert.deepEqual(events, ['updateUser:20', 'signOut'])

  // Completed recovery flow cannot be reused
  const completedAccess = evaluateRecoveryAccess({
    isConfigured: true,
    isLoading: false,
    isRecoverySession: true,
    isAuthenticated: true,
    isCompleted: true,
  })
  assert.equal(completedAccess.status, 'completed')
})

test('13. Non-recovery hash tokens do not trigger recovery verifying state', () => {
  const signupHash = parseRecoveryCallbackParams('', '#access_token=abc&type=signup')
  assert.equal(signupHash.hasRecoveryHashToken, false)

  const blocked = evaluateRecoveryAccess({
    isConfigured: true,
    isLoading: false,
    isRecoverySession: false,
    isAuthenticated: false,
    callbackInfo: signupHash,
  })
  assert.equal(blocked.status, 'unauthorized')

  const pkceParams = parseRecoveryCallbackParams('?code=pkce_123', '')
  assert.equal(pkceParams.code, 'pkce_123')
  const verifying = evaluateRecoveryAccess({
    isConfigured: true,
    isLoading: false,
    isRecoverySession: false,
    isAuthenticated: false,
    callbackInfo: pkceParams,
  })
  assert.equal(verifying.status, 'verifying')
})
