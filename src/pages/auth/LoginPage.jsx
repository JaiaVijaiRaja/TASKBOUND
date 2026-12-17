import { useState } from 'react'
import { ArrowRight, Mail } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Checkbox, InputField, PrimaryButton } from '../../components/ui/index.js'
import { ROUTES } from '../../constants/app.js'
import { AuthAlert } from '../../features/authentication/AuthAlert.jsx'
import { AuthLayout } from '../../features/authentication/AuthLayout.jsx'
import { DragonCompanion } from '../../features/authentication/components/DragonCompanion.jsx'
import { useAuthCurtain } from '../../features/authentication/authCurtainContext.js'
import { PasswordInput } from '../../features/authentication/PasswordInput.jsx'
import { authService } from '../../features/authentication/authService.js'
import { validateLoginForm } from '../../features/authentication/authValidation.js'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'

/**
 * Login page with client-side validation and simulated submission feedback.
 */
export function LoginPage() {
  useDocumentTitle('Sign In')
  const navigate = useNavigate()
  const curtain = useAuthCurtain()

  const [form, setForm] = useState({
    email: '',
    password: '',
    rememberMe: false,
  })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleFieldChange = (field) => (event) => {
    const value =
      event.target.type === 'checkbox' ? event.target.checked : event.target.value
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setStatus(null)

    const validationErrors = validateLoginForm(form)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setIsSubmitting(true)
    try {
      const result = await authService.signIn({
        email: form.email,
        password: form.password,
      })
      setStatus({ variant: result.ok ? 'success' : 'error', message: result.message })
      if (result.ok) {
        navigate(ROUTES.DASHBOARD, { replace: true })
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <DragonCompanion />
      <AuthLayout
      title="Welcome"
      accentTitle="back"
      subtitle="Sign in to continue your quests and companion progress."
      backgroundImage="/backgrounds/login-backdrop.png"
      footer={
        <>
          New to TASKBOUND?{' '}
          <Link
            to={ROUTES.SIGNUP}
            onClick={(event) => {
              if (curtain?.navigateWithCurtain) {
                event.preventDefault()
                curtain.navigateWithCurtain(ROUTES.SIGNUP)
              }
            }}
            className="font-medium text-accent-primary-soft transition-colors hover:text-accent-primary focus-visible:outline-none focus-visible:underline"
          >
            Create an account
          </Link>
        </>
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
          value={form.email}
          onChange={handleFieldChange('email')}
          error={errors.email}
        />

        <PasswordInput
          label="Password"
          placeholder="Enter your password"
          autoComplete="current-password"
          value={form.password}
          onChange={handleFieldChange('password')}
          error={errors.password}
        />

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <Checkbox
            label="Remember me"
            checked={form.rememberMe}
            onChange={handleFieldChange('rememberMe')}
          />
          <Link
            to={ROUTES.FORGOT_PASSWORD}
            className="text-xs font-medium text-accent-primary-soft transition-colors hover:text-accent-primary focus-visible:outline-none focus-visible:underline"
          >
            Forgot password?
          </Link>
        </div>

        <PrimaryButton
          type="submit"
          loading={isSubmitting}
          className="mt-2 w-full bg-gradient-to-r from-sky-500 via-blue-500 to-violet-500 font-semibold shadow-lg shadow-blue-500/20 hover:from-sky-400 hover:via-blue-400 hover:to-violet-400"
        >
          <span className="inline-flex items-center gap-2">
            <span>Sign In</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </PrimaryButton>
      </form>
    </AuthLayout>
    </>
  )
}
