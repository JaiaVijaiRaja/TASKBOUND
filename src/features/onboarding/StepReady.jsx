import { CheckCircle2, Sparkles, User } from 'lucide-react'
import { Badge } from '../../components/ui/Badge.jsx'
import { useResponsiveExperience } from '../../hooks/useResponsiveExperience.js'
import { cn } from '../../utils/cn.js'

/**
 * Onboarding Step 4: Summary of user setup and introduction to pet selection.
 */
export function StepReady({ displayName }) {
  const { isMobile, isTablet } = useResponsiveExperience()
  const isUnifiedNebula = isMobile || isTablet

  return (
    <div className="min-w-0 space-y-5 sm:space-y-6">
      <div className="space-y-2">
        <Badge variant="success">
          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
          <span>Setup Complete</span>
        </Badge>
        <h1 className="wrap-safe font-display text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Ready to{' '}
          <span
            className={cn(
              'bg-clip-text text-transparent',
              isUnifiedNebula
                ? 'bg-gradient-to-r from-violet-200 via-purple-200 to-[#E8C97A]'
                : 'bg-gradient-to-r from-sky-300 via-blue-400 to-violet-400',
            )}
          >
            Begin
          </span>
        </h1>
        <p className="wrap-safe text-sm leading-relaxed text-slate-200">
          Your profile is prepared. Next, you will select your first companion
          pet to accompany you on your productivity journey.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
        <div
          className={cn(
            'min-w-0 rounded-xl border p-4 shadow-inner shadow-white/[0.04] backdrop-blur-xl',
            isUnifiedNebula
              ? 'border-[#D4AF5F]/30 bg-[#110920]/85'
              : 'border-sky-400/25 bg-[#070d1d]/55',
          )}
        >
          <div
            className={cn(
              'flex items-center gap-2 text-xs font-medium',
              isUnifiedNebula ? 'text-[#F4DDA0]' : 'text-sky-300',
            )}
          >
            <User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Adventurer Profile</span>
          </div>
          <p className="font-display mt-2 truncate text-base font-semibold text-text-primary">
            {displayName.trim()}
          </p>
          <p className="mt-0.5 text-xs text-slate-300">Starting Rank: Initiate</p>
        </div>

        <div
          className={cn(
            'min-w-0 rounded-xl border p-4 shadow-inner shadow-white/[0.04] backdrop-blur-xl',
            isUnifiedNebula
              ? 'border-[#D4AF5F]/30 bg-[#110920]/85'
              : 'border-violet-400/25 bg-[#070d1d]/55',
          )}
        >
          <div className="flex items-center gap-2 text-xs font-medium text-violet-300">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Next Milestone</span>
          </div>
          <p className="font-display mt-2 text-base font-semibold text-text-primary">
            Companion Selection
          </p>
          <p className="mt-0.5 text-xs text-slate-300">
            Choose your first pet to bond with your XP.
          </p>
        </div>
      </div>
    </div>
  )
}
