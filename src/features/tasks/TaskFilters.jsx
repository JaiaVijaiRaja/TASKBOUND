import { TASK_FILTERS, TASK_FILTER_OPTIONS } from './taskConstants.js'
import { cn } from '../../utils/cn.js'

/**
 * Filter pill bar for switching between All, Pending, Completed, and Today's tasks.
 */
export function TaskFilters({ activeFilter, onChange, summary }) {
  const countMap = {
    [TASK_FILTERS.ALL]: summary.total,
    [TASK_FILTERS.PENDING]: summary.pending,
    [TASK_FILTERS.COMPLETED]: summary.completed,
    [TASK_FILTERS.TODAY]: summary.todayCount,
  }

  return (
    <div
      role="group"
      aria-label="Filter tasks"
      className="flex flex-wrap items-center gap-1.5 sm:gap-2"
    >
      {TASK_FILTER_OPTIONS.map((option) => {
        const isActive = activeFilter === option.key
        return (
          <button
            key={option.key}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(option.key)}
            className={cn(
              'inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-xs font-medium transition-colors duration-150 sm:min-h-9 sm:h-9 sm:gap-2 sm:px-3',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary-soft focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary',
              isActive
                ? 'border-accent-primary bg-accent-primary/15 text-text-primary'
                : 'border-border-subtle bg-bg-card text-text-secondary hover:border-border-strong hover:bg-bg-elevated hover:text-text-primary',
            )}
          >
            <span>{option.label}</span>
            <span
              className={cn(
                'rounded-full px-1.5 py-0.5 text-[11px] tabular-nums',
                isActive
                  ? 'bg-accent-primary/25 text-accent-primary-soft'
                  : 'bg-bg-secondary text-text-muted',
              )}
            >
              {countMap[option.key] ?? 0}
            </span>
          </button>
        )
      })}
    </div>
  )
}
