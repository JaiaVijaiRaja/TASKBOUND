/**
 * Durable XP reward outbox manager.
 * Preserves pending/failed XP rewards across refreshes with the pinned ownedPetId
 * and original completionEventId so retries never duplicate or redirect XP.
 */
const XP_OUTBOX_STORAGE_KEY = 'taskbound_xp_outbox_v1'

export const OUTBOX_STATUSES = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  FAILED: 'failed',
}

export function loadXpOutbox() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return []
    const raw = window.localStorage.getItem(XP_OUTBOX_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveXpOutbox(items) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return
    window.localStorage.setItem(XP_OUTBOX_STORAGE_KEY, JSON.stringify(items))
  } catch {
    // Ignore storage quota/access errors
  }
}

export function upsertOutboxEntry(list, entry) {
  const existing = list.find(
    (item) => item.completionEventId === entry.completionEventId,
  )
  if (existing) {
    return list.map((item) =>
      item.completionEventId === entry.completionEventId
        ? { ...item, ...entry }
        : item,
    )
  }
  return [
    {
      completionEventId: entry.completionEventId,
      taskId: entry.taskId,
      ownedPetId: entry.ownedPetId,
      xpAmount: entry.xpAmount ?? 10,
      status: entry.status ?? OUTBOX_STATUSES.PENDING,
      attemptCount: entry.attemptCount ?? 0,
      lastError: entry.lastError ?? null,
      createdAt: entry.createdAt ?? new Date().toISOString(),
    },
    ...list,
  ]
}

export function markOutboxCompleted(list, completionEventId) {
  return list.filter((item) => item.completionEventId !== completionEventId)
}

export function markOutboxFailed(list, completionEventId, errorMessage) {
  return list.map((item) =>
    item.completionEventId === completionEventId
      ? {
          ...item,
          status: OUTBOX_STATUSES.FAILED,
          attemptCount: (item.attemptCount ?? 0) + 1,
          lastError: errorMessage,
        }
      : item,
  )
}

/**
 * Reconciles a backend recovery outcome against the local pending outbox.
 * Removes acknowledged, already-awarded, or server-rejected obsolete entries
 * (e.g. when a task was reopened before recovery), while keeping failed
 * network/transient entries for retry.
 */
export function reconcileRecoveryOutcome(list, completionEventId, outcome) {
  if (!outcome) return list
  if (!outcome.error && (outcome.recovered || outcome.alreadyAwarded || outcome.status === 'failed')) {
    return markOutboxCompleted(list, completionEventId)
  }
  if (outcome.error) {
    return markOutboxFailed(list, completionEventId, outcome.error)
  }
  return list
}

/**
 * Prevents infinite automatic retry loops by capping auto-attempts per item.
 */
export function shouldAutoRetryOutbox(items = [], maxAttempts = 3) {
  if (!Array.isArray(items) || items.length === 0) return false
  return items.some((item) => (item?.attemptCount ?? 0) < maxAttempts)
}
