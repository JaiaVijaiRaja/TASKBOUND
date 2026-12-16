import { useEffect, useRef, useState } from 'react'
import { Bell, ChevronDown, LogOut, Menu, Settings, User } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '../../constants/app.js'
import { ProfileAvatar } from '../../features/profile/ProfileAvatar.jsx'
import { useApp } from '../../hooks/useApp.js'
import { useAuth } from '../../hooks/useAuth.js'
import { IconButton } from '../ui/IconButton.jsx'

/**
 * Responsive top navigation bar displaying the current page title and user menu.
 */
export function Topbar({ title, onOpenMobileNav }) {
  const navigate = useNavigate()
  const { profile } = useApp()
  const { signOut } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    if (!menuOpen) return undefined
    const handleOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false)
      }
    }
    const handleEscape = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [menuOpen])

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
          onClick={() => navigate(ROUTES.SETTINGS)}
        />

        <div ref={menuRef} className="relative">
          <button
            type="button"
            aria-label="Open user menu"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-border-subtle bg-bg-card px-2.5 text-sm text-text-secondary transition-colors duration-150 hover:border-border-strong hover:bg-bg-elevated hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary-soft focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary"
          >
            <ProfileAvatar avatarId={profile.avatarId} size="xs" />
            <span className="hidden max-w-28 truncate text-xs font-medium text-text-primary sm:inline">
              {profile.displayName}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-48 rounded-xl border border-border-strong bg-bg-card p-1.5 shadow-xl shadow-black/40"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false)
                  navigate(ROUTES.PROFILE)
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-text-secondary transition-colors hover:bg-bg-elevated hover:text-text-primary"
              >
                <User className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Profile</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false)
                  navigate(ROUTES.SETTINGS)
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-text-secondary transition-colors hover:bg-bg-elevated hover:text-text-primary"
              >
                <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Settings</span>
              </button>
              <div className="my-1 border-t border-border-subtle" />
              <button
                type="button"
                role="menuitem"
                onClick={async () => {
                  setMenuOpen(false)
                  await signOut()
                  navigate(ROUTES.LOGIN)
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-text-secondary transition-colors hover:bg-bg-elevated hover:text-error"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
