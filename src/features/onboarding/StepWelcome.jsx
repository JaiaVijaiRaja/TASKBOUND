import { Compass, Shield } from 'lucide-react'
import { Badge } from '../../components/ui/Badge.jsx'
import { APP_CONFIG } from '../../constants/app.js'

/**
 * Onboarding Step 1: Minimal introduction to TASKBOUND's productivity + RPG philosophy.
 */
export function StepWelcome() {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Badge variant="primary">
          <Compass className="h-3 w-3" aria-hidden="true" />
          <span>New Journey</span>
        </Badge>

        <h1 className="type-display">Welcome to {APP_CONFIG.name}</h1>

        <p className="type-body text-base">
          {APP_CONFIG.tagline} TASKBOUND transforms your daily responsibilities
          into structured quests, pairing modern productivity with a subtle dark
          fantasy progression system.
        </p>
      </div>

      <div className="rounded-xl border border-border-subtle bg-bg-secondary/70 p-5">
        <div className="flex items-start gap-3.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-accent-secondary/30 bg-accent-secondary/10 text-accent-secondary-soft">
            <Shield className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-text-primary">
              Real-World Focus, Meaningful Progression
            </h2>
            <p className="type-body">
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
