import {
  calculateEvolutionProgress,
  getSpeciesEvolutionPath,
  resolveStageEntry,
} from './evolutionCalculator.js'
import {
  loadEvolutionHistory,
  saveEvolutionHistory,
} from './evolutionStorageAdapter.js'
import { saveCollectionState } from './petCollectionStorage.js'

function generateEvolutionEventId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `evo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

/**
 * Pure, idempotent evolution processor for a single owned pet.
 * Processes multiple crossed thresholds in ascending stage order without reducing XP.
 */
export function processPetEvolution({
  ownedPet,
  evolutionHistory = [],
  timestamp = new Date().toISOString(),
}) {
  if (!ownedPet || !ownedPet.id || !ownedPet.speciesId) {
    return {
      evolved: false,
      reason: 'invalid_pet',
      updatedPet: ownedPet,
      evolutionHistory,
      newEvents: [],
    }
  }

  const path = getSpeciesEvolutionPath(ownedPet.speciesId)
  if (path.length === 0) {
    return {
      evolved: false,
      reason: 'invalid_evolution_config',
      updatedPet: ownedPet,
      evolutionHistory,
      newEvents: [],
    }
  }

  const currentRecordedStage = resolveStageEntry(ownedPet.speciesId, ownedPet.stage)
  const progress = calculateEvolutionProgress(
    ownedPet.speciesId,
    ownedPet.currentXp,
  )

  if (!currentRecordedStage || !progress.isValid || !progress.currentStage) {
    return {
      evolved: false,
      reason: 'invalid_evolution_config',
      updatedPet: ownedPet,
      evolutionHistory,
      newEvents: [],
    }
  }

  const targetStage = progress.currentStage
  if (targetStage.stageOrder <= currentRecordedStage.stageOrder) {
    return {
      evolved: false,
      reason: 'threshold_not_reached',
      updatedPet: ownedPet,
      evolutionHistory,
      newEvents: [],
    }
  }

  const existingKeys = new Set(evolutionHistory.map((ev) => ev.eventKey))
  const newlyReachedStages = path.filter(
    (stage) =>
      stage.stageOrder > currentRecordedStage.stageOrder &&
      stage.stageOrder <= targetStage.stageOrder,
  )

  const newEvents = []
  let prevStageLabel = currentRecordedStage.stageLabel

  for (const stage of newlyReachedStages) {
    const eventKey = `${ownedPet.id}:${stage.stageId}`
    if (!existingKeys.has(eventKey)) {
      newEvents.push({
        id: generateEvolutionEventId(),
        eventKey,
        ownedPetId: ownedPet.id,
        speciesId: ownedPet.speciesId,
        petName: ownedPet.customName,
        previousStage: prevStageLabel,
        newStage: stage.stageLabel,
        newStageId: stage.stageId,
        newDisplayName: stage.displayName,
        newDescription: stage.description,
        totalXp: ownedPet.currentXp,
        timestamp,
      })
      existingKeys.add(eventKey)
    }
    prevStageLabel = stage.stageLabel
  }

  const updatedPet = {
    ...ownedPet,
    stage: targetStage.stageLabel,
  }

  if (newEvents.length === 0) {
    return {
      evolved: false,
      reason: 'duplicate_event',
      updatedPet,
      evolutionHistory,
      newEvents: [],
    }
  }

  return {
    evolved: true,
    reason: null,
    updatedPet,
    evolutionHistory: [...[...newEvents].reverse(), ...evolutionHistory],
    newEvents,
  }
}

export const evolutionService = {
  getEvolutionHistory() {
    return loadEvolutionHistory()
  },

  processCollectionPetEvolution({
    collectionState,
    ownedPetId,
    evolutionHistory,
    timestamp,
  }) {
    const targetPet = collectionState.ownedPets.find((p) => p.id === ownedPetId)
    if (!targetPet) {
      return {
        evolved: false,
        collectionState,
        evolutionHistory,
        latestEvent: null,
        error: null,
      }
    }

    const result = processPetEvolution({
      ownedPet: targetPet,
      evolutionHistory,
      timestamp,
    })

    if (!result.evolved) {
      return {
        evolved: false,
        collectionState,
        evolutionHistory,
        latestEvent: null,
        error: null,
      }
    }

    const nextOwnedPets = collectionState.ownedPets.map((pet) =>
      pet.id === ownedPetId ? result.updatedPet : pet,
    )
    const nextCollectionState = {
      ...collectionState,
      ownedPets: nextOwnedPets,
    }

    const colSave = saveCollectionState(nextCollectionState)
    if (!colSave.ok) {
      return {
        evolved: false,
        collectionState,
        evolutionHistory,
        latestEvent: null,
        error: colSave.error,
      }
    }

    const histSave = saveEvolutionHistory(result.evolutionHistory)
    if (!histSave.ok) {
      return {
        evolved: false,
        collectionState,
        evolutionHistory,
        latestEvent: null,
        error: histSave.error,
      }
    }

    return {
      evolved: true,
      collectionState: nextCollectionState,
      evolutionHistory: result.evolutionHistory,
      latestEvent: result.newEvents[result.newEvents.length - 1],
      newEvents: result.newEvents,
      error: null,
    }
  },
}
