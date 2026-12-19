import { CheckCircle2, Flame, Gift, Info, Sparkles } from 'lucide-react'
import { Badge } from '../../components/ui/Badge.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { cn } from '../../utils/cn.js'
import { getMilestoneStatuses } from './petGalleryUtils.js'

/**
 * Displays backend-verified streak milestones and transparent random-unlock pool rules.
 */
export function MilestoneRewardsPanel({
  claimedMilestones = [],
  currentStreak = 0,
}) {
  const milestones = getMilestoneStatuses(claimedMilestones)

  return (
    <Card
      title="Streak Milestone Rewards"
      description="Maintain consecutive active days to earn random companion unlocks from eligible reward pools."
      headerAction={
        <Badge variant="primary">
          <Flame className="h-3 w-3" aria-hidden="true" />
          <span>Current Streak: {currentStreak}d</span>
        </Badge>
      }
    >
      <div className="space-y-4">
        <div className="flex items-start gap-2.5 rounded-lg border border-border-subtle bg-bg-secondary/60 px-3.5 py-3 text-xs leading-relaxed text-text-secondary">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent-primary-soft" aria-hidden="true" />
          <p className="wrap-safe">
            Milestone pet rewards are <strong className="font-semibold text-text-primary">randomly selected by the server</strong>{' '}
            from unowned species in that milestone&apos;s eligible pool. A specific
            species is never guaranteed, and unlocks are granted only when
            confirmed by the backend.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {milestones.map((milestone) => {
            const isBonus = milestone.rewardType === 'bonus'
            const isMythicalOnly =
              milestone.rarityFilter.length === 1 &&
              milestone.rarityFilter[0] === 'Mythical'

            return (
              <div
                key={milestone.id}
                className={cn(
                  'flex min-w-0 flex-col justify-between gap-2.5 rounded-xl border p-3.5',
                  milestone.isClaimed
                    ? 'border-success/35 bg-success/5'
                    : 'border-border-subtle bg-bg-secondary/40',
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {isBonus ? (
                      <Gift className="h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
                    ) : (
                      <Sparkles
                        className={cn(
                          'h-4 w-4 shrink-0',
                          isMythicalOnly
                            ? 'text-accent-secondary-soft'
                            : 'text-accent-primary-soft',
                        )}
                        aria-hidden="true"
                      />
                    )}
                    <span className="text-sm font-semibold text-text-primary">
                      {milestone.title}
                    </span>
                  </div>

                  {milestone.isClaimed ? (
                    <Badge variant="success">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      <span>Claimed</span>
                    </Badge>
                  ) : (
                    <Badge variant={isMythicalOnly ? 'secondary' : isBonus ? 'warning' : 'neutral'}>
                      {milestone.streakDays} Days
                    </Badge>
                  )}
                </div>

                <div className="space-y-1">
                  <p className="text-xs font-medium text-text-primary">
                    {milestone.rewardLabel}
                  </p>
                  <p className="wrap-safe text-[11px] leading-relaxed text-text-muted">
                    {milestone.rewardDescription}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </Card>
  )
}
