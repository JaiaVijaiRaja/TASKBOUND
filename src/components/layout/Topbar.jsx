import { Bell, ChevronDown, Menu, User } from 'lucide-react'
import { IconButton } from '../ui/IconButton.jsx'

/**
 * Responsive top navigation bar displaying the current page title and user controls.
 */
export function Topbar({ title, onOpenMobileNav }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border-subtle bg-bg-secondary/85 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <IconButton
          icon={Menu}
          label="Open navigation menu"
          variant="subtle"
          size="md"
          onClick={onOpenMobileNav}
          className="lg:hidden"
        />
        <h1 className="truncate text-base font-semibold tracking-tight text-text-primary sm:text-lg">
          {title}
        </h1>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <IconButton
          icon={Bell}
          label="Notifications"
          variant="subtle"
          size="md"
        />

        <button
          type="button"
          aria-label="Open user menu"
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-border-subtle bg-bg-card px-2.5 text-sm text-text-secondary transition-colors duration-150 hover:border-border-strong hover:bg-bg-elevated hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary-soft focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full border border-accent-primary/30 bg-accent-primary/15 text-accent-primary-soft">
            <User className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span className="hidden text-xs font-medium text-text-primary sm:inline">
            Adventurer
          </span>
          <ChevronDown className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
        </button>
      </div>
    </header>
  )
}
