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
 */
export const xpService = {
  getProgressionState() {
    return loadProgressionState()
  },

  /**
   * Computes the XP reward for a completed task.
   * Structured to support future priority-based or bonus modifiers.
   */
  calculateTaskReward() {
    return XP_REWARDS.TASK_COMPLETION
  },

  /**
   * Selects or switches the active pet while preserving existing XP per pet.
   */
  selectActivePet(petProgressMap, { petId, customName, stage }) {
    const existing = petProgressMap[petId]
    const updatedPet = {
      petId,
      customName,
      stage: existing?.stage ?? stage,
      currentXp: existing?.currentXp ?? 0,
    }

    const nextMap = {
      ...petProgressMap,
      [petId]: updatedPet,
    }

    const saveResult = saveActivePetSelection({
      activePetId: petId,
      petProgressMap: nextMap,
    })

    return {
      petProgressMap: nextMap,
      activePetId: petId,
      error: saveResult.error,
    }
  },

  /**
   * Processes a task completion event and awards XP to the active pet exactly once.
   */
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

    const xpAmount = this.calculateTaskReward(task)
    const transaction = {
      id: generateTransactionId(),
      userId: null,
      petId: activePet.petId,
      petName: activePet.customName,
      relatedTaskId: task.id,
      taskTitle: task.title,
      xpAmount,
      transactionType: XP_TRANSACTION_TYPES.TASK_COMPLETION,
      timestamp: new Date().toISOString(),
      completionEventId: eligibility.completionEventId,
    }

    const nextTransactions = [transaction, ...existingTransactions]
    const currentPetRecord = petProgressMap[activePet.petId] ?? activePet
    const nextPetProgressMap = {
      ...petProgressMap,
      [activePet.petId]: {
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
