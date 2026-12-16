export const TASK_PRIORITIES = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
}

export const PRIORITY_ORDER = {
  [TASK_PRIORITIES.HIGH]: 3,
  [TASK_PRIORITIES.MEDIUM]: 2,
  [TASK_PRIORITIES.LOW]: 1,
}

export const TASK_STATUSES = {
  PENDING: 'pending',
  COMPLETED: 'completed',
}

export const TASK_FILTERS = {
  ALL: 'all',
  PENDING: 'pending',
  COMPLETED: 'completed',
  TODAY: 'today',
}

export const TASK_FILTER_OPTIONS = [
  { key: TASK_FILTERS.ALL, label: 'All Tasks' },
  { key: TASK_FILTERS.PENDING, label: 'Pending' },
  { key: TASK_FILTERS.COMPLETED, label: 'Completed' },
  { key: TASK_FILTERS.TODAY, label: "Today's Tasks" },
]

export const TASK_SORT_OPTIONS = {
  DUE_DATE: 'dueDate',
  PRIORITY: 'priority',
  CREATED_AT: 'createdAt',
}

export const SORT_OPTION_LIST = [
  { value: TASK_SORT_OPTIONS.DUE_DATE, label: 'Due date' },
  { value: TASK_SORT_OPTIONS.PRIORITY, label: 'Priority' },
  { value: TASK_SORT_OPTIONS.CREATED_AT, label: 'Recently created' },
]
