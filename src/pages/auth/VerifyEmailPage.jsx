import { useState } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, Mail, RefreshCw } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { BrandMark } from '../../components/common/BrandMark.jsx'
import {
  InputField,
  LoadingIndicator,
  PrimaryButton,
  SecondaryButton,
} from '../../components/ui/index.js'
import { ROUTES } from '../../constants/app.js'
import { AuthAlert } from '../../features/authentication/AuthAlert.jsx'
import { AuthLayout } from '../../features/authentication/AuthLayout.jsx'
import {
  authService,
  buildEmailRedirectUrl,
  parseVerificationUrlParams,
} from '../../features/authentication/authService.js'
import { validateEmail } from '../../features/authentication/authValidation.js'
import { MobileNebulaShell } from '../../features/onboarding/MobileNebulaShell.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'
import { useResponsiveExperience } from '../../hooks/useResponsiveExperience.js'

/**
 * Dedicated email verification confirmation, callback, and resend page.
 */
export function VerifyEmailPage() {
  useDocumentTitle('Verify Email')
  const location = useLocation()
  const navigate = useNavigate()
  const { isMobile, isTablet } = useResponsiveExperience()
  const { isLoading, isAuthenticated, isEmailVerified, user } = useAuth()

  const initialEmail = location.state?.email || user?.email || ''
  const [email, setEmail] = useState(initialEmail)
  const [emailError, setEmailError] = useState('')
  const [resendStatus, setResendStatus] = useState(null)
  const [isResending, setIsResending] = useState(false)

  const urlCheck = parseVerificationUrlParams(location.search, location.hash)
  const isVerified = isAuthenticated && isEmailVerified && !urlCheck.hasError

  const verificationBody = isLoading ? (
    <div className="flex justify-center py-6">
      <LoadingIndicator label="Checking verification status..." />
    </div>
  ) : isVerified ? (
    <div className="space-y-4">
      <AuthAlert
        variant="success"
        message={`Verified as ${user?.email || email || 'your account'}.`}
      />
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <PrimaryButton
          className="min-h-11 flex-1 bg-gradient-to-r from-violet-500 via-purple-500 to-[#C99B3B] font-semibold sm:from-sky-500 sm:via-blue-500 sm:to-violet-500"
          onClick={() => navigate(ROUTES.ONBOARDING, { replace: true })}
        >
          <span className="inline-flex items-center gap-2">
            <span>Continue to Onboarding</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </PrimaryButton>
        <SecondaryButton
          className="min-h-11"
          onClick={() => navigate(ROUTES.TASKS, { replace: true })}
        >
          My Tasks
        </SecondaryButton>
      </div>
    </div>
  ) : (
    <div className="space-y-4">
      {urlCheck.hasError && (
        <AuthAlert variant="error" message={urlCheck.errorMessage} />
      )}

      {!urlCheck.hasError && (
        <div className="flex items-start gap-3 rounded-xl border border-border-subtle bg-bg-secondary/70 p-4 text-xs leading-relaxed text-text-secondary">
          <CheckCircle2
            className="mt-0.5 h-4 w-4 shrink-0 text-accent-primary-soft"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="wrap-safe font-medium text-text-primary">
              Verification link sent{email ? ` to ${email}` : ''}
            </p>
            <p className="wrap-safe mt-1">
              Open the email and click the confirmation link to activate your
              account. Check your spam folder if you do not see it within a
              minute.
            </p>
          </div>
        </div>
      )}

      <AuthAlert
        variant={resendStatus?.variant}
        message={resendStatus?.message}
      />

      <form onSubmit={handleResend} noValidate className="space-y-3">
        <InputField
          type="email"
          label="Email address"
          placeholder="you@example.com"
          leftIcon={Mail}
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            if (emailError) setEmailError('')
          }}
          error={emailError}
        />

        <PrimaryButton
          type="submit"
          loading={isResending}
          leftIcon={RefreshCw}
          className="min-h-11 w-full"
        >
          Resend Verification Email
        </PrimaryButton>
      </form>
    </div>
  )

  if (isMobile || isTablet) {
    return (
      <MobileNebulaShell>
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-2">
            <BrandMark compactOnNarrow />
          </div>

          <section className="relative min-w-0 overflow-hidden rounded-2xl border border-[#D4AF5F]/35 bg-[#160D28]/90 p-5 shadow-[0_20px_50px_rgba(0,0,0,0.65)] backdrop-blur-xl">
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D4AF5F]/70 to-transparent"
            />
            <header className="mb-5 space-y-1.5">
              <h1 className="wrap-safe font-display text-2xl font-bold tracking-tight text-slate-50">
                {isVerified ? 'Email' : 'Verify your'}{' '}
                <span className="bg-gradient-to-r from-violet-200 via-purple-200 to-[#E8C97A] bg-clip-text text-transparent">
                  {isVerified ? 'verified' : 'email'}
                </span>
              </h1>
              <p className="wrap-safe text-xs leading-relaxed text-slate-200">
                {isVerified
                  ? 'Your account is confirmed and ready for your journey.'
                  : 'Confirm your email address to activate your TASKBOUND account.'}
              </p>
            </header>

            {verificationBody}

            <div className="mt-5 border-t border-white/10 pt-4 text-center text-xs">
              <Link
                to={ROUTES.LOGIN}
                className="inline-flex min-h-10 items-center gap-1.5 font-medium text-[#E8C97A] transition-colors hover:text-[#F4DDA0]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Back to sign in</span>
              </Link>
            </div>
          </section>
        </div>
      </MobileNebulaShell>
    )
  }

  const handleResend = async (event) => {
    event.preventDefault()
    setResendStatus(null)

    const validationError = validateEmail(email)
    if (validationError) {
      setEmailError(validationError)
      return
    }

    setIsResending(true)
    try {
      const result = await authService.resendVerificationEmail({
        email,
        emailRedirectTo: buildEmailRedirectUrl(),
      })
      setResendStatus({
        variant: result.ok ? 'success' : 'error',
        message: result.message,
      })
    } finally {
      setIsResending(false)
    }
  }

  return (
    <AuthLayout
      title={isVerified ? 'Email' : 'Verify your'}
      accentTitle={isVerified ? 'verified' : 'email'}
      subtitle={
        isVerified
          ? 'Your account is confirmed and ready for your journey.'
          : 'Confirm your email address to activate your TASKBOUND account.'
      }
      backgroundImage="/backgrounds/login-backdrop.png"
      footer={
        <Link
          to={ROUTES.LOGIN}
          className="inline-flex items-center gap-1.5 font-medium text-accent-primary-soft transition-colors hover:text-accent-primary focus-visible:outline-none focus-visible:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to sign in</span>
        </Link>
      }
    >
      {isLoading ? (
        <div className="flex justify-center py-6">
          <LoadingIndicator label="Checking verification status..." />
        </div>
      ) : isVerified ? (
        <div className="space-y-4">
          <AuthAlert
            variant="success"
            message={`Verified as ${user?.email || email || 'your account'}.`}
          />
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <PrimaryButton
              className="flex-1 bg-gradient-to-r from-sky-500 via-blue-500 to-violet-500 font-semibold"
              onClick={() => navigate(ROUTES.ONBOARDING, { replace: true })}
            >
              <span className="inline-flex items-center gap-2">
                <span>Continue to Onboarding</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </PrimaryButton>
            <SecondaryButton
              onClick={() => navigate(ROUTES.TASKS, { replace: true })}
            >
              My Tasks
            </SecondaryButton>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {urlCheck.hasError && (
            <AuthAlert variant="error" message={urlCheck.errorMessage} />
          )}

          {!urlCheck.hasError && (
            <div className="flex items-start gap-3 rounded-xl border border-border-subtle bg-bg-secondary/70 p-4 text-xs leading-relaxed text-text-secondary">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-accent-primary-soft"
                aria-hidden="true"
              />
              <div>
                <p className="font-medium text-text-primary">
                  Verification link sent{email ? ` to ${email}` : ''}
                </p>
                <p className="mt-1">
                  Open the email and click the confirmation link to activate your
                  account. Check your spam folder if you do not see it within a
                  minute.
                </p>
              </div>
            </div>
          )}

          <AuthAlert
            variant={resendStatus?.variant}
            message={resendStatus?.message}
          />

          <form onSubmit={handleResend} noValidate className="space-y-3">
            <InputField
              type="email"
              label="Email address"
              placeholder="you@example.com"
              leftIcon={Mail}
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                if (emailError) setEmailError('')
              }}
              error={emailError}
            />

            <PrimaryButton
              type="submit"
              loading={isResending}
              leftIcon={RefreshCw}
              className="w-full"
            >
              Resend Verification Email
            </PrimaryButton>
          </form>
        </div>
      )}
    </AuthLayout>
  )
}
