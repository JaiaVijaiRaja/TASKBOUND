import { useState } from 'react'
import { ArrowRight, Mail, ShieldCheck, User } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { InputField, PrimaryButton } from '../../components/ui/index.js'
import { ROUTES } from '../../constants/app.js'
import { AuthAlert } from '../../features/authentication/AuthAlert.jsx'
import { AuthLayout } from '../../features/authentication/AuthLayout.jsx'
import {
  MobileAuthButton,
  MobileAuthInput,
  MobileAuthPasswordInput,
} from '../../features/authentication/MobileAuthFields.jsx'
import { MobileAuthLayout } from '../../features/authentication/MobileAuthLayout.jsx'
import { DragonCompanion } from '../../features/authentication/components/DragonCompanion.jsx'
import { PhantomCompanion } from '../../features/authentication/components/PhantomCompanion.jsx'
import { useAuthCurtain } from '../../features/authentication/authCurtainContext.js'
import { PasswordInput } from '../../features/authentication/PasswordInput.jsx'
import { authService, buildEmailRedirectUrl } from '../../features/authentication/authService.js'
import { validateSignUpForm } from '../../features/authentication/authValidation.js'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'
import { useResponsiveExperience } from '../../hooks/useResponsiveExperience.js'

/**
 * Sign-up page with field validation, password confirmation, and terms consent.
 */
export function SignUpPage() {
  useDocumentTitle('Create Account')
  const navigate = useNavigate()
  const location = useLocation()
  const curtain = useAuthCurtain()
  const { isMobile, isTablet } = useResponsiveExperience()

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState(() =>
    location.state?.accountDeleted
      ? {
          variant: 'success',
          message:
            'Your TASKBOUND account and all associated data have been permanently deleted.',
        }
      : null,
  )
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

    const validationErrors = validateSignUpForm(form)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setIsSubmitting(true)
    try {
      const result = await authService.signUp({
        fullName: form.fullName,
        email: form.email,
        password: form.password,
        emailRedirectTo: buildEmailRedirectUrl(),
      })
      setStatus({ variant: result.ok ? 'success' : 'error', message: result.message })
      if (result.ok && result.session && !result.needsEmailConfirmation) {
        navigate(ROUTES.ONBOARDING, { replace: true })
      } else if (result.ok && result.needsEmailConfirmation) {
        navigate(ROUTES.VERIFY_EMAIL, {
          state: { email: form.email.trim(), pendingVerification: true },
        })
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSignInClick = (event) => {
    if (curtain?.navigateWithCurtain) {
      event.preventDefault()
      curtain.navigateWithCurtain(ROUTES.LOGIN)
    }
  }

  if (isMobile || isTablet) {
    return (
      <>
        {isMobile && <PhantomCompanion />}
        <MobileAuthLayout
          title="Create Your Account"
          subtitle="Join TASKBOUND and start your productivity journey today."
          footer={
            <>
              Already have an account?{' '}
              <Link
                to={ROUTES.LOGIN}
                onClick={handleSignInClick}
                className="font-semibold text-[#D4AF5F] underline underline-offset-4 transition-colors hover:text-[#E8C97A]"
              >
                Sign In
              </Link>
            </>
          }
        >
        <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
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
            type="text"
            label="Full Name"
            placeholder="Enter your name"
            autoComplete="name"
            leftIcon={User}
            value={form.fullName}
            onChange={handleFieldChange('fullName')}
            error={errors.fullName}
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
            placeholder="Create a password"
            autoComplete="new-password"
            value={form.password}
            onChange={handleFieldChange('password')}
            error={errors.password}
          />

          <MobileAuthPasswordInput
            label="Confirm Password"
            placeholder="Confirm your password"
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={handleFieldChange('confirmPassword')}
            error={errors.confirmPassword}
          />

          <div className="flex items-start gap-2.5 rounded-2xl border border-[#D6C296] bg-[#F2E6CC]/85 px-3.5 py-2.5 text-xs text-[#4A3F2D]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#9B7228]" aria-hidden="true" />
            <span>Password must be at least 8 characters.</span>
          </div>

          <MobileAuthButton type="submit" loading={isSubmitting} className="mt-1">
            <span>Create Account</span>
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
      title="Create your"
      accentTitle="account"
      subtitle="Begin tracking daily quests and evolving your companion."
      visitorName={form.fullName}
      backgroundImage="/backgrounds/signup-backdrop.jpg"
      topOffsetClass="pt-6 sm:pt-14 md:pt-20 lg:pt-[28.5vh]"
      footer={
        <>
          Already have an account?{' '}
          <Link
            to={ROUTES.LOGIN}
            onClick={(event) => {
              if (curtain?.navigateWithCurtain) {
                event.preventDefault()
                curtain.navigateWithCurtain(ROUTES.LOGIN)
              }
            }}
            className="font-medium text-accent-primary-soft transition-colors hover:text-accent-primary focus-visible:outline-none focus-visible:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-2.5">
        <AuthAlert variant={status?.variant} message={status?.message} />

        <InputField
          type="text"
          label="Full name"
          placeholder="Aria Vance"
          autoComplete="name"
          leftIcon={User}
          value={form.fullName}
          onChange={handleFieldChange('fullName')}
          error={errors.fullName}
        />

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
          placeholder="Minimum 8 characters"
          autoComplete="new-password"
          value={form.password}
          onChange={handleFieldChange('password')}
          error={errors.password}
        />

        <PasswordInput
          label="Confirm password"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={handleFieldChange('confirmPassword')}
          error={errors.confirmPassword}
        />

        <PrimaryButton
          type="submit"
          loading={isSubmitting}
          className="mt-2 w-full bg-gradient-to-r from-sky-500 via-blue-500 to-violet-500 font-semibold shadow-lg shadow-blue-500/20 hover:from-sky-400 hover:via-blue-400 hover:to-violet-400"
        >
          <span className="inline-flex items-center gap-2">
            <span>Create Account</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </PrimaryButton>
      </form>
    </AuthLayout>
    </>
  )
}
