import { Calendar, Pencil, Trash2 } from 'lucide-react'
import { Badge } from '../../components/ui/Badge.jsx'
import { Checkbox } from '../../components/ui/Checkbox.jsx'
import { IconButton } from '../../components/ui/IconButton.jsx'
import { cn } from '../../utils/cn.js'
import { TASK_STATUSES } from './taskConstants.js'
import { formatDueDateTime, isTaskDueToday, isTaskOverdue } from './taskUtils.js'

const PRIORITY_VARIANTS = {
  High: 'error',
  Medium: 'warning',
  Low: 'neutral',
}

/**
 * Individual task row/card with completion toggle, metadata badges, and edit/delete actions.
 */
export function TaskCard({
  task,
  onToggleStatus,
  onEdit,
  onDelete,
  isSelectionMode = false,
  isSelected = false,
  onToggleSelect,
}) {
  const isCompleted = task.status === TASK_STATUSES.COMPLETED
  const overdue = isTaskOverdue(task)
  const dueToday = !isCompleted && !overdue && isTaskDueToday(task)
  const dueLabel = formatDueDateTime(task.dueDate, task.dueTime)

  return (
    <article
      className={cn(
        'flex flex-col justify-between gap-4 rounded-xl border p-4 transition-colors duration-150 sm:flex-row sm:items-start',
        isSelectionMode && isSelected
          ? 'border-accent-primary bg-accent-primary/8'
          : isCompleted
            ? 'border-border-subtle bg-bg-secondary/50 opacity-80'
            : overdue
              ? 'border-error/45 bg-bg-card hover:border-error/70'
              : 'border-border-subtle bg-bg-card hover:border-border-strong',
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        {isSelectionMode ? (
          <Checkbox
            checked={isSelected}
            onChange={() => onToggleSelect?.(task.id)}
            aria-label={`Select "${task.title}"`}
            className="mt-0.5"
          />
        ) : (
          <Checkbox
            checked={isCompleted}
            onChange={() => onToggleStatus(task.id)}
            aria-label={
              isCompleted
                ? `Restore "${task.title}" to pending`
                : `Mark "${task.title}" as completed`
            }
            className="mt-0.5"
          />
        )}

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <h3
              className={cn(
                'wrap-safe text-sm font-semibold',
                isCompleted
                  ? 'text-text-muted line-through'
                  : 'text-text-primary',
              )}
            >
              {task.title}
            </h3>

            <Badge variant={PRIORITY_VARIANTS[task.priority] ?? 'neutral'}>
              {task.priority}
            </Badge>

            {overdue && <Badge variant="error">Overdue</Badge>}
            {isCompleted && <Badge variant="success">Completed</Badge>}
          </div>

          {task.description && (
            <p className="wrap-safe line-clamp-2 text-xs leading-relaxed text-text-secondary">
              {task.description}
            </p>
          )}

          {dueLabel && (
            <div
              className={cn(
                'inline-flex items-center gap-1.5 pt-0.5 text-xs',
                overdue
                  ? 'font-medium text-error'
                  : dueToday
                    ? 'font-medium text-accent-primary-soft'
                    : 'text-text-muted',
              )}
            >
              <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{overdue ? `Overdue · ${dueLabel}` : dueLabel}</span>
            </div>
          )}
        </div>
      </div>

      {!isSelectionMode && (
        <div className="flex shrink-0 items-center justify-end gap-1.5">
          <IconButton
            icon={Pencil}
            label={`Edit ${task.title}`}
            variant="subtle"
            size="sm"
            onClick={() => onEdit(task)}
          />
          <IconButton
            icon={Trash2}
            label={`Delete ${task.title}`}
            variant="subtle"
            size="sm"
            onClick={() => onDelete(task)}
            className="hover:border-error/40 hover:text-error"
          />
        </div>
      )}
    </article>
  )
}
