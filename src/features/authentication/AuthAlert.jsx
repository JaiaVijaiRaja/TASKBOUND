import { AlertCircle, CheckCircle2 } from 'lucide-react'
import { cn } from '../../utils/cn.js'

const VARIANT_STYLES = {
  success: 'border-success/30 bg-success/10 text-success',
  error: 'border-error/30 bg-error/10 text-error',
}

/**
 * Inline authentication feedback banner for success and error states.
 */
export function AuthAlert({ variant = 'error', message, className }) {
  if (!message) return null

  const Icon = variant === 'success' ? CheckCircle2 : AlertCircle

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-xs leading-relaxed',
        VARIANT_STYLES[variant] ?? VARIANT_STYLES.error,
        className,
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  )
}
