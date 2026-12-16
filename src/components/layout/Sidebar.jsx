import { LogOut, User } from 'lucide-react'
import { NAV_ITEMS } from '../../constants/app.js'
import { BrandMark } from '../common/BrandMark.jsx'
import { IconButton } from '../ui/IconButton.jsx'
import { NavigationItem } from './NavigationItem.jsx'

/**
 * Shared navigation list and user profile footer used by desktop and mobile sidebars.
 */
export function SidebarContent({ onNavigate, headerAction }) {
  return (
    <div className="flex h-full flex-col bg-bg-secondary">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-border-subtle px-5">
        <BrandMark />
        {headerAction}
      </div>

      <nav aria-label="Main navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map((item) => (
          <NavigationItem
            key={item.path}
            label={item.label}
            path={item.path}
            icon={item.icon}
            onClick={onNavigate}
          />
        ))}
      </nav>

      <div className="shrink-0 border-t border-border-subtle p-3">
        <div className="flex items-center justify-between gap-2 rounded-lg border border-border-subtle bg-bg-card/60 px-3 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-accent-secondary/30 bg-accent-secondary/15 text-accent-secondary-soft">
              <User className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-text-primary">
                Adventurer
              </p>
              <p className="truncate text-[11px] text-text-muted">
                Level 1 · Initiate
              </p>
            </div>
          </div>

          <IconButton
            icon={LogOut}
            label="Log out"
            variant="ghost"
            size="sm"
          />
        </div>
      </div>
    </div>
  )
}

/**
 * Persistent desktop left sidebar navigation.
 */
export function Sidebar() {
  return (
    <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-border-subtle">
      <SidebarContent />
    </aside>
  )
}
