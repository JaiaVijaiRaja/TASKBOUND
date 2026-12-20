import { ClipboardList, Plus } from 'lucide-react'
import { EmptyState } from '../../components/ui/EmptyState.jsx'
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx'
import { TaskCard } from './TaskCard.jsx'
import { TASK_FILTERS } from './taskConstants.js'

/**
 * Renders the filtered/sorted task list or a contextual empty state.
 */
export function TaskList({
  tasks,
  totalTaskCount,
  activeFilter,
  onToggleStatus,
  onEdit,
  onDelete,
  onAddTask,
  isSelectionMode = false,
  selectedIds = [],
  onToggleSelect,
}) {
  if (tasks.length === 0) {
    const isCompletelyEmpty = totalTaskCount === 0
    return (
      <EmptyState
        icon={ClipboardList}
        title={
          isCompletelyEmpty
            ? 'No tasks created yet'
            : 'No tasks match this filter'
        }
        description={
          isCompletelyEmpty
            ? 'Create your first task to start organizing your day.'
            : activeFilter === TASK_FILTERS.TODAY
              ? 'No tasks are scheduled for today. Add one or switch filters.'
              : 'Try switching to another filter to view your tasks.'
        }
        action={
          isCompletelyEmpty ? (
            <PrimaryButton size="sm" leftIcon={Plus} onClick={onAddTask}>
              Add Your First Task
            </PrimaryButton>
          ) : null
        }
      />
    )
  }

  const selectedSet = new Set(selectedIds)

  return (
    <div className="space-y-3">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onToggleStatus={onToggleStatus}
          onEdit={onEdit}
          onDelete={onDelete}
          isSelectionMode={isSelectionMode}
          isSelected={selectedSet.has(task.id)}
          onToggleSelect={onToggleSelect}
        />
      ))}
    </div>
  )
}
