import { CheckCheck, RotateCcw, Trash2, X } from 'lucide-react'
import { Badge } from '../../components/ui/Badge.jsx'
import { SecondaryButton } from '../../components/ui/SecondaryButton.jsx'

/**
 * Responsive bulk selection action toolbar for Tasks.
 * Adapts cleanly across mobile (320px+), tablet, and desktop.
 */
export function BulkActionsToolbar({
  selectedCount,
  visibleCount,
  allVisibleSelected,
  pendingCount,
  completedCount,
  isBusy,
  onSelectAllVisible,
  onDeselectAll,
  onMarkCompleted,
  onMarkPending,
  onRequestDelete,
  onExitSelection,
}) {
  return (
    <div
      role="region"
      aria-label="Bulk task actions"
      className="flex flex-col gap-3 rounded-xl border border-accent-primary/35 bg-bg-card p-3.5 shadow-xs sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-start">
        <div className="flex items-center gap-2">
          <Badge variant="primary">{selectedCount} selected</Badge>
          <button
            type="button"
            disabled={isBusy || visibleCount === 0}
            onClick={allVisibleSelected ? onDeselectAll : onSelectAllVisible}
            className="min-h-10 rounded-lg border border-border-subtle bg-bg-secondary px-3 text-xs font-medium text-text-primary transition-colors hover:border-border-strong hover:bg-bg-elevated disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-8"
          >
            {allVisibleSelected ? 'Deselect All' : `Select All (${visibleCount})`}
          </button>
        </div>

        <button
          type="button"
          disabled={isBusy}
          onClick={onExitSelection}
          aria-label="Exit selection mode"
          className="inline-flex min-h-10 items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-text-muted transition-colors hover:bg-bg-elevated hover:text-text-primary disabled:opacity-50 sm:hidden"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Done</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <SecondaryButton
          size="sm"
          leftIcon={CheckCheck}
          disabled={isBusy || pendingCount === 0}
          onClick={onMarkCompleted}
          className="min-h-10 flex-1 sm:min-h-8 sm:flex-initial"
        >
          Mark Completed{pendingCount > 0 ? ` (${pendingCount})` : ''}
        </SecondaryButton>

        <SecondaryButton
          size="sm"
          leftIcon={RotateCcw}
          disabled={isBusy || completedCount === 0}
          onClick={onMarkPending}
          className="min-h-10 flex-1 sm:min-h-8 sm:flex-initial"
        >
          Mark Pending{completedCount > 0 ? ` (${completedCount})` : ''}
        </SecondaryButton>

        <SecondaryButton
          size="sm"
          leftIcon={Trash2}
          disabled={isBusy || selectedCount === 0}
          onClick={onRequestDelete}
          className="min-h-10 flex-1 border-error/40 text-error hover:border-error hover:bg-error/10 sm:min-h-8 sm:flex-initial"
        >
          Delete{selectedCount > 0 ? ` (${selectedCount})` : ''}
        </SecondaryButton>

        <button
          type="button"
          disabled={isBusy}
          onClick={onExitSelection}
          aria-label="Exit selection mode"
          className="hidden min-h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-text-muted transition-colors hover:bg-bg-elevated hover:text-text-primary disabled:opacity-50 sm:inline-flex"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Done</span>
        </button>
      </div>
    </div>
  )
}
