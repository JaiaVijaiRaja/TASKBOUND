import { BrandMark } from '../../components/common/BrandMark.jsx'
import { Badge } from '../../components/ui/Badge.jsx'
import { ProgressBar } from '../../components/ui/ProgressBar.jsx'

/**
 * Centered responsive shell for the multi-step onboarding flow.
 */
export function OnboardingLayout({
  currentStep,
  totalSteps,
  stepTitle,
  children,
  footer,
}) {
  return (
    <div className="relative flex min-h-screen flex-col justify-center overflow-x-hidden bg-bg-primary px-4 py-8 sm:px-6 lg:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,rgba(59,130,246,0.08),transparent_70%)]"
      />

      <div className="relative mx-auto w-full max-w-2xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <BrandMark />
          <Badge variant="secondary">
            Step {currentStep} of {totalSteps}
          </Badge>
        </div>

        <ProgressBar
          value={currentStep}
          max={totalSteps}
          label={stepTitle}
          valueText={`${Math.round((currentStep / totalSteps) * 100)}%`}
          variant="primary"
        />

        <section className="rounded-xl border border-border-subtle bg-bg-card p-6 shadow-lg shadow-black/25 transition-colors duration-200 sm:p-8">
          {children}

          {footer && (
            <div className="mt-8 flex flex-col-reverse gap-3 border-t border-border-subtle pt-6 sm:flex-row sm:items-center sm:justify-between">
              {footer}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
