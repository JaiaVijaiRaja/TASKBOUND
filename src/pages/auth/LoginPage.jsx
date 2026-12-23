import { useState } from 'react'
import { ArrowRight, Mail } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Checkbox, InputField, PrimaryButton } from '../../components/ui/index.js'
import { ROUTES } from '../../constants/app.js'
import { AuthAlert } from '../../features/authentication/AuthAlert.jsx'
import { AuthLayout } from '../../features/authentication/AuthLayout.jsx'
import {
  MobileAuthButton,
  MobileAuthCheckbox,
  MobileAuthInput,
  MobileAuthPasswordInput,
} from '../../features/authentication/MobileAuthFields.jsx'
import { MobileAuthLayout } from '../../features/authentication/MobileAuthLayout.jsx'
import { DragonCompanion } from '../../features/authentication/components/DragonCompanion.jsx'
import { PhantomCompanion } from '../../features/authentication/components/PhantomCompanion.jsx'
import { useAuthCurtain } from '../../features/authentication/authCurtainContext.js'
import { PasswordInput } from '../../features/authentication/PasswordInput.jsx'
import { authService } from '../../features/authentication/authService.js'
import { validateLoginForm } from '../../features/authentication/authValidation.js'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'
import { useResponsiveExperience } from '../../hooks/useResponsiveExperience.js'

/**
 * Login page with client-side validation and simulated submission feedback.
 */
export function LoginPage() {
  useDocumentTitle('Sign In')
  const navigate = useNavigate()
  const curtain = useAuthCurtain()
  const { isMobile, isTablet } = useResponsiveExperience()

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
        navigate(ROUTES.TASKS, { replace: true })
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCreateAccountClick = (event) => {
    if (curtain?.navigateWithCurtain) {
      event.preventDefault()
      curtain.navigateWithCurtain(ROUTES.SIGNUP)
    }
  }

  if (isMobile || isTablet) {
    return (
      <>
        {isMobile && <PhantomCompanion />}
        <MobileAuthLayout
          title="Welcome Back"
          subtitle="Sign in with your email and password to continue your journey."
          footer={
            <>
              Don&apos;t have an account?{' '}
              <Link
                to={ROUTES.SIGNUP}
                onClick={handleCreateAccountClick}
                className="font-semibold text-[#D4AF5F] underline underline-offset-4 transition-colors hover:text-[#E8C97A]"
              >
                Create Account
              </Link>
            </>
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
            value={form.email}
            onChange={handleFieldChange('email')}
            error={errors.email}
          />

          <MobileAuthPasswordInput
            label="Password"
            placeholder="Enter password"
            autoComplete="current-password"
            value={form.password}
            onChange={handleFieldChange('password')}
            error={errors.password}
            labelAction={
              <Link
                to={ROUTES.FORGOT_PASSWORD}
                className="text-xs font-semibold text-[#8A6623] underline underline-offset-2 transition-colors hover:text-[#6B4E18]"
              >
                Forgot password?
              </Link>
            }
          />

          <div className="flex items-center justify-between pt-0.5">
            <MobileAuthCheckbox
              label="Remember me"
              checked={form.rememberMe}
              onChange={handleFieldChange('rememberMe')}
            />
          </div>

          <MobileAuthButton type="submit" loading={isSubmitting} className="mt-1">
            <span>Sign In</span>
            <ArrowRight className="h-4 w-4 text-[#D4AF5F]" aria-hidden="true" />
          </MobileAuthButton>
        </form>
        </MobileAuthLayout>
      </>
    )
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
