import { useEffect, useRef, useState } from 'react'
import { ChevronDown, LogOut, Menu, Moon, Settings, Sun, User } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '../../constants/app.js'
import { ProfileAvatar } from '../../features/profile/ProfileAvatar.jsx'
import { THEMES } from '../../features/settings/settingsConstants.js'
import { useApp } from '../../hooks/useApp.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useTheme } from '../../hooks/useTheme.js'
import { cn } from '../../utils/cn.js'
import { IconButton } from '../ui/IconButton.jsx'

/**
 * Responsive top navigation bar displaying the current page title and user menu.
 */
export function Topbar({ title, onOpenMobileNav, isSidebarCollapsed = false }) {
  const navigate = useNavigate()
  const { profile } = useApp()
  const { signOut } = useAuth()
  const { resolvedTheme, setTheme, cycleTheme } = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  const ThemeIcon = resolvedTheme === THEMES.LIGHT ? Sun : Moon
  const themeLabel =
    resolvedTheme === THEMES.LIGHT
      ? 'Switch to Dark mode'
      : 'Switch to Light mode'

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
      <div
        className={cn(
          'flex min-w-0 items-center gap-3 transition-[padding] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
          isSidebarCollapsed && 'md:pl-9',
        )}
      >
        <IconButton
          icon={Menu}
          label="Open navigation menu"
          variant="subtle"
          size="md"
          onClick={onOpenMobileNav}
          className="md:hidden"
        />
        <h1 className="truncate text-base font-semibold tracking-tight text-text-primary sm:text-lg">
          {title}
        </h1>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <IconButton
          icon={ThemeIcon}
          label={themeLabel}
          title={themeLabel}
          variant="subtle"
          size="md"
          onClick={cycleTheme}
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
              <div className="px-2 py-1.5">
                <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-text-muted">
                  Theme
                </p>
                <div className="grid grid-cols-2 gap-1">
                  {[
                    { key: THEMES.LIGHT, label: 'Light', icon: Sun },
                    { key: THEMES.DARK, label: 'Dark', icon: Moon },
                  ].map((opt) => {
                    const Icon = opt.icon
                    const active = resolvedTheme === opt.key
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setTheme(opt.key)}
                        className={cn(
                          'flex items-center justify-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-medium transition-colors',
                          active
                            ? 'bg-accent-primary text-white'
                            : 'text-text-secondary hover:bg-bg-elevated hover:text-text-primary',
                        )}
                      >
                        <Icon className="h-3 w-3" aria-hidden="true" />
                        <span>{opt.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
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
