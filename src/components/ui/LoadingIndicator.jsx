import { Loader2 } from 'lucide-react'
import { cn } from '../../utils/cn.js'

const SIZE_CLASSES = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-7 w-7',
}

/**
 * Minimal loading spinner with optional status label.
 */
export function LoadingIndicator({ label, size = 'md', className }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn('inline-flex items-center gap-2.5 text-sm text-text-secondary', className)}
    >
      <Loader2
        className={cn('animate-spin text-accent-primary-soft', SIZE_CLASSES[size] ?? SIZE_CLASSES.md)}
        aria-hidden="true"
      />
      {label ? <span>{label}</span> : <span className="sr-only">Loading</span>}
    </div>
  )
}
