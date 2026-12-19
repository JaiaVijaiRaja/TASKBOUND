import { STREAK_MILESTONES } from './milestoneConfig.js'
import { PET_CATALOGUE } from './petCatalogue.js'

/**
 * Classifies owned pets vs. locked catalogue species without duplicating entries
 * or inventing placeholder pets.
 */
export function classifyPetCollection(ownedPets = [], catalogue = PET_CATALOGUE) {
  const seenOwnedSpeciesIds = new Set()
  const availablePets = []

  for (const pet of Array.isArray(ownedPets) ? ownedPets : []) {
    const speciesId = pet?.speciesId || pet?.species?.id
    if (!speciesId || seenOwnedSpeciesIds.has(speciesId)) continue
    seenOwnedSpeciesIds.add(speciesId)
    availablePets.push(pet)
  }

  const lockedSpecies = (Array.isArray(catalogue) ? catalogue : []).filter(
    (species) => species?.id && !seenOwnedSpeciesIds.has(species.id),
  )

  return {
    availablePets,
    lockedSpecies,
    ownedSpeciesIds: seenOwnedSpeciesIds,
    totalCatalogueCount: Array.isArray(catalogue) ? catalogue.length : 0,
  }
}

/**
 * Returns streak milestones whose backend reward pool includes the given species' rarity.
 */
export function getEligibleMilestonesForSpecies(
  species,
  milestones = STREAK_MILESTONES,
) {
  if (!species?.rarity) return []
  return (Array.isArray(milestones) ? milestones : []).filter(
    (milestone) =>
      milestone.rewardType === 'pet' &&
      Array.isArray(milestone.rarityFilter) &&
      milestone.rarityFilter.includes(species.rarity),
  )
}

/**
 * Formats a transparent, non-promissory unlock hint for a locked species.
 */
export function formatLockedSpeciesUnlockHint(
  species,
  milestones = STREAK_MILESTONES,
) {
  const eligible = getEligibleMilestonesForSpecies(species, milestones)
  if (eligible.length === 0) {
    return 'Unlock via backend-confirmed milestone rewards.'
  }
  const days = eligible.map((m) => `${m.streakDays}`).join(', ')
  return `Randomly awarded from ${days}-day streak pools (${species.rarity}).`
}

/**
 * Maps streak milestones with backend-confirmed claimed status.
 */
export function getMilestoneStatuses(
  claimedMilestones = [],
  milestones = STREAK_MILESTONES,
) {
  const claimedIds = new Set(
    (Array.isArray(claimedMilestones) ? claimedMilestones : []).map(
      (item) => item?.milestoneId,
    ),
  )

  return (Array.isArray(milestones) ? milestones : []).map((milestone) => ({
    ...milestone,
    isClaimed: claimedIds.has(milestone.id),
  }))
}
