/**
 * Temporary localStorage persistence adapter for Session 08 development.
 * NOTE: This is temporary client-side storage, not production multi-user persistence.
 * Replace this adapter with Supabase queries in a later session.
 */

const STORAGE_KEY = 'taskbound_tasks_v1'

export function loadStoredTasks() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { tasks: [], error: null }
    }
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return { tasks: [], error: null }
    }
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return { tasks: [], error: 'Stored task data was invalid and has been reset.' }
    }
    return { tasks: parsed, error: null }
  } catch {
    return {
      tasks: [],
      error: 'Unable to read locally saved tasks. Starting with an empty list.',
    }
  }
}

export function saveStoredTasks(tasks) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { ok: false, error: 'Local storage is unavailable in this environment.' }
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
    return { ok: true, error: null }
  } catch {
    return { ok: false, error: 'Unable to save tasks to local storage.' }
  }
}
