import { cn } from '../../utils/cn.js'

const VARIANT_CLASSES = {
  ghost: 'bg-transparent border-transparent text-text-secondary hover:bg-bg-elevated hover:text-text-primary',
  subtle: 'bg-bg-card border-border-subtle text-text-secondary hover:border-border-strong hover:bg-bg-elevated hover:text-text-primary',
}

const SIZE_CLASSES = {
  sm: 'h-11 w-11 sm:h-8 sm:w-8',
  md: 'h-11 w-11 sm:h-9 sm:w-9',
  lg: 'h-11 w-11 sm:h-10 sm:w-10',
}

/**
 * Compact square icon-only button with accessible focus and hover states.
 */
export function IconButton({
  icon: Icon,
  label,
  className,
  variant = 'subtle',
  size = 'md',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex items-center justify-center rounded-lg border transition-colors duration-150',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary-soft focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary',
        'disabled:cursor-not-allowed disabled:opacity-50',
        VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.subtle,
        SIZE_CLASSES[size] ?? SIZE_CLASSES.md,
        className,
      )}
      {...props}
    >
      {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
    </button>
  )
}
