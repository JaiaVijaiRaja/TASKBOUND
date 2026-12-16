import { cn } from '../../utils/cn.js'

const VARIANT_CLASSES = {
  neutral: 'border-border-strong bg-bg-elevated text-text-secondary',
  primary: 'border-accent-primary/30 bg-accent-primary/10 text-accent-primary-soft',
  secondary: 'border-accent-secondary/30 bg-accent-secondary/10 text-accent-secondary-soft',
  success: 'border-success/30 bg-success/10 text-success',
  warning: 'border-warning/30 bg-warning/10 text-warning',
  error: 'border-error/30 bg-error/10 text-error',
}

/**
 * Compact status or metadata badge.
 */
export function Badge({ children, variant = 'neutral', className, ...props }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.neutral,
        className,
      )}
      {...props}
    >
      {children}
    </span>
  )
}
