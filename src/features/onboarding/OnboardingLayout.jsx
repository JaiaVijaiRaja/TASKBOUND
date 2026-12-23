import { BrandMark } from '../../components/common/BrandMark.jsx'
import { Badge } from '../../components/ui/Badge.jsx'
import { ProgressBar } from '../../components/ui/ProgressBar.jsx'
import { useResponsiveExperience } from '../../hooks/useResponsiveExperience.js'
import { MobileNebulaShell } from './MobileNebulaShell.jsx'

/**
 * Centered responsive shell for the multi-step onboarding flow
 * featuring an atmospheric blurred gradient backdrop and high-contrast frosted-glass capsule.
 */
export function OnboardingLayout({
  currentStep,
  totalSteps,
  stepTitle,
  children,
  footer,
}) {
  const { isMobile, isTablet } = useResponsiveExperience()

  if (isMobile || isTablet) {
    return (
      <MobileNebulaShell>
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <BrandMark compactOnNarrow />
            <Badge
              variant="secondary"
              className="border-[#D4AF5F]/40 bg-[#1B1130]/90 text-[#F4DDA0]"
            >
              Step {currentStep} of {totalSteps}
            </Badge>
          </div>

          <ProgressBar
            value={currentStep}
            max={totalSteps}
            label={stepTitle}
            valueText={`${Math.round((currentStep / totalSteps) * 100)}%`}
            variant="secondary"
            className="[&_span]:text-slate-200"
          />

          <section className="relative min-w-0 overflow-hidden rounded-2xl border border-[#D4AF5F]/35 bg-[#160D28]/90 p-5 shadow-[0_20px_50px_rgba(0,0,0,0.65)] backdrop-blur-xl">
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D4AF5F]/70 to-transparent"
            />

            <div className="relative z-10 min-w-0">
              {children}

              {footer && (
                <div className="mt-6 flex flex-col-reverse gap-2.5 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
                  {footer}
                </div>
              )}
            </div>
          </section>
        </div>
      </MobileNebulaShell>
    )
  }

  return (
    <div className="relative flex min-h-screen flex-col justify-center overflow-x-hidden bg-[#030712] px-4 py-8 sm:px-6 lg:px-8">
      {/* Layered atmospheric gradient & heavy blur */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_90%_92%,rgba(147,197,253,0.45)_0%,rgba(37,99,235,0.38)_30%,rgba(15,23,42,0.18)_62%,transparent_82%)] blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_12%_88%,rgba(29,78,216,0.35)_0%,rgba(30,58,138,0.16)_38%,transparent_68%)] blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -right-24 -top-24 h-96 w-96 rounded-full bg-violet-600/20 blur-3xl"
      />

      <div className="relative z-10 mx-auto w-full max-w-2xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <BrandMark />
          <Badge variant="secondary" className="backdrop-blur-md">
            Step {currentStep} of {totalSteps}
          </Badge>
        </div>

        <ProgressBar
          value={currentStep}
          max={totalSteps}
          label={stepTitle}
          valueText={`${Math.round((currentStep / totalSteps) * 100)}%`}
          variant="primary"
          className="[&_span]:text-slate-200"
        />

        <section className="relative overflow-hidden rounded-2xl border border-sky-200/25 bg-[#0a1226]/72 p-6 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.75)] ring-1 ring-inset ring-white/10 backdrop-blur-3xl transition-colors duration-200 sm:p-8">
          {/* Top specular glass sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-white/[0.07] to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-300/75 to-transparent"
          />

          <div className="relative z-10">
            {children}

            {footer && (
              <div className="mt-8 flex flex-col-reverse gap-3 border-t border-white/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
                {footer}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
