import { diffCalendarDays, getUserTimeZone, toCalendarDateInTimeZone } from './streakDateUtils.js'

/**
 * Creates a clean initial streak state structure.
 */
export function createInitialStreakState(timeZone = getUserTimeZone()) {
  return {
    currentStreak: 0,
    longestStreak: 0,
    lastQualifyingDate: null,
    streakStartDate: null,
    totalActiveDays: 0,
    activeDates: [],
    processedEventIds: [],
    timeZone,
  }
}

/**
 * Computes the effective current streak as of `referenceDate` (defaults to today in user's timezone).
 * If at least one full calendar day was missed since `lastQualifyingDate`, returns 0
 * without mutating historical records or XP.
 */
export function getEffectiveCurrentStreak(streakState, referenceDate) {
  if (!streakState || !streakState.lastQualifyingDate) return 0
  const today =
    referenceDate ??
    toCalendarDateInTimeZone(new Date(), streakState.timeZone || getUserTimeZone())
  const diff = diffCalendarDays(streakState.lastQualifyingDate, today)
  if (diff === null || diff > 1) return 0
  return streakState.currentStreak
}

/**
 * Reconstructs a full streak state from an array of YYYY-MM-DD qualifying dates
 * fetched from Supabase streak_history.
 */
export function reconstructStreakStateFromDates(
  activeDates = [],
  timeZone = getUserTimeZone(),
) {
  const uniqueSorted = Array.from(new Set(activeDates.filter(Boolean))).sort()
  if (uniqueSorted.length === 0) {
    return createInitialStreakState(timeZone)
  }

  let longestStreak = 1
  let runLength = 1
  let currentRunStart = uniqueSorted[0]

  for (let i = 1; i < uniqueSorted.length; i += 1) {
    const gap = diffCalendarDays(uniqueSorted[i - 1], uniqueSorted[i])
    if (gap === 1) {
      runLength += 1
    } else {
      runLength = 1
      currentRunStart = uniqueSorted[i]
    }
    if (runLength > longestStreak) {
      longestStreak = runLength
    }
  }

  return {
    currentStreak: runLength,
    longestStreak,
    lastQualifyingDate: uniqueSorted[uniqueSorted.length - 1],
    streakStartDate: currentRunStart,
    totalActiveDays: uniqueSorted.length,
    activeDates: uniqueSorted,
    processedEventIds: [],
    timeZone,
  }
}
