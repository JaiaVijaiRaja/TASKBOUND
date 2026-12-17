import { LogOut } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { NAV_ITEMS, ROUTES } from '../../constants/app.js'
import { ProfileAvatar } from '../../features/profile/ProfileAvatar.jsx'
import { useApp } from '../../hooks/useApp.js'
import { useAuth } from '../../hooks/useAuth.js'
import { cn } from '../../utils/cn.js'
import { BrandMark } from '../common/BrandMark.jsx'
import { IconButton } from '../ui/IconButton.jsx'
import { HangingBulbToggle } from './HangingBulbToggle.jsx'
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
      <div className="relative flex h-16 shrink-0 items-center justify-between overflow-hidden border-b border-border-subtle px-5">
        <BrandMark />
        <div className="flex items-center gap-2 self-stretch">
          <HangingBulbToggle />
          {headerAction}
        </div>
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
 * Persistent desktop and tablet left sidebar navigation with smooth collapse support.
 */
export function Sidebar({ isCollapsed = false }) {
  return (
    <aside
      aria-hidden={isCollapsed}
      className={cn(
        'hidden md:fixed md:inset-y-0 md:left-0 md:z-30 md:flex md:w-64 md:flex-col md:border-r md:border-border-subtle',
        'transition-transform duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
        isCollapsed ? '-translate-x-full pointer-events-none' : 'translate-x-0',
      )}
    >
      <SidebarContent />
    </aside>
  )
}
