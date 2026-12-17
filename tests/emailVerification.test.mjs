import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  buildEmailRedirectUrl,
  createAuthService,
  isUserEmailVerified,
  parseVerificationUrlParams,
} from '../src/features/authentication/authService.js'
import { evaluateProtectedAccess } from '../src/features/authentication/protectedRouteUtils.js'

describe('Email Verification Audit & Tests', () => {
  it('builds the /verify-email redirect URL from origin', () => {
    assert.equal(
      buildEmailRedirectUrl('http://localhost:5173'),
      'http://localhost:5173/verify-email',
    )
    assert.equal(
      buildEmailRedirectUrl('https://taskbound.app'),
      'https://taskbound.app/verify-email',
    )
  })

  it('constructs Supabase signUp request with emailRedirectTo and display_name', async () => {
    let capturedArgs = null
    const mockClient = {
      auth: {
        async signUp(args) {
          capturedArgs = args
          return {
            data: { user: { id: 'u1', email: 'aria@example.com', email_confirmed_at: null }, session: null },
            error: null,
          }
        },
      },
    }

    const service = createAuthService(mockClient, true)
    const result = await service.signUp({
      fullName: '  Aria Vance ',
      email: ' aria@example.com ',
      password: 'Password123!',
      emailRedirectTo: 'http://localhost:5173/verify-email',
    })

    assert.equal(capturedArgs.email, 'aria@example.com')
    assert.equal(capturedArgs.options.emailRedirectTo, 'http://localhost:5173/verify-email')
    assert.equal(capturedArgs.options.data.display_name, 'Aria Vance')
    assert.equal(result.ok, true)
    assert.equal(result.needsEmailConfirmation, true)
    assert.equal(result.session, null)
  })

  it('handles already-registered email errors safely', async () => {
    const mockClient = {
      auth: {
        async signUp() {
          return {
            data: { user: null, session: null },
            error: { message: 'User already registered' },
          }
        },
      },
    }

    const service = createAuthService(mockClient, true)
    const result = await service.signUp({
      fullName: 'Aria',
      email: 'existing@example.com',
      password: 'Password123!',
      emailRedirectTo: 'http://localhost:5173/verify-email',
    })

    assert.equal(result.ok, false)
    assert.equal(
      result.message,
      'This email address is already registered. Try signing in instead.',
    )
  })

  it('supports resending verification email with redirect URL', async () => {
    let resendPayload = null
    const mockClient = {
      auth: {
        async resend(payload) {
          resendPayload = payload
          return { error: null }
        },
      },
    }

    const service = createAuthService(mockClient, true)
    const result = await service.resendVerificationEmail({
      email: 'aria@example.com',
      emailRedirectTo: 'http://localhost:5173/verify-email',
    })

    assert.equal(resendPayload.type, 'signup')
    assert.equal(resendPayload.email, 'aria@example.com')
    assert.equal(resendPayload.options.emailRedirectTo, 'http://localhost:5173/verify-email')
    assert.equal(result.ok, true)
  })

  it('blocks unverified login attempts when email_confirmed_at is missing', async () => {
    const mockClient = {
      auth: {
        async signInWithPassword() {
          return {
            data: {
              user: { id: 'u1', email: 'aria@example.com', email_confirmed_at: null },
              session: { access_token: 'tok' },
            },
            error: null,
          }
        },
      },
    }

    const service = createAuthService(mockClient, true)
    const result = await service.signIn({
      email: 'aria@example.com',
      password: 'Password123!',
    })

    assert.equal(result.ok, false)
    assert.equal(result.needsEmailConfirmation, true)
    assert.equal(result.session, null)
  })

  it('recognizes verified session and allows ProtectedRoute access', () => {
    const verifiedUser = { id: 'u1', email_confirmed_at: '2026-12-17T10:00:00Z' }
    assert.equal(isUserEmailVerified(verifiedUser), true)
    assert.equal(isUserEmailVerified({ id: 'u1', email_confirmed_at: null }), false)

    assert.deepEqual(
      evaluateProtectedAccess({
        isConfigured: true,
        isLoading: false,
        isAuthenticated: true,
        isEmailVerified: true,
      }),
      { status: 'allow' },
    )

    assert.deepEqual(
      evaluateProtectedAccess({
        isConfigured: true,
        isLoading: false,
        isAuthenticated: true,
        isEmailVerified: false,
      }),
      { status: 'redirect_verify' },
    )

    assert.deepEqual(
      evaluateProtectedAccess({
        isConfigured: true,
        isLoading: false,
        isAuthenticated: false,
        isEmailVerified: false,
      }),
      { status: 'redirect_login' },
    )
  })

  it('parses expired or already-used verification link errors from URL', () => {
    const expired = parseVerificationUrlParams(
      '?error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired',
      '',
    )
    assert.equal(expired.hasError, true)
    assert.match(expired.errorMessage, /expired|already been used/i)

    const clean = parseVerificationUrlParams('', '')
    assert.equal(clean.hasError, false)
  })
})
