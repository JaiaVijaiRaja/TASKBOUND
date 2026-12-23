import { useState } from 'react'
import { ArrowLeft, ArrowRight, Mail } from 'lucide-react'
import { Link } from 'react-router-dom'
import { InputField, PrimaryButton } from '../../components/ui/index.js'
import { ROUTES } from '../../constants/app.js'
import { AuthAlert } from '../../features/authentication/AuthAlert.jsx'
import { AuthLayout } from '../../features/authentication/AuthLayout.jsx'
import {
  MobileAuthButton,
  MobileAuthInput,
} from '../../features/authentication/MobileAuthFields.jsx'
import { MobileAuthLayout } from '../../features/authentication/MobileAuthLayout.jsx'
import {
  authService,
  buildPasswordResetRedirectUrl,
} from '../../features/authentication/authService.js'
import { validateForgotPasswordForm } from '../../features/authentication/authValidation.js'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'
import { useResponsiveExperience } from '../../hooks/useResponsiveExperience.js'

/**
 * Forgot-password page sending Supabase Auth password recovery emails
 * with neutral confirmation messaging and duplicate-submit protection.
 */
export function ForgotPasswordPage() {
  useDocumentTitle('Forgot Password')
  const { isMobile, isTablet } = useResponsiveExperience()

  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [status, setStatus] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting) return

    setStatus(null)

    const validationErrors = validateForgotPasswordForm({ email })
    if (validationErrors.email) {
      setError(validationErrors.email)
      return
    }

    setIsSubmitting(true)
    try {
      const redirectTo = buildPasswordResetRedirectUrl()
      const result = await authService.sendPasswordReset({ email, redirectTo })
      setStatus({ variant: result.ok ? 'success' : 'error', message: result.message })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isMobile || isTablet) {
    return (
      <MobileAuthLayout
        title="Reset Your Password"
        subtitle="Enter your registered email and we will send a recovery link."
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

          <MobileAuthInput
            type="email"
            label="Email Address"
            placeholder="you@example.com"
            autoComplete="email"
            leftIcon={Mail}
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              if (error) setError('')
            }}
            error={error}
            disabled={isSubmitting}
          />

          <MobileAuthButton
            type="submit"
            loading={isSubmitting}
            disabled={isSubmitting}
            className="mt-1"
          >
            <span>Send Reset Link</span>
            <ArrowRight className="h-4 w-4 text-[#D4AF5F]" aria-hidden="true" />
          </MobileAuthButton>
        </form>
      </MobileAuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Reset your"
      accentTitle="password"
      subtitle="Enter your account email and we will send a recovery link."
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
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <AuthAlert variant={status?.variant} message={status?.message} />

        <InputField
          type="email"
          label="Email address"
          placeholder="you@example.com"
          autoComplete="email"
          leftIcon={Mail}
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            if (error) setError('')
          }}
          error={error}
          disabled={isSubmitting}
        />

        <PrimaryButton
          type="submit"
          loading={isSubmitting}
          disabled={isSubmitting}
          className="min-h-11 w-full bg-gradient-to-r from-sky-500 via-blue-500 to-violet-500 font-semibold shadow-lg shadow-blue-500/20 hover:from-sky-400 hover:via-blue-400 hover:to-violet-400"
        >
          Send Reset Link
        </PrimaryButton>
      </form>
    </AuthLayout>
  )
}
