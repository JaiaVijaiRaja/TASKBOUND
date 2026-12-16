/**
 * Temporary localStorage persistence adapter for Session 11 pet collection & milestones.
 * NOTE: Temporary development persistence; replace with Supabase in a later session.
 */

const COLLECTION_KEY = 'taskbound_pet_collection_v1'

export function createInitialCollectionState() {
  return {
    ownedPets: [],
    claimedMilestones: [],
    unlockHistory: [],
  }
}

export function loadCollectionState() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { collectionState: createInitialCollectionState(), error: null }
    }
    const raw = window.localStorage.getItem(COLLECTION_KEY)
    if (!raw) {
      return { collectionState: createInitialCollectionState(), error: null }
    }
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {
        collectionState: createInitialCollectionState(),
        error: 'Stored pet collection data was invalid and has been reset.',
      }
    }

    return {
      collectionState: {
        ownedPets: Array.isArray(parsed.ownedPets) ? parsed.ownedPets : [],
        claimedMilestones: Array.isArray(parsed.claimedMilestones)
          ? parsed.claimedMilestones
          : [],
        unlockHistory: Array.isArray(parsed.unlockHistory) ? parsed.unlockHistory : [],
      },
      error: null,
    }
  } catch {
    return {
      collectionState: createInitialCollectionState(),
      error: 'Unable to read locally saved pet collection.',
    }
  }
}

export function saveCollectionState(collectionState) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { ok: false, error: 'Local storage is unavailable.' }
    }
    window.localStorage.setItem(COLLECTION_KEY, JSON.stringify(collectionState))
    return { ok: true, error: null }
  } catch {
    return { ok: false, error: 'Unable to save pet collection to local storage.' }
  }
}
