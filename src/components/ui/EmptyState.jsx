import { cn } from '../../utils/cn.js'

/**
 * Structured empty state for unpopulated lists, inventories, or search results.
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-xl border border-dashed border-border-strong bg-bg-secondary/50 px-6 py-10 text-center',
        className,
      )}
    >
      {Icon && (
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg border border-border-subtle bg-bg-card text-text-secondary">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      )}
      {title && <h3 className="type-section-heading">{title}</h3>}
      {description && (
        <p className="type-body mt-1.5 max-w-sm">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
