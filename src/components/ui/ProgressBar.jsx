import { cn } from '../../utils/cn.js'

const BAR_COLORS = {
  primary: 'bg-accent-primary',
  secondary: 'bg-accent-secondary',
  success: 'bg-success',
}

/**
 * Accessible linear progress indicator for XP, streaks, and completion tracking.
 */
export function ProgressBar({
  value = 0,
  max = 100,
  label,
  valueText,
  variant = 'primary',
  className,
}) {
  const safeMax = max > 0 ? max : 100
  const clamped = Math.min(Math.max(value, 0), safeMax)
  const percentage = Math.round((clamped / safeMax) * 100)

  return (
    <div className={cn('space-y-1.5', className)}>
      {(label || valueText) && (
        <div className="flex items-center justify-between gap-2 text-xs">
          {label && <span className="font-medium text-text-secondary">{label}</span>}
          <span className="tabular-nums text-text-muted">
            {valueText ?? `${percentage}%`}
          </span>
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label || 'Progress'}
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        className="h-2 w-full overflow-hidden rounded-full bg-bg-secondary ring-1 ring-inset ring-border-subtle"
      >
        <div
          className={cn(
            'h-full rounded-full transition-[width] duration-300 ease-out',
            BAR_COLORS[variant] ?? BAR_COLORS.primary,
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}
