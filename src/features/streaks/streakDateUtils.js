/**
 * Timezone-aware, DST-safe calendar date utilities for daily streak calculations.
 * Uses YYYY-MM-DD calendar strings and UTC-midnight arithmetic to avoid DST shifts.
 */

const MS_PER_DAY = 86_400_000

export function getUserTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  } catch {
    return 'UTC'
  }
}

/**
 * Formats a timestamp (ISO string, Date, or epoch ms) into YYYY-MM-DD in the given IANA timezone.
 */
export function toCalendarDateInTimeZone(timestamp, timeZone = getUserTimeZone()) {
  const date = timestamp instanceof Date ? timestamp : new Date(timestamp)
  if (Number.isNaN(date.getTime())) {
    return null
  }

  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)

  const year = parts.find((p) => p.type === 'year')?.value
  const month = parts.find((p) => p.type === 'month')?.value
  const day = parts.find((p) => p.type === 'day')?.value

  if (!year || !month || !day) return null
  return `${year}-${month}-${day}`
}

function toUtcMidnightMs(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number)
  return Date.UTC(year, month - 1, day)
}

/**
 * Returns the whole-day difference (later - earlier) between two YYYY-MM-DD strings.
 */
export function diffCalendarDays(earlierDateStr, laterDateStr) {
  if (!earlierDateStr || !laterDateStr) return null
  return Math.round((toUtcMidnightMs(laterDateStr) - toUtcMidnightMs(earlierDateStr)) / MS_PER_DAY)
}

/**
 * Adds deltaDays to a YYYY-MM-DD calendar date safely across month, year, and DST boundaries.
 */
export function addCalendarDays(dateStr, deltaDays) {
  const [year, month, day] = dateStr.split('-').map(Number)
  const utc = new Date(Date.UTC(year, month - 1, day + deltaDays))
  const y = utc.getUTCFullYear()
  const m = String(utc.getUTCMonth() + 1).padStart(2, '0')
  const d = String(utc.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/**
 * Returns an ordered array of the last `count` YYYY-MM-DD dates ending on `endDateStr`.
 */
export function getRecentCalendarDays(endDateStr, count = 28) {
  const days = []
  for (let i = count - 1; i >= 0; i -= 1) {
    days.push(addCalendarDays(endDateStr, -i))
  }
  return days
}

export function formatCalendarDateLabel(dateStr) {
  if (!dateStr) return 'No activity yet'
  const [year, month, day] = dateStr.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}
