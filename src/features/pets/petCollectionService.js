import { STREAK_MILESTONES } from './milestoneConfig.js'
import { PET_CATALOGUE } from './petCatalogue.js'
import { loadCollectionState, saveCollectionState } from './petCollectionStorage.js'
import {
  generateOwnedPetId,
  normalizeOwnedPetRecord,
  reconcileCollectionIntegrity,
} from './petOwnershipModel.js'

function generateUnlockId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `unlock-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

/**
 * Pure milestone evaluation and pet unlock processor.
 * Newly unlocked pets begin at Baby stage with 0 XP and isActive: false.
 */
export function evaluateStreakMilestones({
  collectionState,
  currentStreak,
  timestamp = new Date().toISOString(),
  randomFn = Math.random,
}) {
  const claimedIds = new Set(
    collectionState.claimedMilestones.map((claim) => claim.milestoneId),
  )

  const newlyEligible = STREAK_MILESTONES.filter(
    (milestone) =>
      currentStreak >= milestone.streakDays && !claimedIds.has(milestone.id),
  )

  if (newlyEligible.length === 0) {
    return {
      updated: false,
      collectionState,
      unlockedEvents: [],
    }
  }

  let nextOwnedPets = [...collectionState.ownedPets]
  const nextClaimed = [...collectionState.claimedMilestones]
  const nextHistory = [...collectionState.unlockHistory]
  const unlockedEvents = []

  for (const milestone of newlyEligible) {
    if (milestone.rewardType !== 'pet') {
      nextClaimed.push({
        milestoneId: milestone.id,
        streakDays: milestone.streakDays,
        rewardType: milestone.rewardType,
        petId: null,
        status: 'claimed',
        claimedAt: timestamp,
      })
      unlockedEvents.push({
        id: generateUnlockId(),
        milestone,
        pet: null,
        status: 'bonus_claimed',
      })
      continue
    }

    const ownedSpeciesIds = new Set(
      nextOwnedPets.map((pet) => pet.speciesId || pet.petId),
    )
    const eligibleSpecies = PET_CATALOGUE.filter(
      (species) =>
        !ownedSpeciesIds.has(species.id) &&
        milestone.rarityFilter.includes(species.rarity),
    )

    if (eligibleSpecies.length === 0) {
      nextClaimed.push({
        milestoneId: milestone.id,
        streakDays: milestone.streakDays,
        rewardType: milestone.rewardType,
        petId: null,
        status: 'exhausted',
        claimedAt: timestamp,
      })
      unlockedEvents.push({
        id: generateUnlockId(),
        milestone,
        pet: null,
        status: 'category_exhausted',
      })
      continue
    }

    const index = Math.min(
      Math.floor(randomFn() * eligibleSpecies.length),
      eligibleSpecies.length - 1,
    )
    const chosenSpecies = eligibleSpecies[index]

    const newOwnedPet = normalizeOwnedPetRecord({
      id: generateOwnedPetId(),
      speciesId: chosenSpecies.id,
      customName: chosenSpecies.name,
      rarity: chosenSpecies.rarity,
      stage: chosenSpecies.initialStage,
      currentXp: 0,
      unlockedAt: timestamp,
      unlockSource: milestone.id,
      isActive: false,
    })

    nextOwnedPets.push(newOwnedPet)
    nextClaimed.push({
      milestoneId: milestone.id,
      streakDays: milestone.streakDays,
      rewardType: milestone.rewardType,
      petId: newOwnedPet.id,
      speciesId: chosenSpecies.id,
      status: 'unlocked',
      claimedAt: timestamp,
    })

    const historyEntry = {
      id: generateUnlockId(),
      ownedPetId: newOwnedPet.id,
      speciesId: chosenSpecies.id,
      speciesName: chosenSpecies.name,
      milestoneId: milestone.id,
      milestoneTitle: milestone.title,
      unlockedAt: timestamp,
    }
    nextHistory.unshift(historyEntry)

    unlockedEvents.push({
      id: historyEntry.id,
      milestone,
      pet: newOwnedPet,
      species: chosenSpecies,
      status: 'pet_unlocked',
    })
  }

  return {
    updated: true,
    collectionState: {
      ownedPets: nextOwnedPets,
      claimedMilestones: nextClaimed,
      unlockHistory: nextHistory,
    },
    unlockedEvents,
  }
}

export const petCollectionService = {
  getCollectionState(legacyActiveId = null, legacyProgressMap = {}) {
    const loaded = loadCollectionState()
    const reconciled = reconcileCollectionIntegrity(
      loaded.collectionState,
      legacyActiveId,
      legacyProgressMap,
    )
    return {
      collectionState: reconciled,
      error: loaded.error,
    }
  },

  addStarterPet(
    collectionState,
    { petId: speciesId, customName, stage, timestamp = new Date().toISOString() },
  ) {
    const species = PET_CATALOGUE.find((item) => item.id === speciesId)
    if (!species) {
      return { collectionState, error: 'Invalid starter species.' }
    }

    const newId = generateOwnedPetId()
    const starterRecord = normalizeOwnedPetRecord({
      id: newId,
      speciesId: species.id,
      customName,
      rarity: species.rarity,
      stage: stage || species.initialStage,
      currentXp: 0,
      unlockedAt: timestamp,
      unlockSource: 'starter',
      isActive: true,
    })

    const nextOwnedPets = [
      ...collectionState.ownedPets.map((p) => ({ ...p, isActive: false })),
      starterRecord,
    ]

    const nextState = {
      ...collectionState,
      ownedPets: nextOwnedPets,
    }

    const saveResult = saveCollectionState(nextState)
    return {
      collectionState: nextState,
      starterPet: starterRecord,
      error: saveResult.error,
    }
  },

  creditOwnedPetXp(collectionState, ownedPetId, xpAmount) {
    const target = collectionState.ownedPets.find((p) => p.id === ownedPetId)
    if (!target || !target.isActive) {
      return { updated: false, collectionState, error: 'Target pet is not active.' }
    }

    const nextOwnedPets = collectionState.ownedPets.map((pet) =>
      pet.id === ownedPetId
        ? { ...pet, currentXp: (pet.currentXp ?? 0) + xpAmount }
        : pet,
    )

    const nextState = {
      ...collectionState,
      ownedPets: nextOwnedPets,
    }

    const saveResult = saveCollectionState(nextState)
    if (!saveResult.ok) {
      return { updated: false, collectionState, error: saveResult.error }
    }

    return { updated: true, collectionState: nextState, error: null }
  },

  processStreakUnlocks({ collectionState, currentStreak, timestamp, randomFn }) {
    const result = evaluateStreakMilestones({
      collectionState,
      currentStreak,
      timestamp,
      randomFn,
    })

    if (!result.updated) {
      return { ...result, error: null }
    }

    const saveResult = saveCollectionState(result.collectionState)
    if (!saveResult.ok) {
      return {
        updated: false,
        collectionState,
        unlockedEvents: [],
        error: saveResult.error,
      }
    }

    return { ...result, error: null }
  },
}
