import { useId } from 'react'
import { ArrowUpDown } from 'lucide-react'
import { SORT_OPTION_LIST } from './taskConstants.js'

/**
 * Accessible sort selector for task ordering.
 */
export function TaskSorting({ sortBy, onChange }) {
  const selectId = useId()

  return (
    <div className="flex items-center gap-2">
      <label
        htmlFor={selectId}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary"
      >
        <ArrowUpDown className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
        <span>Sort</span>
      </label>

      <select
        id={selectId}
        value={sortBy}
        onChange={(event) => onChange(event.target.value)}
        className="h-9 rounded-lg border border-border-subtle bg-bg-card px-3 text-xs font-medium text-text-primary transition-colors duration-150 hover:border-border-strong focus:border-accent-primary focus:outline-none focus:ring-2 focus:ring-accent-primary/35"
      >
        {SORT_OPTION_LIST.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}
