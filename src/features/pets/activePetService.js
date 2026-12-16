import { saveCollectionState } from './petCollectionStorage.js'

/**
 * Pure active-pet switching validator and state updater.
 */
export function applyActivePetSwitch(collectionState, targetOwnedPetId) {
  if (!targetOwnedPetId || typeof targetOwnedPetId !== 'string') {
    return { switched: false, reason: 'invalid_pet_id', collectionState }
  }

  const ownedPets = Array.isArray(collectionState?.ownedPets)
    ? collectionState.ownedPets
    : []

  if (ownedPets.length === 0) {
    return { switched: false, reason: 'empty_collection', collectionState }
  }

  const targetPet = ownedPets.find((pet) => pet.id === targetOwnedPetId)
  if (!targetPet) {
    return { switched: false, reason: 'not_owned', collectionState }
  }

  // Enforce invariant: exactly one active pet, preserving all XP, stage, and metadata.
  const nextOwnedPets = ownedPets.map((pet) => ({
    ...pet,
    isActive: pet.id === targetOwnedPetId,
  }))

  return {
    switched: true,
    reason: null,
    activePet: nextOwnedPets.find((pet) => pet.id === targetOwnedPetId),
    collectionState: {
      ...collectionState,
      ownedPets: nextOwnedPets,
    },
  }
}

/**
 * Centralized active-pet switching service.
 */
export const activePetService = {
  switchActivePet(collectionState, targetOwnedPetId) {
    const result = applyActivePetSwitch(collectionState, targetOwnedPetId)
    if (!result.switched) {
      return { ...result, error: null }
    }

    const saveResult = saveCollectionState(result.collectionState)
    if (!saveResult.ok) {
      return {
        switched: false,
        reason: 'storage_error',
        collectionState,
        error: saveResult.error,
      }
    }

    return { ...result, error: null }
  },
}
