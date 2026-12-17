import { useId } from 'react'
import { cn } from '../../utils/cn.js'

/**
 * Accessible switch toggle for boolean application preferences.
 */
export function PreferenceToggle({
  label,
  description,
  checked,
  onChange,
  disabled = false,
}) {
  const id = useId()

  return (
    <div className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
      <div className="space-y-0.5">
        <label htmlFor={id} className="block text-sm font-medium text-text-primary">
          {label}
        </label>
        {description && <p className="text-xs text-text-muted">{description}</p>}
      </div>

      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors duration-150',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary-soft focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary',
          'disabled:cursor-not-allowed disabled:opacity-50',
          checked
            ? 'border-accent-primary bg-accent-primary'
            : 'border-border-strong bg-bg-secondary',
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'pointer-events-none inline-block h-5 w-5 translate-y-[1px] rounded-full bg-white shadow-xs transition-transform duration-150',
            checked ? 'translate-x-5' : 'translate-x-0.5',
          )}
        />
      </button>
    </div>
  )
}
