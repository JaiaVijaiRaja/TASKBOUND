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
        <h1 className="type-page-heading">Ready to Begin</h1>
        <p className="type-body">
          Your profile is prepared. Next, you will select your first companion
          pet to accompany you on your productivity journey.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-border-subtle bg-bg-secondary/70 p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-text-muted">
            <User className="h-3.5 w-3.5 text-accent-primary-soft" aria-hidden="true" />
            <span>Adventurer Profile</span>
          </div>
          <p className="mt-2 truncate text-sm font-semibold text-text-primary">
            {displayName.trim()}
          </p>
          <p className="mt-0.5 text-xs text-text-muted">Starting Rank: Initiate</p>
        </div>

        <div className="rounded-xl border border-border-subtle bg-bg-secondary/70 p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-text-muted">
            <Sparkles className="h-3.5 w-3.5 text-accent-secondary-soft" aria-hidden="true" />
            <span>Next Milestone</span>
          </div>
          <p className="mt-2 text-sm font-semibold text-text-primary">
            Companion Selection
          </p>
          <p className="mt-0.5 text-xs text-text-muted">
            Choose your first pet to bond with your XP.
          </p>
        </div>
      </div>
    </div>
  )
}
