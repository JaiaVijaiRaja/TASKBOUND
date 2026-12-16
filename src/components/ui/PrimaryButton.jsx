import { Loader2 } from 'lucide-react'
import { cn } from '../../utils/cn.js'

const SIZE_CLASSES = {
  sm: 'h-8 px-3 text-xs',
  md: 'h-10 px-4 text-sm',
  lg: 'h-11 px-5 text-sm',
}

/**
 * Primary action button styled with the electric blue accent.
 */
export function PrimaryButton({
  children,
  className,
  size = 'md',
  type = 'button',
  disabled = false,
  loading = false,
  leftIcon: LeftIcon,
  ...props
}) {
  const isDisabled = disabled || loading

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={cn(
        'type-button inline-flex items-center justify-center gap-2 rounded-lg bg-accent-primary text-text-primary transition-colors duration-150',
        'hover:bg-accent-primary-hover',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary-soft focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary',
        'disabled:cursor-not-allowed disabled:opacity-50',
        SIZE_CLASSES[size] ?? SIZE_CLASSES.md,
        className,
      )}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        LeftIcon && <LeftIcon className="h-4 w-4" aria-hidden="true" />
      )}
      <span>{children}</span>
    </button>
  )
}
