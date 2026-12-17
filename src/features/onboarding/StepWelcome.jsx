import { Compass, Shield } from 'lucide-react'
import { Badge } from '../../components/ui/Badge.jsx'
import { APP_CONFIG } from '../../constants/app.js'

/**
 * Onboarding Step 1: Atmospheric introduction to TASKBOUND's productivity + RPG philosophy.
 */
export function StepWelcome() {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Badge variant="primary">
          <Compass className="h-3 w-3" aria-hidden="true" />
          <span>New Journey</span>
        </Badge>

        <h1 className="font-display text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
          Welcome to{' '}
          <span className="bg-gradient-to-r from-sky-300 via-blue-400 to-violet-400 bg-clip-text text-transparent">
            {APP_CONFIG.name}
          </span>
        </h1>

        <p className="text-sm leading-relaxed text-slate-200 sm:text-base">
          <span className="font-semibold text-sky-200">{APP_CONFIG.tagline}</span>{' '}
          TASKBOUND transforms your daily responsibilities into structured quests,
          pairing modern productivity with a dark fantasy progression system.
        </p>
      </div>

      <div className="rounded-xl border border-white/15 bg-[#070d1d]/55 p-5 shadow-inner shadow-white/[0.04] backdrop-blur-xl">
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-400/35 bg-violet-500/15 text-violet-300">
            <Shield className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="font-display text-sm font-semibold text-sky-100">
              Real-World Focus, Meaningful Progression
            </h2>
            <p className="text-sm leading-relaxed text-slate-200">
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
