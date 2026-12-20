import { useEffect, useMemo, useState } from 'react'
import { AlertCircle, CheckSquare, Plus, Search, X } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { PrimaryButton } from '../components/ui/PrimaryButton.jsx'
import { SecondaryButton } from '../components/ui/SecondaryButton.jsx'
import { BulkActionsToolbar } from '../features/tasks/BulkActionsToolbar.jsx'
import { BulkDeleteModal } from '../features/tasks/BulkDeleteModal.jsx'
import { DeleteConfirmationModal } from '../features/tasks/DeleteConfirmationModal.jsx'
import { TaskFilters } from '../features/tasks/TaskFilters.jsx'
import { TaskForm } from '../features/tasks/TaskForm.jsx'
import { TaskList } from '../features/tasks/TaskList.jsx'
import { TaskPageHeader } from '../features/tasks/TaskPageHeader.jsx'
import { TaskSorting } from '../features/tasks/TaskSorting.jsx'
import { TaskSummary } from '../features/tasks/TaskSummary.jsx'
import {
  getBulkSelectionStats,
  runBulkTaskOperation,
  selectAllVisibleTasks,
  toggleTaskSelection,
} from '../features/tasks/bulkTaskUtils.js'
import {
  TASK_FILTERS,
  TASK_PRIORITIES,
  TASK_SORT_OPTIONS,
} from '../features/tasks/taskConstants.js'
import { filterTasks, getTaskSummary, sortTasks } from '../features/tasks/taskUtils.js'
import { useApp } from '../hooks/useApp.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

/**
 * Full task management workspace supporting create, edit, delete, complete, search, filter, and sort.
 */
export function Tasks() {
  useDocumentTitle('My Tasks')
  const [searchParams, setSearchParams] = useSearchParams()
  const {
    tasks,
    taskError,
    progressionError,
    createTask,
    updateTask,
    deleteTask,
    toggleTaskStatus,
  } = useApp()

  const [activeFilter, setActiveFilter] = useState(TASK_FILTERS.ALL)
  const [sortBy, setSortBy] = useState(TASK_SORT_OPTIONS.DUE_DATE)
  const [searchQuery, setSearchQuery] = useState('')
  const [quickTitle, setQuickTitle] = useState('')
  const [isFormOpen, setIsFormOpen] = useState(() => searchParams.get('new') === '1')
  const [editingTask, setEditingTask] = useState(null)
  const [taskToDelete, setTaskToDelete] = useState(null)
  const [isSelectionMode, setIsSelectionMode] = useState(false)
  const [selectedIds, setSelectedIds] = useState([])
  const [isBulkBusy, setIsBulkBusy] = useState(false)
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false)
  const [bulkStatusMessage, setBulkStatusMessage] = useState(null)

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
    const normalizedQuery = searchQuery.trim().toLowerCase()
    const searched = normalizedQuery
      ? filtered.filter(
          (task) =>
            task.title?.toLowerCase().includes(normalizedQuery) ||
            task.description?.toLowerCase().includes(normalizedQuery),
        )
      : filtered
    return sortTasks(searched, sortBy)
  }, [tasks, activeFilter, searchQuery, sortBy])

  const handleQuickAdd = (event) => {
    event.preventDefault()
    const trimmed = quickTitle.trim()
    if (!trimmed) return
    const result = createTask({
      title: trimmed,
      description: '',
      priority: TASK_PRIORITIES.MEDIUM,
      dueDate: '',
      dueTime: '',
    })
    if (!result?.error) {
      setQuickTitle('')
    }
  }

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

  const selectionStats = useMemo(
    () => getBulkSelectionStats(selectedIds, tasks, visibleTasks),
    [selectedIds, tasks, visibleTasks],
  )

  const handleToggleSelectionMode = () => {
    setBulkStatusMessage(null)
    setIsSelectionMode((prev) => {
      if (prev) setSelectedIds([])
      return !prev
    })
  }

  const handleBulkComplete = async () => {
    if (isBulkBusy || selectionStats.pendingSelectedIds.length === 0) return
    setIsBulkBusy(true)
    setBulkStatusMessage(null)
    try {
      const { succeededIds, failedIds } = await runBulkTaskOperation(
        selectionStats.pendingSelectedIds,
        (id) => toggleTaskStatus(id),
      )
      if (failedIds.length > 0) {
        setSelectedIds(failedIds)
        setBulkStatusMessage({
          variant: 'error',
          text: `${succeededIds.length} completed, ${failedIds.length} failed. Please retry.`,
        })
      } else {
        setSelectedIds([])
        setIsSelectionMode(false)
      }
    } finally {
      setIsBulkBusy(false)
    }
  }

  const handleBulkPending = async () => {
    if (isBulkBusy || selectionStats.completedSelectedIds.length === 0) return
    setIsBulkBusy(true)
    setBulkStatusMessage(null)
    try {
      const { succeededIds, failedIds } = await runBulkTaskOperation(
        selectionStats.completedSelectedIds,
        (id) => toggleTaskStatus(id),
      )
      if (failedIds.length > 0) {
        setSelectedIds(failedIds)
        setBulkStatusMessage({
          variant: 'error',
          text: `${succeededIds.length} reopened, ${failedIds.length} failed. Please retry.`,
        })
      } else {
        setSelectedIds([])
        setIsSelectionMode(false)
      }
    } finally {
      setIsBulkBusy(false)
    }
  }

  const handleConfirmBulkDelete = async () => {
    if (isBulkBusy || selectedIds.length === 0) return
    setIsBulkBusy(true)
    setBulkStatusMessage(null)
    try {
      const { succeededIds, failedIds } = await runBulkTaskOperation(
        selectedIds,
        (id) => deleteTask(id),
      )
      setIsBulkDeleteOpen(false)
      if (failedIds.length > 0) {
        setSelectedIds(failedIds)
        setBulkStatusMessage({
          variant: 'error',
          text: `${succeededIds.length} deleted, ${failedIds.length} failed. Failed items remain selected.`,
        })
      } else {
        setSelectedIds([])
        setIsSelectionMode(false)
      }
    } finally {
      setIsBulkBusy(false)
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

      <TaskSummary summary={summary} />

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <form
          onSubmit={handleQuickAdd}
          className="flex min-w-0 flex-col gap-2 min-[360px]:flex-row lg:col-span-7"
        >
          <input
            type="text"
            value={quickTitle}
            onChange={(event) => setQuickTitle(event.target.value)}
            placeholder="Quick add a task..."
            aria-label="Quick add a task"
            maxLength={120}
            className="h-10 min-w-0 flex-1 rounded-lg border border-border-subtle bg-bg-card px-3.5 text-sm text-text-primary placeholder:text-text-muted transition-colors focus:border-accent-primary focus:outline-none focus:ring-2 focus:ring-accent-primary-soft"
          />
          <PrimaryButton
            type="submit"
            size="md"
            leftIcon={Plus}
            disabled={!quickTitle.trim()}
            className="w-full shrink-0 min-[360px]:w-auto"
          >
            Quick Add
          </PrimaryButton>
        </form>

        <div className="relative lg:col-span-5">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search tasks..."
            aria-label="Search tasks"
            className="h-10 w-full rounded-lg border border-border-subtle bg-bg-card pl-9 pr-9 text-sm text-text-primary placeholder:text-text-muted transition-colors focus:border-accent-primary focus:outline-none focus:ring-2 focus:ring-accent-primary-soft"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-text-muted hover:text-text-primary"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <TaskFilters
          activeFilter={activeFilter}
          onChange={setActiveFilter}
          summary={summary}
        />
        <div className="flex flex-wrap items-center gap-2">
          <TaskSorting sortBy={sortBy} onChange={setSortBy} />
          {tasks.length > 0 && (
            <SecondaryButton
              size="sm"
              leftIcon={CheckSquare}
              onClick={handleToggleSelectionMode}
              className="min-h-11 sm:min-h-9"
            >
              {isSelectionMode ? 'Cancel Select' : 'Select'}
            </SecondaryButton>
          )}
        </div>
      </div>

      {isSelectionMode && (
        <BulkActionsToolbar
          selectedCount={selectionStats.selectedCount}
          visibleCount={visibleTasks.length}
          allVisibleSelected={selectionStats.allVisibleSelected}
          pendingCount={selectionStats.pendingSelectedIds.length}
          completedCount={selectionStats.completedSelectedIds.length}
          isBusy={isBulkBusy}
          onSelectAllVisible={() =>
            setSelectedIds(selectAllVisibleTasks(visibleTasks))
          }
          onDeselectAll={() => setSelectedIds([])}
          onMarkCompleted={handleBulkComplete}
          onMarkPending={handleBulkPending}
          onRequestDelete={() => setIsBulkDeleteOpen(true)}
          onExitSelection={handleToggleSelectionMode}
        />
      )}

      {bulkStatusMessage && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-lg border border-error/30 bg-error/10 px-4 py-3 text-xs text-error"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{bulkStatusMessage.text}</span>
        </div>
      )}

      <TaskList
        tasks={visibleTasks}
        totalTaskCount={tasks.length}
        activeFilter={activeFilter}
        onToggleStatus={toggleTaskStatus}
        onEdit={handleOpenEdit}
        onDelete={setTaskToDelete}
        onAddTask={handleOpenCreate}
        isSelectionMode={isSelectionMode}
        selectedIds={selectedIds}
        onToggleSelect={(id) =>
          setSelectedIds((prev) => toggleTaskSelection(prev, id))
        }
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

      <BulkDeleteModal
        isOpen={isBulkDeleteOpen}
        selectedCount={selectionStats.selectedCount}
        isDeleting={isBulkBusy}
        onClose={() => setIsBulkDeleteOpen(false)}
        onConfirm={handleConfirmBulkDelete}
      />
    </div>
  )
}
