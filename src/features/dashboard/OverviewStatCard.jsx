import { cn } from '../../utils/cn.js'

const ACCENT_STYLES = {
  primary: 'border-accent-primary/30 bg-accent-primary/10 text-accent-primary-soft',
  secondary: 'border-accent-secondary/30 bg-accent-secondary/10 text-accent-secondary-soft',
  success: 'border-success/30 bg-success/10 text-success',
  warning: 'border-warning/30 bg-warning/10 text-warning',
}

/**
 * Compact stat card for dashboard productivity metrics.
 */
export function OverviewStatCard({
  label,
  value,
  hint,
  icon: Icon,
  accent = 'primary',
}) {
  return (
    <div className="rounded-xl border border-border-subtle bg-bg-card p-5 transition-colors duration-150 hover:border-border-strong">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-medium text-text-secondary">{label}</p>
          <p className="text-2xl font-semibold tracking-tight tabular-nums text-text-primary">
            {value}
          </p>
        </div>

        {Icon && (
          <div
            className={cn(
              'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border',
              ACCENT_STYLES[accent] ?? ACCENT_STYLES.primary,
            )}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
          </div>
        )}
      </div>

      {hint && <p className="mt-3 text-xs text-text-muted">{hint}</p>}
    </div>
  )
}
