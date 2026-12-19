import { cn } from '../../utils/cn.js'

/**
 * Primary content container with optional header, action slot, and footer.
 */
export function Card({
  title,
  description,
  headerAction,
  footer,
  interactive = false,
  children,
  className,
  ...props
}) {
  const hasHeader = Boolean(title || description || headerAction)

  return (
    <section
      className={cn(
        'rounded-xl border border-border-subtle bg-bg-card shadow-xs transition-colors duration-150',
        interactive && 'hover:border-border-strong',
        className,
      )}
      {...props}
    >
      {hasHeader && (
        <div className="flex flex-col gap-3 border-b border-border-subtle px-5 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-4 sm:px-6">
          <div className="min-w-0 space-y-1">
            {title && <h3 className="type-section-heading">{title}</h3>}
            {description && <p className="type-caption">{description}</p>}
          </div>
          {headerAction && <div className="max-w-full shrink-0">{headerAction}</div>}
        </div>
      )}

      <div className="px-5 py-5 sm:px-6">{children}</div>

      {footer && (
        <div className="border-t border-border-subtle bg-bg-secondary/40 px-5 py-3.5 sm:px-6 rounded-b-xl">
          {footer}
        </div>
      )}
    </section>
  )
}
