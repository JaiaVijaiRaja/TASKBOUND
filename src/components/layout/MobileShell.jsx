import { useEffect, useRef, useState } from 'react'
import { ChevronDown, LogOut, Moon, Settings, Sun, User } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { ROUTES } from '../../constants/app.js'
import { THEMES } from '../../features/settings/settingsConstants.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useTheme } from '../../hooks/useTheme.js'
import { BrandMark } from '../common/BrandMark.jsx'
import { HangingBulbToggle } from './HangingBulbToggle.jsx'
import { MobileBottomNav } from './MobileBottomNav.jsx'

/**
 * Dedicated Mobile presentation shell (< 768px):
 * - Compact sticky topbar with BrandMark, page title, HangingBulbToggle, and profile menu
 * - Full-width fluid content area with safe bottom clearance
 * - Thumb-friendly bottom navigation bar
 */
export function MobileShell({ pageTitle, banners, children }) {
  const { user, signOut } = useAuth()
  const { resolvedTheme, setTheme } = useTheme()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  const displayName = user?.user_metadata?.full_name || user?.email || 'Player'
  const initials = displayName.trim().slice(0, 2).toUpperCase() || 'TB'
  const isLight = resolvedTheme === THEMES.LIGHT

  useEffect(() => {
    if (!menuOpen) return undefined
    const handleOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [menuOpen])

  const handleSignOut = async () => {
    setMenuOpen(false)
    await signOut()
    navigate(ROUTES.LOGIN, { replace: true })
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-bg-primary text-text-primary overflow-x-clip">
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-border-subtle bg-bg-primary/90 px-3.5 backdrop-blur-md">
        <div className="flex min-w-0 items-center gap-2.5">
          <Link to={ROUTES.TASKS} className="shrink-0" aria-label="TASKBOUND Home">
            <BrandMark compactOnNarrow />
          </Link>
          <span
            aria-hidden="true"
            className="hidden h-4 w-px shrink-0 bg-border-subtle min-[380px]:block"
          />
          <h1 className="truncate text-sm font-semibold text-text-primary">
            {pageTitle}
          </h1>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="self-start">
            <HangingBulbToggle />
          </div>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              aria-label="Open account menu"
              className="flex min-h-10 items-center gap-1.5 rounded-full border border-border-subtle bg-bg-card px-2 py-1 text-xs font-medium text-text-primary transition-colors hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary-soft"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent-primary/20 text-[11px] font-bold text-accent-primary-soft">
                {initials}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-52 rounded-xl border border-border-strong bg-bg-card p-1.5 shadow-xl shadow-black/40"
              >
                <div className="border-b border-border-subtle px-3 py-2">
                  <p className="truncate text-xs font-semibold text-text-primary">
                    {displayName}
                  </p>
                  {user?.email && (
                    <p className="truncate text-[11px] text-text-muted">
                      {user.email}
                    </p>
                  )}
                </div>

                <Link
                  to={ROUTES.PROFILE}
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className="mt-1 flex min-h-10 items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-text-secondary hover:bg-bg-elevated hover:text-text-primary"
                >
                  <User className="h-4 w-4" aria-hidden="true" />
                  Profile
                </Link>

                <Link
                  to={ROUTES.SETTINGS}
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-10 items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-text-secondary hover:bg-bg-elevated hover:text-text-primary"
                >
                  <Settings className="h-4 w-4" aria-hidden="true" />
                  Settings
                </Link>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setTheme(isLight ? THEMES.DARK : THEMES.LIGHT)
                    setMenuOpen(false)
                  }}
                  className="flex min-h-10 w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-text-secondary hover:bg-bg-elevated hover:text-text-primary"
                >
                  {isLight ? (
                    <Moon className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Sun className="h-4 w-4" aria-hidden="true" />
                  )}
                  {isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={handleSignOut}
                  className="mt-1 flex min-h-10 w-full items-center gap-2.5 rounded-lg border-t border-border-subtle px-3 py-2 text-xs font-medium text-error hover:bg-error/10"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="w-full min-w-0 flex-1 px-3.5 pt-4 pb-24">
        <div className="mx-auto w-full min-w-0 max-w-2xl space-y-4">
          {banners}
          {children}
        </div>
      </main>

      <MobileBottomNav />
    </div>
  )
}
