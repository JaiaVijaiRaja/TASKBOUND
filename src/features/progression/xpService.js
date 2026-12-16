import {
  loadProgressionState,
  saveActivePetSelection,
  saveProgressionData,
} from './progressionStorageAdapter.js'
import { XP_REWARDS, XP_TRANSACTION_TYPES } from './xpConstants.js'
import { validateTaskXpEligibility } from './xpValidation.js'

function generateTransactionId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `xp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

/**
 * Centralized XP & progression service.
 * Records immutable XP transactions keyed by unique ownedPetId.
 */
export const xpService = {
  getProgressionState() {
    return loadProgressionState()
  },

  calculateTaskReward() {
    return XP_REWARDS.TASK_COMPLETION
  },

  selectActivePet(petProgressMap, { ownedPetId, speciesId, customName, stage }) {
    const key = ownedPetId || speciesId
    const existing = petProgressMap[key]
    const updatedPet = {
      id: key,
      speciesId: speciesId || existing?.speciesId,
      customName,
      stage: existing?.stage ?? stage,
      currentXp: existing?.currentXp ?? 0,
    }

    const nextMap = {
      ...petProgressMap,
      [key]: updatedPet,
    }

    const saveResult = saveActivePetSelection({
      activePetId: key,
      petProgressMap: nextMap,
    })

    return {
      petProgressMap: nextMap,
      activePetId: key,
      error: saveResult.error,
    }
  },

  processTaskCompletionReward({
    task,
    previousStatus,
    nextStatus,
    activePet,
    existingTransactions,
    petProgressMap,
  }) {
    const eligibility = validateTaskXpEligibility({
      task,
      previousStatus,
      nextStatus,
      activePet,
      existingTransactions,
    })

    if (!eligibility.eligible) {
      return {
        awarded: false,
        reason: eligibility.reason,
        transactions: existingTransactions,
        petProgressMap,
        transaction: null,
        error: null,
      }
    }

    const ownedPetId = activePet.id || activePet.petId
    const speciesId = activePet.speciesId || activePet.petId
    const xpAmount = this.calculateTaskReward(task)

    const transaction = {
      id: generateTransactionId(),
      userId: null,
      ownedPetId,
      speciesId,
      petId: ownedPetId,
      petName: activePet.customName,
      relatedTaskId: task.id,
      taskTitle: task.title,
      xpAmount,
      transactionType: XP_TRANSACTION_TYPES.TASK_COMPLETION,
      timestamp: new Date().toISOString(),
      completionEventId: eligibility.completionEventId,
    }

    const nextTransactions = [transaction, ...existingTransactions]
    const currentPetRecord = petProgressMap[ownedPetId] ?? activePet
    const nextPetProgressMap = {
      ...petProgressMap,
      [ownedPetId]: {
        ...currentPetRecord,
        currentXp: (currentPetRecord.currentXp ?? 0) + xpAmount,
      },
    }

    const saveResult = saveProgressionData({
      transactions: nextTransactions,
      petProgressMap: nextPetProgressMap,
    })

    if (!saveResult.ok) {
      return {
        awarded: false,
        reason: 'storage_error',
        transactions: existingTransactions,
        petProgressMap,
        transaction: null,
        error: saveResult.error,
      }
    }

    return {
      awarded: true,
      reason: null,
      transactions: nextTransactions,
      petProgressMap: nextPetProgressMap,
      transaction,
      error: null,
    }
  },
}
