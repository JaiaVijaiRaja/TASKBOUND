/**
 * Safe inspection and export utility for temporary localStorage development data.
 * Never silently deletes or overwrites local or remote records.
 */

const LOCAL_KEYS = {
  tasks: 'taskbound_tasks_v1',
  collection: 'taskbound_pet_collection_v1',
  xpTransactions: 'taskbound_xp_transactions_v1',
  streak: 'taskbound_streak_v1',
  profile: 'taskbound_profile_v1',
  settings: 'taskbound_settings_v1',
}

function readSafe(key) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function inspectLocalMigrationData() {
  const tasks = readSafe(LOCAL_KEYS.tasks)
  const collection = readSafe(LOCAL_KEYS.collection)
  const xpTransactions = readSafe(LOCAL_KEYS.xpTransactions)
  const streak = readSafe(LOCAL_KEYS.streak)
  const profile = readSafe(LOCAL_KEYS.profile)
  const settings = readSafe(LOCAL_KEYS.settings)

  const tasksCount = Array.isArray(tasks) ? tasks.length : 0
  const petsCount = Array.isArray(collection?.ownedPets)
    ? collection.ownedPets.length
    : 0
  const transactionsCount = Array.isArray(xpTransactions)
    ? xpTransactions.length
    : 0
  const streakDaysCount = Array.isArray(streak?.activeDates)
    ? streak.activeDates.length
    : 0

  return {
    hasData:
      tasksCount > 0 ||
      petsCount > 0 ||
      transactionsCount > 0 ||
      streakDaysCount > 0 ||
      Boolean(profile) ||
      Boolean(settings),
    summary: {
      tasksCount,
      petsCount,
      transactionsCount,
      streakDaysCount,
    },
    payload: {
      exportedAt: new Date().toISOString(),
      tasks: Array.isArray(tasks) ? tasks : [],
      collection: collection ?? null,
      xpTransactions: Array.isArray(xpTransactions) ? xpTransactions : [],
      streak: streak ?? null,
      profile: profile ?? null,
      settings: settings ?? null,
    },
  }
}
