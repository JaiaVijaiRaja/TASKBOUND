import {
  PRIORITY_ORDER,
  TASK_FILTERS,
  TASK_SORT_OPTIONS,
  TASK_STATUSES,
} from './taskConstants.js'

/**
 * Returns local calendar date in YYYY-MM-DD format.
 */
export function getTodayIsoDate() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const HHMM_TIME_PATTERN = /^\d{2}:\d{2}$/

export function getCurrentLocalHHMM() {
  const now = new Date()
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  return `${hours}:${minutes}`
}

export function isTaskDueToday(task, todayIso = getTodayIsoDate()) {
  return Boolean(task?.dueDate) && task.dueDate === todayIso
}

/**
 * Returns true when an incomplete task has a valid YYYY-MM-DD due date
 * strictly earlier than todayIso, or is due today with a missed HH:MM dueTime.
 */
export function isTaskOverdue(
  task,
  todayIso = getTodayIsoDate(),
  nowTimeHHMM = getCurrentLocalHHMM(),
) {
  if (!task || task.status === TASK_STATUSES.COMPLETED) return false
  if (!task.dueDate || !ISO_DATE_PATTERN.test(task.dueDate)) return false
  if (!ISO_DATE_PATTERN.test(todayIso)) return false
  if (task.dueDate < todayIso) return true
  if (
    task.dueDate === todayIso &&
    task.dueTime &&
    HHMM_TIME_PATTERN.test(task.dueTime) &&
    HHMM_TIME_PATTERN.test(nowTimeHHMM)
  ) {
    return task.dueTime < nowTimeHHMM
  }
  return false
}

/**
 * Applies an immediate optimistic status update to the task list.
 */
export function applyOptimisticTaskStatus(tasks, taskId, nextStatus, completedAt) {
  return (Array.isArray(tasks) ? tasks : []).map((task) =>
    task.id === taskId
      ? {
          ...task,
          status: nextStatus,
          completedAt: nextStatus === TASK_STATUSES.COMPLETED ? completedAt : null,
        }
      : task,
  )
}

/**
 * Restores a task to its previous snapshot if backend persistence fails.
 */
export function rollbackTaskStatus(tasks, previousTask) {
  if (!previousTask) return tasks
  return (Array.isArray(tasks) ? tasks : []).map((task) =>
    task.id === previousTask.id ? previousTask : task,
  )
}

export function formatDueDateTime(dueDate, dueTime) {
  if (!dueDate && !dueTime) return ''

  let dateLabel = ''
  if (dueDate) {
    const parsed = new Date(`${dueDate}T00:00:00`)
    if (!Number.isNaN(parsed.getTime())) {
      dateLabel = new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
      }).format(parsed)
    }
  }

  if (dateLabel && dueTime) return `${dateLabel} at ${dueTime}`
  if (dateLabel) return dateLabel
  return `Due ${dueTime}`
}

export function filterTasks(tasks, filterKey) {
  const todayIso = getTodayIsoDate()

  switch (filterKey) {
    case TASK_FILTERS.PENDING:
      return tasks.filter((task) => task.status === TASK_STATUSES.PENDING)
    case TASK_FILTERS.COMPLETED:
      return tasks.filter((task) => task.status === TASK_STATUSES.COMPLETED)
    case TASK_FILTERS.TODAY:
      return tasks.filter((task) => isTaskDueToday(task, todayIso))
    case TASK_FILTERS.ALL:
    default:
      return tasks
  }
}

export function sortTasks(tasks, sortKey = TASK_SORT_OPTIONS.DUE_DATE) {
  const copy = [...(Array.isArray(tasks) ? tasks : [])]

  const compareSecondary = (a, b) => {
    switch (sortKey) {
      case TASK_SORT_OPTIONS.PRIORITY: {
        const diff =
          (PRIORITY_ORDER[b.priority] ?? 0) - (PRIORITY_ORDER[a.priority] ?? 0)
        if (diff !== 0) return diff
        return new Date(b.createdAt) - new Date(a.createdAt)
      }

      case TASK_SORT_OPTIONS.DUE_DATE:
        if (a.dueDate && b.dueDate) {
          const dateCompare = a.dueDate.localeCompare(b.dueDate)
          if (dateCompare !== 0) return dateCompare
          return (a.dueTime || '99:99').localeCompare(b.dueTime || '99:99')
        }
        if (a.dueDate) return -1
        if (b.dueDate) return 1
        return new Date(b.createdAt) - new Date(a.createdAt)

      case TASK_SORT_OPTIONS.CREATED_AT:
      default:
        return new Date(b.createdAt) - new Date(a.createdAt)
    }
  }

  return copy.sort((a, b) => {
    const aCompleted = a?.status === TASK_STATUSES.COMPLETED ? 1 : 0
    const bCompleted = b?.status === TASK_STATUSES.COMPLETED ? 1 : 0
    if (aCompleted !== bCompleted) {
      return aCompleted - bCompleted
    }
    return compareSecondary(a, b)
  })
}

export function getTaskSummary(tasks) {
  const todayIso = getTodayIsoDate()
  const todayTasks = tasks.filter((task) => isTaskDueToday(task, todayIso))
  const completed = tasks.filter((task) => task.status === TASK_STATUSES.COMPLETED)
  const pending = tasks.filter((task) => task.status === TASK_STATUSES.PENDING)
  const completedToday = todayTasks.filter(
    (task) => task.status === TASK_STATUSES.COMPLETED,
  ).length

  return {
    total: tasks.length,
    pending: pending.length,
    completed: completed.length,
    todayCount: todayTasks.length,
    completedToday,
    todayTasks,
  }
}
