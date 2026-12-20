import { useId, useState } from 'react'
import { InputField } from '../../components/ui/InputField.jsx'
import { Modal } from '../../components/ui/Modal.jsx'
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx'
import { SecondaryButton } from '../../components/ui/SecondaryButton.jsx'
import { TASK_PRIORITIES } from './taskConstants.js'
import { validateTaskForm } from './taskValidation.js'

function getInitialValues(initialTask) {
  if (initialTask) {
    return {
      title: initialTask.title ?? '',
      description: initialTask.description ?? '',
      dueDate: initialTask.dueDate ?? '',
      dueTime: initialTask.dueTime ?? '',
      priority: initialTask.priority ?? TASK_PRIORITIES.MEDIUM,
    }
  }

  return {
    title: '',
    description: '',
    dueDate: '',
    dueTime: '',
    priority: TASK_PRIORITIES.MEDIUM,
  }
}

function TaskFormBody({ initialTask, onClose, onSubmit }) {
  const isEditing = Boolean(initialTask)
  const descriptionId = useId()
  const priorityId = useId()

  const [values, setValues] = useState(() => getInitialValues(initialTask))
  const [errors, setErrors] = useState({})

  const handleChange = (field) => (event) => {
    const nextValue = event.target.value
    setValues((prev) => ({ ...prev, [field]: nextValue }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const validationErrors = validateTaskForm(values)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }
    onSubmit(values)
    onClose()
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <InputField
        label="Task title"
        placeholder="e.g. Complete quarterly roadmap review"
        value={values.title}
        onChange={handleChange('title')}
        error={errors.title}
        maxLength={100}
        autoFocus
      />

      <div className="space-y-1.5">
        <label
          htmlFor={descriptionId}
          className="block text-xs font-medium text-text-secondary"
        >
          Description <span className="text-text-muted">(optional)</span>
        </label>
        <textarea
          id={descriptionId}
          rows={3}
          placeholder="Add context, links, or notes..."
          value={values.description}
          onChange={handleChange('description')}
          maxLength={500}
          className="w-full rounded-lg border border-border-subtle bg-bg-secondary px-3 py-2 text-sm text-text-primary placeholder:text-text-muted transition-colors duration-150 hover:border-border-strong focus:border-accent-primary focus:outline-none focus:ring-2 focus:ring-accent-primary/35"
        />
        {errors.description && (
          <p className="text-xs text-error">{errors.description}</p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <InputField
            type="date"
            label="Due date (optional)"
            value={values.dueDate}
            onChange={handleChange('dueDate')}
            error={errors.dueDate}
          />
          {values.dueDate && (
            <button
              type="button"
              onClick={() =>
                setValues((prev) => ({ ...prev, dueDate: '' }))
              }
              className="text-[11px] font-medium text-text-muted underline underline-offset-2 transition-colors hover:text-text-primary"
            >
              Clear due date
            </button>
          )}
        </div>
        <InputField
          type="time"
          label="Due time (optional)"
          value={values.dueTime}
          onChange={handleChange('dueTime')}
          error={errors.dueTime}
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={priorityId}
          className="block text-xs font-medium text-text-secondary"
        >
          Priority
        </label>
        <select
          id={priorityId}
          value={values.priority}
          onChange={handleChange('priority')}
          className="h-10 w-full rounded-lg border border-border-subtle bg-bg-secondary px-3 text-sm text-text-primary transition-colors duration-150 hover:border-border-strong focus:border-accent-primary focus:outline-none focus:ring-2 focus:ring-accent-primary/35"
        >
          {Object.values(TASK_PRIORITIES).map((priority) => (
            <option key={priority} value={priority}>
              {priority}
            </option>
          ))}
        </select>
        {errors.priority && (
          <p className="text-xs text-error">{errors.priority}</p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-border-subtle pt-4">
        <SecondaryButton size="sm" onClick={onClose}>
          Cancel
        </SecondaryButton>
        <PrimaryButton type="submit" size="sm">
          {isEditing ? 'Save Changes' : 'Create Task'}
        </PrimaryButton>
      </div>
    </form>
  )
}

/**
 * Reusable modal form for creating and editing tasks with full validation.
 */
export function TaskForm({ isOpen, onClose, onSubmit, initialTask = null }) {
  const isEditing = Boolean(initialTask)

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Task' : 'Create Task'}
      description={
        isEditing
          ? 'Update task details, schedule, or priority.'
          : 'Add a new task to your daily queue.'
      }
    >
      {isOpen && (
        <TaskFormBody
          key={initialTask?.id ?? 'new'}
          initialTask={initialTask}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      )}
    </Modal>
  )
}
