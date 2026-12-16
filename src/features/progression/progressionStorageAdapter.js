/**
 * Temporary localStorage persistence adapter for Session 09 XP & pet progress.
 * NOTE: Temporary development persistence; replace with Supabase in a later session.
 */

const TRANSACTIONS_KEY = 'taskbound_xp_transactions_v1'
const PET_PROGRESS_KEY = 'taskbound_pet_xp_v1'
const ACTIVE_PET_ID_KEY = 'taskbound_active_pet_id_v1'

function safeReadJson(key, fallback) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { data: fallback, error: null }
    }
    const raw = window.localStorage.getItem(key)
    if (!raw) return { data: fallback, error: null }
    return { data: JSON.parse(raw), error: null }
  } catch {
    return { data: fallback, error: `Failed to read ${key} from local storage.` }
  }
}

function safeWriteJson(key, value) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { ok: false, error: 'Local storage is unavailable.' }
    }
    window.localStorage.setItem(key, JSON.stringify(value))
    return { ok: true, error: null }
  } catch {
    return { ok: false, error: `Failed to save ${key} to local storage.` }
  }
}

export function loadProgressionState() {
  const txResult = safeReadJson(TRANSACTIONS_KEY, [])
  const petsResult = safeReadJson(PET_PROGRESS_KEY, {})
  const activeResult = safeReadJson(ACTIVE_PET_ID_KEY, null)

  const transactions = Array.isArray(txResult.data) ? txResult.data : []
  const petProgressMap =
    petsResult.data && typeof petsResult.data === 'object' && !Array.isArray(petsResult.data)
      ? petsResult.data
      : {}
  const activePetId = typeof activeResult.data === 'string' ? activeResult.data : null

  return {
    transactions,
    petProgressMap,
    activePetId,
    error: txResult.error || petsResult.error || activeResult.error || null,
  }
}

export function saveProgressionData({ transactions, petProgressMap }) {
  const txSave = safeWriteJson(TRANSACTIONS_KEY, transactions)
  if (!txSave.ok) return txSave

  const petSave = safeWriteJson(PET_PROGRESS_KEY, petProgressMap)
  return petSave
}

export function saveActivePetSelection({ activePetId, petProgressMap }) {
  const petSave = safeWriteJson(PET_PROGRESS_KEY, petProgressMap)
  if (!petSave.ok) return petSave

  return safeWriteJson(ACTIVE_PET_ID_KEY, activePetId)
}
