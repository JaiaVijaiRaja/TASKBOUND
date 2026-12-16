import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PrimaryButton } from '../../components/ui/index.js'
import { ROUTES } from '../../constants/app.js'
import { AuthAlert } from '../../features/authentication/AuthAlert.jsx'
import { AuthLayout } from '../../features/authentication/AuthLayout.jsx'
import { PasswordInput } from '../../features/authentication/PasswordInput.jsx'
import { authService } from '../../features/authentication/authService.js'
import { validateResetPasswordForm } from '../../features/authentication/authValidation.js'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'

/**
 * UI-only reset-password page for setting and confirming a new password.
 */
export function ResetPasswordPage() {
  useDocumentTitle('Set New Password')

  const [form, setForm] = useState({
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleFieldChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setStatus(null)

    const validationErrors = validateResetPasswordForm(form)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setIsSubmitting(true)
    try {
      const result = await authService.updatePassword({ password: form.password })
      setStatus({ variant: result.ok ? 'success' : 'error', message: result.message })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Set a new password"
      subtitle="Choose a strong password for your TASKBOUND account."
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
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <AuthAlert variant={status?.variant} message={status?.message} />

        <PasswordInput
          label="New password"
          placeholder="Minimum 8 characters"
          autoComplete="new-password"
          value={form.password}
          onChange={handleFieldChange('password')}
          error={errors.password}
        />

        <PasswordInput
          label="Confirm new password"
          placeholder="Re-enter your new password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={handleFieldChange('confirmPassword')}
          error={errors.confirmPassword}
        />

        <PrimaryButton
          type="submit"
          loading={isSubmitting}
          className="w-full"
        >
          Update Password
        </PrimaryButton>
      </form>
    </AuthLayout>
  )
}
