import { cn } from '../../utils/cn.js'
import { DATE_RANGE_OPTIONS } from './dateRangeUtils.js'

/**
 * Period filter pill bar for statistics analytics.
 */
export function DateRangeSelector({ value, onChange }) {
  return (
    <div
      role="group"
      aria-label="Statistics date range"
      className="flex flex-wrap items-center gap-2"
    >
      {DATE_RANGE_OPTIONS.map((option) => {
        const isActive = value === option.key
        return (
          <button
            key={option.key}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(option.key)}
            className={cn(
              'inline-flex min-h-11 items-center rounded-lg border px-3 text-xs font-medium transition-colors duration-150 sm:min-h-9 sm:h-9',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary-soft focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary',
              isActive
                ? 'border-accent-primary bg-accent-primary/15 text-text-primary'
                : 'border-border-subtle bg-bg-card text-text-secondary hover:border-border-strong hover:bg-bg-elevated hover:text-text-primary',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
