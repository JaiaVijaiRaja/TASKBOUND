import { useEffect, useId } from 'react'
import { X } from 'lucide-react'
import { cn } from '../../utils/cn.js'
import { IconButton } from './IconButton.jsx'

/**
 * Accessible modal dialog with Escape key and backdrop dismissal.
 */
export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer,
  className,
}) {
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    if (!isOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="presentation"
    >
      <div
        className="fixed inset-0 bg-bg-primary/80 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descriptionId : undefined}
        className={cn(
          'relative z-10 flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-border-strong bg-bg-card shadow-xl shadow-black/40',
          className,
        )}
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-border-subtle px-5 py-4 sm:px-6">
          <div className="min-w-0 space-y-1">
            {title && (
              <h2 id={titleId} className="type-section-heading">
                {title}
              </h2>
            )}
            {description && (
              <p id={descriptionId} className="type-caption">
                {description}
              </p>
            )}
          </div>
          <IconButton
            icon={X}
            label="Close dialog"
            variant="ghost"
            size="sm"
            onClick={onClose}
          />
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>

        {footer && (
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2.5 rounded-b-xl border-t border-border-subtle bg-bg-secondary/40 px-5 py-3.5 sm:px-6">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}
