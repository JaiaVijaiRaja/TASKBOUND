import { getUserTimeZone } from '../streaks/streakDateUtils.js'
import { getDateRangeBounds } from './dateRangeUtils.js'
import { computePetAnalytics } from './petAnalytics.js'
import { computeTaskAnalytics } from './taskAnalytics.js'
import { computeXpAnalytics } from './xpAnalytics.js'

/**
 * Centralized statistics service aggregating real data from tasks, XP, streaks, and pets.
 */
export const statisticsService = {
  buildDashboardAnalytics({
    rangeKey,
    tasks,
    xpTransactions,
    ownedPets,
    activePet,
    streakState,
    effectiveCurrentStreak,
    timeZone = getUserTimeZone(),
  }) {
    const bounds = getDateRangeBounds(rangeKey, timeZone)

    const taskAnalytics = computeTaskAnalytics({
      tasks,
      bounds,
      timeZone,
    })

    const xpAnalytics = computeXpAnalytics({
      xpTransactions,
      ownedPets,
      bounds,
      timeZone,
    })

    const petAnalytics = computePetAnalytics({
      ownedPets,
      activePet,
    })

    return {
      bounds,
      taskAnalytics,
      xpAnalytics,
      petAnalytics,
      streakAnalytics: {
        currentStreak: effectiveCurrentStreak,
        longestStreak: streakState?.longestStreak ?? 0,
        totalActiveDays: streakState?.totalActiveDays ?? 0,
      },
    }
  },
}
