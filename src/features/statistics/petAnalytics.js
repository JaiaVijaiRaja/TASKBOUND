import { EVOLUTION_STAGES } from '../pets/evolutionConfig.js'
import { PET_RARITIES } from '../pets/petCatalogue.js'

/**
 * Computes pet collection and evolution distribution metrics from ownedPets.
 */
export function computePetAnalytics({ ownedPets = [], activePet = null }) {
  const normalCount = ownedPets.filter(
    (pet) => (pet.rarity || pet.species?.rarity) === PET_RARITIES.NORMAL,
  ).length
  const mythicalCount = ownedPets.filter(
    (pet) => (pet.rarity || pet.species?.rarity) === PET_RARITIES.MYTHICAL,
  ).length

  const stageCounts = new Map(EVOLUTION_STAGES.map((s) => [s.label, 0]))
  let highestOrder = 0
  let highestStage = 'None'

  for (const pet of ownedPets) {
    const matched = EVOLUTION_STAGES.find(
      (s) => s.label.toLowerCase() === String(pet.stage || '').toLowerCase(),
    )
    if (matched) {
      stageCounts.set(matched.label, (stageCounts.get(matched.label) ?? 0) + 1)
      if (matched.order > highestOrder) {
        highestOrder = matched.order
        highestStage = matched.label
      }
    }
  }

  const byStage = EVOLUTION_STAGES.map((stage) => ({
    key: stage.id,
    label: stage.label,
    count: stageCounts.get(stage.label) ?? 0,
    tone: stage.order >= 4 ? 'secondary' : 'primary',
  }))

  return {
    totalOwned: ownedPets.length,
    normalCount,
    mythicalCount,
    highestStage,
    byStage,
    activePet,
  }
}
