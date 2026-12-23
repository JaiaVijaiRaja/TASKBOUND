import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, ShieldAlert } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LoadingIndicator, PrimaryButton } from '../../components/ui/index.js'
import { ROUTES } from '../../constants/app.js'
import { AuthAlert } from '../../features/authentication/AuthAlert.jsx'
import { AuthLayout } from '../../features/authentication/AuthLayout.jsx'
import {
  MobileAuthButton,
  MobileAuthPasswordInput,
} from '../../features/authentication/MobileAuthFields.jsx'
import { MobileAuthLayout } from '../../features/authentication/MobileAuthLayout.jsx'
import { PasswordInput } from '../../features/authentication/PasswordInput.jsx'
import {
  authService,
  parseRecoveryCallbackParams,
} from '../../features/authentication/authService.js'
import { validateResetPasswordForm } from '../../features/authentication/authValidation.js'
import { evaluateRecoveryAccess } from '../../features/authentication/recoveryAccessUtils.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'
import { useResponsiveExperience } from '../../hooks/useResponsiveExperience.js'

/**
 * Reset-password page gated strictly behind a verified Supabase recovery session.
 * Rejects direct visits, logged-out visits, expired/invalid tokens, and normal sessions.
 */
export function ResetPasswordPage() {
  useDocumentTitle('Set New Password')
  const location = useLocation()
  const navigate = useNavigate()
  const { isMobile, isTablet } = useResponsiveExperience()
  const {
    isConfigured,
    isLoading,
    isAuthenticated,
    isRecoverySession,
    authorizeRecoverySession,
    clearRecoverySession,
  } = useAuth()

  const callbackInfo = useMemo(
    () => parseRecoveryCallbackParams(location.search, location.hash),
    [location.search, location.hash],
  )

  const [isVerifyingToken, setIsVerifyingToken] = useState(
    Boolean(callbackInfo.tokenHash),
  )
  const [tokenVerifyError, setTokenVerifyError] = useState('')
  const [hasCallbackTimedOut, setHasCallbackTimedOut] = useState(false)
  const [isCompleted, setIsCompleted] = useState(false)
  const verifiedTokenRef = useRef('')

  const [form, setForm] = useState({
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const tokenHash = callbackInfo.tokenHash
    if (!tokenHash || isRecoverySession || verifiedTokenRef.current === tokenHash) {
      return undefined
    }

    verifiedTokenRef.current = tokenHash
    let active = true

    authService.verifyRecoveryToken({ tokenHash }).then((result) => {
      if (!active) return
      if (result.ok && result.session) {
        authorizeRecoverySession(result.session)
        setTokenVerifyError('')
      } else {
        setTokenVerifyError(
          result.message ||
            'This password recovery link is invalid, expired, or has already been used.',
        )
      }
      setIsVerifyingToken(false)
    })

    return () => {
      active = false
    }
  }, [callbackInfo.tokenHash, isRecoverySession, authorizeRecoverySession])

  // If a PKCE code or recovery hash was present in the URL but Supabase did not
  // emit PASSWORD_RECOVERY within a short window, treat it as expired/invalid.
  useEffect(() => {
    const expectsAsyncCallback = Boolean(
      callbackInfo.code || callbackInfo.hasRecoveryHashToken,
    )
    if (!expectsAsyncCallback || isRecoverySession || callbackInfo.hasError) {
      return undefined
    }

    const timer = window.setTimeout(() => {
      setHasCallbackTimedOut(true)
    }, 4500)

    return () => window.clearTimeout(timer)
  }, [
    callbackInfo.code,
    callbackInfo.hasRecoveryHashToken,
    callbackInfo.hasError,
    isRecoverySession,
  ])

  const effectiveCallbackInfo = hasCallbackTimedOut
    ? {
        ...callbackInfo,
        code: '',
        hasRecoveryHashToken: false,
        hasError: true,
        errorMessage:
          'This password recovery link is invalid, expired, or has already been used. Please request a new one.',
      }
    : callbackInfo

  const access = evaluateRecoveryAccess({
    isConfigured,
    isLoading,
    isRecoverySession,
    isAuthenticated,
    isCompleted,
    callbackInfo: effectiveCallbackInfo,
    tokenVerifyError,
    isVerifyingToken,
  })

  const handleFieldChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting || access.status !== 'authorized') return

    setStatus(null)

    const validationErrors = validateResetPasswordForm(form)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setIsSubmitting(true)
    try {
      const result = await authService.updatePassword({
        password: form.password,
        isRecoveryVerified: isRecoverySession,
      })

      if (result.ok) {
        clearRecoverySession()
        setIsCompleted(true)
        setForm({ password: '', confirmPassword: '' })
        if (typeof window !== 'undefined' && window.history?.replaceState) {
          window.history.replaceState({}, document.title, ROUTES.RESET_PASSWORD)
        }
      }

      setStatus({
        variant: result.ok ? 'success' : 'error',
        message: result.message,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isMobile || isTablet) {
    const mobileTitle =
      access.status === 'completed' ? 'Password Updated' : 'Set a New Password'
    const mobileSubtitle =
      access.status === 'authorized'
        ? 'Choose a strong password for your TASKBOUND account.'
        : access.status === 'completed'
          ? 'Your recovery session has been closed for your security.'
          : 'Password resets require a verified recovery link.'

    return (
      <MobileAuthLayout
        title={mobileTitle}
        subtitle={mobileSubtitle}
        footer={
          <Link
            to={ROUTES.LOGIN}
            className="inline-flex min-h-10 items-center gap-1.5 font-semibold text-[#D4AF5F] underline underline-offset-4 transition-colors hover:text-[#E8C97A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Sign In</span>
          </Link>
        }
      >
        {access.status === 'verifying' && (
          <div className="flex flex-col items-center justify-center gap-3 py-6 text-center text-[#1A1611]">
            <LoadingIndicator label="Verifying your recovery link..." />
          </div>
        )}

        {access.status === 'completed' && (
          <div className="space-y-4">
            <AuthAlert
              variant="success"
              message={
                status?.message ||
                'Your password has been updated. Please sign in with your new password.'
              }
              className="!border-[#15803D]/35 !bg-[#15803D]/10 !text-[#15803D]"
            />
            <div className="flex items-center gap-2 rounded-2xl border border-[#15803D]/30 bg-[#15803D]/10 px-4 py-3 text-xs text-[#2A2319]">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#15803D]" aria-hidden="true" />
              <span>For your protection, this recovery link can no longer be reused.</span>
            </div>
            <MobileAuthButton
              type="button"
              onClick={() => navigate(ROUTES.LOGIN, { replace: true })}
            >
              <span>Sign In with New Password</span>
              <ArrowRight className="h-4 w-4 text-[#D4AF5F]" aria-hidden="true" />
            </MobileAuthButton>
          </div>
        )}

        {(access.status === 'rejected' || access.status === 'unauthorized') && (
          <div className="space-y-4">
            <AuthAlert
              variant="error"
              message={access.message}
              className="!border-[#B91C1C]/35 !bg-[#B91C1C]/10 !text-[#B91C1C]"
            />
            <div className="flex items-start gap-2.5 rounded-2xl border border-[#D6C296] bg-[#F2E6CC]/85 px-4 py-3 text-xs text-[#4A3F2D]">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#9B7228]" aria-hidden="true" />
              <span>
                Direct access to this page is blocked. Request a fresh recovery
                link from your email to verify ownership before resetting your
                password.
              </span>
            </div>
            <MobileAuthButton
              type="button"
              onClick={() => navigate(ROUTES.FORGOT_PASSWORD, { replace: true })}
            >
              <span>Request Recovery Link</span>
              <ArrowRight className="h-4 w-4 text-[#D4AF5F]" aria-hidden="true" />
            </MobileAuthButton>
          </div>
        )}

        {access.status === 'authorized' && (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <AuthAlert
              variant={status?.variant}
              message={status?.message}
              className={
                status?.variant === 'success'
                  ? '!border-[#15803D]/35 !bg-[#15803D]/10 !text-[#15803D]'
                  : '!border-[#B91C1C]/35 !bg-[#B91C1C]/10 !text-[#B91C1C]'
              }
            />

            <MobileAuthPasswordInput
              label="New Password"
              placeholder="Minimum 8 characters"
              autoComplete="new-password"
              value={form.password}
              onChange={handleFieldChange('password')}
              error={errors.password}
              disabled={isSubmitting}
            />

            <MobileAuthPasswordInput
              label="Confirm New Password"
              placeholder="Re-enter your new password"
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={handleFieldChange('confirmPassword')}
              error={errors.confirmPassword}
              disabled={isSubmitting}
            />

            <p className="text-xs text-[#5E523F]">
              Password must be at least 8 characters.
            </p>

            <MobileAuthButton
              type="submit"
              loading={isSubmitting}
              disabled={isSubmitting}
            >
              <span>Update Password</span>
              <ArrowRight className="h-4 w-4 text-[#D4AF5F]" aria-hidden="true" />
            </MobileAuthButton>
          </form>
        )}
      </MobileAuthLayout>
    )
  }

  return (
    <AuthLayout
      title={access.status === 'completed' ? 'Password' : 'Set a new'}
      accentTitle={access.status === 'completed' ? 'updated' : 'password'}
      subtitle={
        access.status === 'authorized'
          ? 'Choose a strong password for your TASKBOUND account.'
          : access.status === 'completed'
            ? 'Your recovery session has been closed for your security.'
            : 'Password resets require a verified recovery link.'
      }
      footer={
        <Link
          to={ROUTES.LOGIN}
          className="inline-flex min-h-10 items-center gap-1.5 font-medium text-accent-primary-soft transition-colors hover:text-accent-primary focus-visible:outline-none focus-visible:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to sign in</span>
        </Link>
      }
    >
      {access.status === 'verifying' && (
        <div className="flex flex-col items-center justify-center gap-3 py-6 text-center">
          <LoadingIndicator label="Verifying your recovery link..." />
        </div>
      )}

      {access.status === 'completed' && (
        <div className="space-y-4">
          <AuthAlert
            variant="success"
            message={
              status?.message ||
              'Your password has been updated. Please sign in with your new password.'
            }
          />
          <div className="flex items-center gap-2 rounded-lg border border-success/30 bg-success/10 px-4 py-3 text-xs text-text-secondary">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
            <span>For your protection, this recovery link can no longer be reused.</span>
          </div>
          <PrimaryButton
            type="button"
            onClick={() => navigate(ROUTES.LOGIN, { replace: true })}
            className="min-h-11 w-full bg-gradient-to-r from-sky-500 via-blue-500 to-violet-500 font-semibold"
          >
            <span className="inline-flex items-center gap-2">
              <span>Sign In with New Password</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </PrimaryButton>
        </div>
      )}

      {(access.status === 'rejected' || access.status === 'unauthorized') && (
        <div className="space-y-4">
          <AuthAlert variant="error" message={access.message} />

          <div className="flex items-start gap-2.5 rounded-lg border border-border-subtle bg-bg-secondary/60 px-4 py-3 text-xs text-text-secondary">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
            <span>
              Direct access to this page is blocked. Request a fresh recovery link
              from your email to verify ownership before resetting your password.
            </span>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <PrimaryButton
              type="button"
              onClick={() => navigate(ROUTES.FORGOT_PASSWORD, { replace: true })}
              className="min-h-11 flex-1 bg-gradient-to-r from-sky-500 via-blue-500 to-violet-500 font-semibold"
            >
              Request Recovery Link
            </PrimaryButton>
          </div>
        </div>
      )}

      {access.status === 'authorized' && (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <AuthAlert variant={status?.variant} message={status?.message} />

          <PasswordInput
            label="New password"
            placeholder="Minimum 8 characters"
            autoComplete="new-password"
            value={form.password}
            onChange={handleFieldChange('password')}
            error={errors.password}
            helperText="Use at least 8 characters."
            disabled={isSubmitting}
          />

          <PasswordInput
            label="Confirm new password"
            placeholder="Re-enter your new password"
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={handleFieldChange('confirmPassword')}
            error={errors.confirmPassword}
            disabled={isSubmitting}
          />

          <PrimaryButton
            type="submit"
            loading={isSubmitting}
            disabled={isSubmitting}
            className="min-h-11 w-full bg-gradient-to-r from-sky-500 via-blue-500 to-violet-500 font-semibold shadow-lg shadow-blue-500/20 hover:from-sky-400 hover:via-blue-400 hover:to-violet-400"
          >
            Update Password
          </PrimaryButton>
        </form>
      )}
    </AuthLayout>
  )
}
