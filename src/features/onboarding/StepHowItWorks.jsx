import { CheckSquare, Sparkles, Zap } from 'lucide-react'
import { HOW_IT_WORKS_ITEMS } from './onboardingConstants.js'
import { cn } from '../../utils/cn.js'

const ICON_MAP = {
  CheckSquare,
  Zap,
  Sparkles,
}

const ACCENT_CLASSES = {
  primary: 'border-accent-primary/30 bg-accent-primary/10 text-accent-primary-soft',
  secondary: 'border-accent-secondary/30 bg-accent-secondary/10 text-accent-secondary-soft',
  success: 'border-success/30 bg-success/10 text-success',
}

/**
 * Onboarding Step 2: Explains Tasks, XP, and Companion Pets.
 */
export function StepHowItWorks() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="type-page-heading">How TASKBOUND Works</h1>
        <p className="type-body">
          Three connected pillars turn everyday consistency into steady RPG
          progression.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {HOW_IT_WORKS_ITEMS.map((item) => {
          const Icon = ICON_MAP[item.icon]
          return (
            <div
              key={item.key}
              className="flex flex-col justify-between rounded-xl border border-border-subtle bg-bg-secondary/70 p-4"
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
                  <h2 className="text-sm font-semibold text-text-primary">
                    {item.title}
                  </h2>
                  <p className="text-xs font-medium text-text-secondary">
                    {item.description}
                  </p>
                </div>
              </div>
              <p className="mt-3 border-t border-border-subtle pt-3 text-xs leading-relaxed text-text-muted">
                {item.detail}
              </p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
