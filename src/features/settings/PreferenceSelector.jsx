import { useId } from 'react'

/**
 * Accessible select row for enumerated application preferences.
 */
export function PreferenceSelector({
  label,
  description,
  value,
  options,
  onChange,
  disabled = false,
}) {
  const id = useId()

  return (
    <div className="flex flex-col justify-between gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center">
      <div className="space-y-0.5">
        <label htmlFor={id} className="block text-sm font-medium text-text-primary">
          {label}
        </label>
        {description && <p className="text-xs text-text-muted">{description}</p>}
      </div>

      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="h-9 w-full rounded-lg border border-border-subtle bg-bg-secondary px-3 text-xs font-medium text-text-primary transition-colors duration-150 hover:border-border-strong focus:border-accent-primary focus:outline-none focus:ring-2 focus:ring-accent-primary/35 disabled:cursor-not-allowed disabled:opacity-50 sm:w-64"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  )
}
