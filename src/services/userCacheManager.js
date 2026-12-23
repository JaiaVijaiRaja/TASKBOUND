/**
 * Clears user-specific localStorage caches so data from one authenticated account
 * never leaks into another account's session on the same browser.
 */
const USER_SCOPED_STORAGE_KEYS = [
  'taskbound_tasks_v1',
  'taskbound_pet_collection_v1',
  'taskbound_progression_v1',
  'taskbound_xp_outbox_v1',
  'taskbound_streaks_v1',
  'taskbound_evolution_v1',
  'taskbound_profile_v1',
  'taskbound_notified_keys_v1',
]

export function clearUserLocalCaches() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return
    for (const key of USER_SCOPED_STORAGE_KEYS) {
      window.localStorage.removeItem(key)
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }
}
