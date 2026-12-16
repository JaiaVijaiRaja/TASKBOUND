import { LogOut } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { NAV_ITEMS, ROUTES } from '../../constants/app.js'
import { ProfileAvatar } from '../../features/profile/ProfileAvatar.jsx'
import { useApp } from '../../hooks/useApp.js'
import { useAuth } from '../../hooks/useAuth.js'
import { BrandMark } from '../common/BrandMark.jsx'
import { IconButton } from '../ui/IconButton.jsx'
import { NavigationItem } from './NavigationItem.jsx'

/**
 * Shared navigation list and user profile footer used by desktop and mobile sidebars.
 */
export function SidebarContent({ onNavigate, headerAction }) {
  const navigate = useNavigate()
  const { profile, activePet } = useApp()
  const { signOut } = useAuth()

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
          <Link
            to={ROUTES.PROFILE}
            onClick={onNavigate}
            className="flex min-w-0 flex-1 items-center gap-2.5 rounded-md transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary-soft"
          >
            <ProfileAvatar avatarId={profile.avatarId} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-text-primary">
                {profile.displayName}
              </p>
              <p className="truncate text-[11px] text-text-muted">
                {activePet ? activePet.customName : 'View profile'}
              </p>
            </div>
          </Link>

          <IconButton
            icon={LogOut}
            label="Sign out"
            variant="ghost"
            size="sm"
            onClick={async () => {
              onNavigate?.()
              await signOut()
              navigate(ROUTES.LOGIN)
            }}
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
