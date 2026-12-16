import { useId } from 'react'
import { Check } from 'lucide-react'
import { cn } from '../../utils/cn.js'

/**
 * Accessible custom-styled checkbox preserving native keyboard and screen-reader behaviour.
 */
export function Checkbox({
  label,
  description,
  checked = false,
  onChange,
  disabled = false,
  id: providedId,
  className,
  ...props
}) {
  const generatedId = useId()
  const checkboxId = providedId ?? generatedId

  return (
    <label
      htmlFor={checkboxId}
      className={cn(
        'group inline-flex items-start gap-3 select-none',
        disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
        className,
      )}
    >
      <span className="relative mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center">
        <input
          id={checkboxId}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={onChange}
          className="peer sr-only"
          {...props}
        />
        <span
          className={cn(
            'flex h-4.5 w-4.5 items-center justify-center rounded border transition-colors duration-150',
            'peer-focus-visible:ring-2 peer-focus-visible:ring-accent-primary-soft peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-bg-primary',
            checked
              ? 'border-accent-primary bg-accent-primary text-text-primary'
              : 'border-border-strong bg-bg-secondary group-hover:border-accent-primary-soft/60',
          )}
        >
          {checked && <Check className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />}
        </span>
      </span>

      {(label || description) && (
        <span className="space-y-0.5">
          {label && (
            <span className="block text-sm font-medium leading-snug text-text-primary">
              {label}
            </span>
          )}
          {description && (
            <span className="block text-xs leading-relaxed text-text-muted">
              {description}
            </span>
          )}
        </span>
      )}
    </label>
  )
}
