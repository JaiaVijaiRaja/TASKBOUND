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

export function isTaskDueToday(task, todayIso = getTodayIsoDate()) {
  return Boolean(task.dueDate) && task.dueDate === todayIso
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

export function sortTasks(tasks, sortKey) {
  const copy = [...tasks]

  switch (sortKey) {
    case TASK_SORT_OPTIONS.PRIORITY:
      return copy.sort((a, b) => {
        const diff = (PRIORITY_ORDER[b.priority] ?? 0) - (PRIORITY_ORDER[a.priority] ?? 0)
        if (diff !== 0) return diff
        return new Date(b.createdAt) - new Date(a.createdAt)
      })

    case TASK_SORT_OPTIONS.DUE_DATE:
      return copy.sort((a, b) => {
        if (a.dueDate && b.dueDate) {
          const dateCompare = a.dueDate.localeCompare(b.dueDate)
          if (dateCompare !== 0) return dateCompare
          return (a.dueTime || '99:99').localeCompare(b.dueTime || '99:99')
        }
        if (a.dueDate) return -1
        if (b.dueDate) return 1
        return new Date(b.createdAt) - new Date(a.createdAt)
      })

    case TASK_SORT_OPTIONS.CREATED_AT:
    default:
      return copy.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }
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
