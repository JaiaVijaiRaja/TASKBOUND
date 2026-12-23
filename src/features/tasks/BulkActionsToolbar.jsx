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

      <div className="grid grid-cols-1 gap-2 min-[400px]:grid-cols-2 sm:flex sm:flex-wrap sm:items-center">
        <SecondaryButton
          size="sm"
          leftIcon={CheckCheck}
          disabled={isBusy || pendingCount === 0}
          onClick={onMarkCompleted}
          className="h-auto min-h-11 w-full min-w-0 px-3 py-2 sm:h-8 sm:min-h-8 sm:w-auto sm:flex-initial sm:py-0"
        >
          <span className="inline-flex min-w-0 flex-wrap items-center justify-center gap-1.5">
            <span>Mark Completed</span>
            {pendingCount > 0 && (
              <>
                <span className="inline-flex items-center justify-center rounded-full border border-border-subtle bg-bg-secondary px-1.5 py-0.5 text-[11px] font-semibold leading-none tabular-nums text-text-primary sm:hidden">
                  {pendingCount}
                </span>
                <span className="hidden tabular-nums sm:inline">
                  ({pendingCount})
                </span>
              </>
            )}
          </span>
        </SecondaryButton>

        <SecondaryButton
          size="sm"
          leftIcon={RotateCcw}
          disabled={isBusy || completedCount === 0}
          onClick={onMarkPending}
          className="h-auto min-h-11 w-full min-w-0 px-3 py-2 sm:h-8 sm:min-h-8 sm:w-auto sm:flex-initial sm:py-0"
        >
          <span className="inline-flex min-w-0 flex-wrap items-center justify-center gap-1.5">
            <span>Mark Pending</span>
            {completedCount > 0 && (
              <>
                <span className="inline-flex items-center justify-center rounded-full border border-border-subtle bg-bg-secondary px-1.5 py-0.5 text-[11px] font-semibold leading-none tabular-nums text-text-primary sm:hidden">
                  {completedCount}
                </span>
                <span className="hidden tabular-nums sm:inline">
                  ({completedCount})
                </span>
              </>
            )}
          </span>
        </SecondaryButton>

        <SecondaryButton
          size="sm"
          leftIcon={Trash2}
          disabled={isBusy || selectedCount === 0}
          onClick={onRequestDelete}
          className="h-auto min-h-11 w-full min-w-0 border-error/40 px-3 py-2 text-error hover:border-error hover:bg-error/10 min-[400px]:col-span-2 sm:col-span-1 sm:h-8 sm:min-h-8 sm:w-auto sm:flex-initial sm:py-0"
        >
          <span className="inline-flex min-w-0 flex-wrap items-center justify-center gap-1.5">
            <span>Delete</span>
            {selectedCount > 0 && (
              <>
                <span className="inline-flex items-center justify-center rounded-full border border-error/35 bg-error/10 px-1.5 py-0.5 text-[11px] font-semibold leading-none tabular-nums text-error sm:hidden">
                  {selectedCount}
                </span>
                <span className="hidden tabular-nums sm:inline">
                  ({selectedCount})
                </span>
              </>
            )}
          </span>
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
