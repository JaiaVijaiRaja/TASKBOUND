import { Plus } from 'lucide-react'
import { PrimaryButton } from '../../components/ui/PrimaryButton.jsx'

/**
 * Header for the Tasks page with title, description, and Add Task action.
 */
export function TaskPageHeader({ onAddTask }) {
  return (
    <div className="flex flex-col gap-4 border-b border-border-subtle pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1.5">
        <h2 className="type-page-heading">My Tasks</h2>
        <p className="type-body">
          Organize your daily priorities, track due dates, and keep your
          workflow structured.
        </p>
      </div>

      <PrimaryButton leftIcon={Plus} onClick={onAddTask} className="w-full sm:w-auto">
        Add Task
      </PrimaryButton>
    </div>
  )
}
