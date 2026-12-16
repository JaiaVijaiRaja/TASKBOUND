import { useEffect } from 'react'
import { X } from 'lucide-react'
import { IconButton } from '../ui/IconButton.jsx'
import { SidebarContent } from './Sidebar.jsx'

/**
 * Collapsible slide-over navigation drawer for mobile and tablet viewports.
 */
export function MobileNavigation({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex lg:hidden" role="presentation">
      <div
        className="fixed inset-0 bg-bg-primary/80 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r border-border-subtle bg-bg-secondary shadow-xl shadow-black/40"
      >
        <SidebarContent
          onNavigate={onClose}
          headerAction={
            <IconButton
              icon={X}
              label="Close navigation menu"
              variant="ghost"
              size="sm"
              onClick={onClose}
            />
          }
        />
      </aside>
    </div>
  )
}
