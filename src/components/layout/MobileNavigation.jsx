import { useEffect } from 'react'
import { X } from 'lucide-react'
import { cn } from '../../utils/cn.js'
import { IconButton } from '../ui/IconButton.jsx'
import { SidebarContent } from './Sidebar.jsx'

/**
 * Collapsible slide-over navigation drawer for mobile viewports.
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

  return (
    <div
      aria-hidden={!isOpen}
      className={cn(
        'fixed inset-0 z-50 flex md:hidden transition-opacity duration-300 motion-reduce:transition-none',
        isOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0',
      )}
      role="presentation"
    >
      <div
        className="fixed inset-0 bg-bg-primary/80 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        className={cn(
          'relative z-10 flex w-72 max-w-[85vw] flex-col border-r border-border-subtle bg-bg-secondary shadow-xl shadow-black/40',
          'transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
          isOpen ? 'translate-x-0' : '-translate-x-full',
        )}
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
