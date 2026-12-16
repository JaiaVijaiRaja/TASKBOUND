import { TASK_STATUSES } from '../tasks/taskConstants.js'

/**
 * Validates whether a task status transition is eligible for an XP reward.
 *
 * @param {{ task: object, previousStatus: string, nextStatus: string, activePet: object|null, existingTransactions: Array }} params
 * @returns {{ eligible: boolean, reason: string|null, completionEventId: string|null }}
 */
export function validateTaskXpEligibility({
  task,
  previousStatus,
  nextStatus,
  activePet,
  existingTransactions,
}) {
  if (!task || !task.id) {
    return { eligible: false, reason: 'invalid_task', completionEventId: null }
  }

  // Only award XP when transitioning from pending -> completed.
  if (
    previousStatus === TASK_STATUSES.COMPLETED ||
    nextStatus !== TASK_STATUSES.COMPLETED
  ) {
    return { eligible: false, reason: 'not_a_new_completion', completionEventId: null }
  }

  if (!activePet || (!activePet.id && !activePet.petId)) {
    return { eligible: false, reason: 'no_active_pet', completionEventId: null }
  }

  const completionEventId = task.id
  const alreadyRewarded = existingTransactions.some(
    (tx) => tx.completionEventId === completionEventId,
  )

  if (alreadyRewarded) {
    return { eligible: false, reason: 'duplicate_event', completionEventId }
  }

  return { eligible: true, reason: null, completionEventId }
}
