import { CheckCircle2, Sparkles, User } from 'lucide-react'
import { Badge } from '../../components/ui/Badge.jsx'

/**
 * Onboarding Step 4: Summary of user setup and introduction to pet selection.
 */
export function StepReady({ displayName }) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Badge variant="success">
          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
          <span>Setup Complete</span>
        </Badge>
        <h1 className="font-display text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Ready to{' '}
          <span className="bg-gradient-to-r from-sky-300 via-blue-400 to-violet-400 bg-clip-text text-transparent">
            Begin
          </span>
        </h1>
        <p className="text-sm leading-relaxed text-slate-200">
          Your profile is prepared. Next, you will select your first companion
          pet to accompany you on your productivity journey.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-sky-400/25 bg-[#070d1d]/55 p-4 shadow-inner shadow-white/[0.04] backdrop-blur-xl">
          <div className="flex items-center gap-2 text-xs font-medium text-sky-300">
            <User className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Adventurer Profile</span>
          </div>
          <p className="font-display mt-2 truncate text-base font-semibold text-text-primary">
            {displayName.trim()}
          </p>
          <p className="mt-0.5 text-xs text-slate-300">Starting Rank: Initiate</p>
        </div>

        <div className="rounded-xl border border-violet-400/25 bg-[#070d1d]/55 p-4 shadow-inner shadow-white/[0.04] backdrop-blur-xl">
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
