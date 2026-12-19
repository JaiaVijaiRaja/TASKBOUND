import { useState } from 'react'
import { ArrowRight, Mail, User } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Checkbox, InputField, PrimaryButton } from '../../components/ui/index.js'
import { ROUTES } from '../../constants/app.js'
import { AuthAlert } from '../../features/authentication/AuthAlert.jsx'
import { AuthLayout } from '../../features/authentication/AuthLayout.jsx'
import { DragonCompanion } from '../../features/authentication/components/DragonCompanion.jsx'
import { useAuthCurtain } from '../../features/authentication/authCurtainContext.js'
import { PasswordInput } from '../../features/authentication/PasswordInput.jsx'
import { authService, buildEmailRedirectUrl } from '../../features/authentication/authService.js'
import { validateSignUpForm } from '../../features/authentication/authValidation.js'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'

/**
 * Sign-up page with field validation, password confirmation, and terms consent.
 */
export function SignUpPage() {
  useDocumentTitle('Create Account')
  const navigate = useNavigate()
  const location = useLocation()
  const curtain = useAuthCurtain()

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    acceptedTerms: false,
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

        <div className="space-y-1 pt-0.5">
          <Checkbox
            label="I agree to the Terms & Conditions"
            checked={form.acceptedTerms}
            onChange={handleFieldChange('acceptedTerms')}
          />
          {errors.acceptedTerms && (
            <p className="text-xs text-error">{errors.acceptedTerms}</p>
          )}
        </div>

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
