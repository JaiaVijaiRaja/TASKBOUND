import { PET_CATALOGUE } from './petCatalogue.js'

export function generateOwnedPetId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `owned-pet-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

/**
 * Normalizes a raw owned pet record (supporting legacy Session 06/11 shape)
 * into the canonical ownership model.
 */
export function normalizeOwnedPetRecord(raw, legacyProgressMap = {}) {
  if (!raw || typeof raw !== 'object') return null

  const speciesId = raw.speciesId || raw.petId
  if (!speciesId) return null

  const species = PET_CATALOGUE.find((item) => item.id === speciesId)
  if (!species) return null

  const legacyXp = legacyProgressMap?.[speciesId]?.currentXp
  const parsedXp =
    typeof raw.currentXp === 'number' && Number.isFinite(raw.currentXp) && raw.currentXp >= 0
      ? raw.currentXp
      : typeof legacyXp === 'number' && Number.isFinite(legacyXp) && legacyXp >= 0
        ? legacyXp
        : 0

  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : generateOwnedPetId(),
    speciesId,
    customName:
      typeof raw.customName === 'string' && raw.customName.trim()
        ? raw.customName.trim()
        : species.name,
    rarity: raw.rarity || species.rarity,
    stage: raw.stage || species.initialStage,
    currentXp: parsedXp,
    unlockedAt:
      typeof raw.unlockedAt === 'string' && raw.unlockedAt
        ? raw.unlockedAt
        : new Date().toISOString(),
    unlockSource: raw.unlockSource || 'starter',
    isActive: Boolean(raw.isActive),
  }
}

/**
 * Reconciles collection integrity:
 * - Repairs/normalizes valid records without wiping existing XP.
 * - Guarantees 0 active pets when empty, and exactly 1 active pet when non-empty.
 * - Recovers safely from missing/invalid active references or duplicate active flags.
 */
export function reconcileCollectionIntegrity(
  collectionState,
  legacyActiveId = null,
  legacyProgressMap = {},
) {
  const rawList = Array.isArray(collectionState?.ownedPets)
    ? collectionState.ownedPets
    : []

  const normalized = rawList
    .map((item) => normalizeOwnedPetRecord(item, legacyProgressMap))
    .filter(Boolean)

  if (normalized.length === 0) {
    return {
      ownedPets: [],
      claimedMilestones: Array.isArray(collectionState?.claimedMilestones)
        ? collectionState.claimedMilestones
        : [],
      unlockHistory: Array.isArray(collectionState?.unlockHistory)
        ? collectionState.unlockHistory
        : [],
    }
  }

  // Determine the single valid active pet
  let chosenActiveId = null
  const explicitlyActive = normalized.find((p) => p.isActive)

  if (explicitlyActive) {
    chosenActiveId = explicitlyActive.id
  } else if (legacyActiveId) {
    const legacyMatch = normalized.find(
      (p) => p.id === legacyActiveId || p.speciesId === legacyActiveId,
    )
    if (legacyMatch) {
      chosenActiveId = legacyMatch.id
    }
  }

  // Fallback recovery: activate the first owned pet if active reference is missing/invalid
  if (!chosenActiveId) {
    chosenActiveId = normalized[0].id
  }

  const reconciledPets = normalized.map((pet) => ({
    ...pet,
    isActive: pet.id === chosenActiveId,
  }))

  return {
    ownedPets: reconciledPets,
    claimedMilestones: Array.isArray(collectionState?.claimedMilestones)
      ? collectionState.claimedMilestones
      : [],
    unlockHistory: Array.isArray(collectionState?.unlockHistory)
      ? collectionState.unlockHistory
      : [],
  }
}
