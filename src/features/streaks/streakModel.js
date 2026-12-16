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
