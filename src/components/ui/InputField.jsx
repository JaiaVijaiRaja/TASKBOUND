import { useId } from 'react'
import { cn } from '../../utils/cn.js'

/**
 * Accessible text input with label, optional leading icon, helper text, and error state.
 */
export function InputField({
  label,
  helperText,
  error,
  leftIcon: LeftIcon,
  rightElement,
  id: providedId,
  className,
  inputClassName,
  disabled = false,
  ...props
}) {
  const generatedId = useId()
  const inputId = providedId ?? generatedId
  const messageId = `${inputId}-message`
  const hasMessage = Boolean(error || helperText)

  return (
    <div className={cn('space-y-1.5', className)}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-medium text-text-secondary"
        >
          {label}
        </label>
      )}

      <div className="relative">
        {LeftIcon && (
          <LeftIcon
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
            aria-hidden="true"
          />
        )}
        <input
          id={inputId}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={hasMessage ? messageId : undefined}
          className={cn(
            'h-10 w-full rounded-lg border bg-bg-secondary px-3 text-sm text-text-primary placeholder:text-text-muted transition-colors duration-150',
            'focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-offset-bg-primary',
            'disabled:cursor-not-allowed disabled:opacity-50',
            LeftIcon && 'pl-9',
            rightElement && 'pr-10',
            error
              ? 'border-error/70 focus:border-error focus:ring-error/40'
              : 'border-border-subtle hover:border-border-strong focus:border-accent-primary focus:ring-accent-primary/35',
            inputClassName,
          )}
          {...props}
        />
        {rightElement && (
          <div className="absolute right-2 top-1/2 -translate-y-1/2">
            {rightElement}
          </div>
        )}
      </div>

      {hasMessage && (
        <p
          id={messageId}
          className={cn(
            'text-xs',
            error ? 'text-error' : 'text-text-muted',
          )}
        >
          {error || helperText}
        </p>
      )}
    </div>
  )
}
