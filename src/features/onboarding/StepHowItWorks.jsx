import { CheckSquare, Sparkles, Zap } from 'lucide-react'
import { useResponsiveExperience } from '../../hooks/useResponsiveExperience.js'
import { cn } from '../../utils/cn.js'
import { HOW_IT_WORKS_ITEMS } from './onboardingConstants.js'

const ICON_MAP = {
  CheckSquare,
  Zap,
  Sparkles,
}

const ACCENT_CLASSES = {
  primary: 'border-sky-400/40 bg-sky-500/15 text-sky-300',
  secondary: 'border-violet-400/40 bg-violet-500/15 text-violet-300',
  success: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300',
}

const CARD_TOP_BORDER = {
  primary: 'hover:border-sky-400/40',
  secondary: 'hover:border-violet-400/40',
  success: 'hover:border-emerald-400/40',
}

const TITLE_ACCENT = {
  primary: 'text-sky-200',
  secondary: 'text-violet-200',
  success: 'text-emerald-200',
}

/**
 * Onboarding Step 2: Explains Tasks, XP, and Companion Pets.
 */
export function StepHowItWorks() {
  const { isMobile, isTablet } = useResponsiveExperience()
  const isUnifiedNebula = isMobile || isTablet

  return (
    <div className="min-w-0 space-y-5 sm:space-y-6">
      <div className="space-y-2">
        <h1 className="wrap-safe font-display text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          How{' '}
          <span
            className={cn(
              'bg-clip-text text-transparent',
              isUnifiedNebula
                ? 'bg-gradient-to-r from-violet-200 via-purple-200 to-[#E8C97A]'
                : 'bg-gradient-to-r from-sky-300 via-blue-400 to-violet-400',
            )}
          >
            TASKBOUND
          </span>{' '}
          Works
        </h1>
        <p className="wrap-safe text-sm leading-relaxed text-slate-200">
          Three connected pillars turn everyday consistency into steady RPG
          progression.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3 md:gap-4">
        {HOW_IT_WORKS_ITEMS.map((item) => {
          const Icon = ICON_MAP[item.icon]
          return (
            <div
              key={item.key}
              className={cn(
                'flex min-w-0 flex-col justify-between rounded-xl border p-4 shadow-inner shadow-white/[0.04] backdrop-blur-xl transition-colors duration-200',
                isUnifiedNebula
                  ? 'border-[#D4AF5F]/25 bg-[#110920]/85'
                  : 'border-white/15 bg-[#070d1d]/55',
                CARD_TOP_BORDER[item.accent] ?? CARD_TOP_BORDER.primary,
              )}
            >
              <div className="space-y-3">
                <div
                  className={cn(
                    'flex h-9 w-9 items-center justify-center rounded-lg border',
                    ACCENT_CLASSES[item.accent] ?? ACCENT_CLASSES.primary,
                  )}
                >
                  {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
                </div>
                <div className="space-y-1">
                  <h2
                    className={cn(
                      'font-display text-sm font-semibold',
                      TITLE_ACCENT[item.accent] ?? TITLE_ACCENT.primary,
                    )}
                  >
                    {item.title}
                  </h2>
                  <p className="text-xs font-medium text-slate-100">
                    {item.description}
                  </p>
                </div>
              </div>
              <p className="mt-3 border-t border-white/15 pt-3 text-xs leading-relaxed text-slate-300">
                {item.detail}
              </p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
