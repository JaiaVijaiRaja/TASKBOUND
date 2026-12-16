import { cn } from '../../utils/cn.js'

/**
 * Base dark-charcoal surface container with subtle border styling.
 */
export function Surface({ children, className, ...props }) {
  return (
    <div
      className={cn(
        'rounded-xl border border-slate-800/80 bg-charcoal-900/90 p-6 shadow-lg shadow-black/20',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}
