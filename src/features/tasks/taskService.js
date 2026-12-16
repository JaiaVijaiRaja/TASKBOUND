import { TASK_PRIORITIES, TASK_STATUSES } from './taskConstants.js'
import { loadStoredTasks, saveStoredTasks } from './taskStorageAdapter.js'

function generateTaskId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

/**
 * Centralized task service separating data operations from React UI components.
 */
export const taskService = {
  getTasks() {
    return loadStoredTasks()
  },

  createTask(existingTasks, payload) {
    const now = new Date().toISOString()
    const newTask = {
      id: generateTaskId(),
      userId: null,
      title: payload.title.trim(),
      description: payload.description?.trim() ?? '',
      priority: payload.priority ?? TASK_PRIORITIES.MEDIUM,
      dueDate: payload.dueDate ?? '',
      dueTime: payload.dueTime ?? '',
      status: TASK_STATUSES.PENDING,
      createdAt: now,
      updatedAt: now,
      completedAt: null,
    }

    const updated = [newTask, ...existingTasks]
    const result = saveStoredTasks(updated)
    return { tasks: updated, task: newTask, error: result.error }
  },

  updateTask(existingTasks, taskId, payload) {
    const now = new Date().toISOString()
    const updated = existingTasks.map((task) =>
      task.id === taskId
        ? {
            ...task,
            title: payload.title.trim(),
            description: payload.description?.trim() ?? '',
            priority: payload.priority,
            dueDate: payload.dueDate ?? '',
            dueTime: payload.dueTime ?? '',
            updatedAt: now,
          }
        : task,
    )

    const result = saveStoredTasks(updated)
    return { tasks: updated, error: result.error }
  },

  deleteTask(existingTasks, taskId) {
    const updated = existingTasks.filter((task) => task.id !== taskId)
    const result = saveStoredTasks(updated)
    return { tasks: updated, error: result.error }
  },

  toggleTaskStatus(existingTasks, taskId) {
    const now = new Date().toISOString()
    const updated = existingTasks.map((task) => {
      if (task.id !== taskId) return task
      const isCompleting = task.status !== TASK_STATUSES.COMPLETED
      return {
        ...task,
        status: isCompleting ? TASK_STATUSES.COMPLETED : TASK_STATUSES.PENDING,
        completedAt: isCompleting ? now : null,
        updatedAt: now,
      }
    })

    const result = saveStoredTasks(updated)
    return { tasks: updated, error: result.error }
  },
}
