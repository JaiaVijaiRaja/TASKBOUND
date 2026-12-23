import { cn } from '../../utils/cn.js'

const SIZE_CLASSES = {
  sm: 'h-8 px-3 text-xs',
  md: 'h-10 px-4 text-sm',
  lg: 'h-11 px-5 text-sm',
}

/**
 * Secondary action button with subtle slate surface and border.
 */
export function SecondaryButton({
  children,
  className,
  size = 'md',
  type = 'button',
  disabled = false,
  leftIcon: LeftIcon,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={cn(
        'type-button inline-flex items-center justify-center gap-2 rounded-lg border border-border-strong bg-bg-card text-text-primary transition-colors duration-150',
        'hover:border-border-strong hover:bg-bg-elevated',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary-soft focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary',
        'disabled:cursor-not-allowed disabled:opacity-50',
        SIZE_CLASSES[size] ?? SIZE_CLASSES.md,
        className,
      )}
      {...props}
    >
      {LeftIcon && <LeftIcon className="h-4 w-4 shrink-0 text-text-secondary" aria-hidden="true" />}
      <span className="min-w-0">{children}</span>
    </button>
  )
}
