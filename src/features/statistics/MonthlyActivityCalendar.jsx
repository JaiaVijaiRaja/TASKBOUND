import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Card } from '../../components/ui/Card.jsx'
import { IconButton } from '../../components/ui/IconButton.jsx'
import { cn } from '../../utils/cn.js'
import {
  formatCalendarDateLabel,
  getUserTimeZone,
  toCalendarDateInTimeZone,
} from '../streaks/streakDateUtils.js'
import { getMonthCalendarGrid } from './dateRangeUtils.js'

const WEEKDAYS_SUNDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const WEEKDAYS_MONDAY = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

/**
 * Month-navigable productivity activity calendar backed by existing streak history.
 */
export function MonthlyActivityCalendar({
  streakState,
  currentStreak,
  firstDayOfWeek = 'monday',
  timeZone = getUserTimeZone(),
}) {
  const [todayStr] = useState(() => toCalendarDateInTimeZone(Date.now(), timeZone))
  const [initialYear, initialMonth] = todayStr.split('-').map(Number)

  const [cursor, setCursor] = useState({
    year: initialYear,
    monthIndex: initialMonth - 1,
  })

  const { monthLabel, cells } = useMemo(
    () => getMonthCalendarGrid(cursor.year, cursor.monthIndex, firstDayOfWeek),
    [cursor.year, cursor.monthIndex, firstDayOfWeek],
  )

  const activeSet = useMemo(
    () => new Set(streakState?.activeDates ?? []),
    [streakState?.activeDates],
  )

  const streakStart = currentStreak > 0 ? streakState?.streakStartDate : null
  const streakEnd = currentStreak > 0 ? streakState?.lastQualifyingDate : null
  const weekdays =
    firstDayOfWeek === 'monday' ? WEEKDAYS_MONDAY : WEEKDAYS_SUNDAY

  const handlePrevMonth = () => {
    setCursor((prev) =>
      prev.monthIndex === 0
        ? { year: prev.year - 1, monthIndex: 11 }
        : { year: prev.year, monthIndex: prev.monthIndex - 1 },
    )
  }

  const handleNextMonth = () => {
    setCursor((prev) =>
      prev.monthIndex === 11
        ? { year: prev.year + 1, monthIndex: 0 }
        : { year: prev.year, monthIndex: prev.monthIndex + 1 },
    )
  }

  return (
    <Card
      title="Productivity Activity Calendar"
      description={`Monthly consistency from your streak history (${timeZone}).`}
      headerAction={
        <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end">
          <IconButton
            icon={ChevronLeft}
            label="Previous month"
            size="sm"
            onClick={handlePrevMonth}
          />
          <span className="min-w-28 text-center text-xs font-medium text-text-primary">
            {monthLabel}
          </span>
          <IconButton
            icon={ChevronRight}
            label="Next month"
            size="sm"
            onClick={handleNextMonth}
          />
        </div>
      }
    >
      <div className="space-y-3">
        <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-medium text-text-muted">
          {weekdays.map((day) => (
            <div key={day} className="py-1">
              {day}
            </div>
          ))}
        </div>

        <div
          role="grid"
          aria-label={`${monthLabel} activity calendar`}
          className="grid grid-cols-7 gap-1.5"
        >
          {cells.map((cell) => {
            if (cell.type === 'blank') {
              return <div key={cell.key} aria-hidden="true" className="aspect-square" />
            }

            const isActive = activeSet.has(cell.dateStr)
            const isInStreak =
              isActive &&
              Boolean(streakStart) &&
              Boolean(streakEnd) &&
              cell.dateStr >= streakStart &&
              cell.dateStr <= streakEnd
            const isToday = cell.dateStr === todayStr

            const statusLabel = isInStreak
              ? 'Current streak day'
              : isActive
                ? 'Active day'
                : 'No activity'

            return (
              <div
                key={cell.key}
                role="gridcell"
                title={`${formatCalendarDateLabel(cell.dateStr)} · ${statusLabel}`}
                aria-label={`${formatCalendarDateLabel(cell.dateStr)}: ${statusLabel}`}
                className={cn(
                  'flex aspect-square items-center justify-center rounded-md border text-xs font-medium tabular-nums transition-colors duration-150',
                  isInStreak
                    ? 'border-accent-primary-soft/70 bg-accent-primary/35 text-text-primary'
                    : isActive
                      ? 'border-accent-secondary/40 bg-accent-secondary/20 text-accent-secondary-soft'
                      : 'border-border-subtle bg-bg-secondary/50 text-text-muted',
                  isToday && 'ring-1 ring-accent-primary-soft',
                )}
              >
                {cell.day}
              </div>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center gap-4 border-t border-border-subtle pt-3 text-xs text-text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-xs border border-border-subtle bg-bg-secondary/50" />
            Inactive
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-xs border border-accent-secondary/40 bg-accent-secondary/20" />
            Active Day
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
