import { CalendarCheck, Flame, Trophy } from 'lucide-react'
import { Badge } from '../../components/ui/Badge.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { formatCalendarDateLabel } from './streakDateUtils.js'

function getEncouragingMessage(currentStreak, longestStreak) {
  if (currentStreak === 0) {
    return 'Complete a task today to begin a new streak.'
  }
  if (currentStreak === 1) {
    return 'Your journey begins!'
  }
  if (currentStreak >= 2 && currentStreak === longestStreak) {
    return "You've reached a new record!"
  }
  return 'Keep your momentum going!'
}

/**
 * Dashboard card summarizing current streak, longest streak, total active days, and last activity.
 */
export function StreakCard({ streakState, currentStreak }) {
  const longestStreak = streakState?.longestStreak ?? 0
  const totalActiveDays = streakState?.totalActiveDays ?? 0
  const lastDateLabel = formatCalendarDateLabel(streakState?.lastQualifyingDate)
  const message = getEncouragingMessage(currentStreak, longestStreak)

  return (
    <Card
      title="Daily Streak"
      description="Consecutive calendar days with at least one completed task."
      headerAction={
        <Badge variant={currentStreak > 0 ? 'warning' : 'neutral'}>
          <Flame className="h-3 w-3" aria-hidden="true" />
          <span>{currentStreak} {currentStreak === 1 ? 'day' : 'days'}</span>
        </Badge>
      }
    >
      <div className="space-y-5">
        <div className="flex items-center justify-between rounded-xl border border-border-subtle bg-bg-secondary/70 p-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-text-muted">Current Streak</p>
            <p className="text-2xl font-semibold tabular-nums text-text-primary">
              {currentStreak} {currentStreak === 1 ? 'day' : 'days'}
            </p>
            <p className="text-xs text-accent-primary-soft">{message}</p>
          </div>
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-warning/30 bg-warning/10 text-warning">
            <Flame className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-border-subtle bg-bg-secondary/40 p-3">
            <div className="flex items-center gap-1.5 text-xs text-text-muted">
              <Trophy className="h-3.5 w-3.5 text-accent-secondary-soft" aria-hidden="true" />
              <span>Longest</span>
            </div>
            <p className="mt-1 text-sm font-semibold tabular-nums text-text-primary">
              {longestStreak} {longestStreak === 1 ? 'day' : 'days'}
            </p>
          </div>

          <div className="rounded-lg border border-border-subtle bg-bg-secondary/40 p-3">
            <div className="flex items-center gap-1.5 text-xs text-text-muted">
              <CalendarCheck className="h-3.5 w-3.5 text-success" aria-hidden="true" />
              <span>Active Days</span>
            </div>
            <p className="mt-1 text-sm font-semibold tabular-nums text-text-primary">
              {totalActiveDays}
            </p>
          </div>

          <div className="rounded-lg border border-border-subtle bg-bg-secondary/40 p-3">
            <p className="text-xs text-text-muted">Last Activity</p>
            <p className="mt-1 truncate text-sm font-semibold text-text-primary">
              {lastDateLabel}
            </p>
          </div>
        </div>
      </div>
    </Card>
  )
}
