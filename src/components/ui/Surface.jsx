import { cn } from '../../utils/cn.js'

/**
 * Base dark-slate surface container with subtle border styling.
 */
export function Surface({ children, className, ...props }) {
  return (
    <div
      className={cn(
        'rounded-xl border border-border-subtle bg-bg-card p-6',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}
