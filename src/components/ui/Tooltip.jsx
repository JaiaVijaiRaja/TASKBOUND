import { useId, useState } from 'react'
import { cn } from '../../utils/cn.js'

const POSITION_CLASSES = {
  top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
}

/**
 * Lightweight hover and keyboard-focus tooltip.
 */
export function Tooltip({ content, position = 'top', children, className }) {
  const [visible, setVisible] = useState(false)
  const tooltipId = useId()

  return (
    <span
      className={cn('relative inline-flex', className)}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      <span aria-describedby={visible ? tooltipId : undefined} className="inline-flex">
        {children}
      </span>
      {visible && content && (
        <span
          id={tooltipId}
          role="tooltip"
          className={cn(
            'pointer-events-none absolute z-40 whitespace-nowrap rounded-md border border-border-strong bg-bg-elevated px-2.5 py-1 text-xs font-medium text-text-primary shadow-md shadow-black/30',
            POSITION_CLASSES[position] ?? POSITION_CLASSES.top,
          )}
        >
          {content}
        </span>
      )}
    </span>
  )
}
