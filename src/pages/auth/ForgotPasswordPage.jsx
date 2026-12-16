import { useState } from 'react'
import { ArrowLeft, Mail } from 'lucide-react'
import { Link } from 'react-router-dom'
import { InputField, PrimaryButton } from '../../components/ui/index.js'
import { ROUTES } from '../../constants/app.js'
import { AuthAlert } from '../../features/authentication/AuthAlert.jsx'
import { AuthLayout } from '../../features/authentication/AuthLayout.jsx'
import { authService } from '../../features/authentication/authService.js'
import { validateForgotPasswordForm } from '../../features/authentication/authValidation.js'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'

/**
 * Forgot-password page with email validation and simulated success/error states.
 */
export function ForgotPasswordPage() {
  useDocumentTitle('Forgot Password')

  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [status, setStatus] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setStatus(null)

    const validationErrors = validateForgotPasswordForm({ email })
    if (validationErrors.email) {
      setError(validationErrors.email)
      return
    }

    setIsSubmitting(true)
    try {
      const redirectTo = `${window.location.origin}${ROUTES.RESET_PASSWORD}`
      const result = await authService.sendPasswordReset({ email, redirectTo })
      setStatus({ variant: result.ok ? 'success' : 'error', message: result.message })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your account email and we will send a recovery link."
      footer={
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            to={ROUTES.LOGIN}
            className="inline-flex items-center gap-1.5 font-medium text-accent-primary-soft transition-colors hover:text-accent-primary focus-visible:outline-none focus-visible:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to sign in</span>
          </Link>
          <span className="text-border-strong" aria-hidden="true">·</span>
          <Link
            to={ROUTES.RESET_PASSWORD}
            className="text-text-muted transition-colors hover:text-text-secondary focus-visible:outline-none focus-visible:underline"
          >
            Preview Reset Password UI
          </Link>
        </div>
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
          helperText="Tip: include 'error' in the email to preview the error alert state."
        />

        <PrimaryButton
          type="submit"
          loading={isSubmitting}
          className="w-full"
        >
          Send Reset Link
        </PrimaryButton>
      </form>
    </AuthLayout>
  )
}
