import { Compass, Shield } from 'lucide-react'
import { Badge } from '../../components/ui/Badge.jsx'
import { APP_CONFIG } from '../../constants/app.js'
import { useResponsiveExperience } from '../../hooks/useResponsiveExperience.js'
import { cn } from '../../utils/cn.js'

/**
 * Onboarding Step 1: Atmospheric introduction to TASKBOUND's productivity + RPG philosophy.
 */
export function StepWelcome() {
  const { isMobile, isTablet } = useResponsiveExperience()
  const isUnifiedNebula = isMobile || isTablet

  return (
    <div className="min-w-0 space-y-5 sm:space-y-6">
      <div className="space-y-3">
        <Badge
          variant={isUnifiedNebula ? 'secondary' : 'primary'}
          className={isUnifiedNebula ? 'border-[#D4AF5F]/35 bg-[#21133B] text-[#F4DDA0]' : undefined}
        >
          <Compass className="h-3 w-3" aria-hidden="true" />
          <span>New Journey</span>
        </Badge>

        <h1 className="wrap-safe font-display text-2xl font-bold tracking-tight text-text-primary sm:text-4xl">
          Welcome to{' '}
          <span
            className={cn(
              'bg-clip-text text-transparent',
              isUnifiedNebula
                ? 'bg-gradient-to-r from-violet-200 via-purple-200 to-[#E8C97A]'
                : 'bg-gradient-to-r from-sky-300 via-blue-400 to-violet-400',
            )}
          >
            {APP_CONFIG.name}
          </span>
        </h1>

        <p className="wrap-safe text-sm leading-relaxed text-slate-200 sm:text-base">
          <span
            className={cn(
              'font-semibold',
              isUnifiedNebula ? 'text-[#F4DDA0]' : 'text-sky-200',
            )}
          >
            {APP_CONFIG.tagline}
          </span>{' '}
          TASKBOUND transforms your daily responsibilities into structured quests,
          pairing modern productivity with a dark fantasy progression system.
        </p>
      </div>

      <div
        className={cn(
          'rounded-xl border p-4 shadow-inner shadow-white/[0.04] backdrop-blur-xl sm:p-5',
          isUnifiedNebula
            ? 'border-[#D4AF5F]/25 bg-[#110920]/85'
            : 'border-white/15 bg-[#070d1d]/55',
        )}
      >
        <div className="flex items-start gap-3">
          <div
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border',
              isUnifiedNebula
                ? 'border-[#D4AF5F]/40 bg-[#21133B] text-[#F4DDA0]'
                : 'border-violet-400/35 bg-violet-500/15 text-violet-300',
            )}
          >
            <Shield className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0 space-y-1">
            <h2
              className={cn(
                'wrap-safe font-display text-sm font-semibold',
                isUnifiedNebula ? 'text-[#F7EFD8]' : 'text-sky-100',
              )}
            >
              Real-World Focus, Meaningful Progression
            </h2>
            <p className="wrap-safe text-xs leading-relaxed text-slate-200 sm:text-sm">
              Every task you finish in real life fuels your momentum—building
              consistency, unlocking companions, and marking your progress over
              time without distracting clutter.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
