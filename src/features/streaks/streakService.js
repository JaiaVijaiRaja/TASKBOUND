import { TASK_STATUSES } from '../tasks/taskConstants.js'
import {
  diffCalendarDays,
  getUserTimeZone,
  toCalendarDateInTimeZone,
} from './streakDateUtils.js'
import { loadStreakState, saveStreakState } from './streakStorageAdapter.js'

/**
 * Pure idempotent streak event processor.
 * Separated from storage and React UI for deterministic testing and future Supabase migration.
 */
export function applyTaskCompletionToStreak({
  streakState,
  task,
  previousStatus,
  nextStatus,
  completionTimestamp = new Date().toISOString(),
  timeZone = streakState?.timeZone || getUserTimeZone(),
}) {
  if (!task || !task.id) {
    return { updated: false, reason: 'invalid_task', streakState }
  }

  if (
    previousStatus === TASK_STATUSES.COMPLETED ||
    nextStatus !== TASK_STATUSES.COMPLETED
  ) {
    return { updated: false, reason: 'not_a_new_completion', streakState }
  }

  if (streakState.processedEventIds.includes(task.id)) {
    return { updated: false, reason: 'duplicate_event', streakState }
  }

  const completionDate = toCalendarDateInTimeZone(completionTimestamp, timeZone)
  if (!completionDate) {
    return { updated: false, reason: 'invalid_timestamp', streakState }
  }

  const nextProcessedIds = [...streakState.processedEventIds, task.id]

  // Same calendar day already qualified: record event idempotently without incrementing streak.
  if (streakState.activeDates.includes(completionDate)) {
    return {
      updated: true,
      reason: 'already_qualified_today',
      streakState: {
        ...streakState,
        timeZone,
        processedEventIds: nextProcessedIds,
      },
    }
  }

  const lastDate = streakState.lastQualifyingDate
  const dayDiff = lastDate ? diffCalendarDays(lastDate, completionDate) : null

  // Guard against out-of-order historical dates older than lastQualifyingDate
  if (dayDiff !== null && dayDiff < 0) {
    const nextActiveDates = [...streakState.activeDates, completionDate].sort()
    return {
      updated: true,
      reason: 'historical_date_recorded',
      streakState: {
        ...streakState,
        timeZone,
        activeDates: nextActiveDates,
        totalActiveDays: nextActiveDates.length,
        processedEventIds: nextProcessedIds,
      },
    }
  }

  let nextCurrentStreak = 1
  let nextStreakStart = completionDate

  if (dayDiff === 1) {
    nextCurrentStreak = streakState.currentStreak + 1
    nextStreakStart = streakState.streakStartDate || lastDate
  }

  const nextLongestStreak = Math.max(streakState.longestStreak, nextCurrentStreak)
  const nextActiveDates = [...streakState.activeDates, completionDate].sort()

  return {
    updated: true,
    reason: 'streak_updated',
    streakState: {
      ...streakState,
      currentStreak: nextCurrentStreak,
      longestStreak: nextLongestStreak,
      lastQualifyingDate: completionDate,
      streakStartDate: nextStreakStart,
      totalActiveDays: nextActiveDates.length,
      activeDates: nextActiveDates,
      processedEventIds: nextProcessedIds,
      timeZone,
    },
  }
}

export const streakService = {
  getStreakState() {
    return loadStreakState()
  },

  processTaskCompletion({
    streakState,
    task,
    previousStatus,
    nextStatus,
    completionTimestamp,
    timeZone,
  }) {
    const result = applyTaskCompletionToStreak({
      streakState,
      task,
      previousStatus,
      nextStatus,
      completionTimestamp,
      timeZone,
    })

    if (!result.updated) {
      return { ...result, error: null }
    }

    const saveResult = saveStreakState(result.streakState)
    if (!saveResult.ok) {
      return {
        updated: false,
        reason: 'storage_error',
        streakState,
        error: saveResult.error,
      }
    }

    return { ...result, error: null }
  },
}
