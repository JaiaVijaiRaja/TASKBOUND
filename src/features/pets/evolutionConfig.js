import { PET_RARITIES } from './petCatalogue.js'

/**
 * Standard five-stage evolution ladder used across all TASKBOUND species.
 */
export const EVOLUTION_STAGES = [
  { id: 'baby', label: 'Baby', order: 1 },
  { id: 'youngling', label: 'Youngling', order: 2 },
  { id: 'adolescent', label: 'Adolescent', order: 3 },
  { id: 'adult', label: 'Adult', order: 4 },
  { id: 'legendary', label: 'Legendary', order: 5 },
]

/**
 * Configurable cumulative lifetime XP thresholds by rarity.
 * Can be overridden per species in SPECIES_THRESHOLD_OVERRIDES if needed.
 */
export const EVOLUTION_THRESHOLDS_BY_RARITY = {
  [PET_RARITIES.NORMAL]: {
    baby: 0,
    youngling: 50,
    adolescent: 150,
    adult: 350,
    legendary: 700,
  },
  [PET_RARITIES.MYTHICAL]: {
    baby: 0,
    youngling: 80,
    adolescent: 220,
    adult: 500,
    legendary: 1000,
  },
}

export const SPECIES_THRESHOLD_OVERRIDES = {
  dragon: {
    baby: 0,
    youngling: 100,
    adolescent: 260,
    adult: 560,
    legendary: 1100,
  },
}

export function getThresholdsForSpecies(speciesId, rarity) {
  return (
    SPECIES_THRESHOLD_OVERRIDES[speciesId] ??
    EVOLUTION_THRESHOLDS_BY_RARITY[rarity] ??
    EVOLUTION_THRESHOLDS_BY_RARITY[PET_RARITIES.NORMAL]
  )
}
