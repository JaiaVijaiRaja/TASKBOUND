import { TASK_STATUSES } from './taskConstants.js'

/**
 * Toggles a single task ID inside the selectedIds array.
 */
export function toggleTaskSelection(selectedIds = [], taskId) {
  if (!taskId) return selectedIds
  const exists = selectedIds.includes(taskId)
  return exists
    ? selectedIds.filter((id) => id !== taskId)
    : [...selectedIds, taskId]
}

/**
 * Selects all IDs from the currently visible (filtered/searched) task list only.
 */
export function selectAllVisibleTasks(visibleTasks = []) {
  return (Array.isArray(visibleTasks) ? visibleTasks : [])
    .map((task) => task?.id)
    .filter(Boolean)
}

/**
 * Computes selection statistics against the full task store and visible subset.
 */
export function getBulkSelectionStats(
  selectedIds = [],
  allTasks = [],
  visibleTasks = [],
) {
  const selectedSet = new Set(selectedIds)
  const selectedTasks = (Array.isArray(allTasks) ? allTasks : []).filter((task) =>
    selectedSet.has(task.id),
  )

  const pendingSelectedIds = selectedTasks
    .filter((task) => task.status !== TASK_STATUSES.COMPLETED)
    .map((task) => task.id)

  const completedSelectedIds = selectedTasks
    .filter((task) => task.status === TASK_STATUSES.COMPLETED)
    .map((task) => task.id)

  const visibleList = Array.isArray(visibleTasks) ? visibleTasks : []
  const allVisibleSelected =
    visibleList.length > 0 && visibleList.every((task) => selectedSet.has(task.id))

  return {
    selectedCount: selectedTasks.length,
    allVisibleSelected,
    pendingSelectedIds,
    completedSelectedIds,
  }
}

/**
 * Executes a bulk task operation sequentially to preserve authoritative XP,
 * streak, and RLS ordering, returning succeeded and failed task IDs.
 */
export async function runBulkTaskOperation(taskIds = [], workerFn) {
  const succeededIds = []
  const failedIds = []
  const errors = []

  for (const id of taskIds) {
    try {
      const result = await workerFn(id)
      if (result?.error) {
        failedIds.push(id)
        errors.push(result.error)
      } else {
        succeededIds.push(id)
      }
    } catch (err) {
      failedIds.push(id)
      errors.push(err?.message || 'Operation failed.')
    }
  }

  return { succeededIds, failedIds, errors }
}
