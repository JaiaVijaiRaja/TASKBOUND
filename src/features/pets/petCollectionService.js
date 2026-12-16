import { STREAK_MILESTONES } from './milestoneConfig.js'
import { PET_CATALOGUE } from './petCatalogue.js'
import { loadCollectionState, saveCollectionState } from './petCollectionStorage.js'

function generateUnlockId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `unlock-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

/**
 * Pure milestone evaluation and pet unlock processor.
 * Accepts `randomFn` for deterministic testing.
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
      const claimRecord = {
        milestoneId: milestone.id,
        streakDays: milestone.streakDays,
        rewardType: milestone.rewardType,
        petId: null,
        status: 'claimed',
        claimedAt: timestamp,
      }
      nextClaimed.push(claimRecord)
      unlockedEvents.push({
        id: generateUnlockId(),
        milestone,
        pet: null,
        status: 'bonus_claimed',
      })
      continue
    }

    const ownedIds = new Set(nextOwnedPets.map((pet) => pet.petId))
    const eligibleSpecies = PET_CATALOGUE.filter(
      (species) =>
        !ownedIds.has(species.id) &&
        milestone.rarityFilter.includes(species.rarity),
    )

    if (eligibleSpecies.length === 0) {
      // Gracefully record exhausted category without issuing duplicate pets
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

    const newOwnedPet = {
      petId: chosenSpecies.id,
      customName: chosenSpecies.name,
      stage: chosenSpecies.initialStage,
      unlockedAt: timestamp,
      unlockSource: milestone.id,
    }

    nextOwnedPets.push(newOwnedPet)
    nextClaimed.push({
      milestoneId: milestone.id,
      streakDays: milestone.streakDays,
      rewardType: milestone.rewardType,
      petId: chosenSpecies.id,
      status: 'unlocked',
      claimedAt: timestamp,
    })

    const historyEntry = {
      id: generateUnlockId(),
      petId: chosenSpecies.id,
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
  getCollectionState() {
    return loadCollectionState()
  },

  addStarterPet(collectionState, { petId, customName, stage, timestamp = new Date().toISOString() }) {
    const alreadyOwned = collectionState.ownedPets.some((p) => p.petId === petId)
    const nextOwnedPets = alreadyOwned
      ? collectionState.ownedPets.map((p) =>
          p.petId === petId ? { ...p, customName } : p,
        )
      : [
          ...collectionState.ownedPets,
          {
            petId,
            customName,
            stage,
            unlockedAt: timestamp,
            unlockSource: 'starter',
          },
        ]

    const nextState = {
      ...collectionState,
      ownedPets: nextOwnedPets,
    }

    const saveResult = saveCollectionState(nextState)
    return { collectionState: nextState, error: saveResult.error }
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
