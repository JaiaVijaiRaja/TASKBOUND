import { TASK_PRIORITIES } from './taskConstants.js'

const MIN_TITLE_LENGTH = 2
const MAX_TITLE_LENGTH = 100
const MAX_DESCRIPTION_LENGTH = 500
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/
const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/

/**
 * Validates task creation and editing form inputs.
 *
 * @param {{ title: string, description: string, dueDate: string, dueTime: string, priority: string }} values
 * @returns {Record<string, string>}
 */
export function validateTaskForm({
  title,
  description = '',
  dueDate = '',
  dueTime = '',
  priority,
}) {
  const errors = {}
  const trimmedTitle = title.trim()

  if (!trimmedTitle) {
    errors.title = 'Task title is required.'
  } else if (trimmedTitle.length < MIN_TITLE_LENGTH) {
    errors.title = `Task title must be at least ${MIN_TITLE_LENGTH} characters.`
  } else if (trimmedTitle.length > MAX_TITLE_LENGTH) {
    errors.title = `Task title must be ${MAX_TITLE_LENGTH} characters or fewer.`
  }

  if (description.trim().length > MAX_DESCRIPTION_LENGTH) {
    errors.description = `Description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`
  }

  if (dueDate) {
    if (!DATE_REGEX.test(dueDate) || Number.isNaN(Date.parse(`${dueDate}T00:00:00`))) {
      errors.dueDate = 'Enter a valid due date.'
    }
  }

  if (dueTime && !TIME_REGEX.test(dueTime)) {
    errors.dueTime = 'Enter a valid time in HH:MM format.'
  }

  if (!Object.values(TASK_PRIORITIES).includes(priority)) {
    errors.priority = 'Select a valid priority.'
  }

  return errors
}
