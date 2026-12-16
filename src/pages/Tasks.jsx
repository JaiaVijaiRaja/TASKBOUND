import { useEffect, useMemo, useState } from 'react'
import { AlertCircle, Sparkles } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { DeleteConfirmationModal } from '../features/tasks/DeleteConfirmationModal.jsx'
import { TaskFilters } from '../features/tasks/TaskFilters.jsx'
import { TaskForm } from '../features/tasks/TaskForm.jsx'
import { TaskList } from '../features/tasks/TaskList.jsx'
import { TaskPageHeader } from '../features/tasks/TaskPageHeader.jsx'
import { TaskSorting } from '../features/tasks/TaskSorting.jsx'
import { TaskSummary } from '../features/tasks/TaskSummary.jsx'
import { TASK_FILTERS, TASK_SORT_OPTIONS } from '../features/tasks/taskConstants.js'
import { filterTasks, getTaskSummary, sortTasks } from '../features/tasks/taskUtils.js'
import { useApp } from '../hooks/useApp.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

/**
 * Full task management workspace supporting create, edit, delete, complete, filter, and sort.
 */
export function Tasks() {
  useDocumentTitle('My Tasks')
  const [searchParams, setSearchParams] = useSearchParams()
  const {
    tasks,
    taskError,
    progressionError,
    lastXpReward,
    createTask,
    updateTask,
    deleteTask,
    toggleTaskStatus,
  } = useApp()

  const [activeFilter, setActiveFilter] = useState(TASK_FILTERS.ALL)
  const [sortBy, setSortBy] = useState(TASK_SORT_OPTIONS.DUE_DATE)
  const [isFormOpen, setIsFormOpen] = useState(() => searchParams.get('new') === '1')
  const [editingTask, setEditingTask] = useState(null)
  const [taskToDelete, setTaskToDelete] = useState(null)

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      const next = new URLSearchParams(searchParams)
      next.delete('new')
      setSearchParams(next, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const summary = useMemo(() => getTaskSummary(tasks), [tasks])

  const visibleTasks = useMemo(() => {
    const filtered = filterTasks(tasks, activeFilter)
    return sortTasks(filtered, sortBy)
  }, [tasks, activeFilter, sortBy])

  const handleOpenCreate = () => {
    setEditingTask(null)
    setIsFormOpen(true)
  }

  const handleOpenEdit = (task) => {
    setEditingTask(task)
    setIsFormOpen(true)
  }

  const handleFormSubmit = (values) => {
    if (editingTask) {
      updateTask(editingTask.id, values)
    } else {
      createTask(values)
    }
  }

  const handleConfirmDelete = () => {
    if (taskToDelete) {
      deleteTask(taskToDelete.id)
      setTaskToDelete(null)
    }
  }

  return (
    <div className="space-y-6">
      <TaskPageHeader onAddTask={handleOpenCreate} />

      {(taskError || progressionError) && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-lg border border-error/30 bg-error/10 px-4 py-3 text-xs text-error"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{taskError || progressionError}</span>
        </div>
      )}

      {lastXpReward && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-accent-primary/30 bg-accent-primary/10 px-4 py-2.5 text-xs font-medium text-accent-primary-soft"
        >
          <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            +{lastXpReward.amount} XP awarded to {lastXpReward.petName}.
          </span>
        </div>
      )}

      <TaskSummary summary={summary} />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <TaskFilters
          activeFilter={activeFilter}
          onChange={setActiveFilter}
          summary={summary}
        />
        <TaskSorting sortBy={sortBy} onChange={setSortBy} />
      </div>

      <TaskList
        tasks={visibleTasks}
        totalTaskCount={tasks.length}
        activeFilter={activeFilter}
        onToggleStatus={toggleTaskStatus}
        onEdit={handleOpenEdit}
        onDelete={setTaskToDelete}
        onAddTask={handleOpenCreate}
      />

      <TaskForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false)
          setEditingTask(null)
        }}
        onSubmit={handleFormSubmit}
        initialTask={editingTask}
      />

      <DeleteConfirmationModal
        task={taskToDelete}
        onClose={() => setTaskToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
