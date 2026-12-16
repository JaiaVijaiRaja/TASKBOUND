/**
 * Temporary localStorage persistence adapter for Session 13 evolution history.
 * NOTE: Temporary development persistence; replace with Supabase in a later session.
 */

const EVOLUTION_HISTORY_KEY = 'taskbound_evolution_history_v1'

export function loadEvolutionHistory() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { evolutionHistory: [], error: null }
    }
    const raw = window.localStorage.getItem(EVOLUTION_HISTORY_KEY)
    if (!raw) return { evolutionHistory: [], error: null }
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return {
        evolutionHistory: [],
        error: 'Stored evolution history was invalid and has been reset.',
      }
    }
    return { evolutionHistory: parsed, error: null }
  } catch {
    return {
      evolutionHistory: [],
      error: 'Unable to read locally saved evolution history.',
    }
  }
}

export function saveEvolutionHistory(evolutionHistory) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { ok: false, error: 'Local storage is unavailable.' }
    }
    window.localStorage.setItem(
      EVOLUTION_HISTORY_KEY,
      JSON.stringify(evolutionHistory),
    )
    return { ok: true, error: null }
  } catch {
    return { ok: false, error: 'Unable to save evolution history.' }
  }
}
