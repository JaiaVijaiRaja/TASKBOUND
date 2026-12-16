import { createInitialStreakState } from './streakModel.js'

/**
 * Temporary localStorage persistence adapter for Session 10 streak state.
 * NOTE: Temporary development persistence; replace with Supabase in a later session.
 */
const STREAK_STORAGE_KEY = 'taskbound_streak_v1'

export function loadStreakState() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { streakState: createInitialStreakState(), error: null }
    }
    const raw = window.localStorage.getItem(STREAK_STORAGE_KEY)
    if (!raw) {
      return { streakState: createInitialStreakState(), error: null }
    }
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {
        streakState: createInitialStreakState(),
        error: 'Stored streak data was invalid and has been reset.',
      }
    }

    const base = createInitialStreakState(parsed.timeZone)
    return {
      streakState: {
        ...base,
        ...parsed,
        activeDates: Array.isArray(parsed.activeDates) ? parsed.activeDates : [],
        processedEventIds: Array.isArray(parsed.processedEventIds)
          ? parsed.processedEventIds
          : [],
      },
      error: null,
    }
  } catch {
    return {
      streakState: createInitialStreakState(),
      error: 'Unable to read locally saved streak data.',
    }
  }
}

export function saveStreakState(streakState) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { ok: false, error: 'Local storage is unavailable.' }
    }
    window.localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(streakState))
    return { ok: true, error: null }
  } catch {
    return { ok: false, error: 'Unable to save streak data to local storage.' }
  }
}
