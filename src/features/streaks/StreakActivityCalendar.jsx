import { useMemo, useState } from 'react'
import { Card } from '../../components/ui/Card.jsx'
import { cn } from '../../utils/cn.js'
import {
  formatCalendarDateLabel,
  getRecentCalendarDays,
  getUserTimeZone,
  toCalendarDateInTimeZone,
} from './streakDateUtils.js'

/**
 * Minimal 28-day activity calendar highlighting inactive days, active days, and the current streak period.
 */
export function StreakActivityCalendar({ streakState, currentStreak }) {
  const timeZone = streakState?.timeZone || getUserTimeZone()
  const [todayStr] = useState(() => toCalendarDateInTimeZone(Date.now(), timeZone))

  const days = useMemo(() => getRecentCalendarDays(todayStr, 28), [todayStr])
  const activeSet = useMemo(
    () => new Set(streakState?.activeDates ?? []),
    [streakState?.activeDates],
  )

  const streakStart = currentStreak > 0 ? streakState?.streakStartDate : null
  const streakEnd = currentStreak > 0 ? streakState?.lastQualifyingDate : null

  return (
    <Card
      title="Activity Calendar"
      description={`Last 28 days (${timeZone})`}
    >
      <div className="space-y-4">
        <div
          role="grid"
          aria-label="28-day streak activity calendar"
          className="grid grid-cols-7 gap-2"
        >
          {days.map((dateStr) => {
            const isActive = activeSet.has(dateStr)
            const isInCurrentStreak =
              isActive &&
              Boolean(streakStart) &&
              Boolean(streakEnd) &&
              dateStr >= streakStart &&
              dateStr <= streakEnd
            const isToday = dateStr === todayStr

            const statusLabel = isInCurrentStreak
              ? 'Current streak day'
              : isActive
                ? 'Active day'
                : 'Inactive day'

            return (
              <div
                key={dateStr}
                role="gridcell"
                title={`${formatCalendarDateLabel(dateStr)} · ${statusLabel}`}
                aria-label={`${formatCalendarDateLabel(dateStr)}: ${statusLabel}`}
                className={cn(
                  'flex aspect-square items-center justify-center rounded-md border text-[11px] font-medium tabular-nums transition-colors duration-150',
                  isInCurrentStreak
                    ? 'border-accent-primary-soft/70 bg-accent-primary/35 text-text-primary'
                    : isActive
                      ? 'border-accent-secondary/40 bg-accent-secondary/20 text-accent-secondary-soft'
                      : 'border-border-subtle bg-bg-secondary/60 text-text-muted',
                  isToday && 'ring-1 ring-accent-primary-soft',
                )}
              >
                {Number(dateStr.slice(-2))}
              </div>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center gap-4 border-t border-border-subtle pt-3 text-xs text-text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-xs border border-border-subtle bg-bg-secondary/60" />
            Inactive
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-xs border border-accent-secondary/40 bg-accent-secondary/20" />
            Active
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-xs border border-accent-primary-soft/70 bg-accent-primary/35" />
            Current Streak
          </span>
        </div>
      </div>
    </Card>
  )
}
