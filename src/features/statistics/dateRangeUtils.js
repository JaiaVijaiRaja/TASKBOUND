import {
  addCalendarDays,
  getUserTimeZone,
  toCalendarDateInTimeZone,
} from '../streaks/streakDateUtils.js'

export const DATE_RANGES = {
  LAST_7_DAYS: '7d',
  LAST_30_DAYS: '30d',
  LAST_90_DAYS: '90d',
  ALL_TIME: 'all',
}

export const DATE_RANGE_OPTIONS = [
  { key: DATE_RANGES.LAST_7_DAYS, label: 'Last 7 days', days: 7 },
  { key: DATE_RANGES.LAST_30_DAYS, label: 'Last 30 days', days: 30 },
  { key: DATE_RANGES.LAST_90_DAYS, label: 'Last 90 days', days: 90 },
  { key: DATE_RANGES.ALL_TIME, label: 'All time', days: null },
]

/**
 * Computes inclusive YYYY-MM-DD date bounds in the given timezone.
 */
export function getDateRangeBounds(
  rangeKey,
  timeZone = getUserTimeZone(),
  referenceDate = new Date(),
) {
  const endDateStr = toCalendarDateInTimeZone(referenceDate, timeZone)
  const option = DATE_RANGE_OPTIONS.find((item) => item.key === rangeKey)

  if (!option || option.days === null || !endDateStr) {
    return {
      rangeKey: DATE_RANGES.ALL_TIME,
      startDateStr: null,
      endDateStr,
      days: null,
    }
  }

  const startDateStr = addCalendarDays(endDateStr, -(option.days - 1))
  return {
    rangeKey: option.key,
    startDateStr,
    endDateStr,
    days: option.days,
  }
}

/**
 * Checks whether a timestamp falls within inclusive YYYY-MM-DD bounds in `timeZone`.
 */
export function isTimestampInDateRange(
  timestamp,
  bounds,
  timeZone = getUserTimeZone(),
) {
  if (!timestamp) return false
  const dateStr = toCalendarDateInTimeZone(timestamp, timeZone)
  if (!dateStr) return false
  if (bounds?.startDateStr && dateStr < bounds.startDateStr) return false
  if (bounds?.endDateStr && dateStr > bounds.endDateStr) return false
  return true
}

/**
 * Builds a calendar month grid (Sunday-start or Monday-start) for YYYY / monthIndex (0..11).
 */
export function getMonthCalendarGrid(year, monthIndex, firstDayOfWeek = 'sunday') {
  const firstOfMonth = new Date(Date.UTC(year, monthIndex, 1))
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate()
  const rawStartDay = firstOfMonth.getUTCDay() // 0=Sun..6=Sat
  const leadingBlanks =
    firstDayOfWeek === 'monday' ? (rawStartDay + 6) % 7 : rawStartDay

  const monthLabel = new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    month: 'long',
    year: 'numeric',
  }).format(firstOfMonth)

  const cells = []
  for (let i = 0; i < leadingBlanks; i += 1) {
    cells.push({ type: 'blank', key: `blank-${i}` })
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const mm = String(monthIndex + 1).padStart(2, '0')
    const dd = String(day).padStart(2, '0')
    const dateStr = `${year}-${mm}-${dd}`
    cells.push({ type: 'day', key: dateStr, dateStr, day })
  }

  return { monthLabel, cells }
}
