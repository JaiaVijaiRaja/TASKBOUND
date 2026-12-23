import { useEffect, useRef, useState } from 'react'
import {
  ChartNoAxesCombined,
  ChevronDown,
  ListChecks,
  LogOut,
  Menu,
  Moon,
  PawPrint,
  Settings,
  Sun,
  User,
  X,
} from 'lucide-react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { NAV_ITEMS, ROUTES } from '../../constants/app.js'
import { THEMES } from '../../features/settings/settingsConstants.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useTheme } from '../../hooks/useTheme.js'
import { cn } from '../../utils/cn.js'
import { BrandMark } from '../common/BrandMark.jsx'
import { HangingBulbToggle } from './HangingBulbToggle.jsx'
import { NavigationItem } from './NavigationItem.jsx'

const ICON_MAP = {
  ListChecks,
  PawPrint,
  ChartNoAxesCombined,
  Settings,
}

const RAIL_LABELS = {
  'My Tasks': 'Tasks',
  'My Pets': 'Pets',
  Statistics: 'Stats',
  Settings: 'Settings',
}

/**
 * Dedicated Tablet presentation shell (768px – 1023px):
 * - Compact left navigation rail (w-20) maximizing portrait & landscape content space
 * - Expandable slide-over drawer for full navigation labels & account footer
 * - Tablet topbar with page title, HangingBulbToggle, and profile menu
 */
export function TabletShell({ pageTitle, banners, children }) {
  const { user, signOut } = useAuth()
  const { resolvedTheme, setTheme } = useTheme()
  const navigate = useNavigate()
  const [drawerOpen, setDrawerOpen] = useState(false)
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
    setDrawerOpen(false)
    await signOut()
    navigate(ROUTES.LOGIN, { replace: true })
  }

  return (
    <div
      data-tablet-experience="unified-black-gold"
      className="flex min-h-screen w-full bg-bg-primary text-text-primary overflow-x-clip pb-[env(safe-area-inset-bottom)]"
    >
      {/* Compact Tablet Navigation Rail */}
      <aside
        aria-label="Tablet navigation rail"
        className="fixed inset-y-0 left-0 z-30 flex w-20 flex-col items-center justify-between border-r border-border-subtle bg-bg-secondary/95 py-4 backdrop-blur-md"
      >
        <div className="flex w-full flex-col items-center gap-4 px-2">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Expand navigation menu"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-border-subtle bg-bg-card text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary-soft"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <nav aria-label="Tablet primary navigation" className="flex w-full flex-col gap-2">
            {NAV_ITEMS.map((item) => {
              const Icon = ICON_MAP[item.icon]
              const shortLabel = RAIL_LABELS[item.label] ?? item.label
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    cn(
                      'relative flex min-h-[54px] w-full flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-[11px] font-medium transition-colors duration-150',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary-soft',
                      isActive
                        ? 'bg-accent-primary/14 text-text-primary ring-1 ring-accent-primary/35'
                        : 'text-text-secondary hover:bg-bg-elevated hover:text-text-primary',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute left-0 top-1/2 h-6 w-0.5 -translate-y-1/2 rounded-full bg-accent-primary"
                        />
                      )}
                      {Icon && (
                        <Icon
                          className={cn(
                            'h-5 w-5 shrink-0',
                            isActive ? 'text-accent-primary-soft' : 'text-text-muted',
                          )}
                          aria-hidden="true"
                        />
                      )}
                      <span className="truncate">{shortLabel}</span>
                    </>
                  )}
                </NavLink>
              )
            })}
          </nav>
        </div>

        <Link
          to={ROUTES.PROFILE}
          aria-label="View profile"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-border-subtle bg-bg-card text-xs font-bold text-accent-primary-soft hover:border-border-strong"
        >
          {initials}
        </Link>
      </aside>

      {/* Expandable Tablet Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-40 flex" role="dialog" aria-modal="true" aria-label="Navigation drawer">
          <div
            className="fixed inset-0 bg-bg-primary/70 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex w-64 flex-col justify-between border-r border-border-subtle bg-bg-secondary p-4 shadow-2xl">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <BrandMark />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-text-secondary hover:bg-bg-elevated hover:text-text-primary"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <nav className="space-y-1">
                {NAV_ITEMS.map((item) => (
                  <NavigationItem
                    key={item.path}
                    {...item}
                    onClick={() => setDrawerOpen(false)}
                  />
                ))}
              </nav>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              className="flex min-h-10 w-full items-center gap-2.5 rounded-lg border border-border-subtle px-3 py-2 text-sm font-medium text-error hover:bg-error/10"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>
      )}

      {/* Tablet Main Column */}
      <div className="flex min-w-0 flex-1 flex-col pl-20">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-border-subtle bg-bg-primary/90 px-6 backdrop-blur-md">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent-primary/45 to-transparent"
          />
          <div className="flex min-w-0 items-center gap-3">
            <BrandMark />
            <span aria-hidden="true" className="h-4 w-px shrink-0 bg-border-subtle" />
            <h1 className="truncate text-base font-semibold text-text-primary">
              {pageTitle}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-3">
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
                className="flex min-h-10 items-center gap-2 rounded-full border border-border-subtle bg-bg-card px-2.5 py-1 text-xs font-medium text-text-primary transition-colors hover:border-border-strong"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent-primary/20 text-[11px] font-bold text-accent-primary-soft">
                  {initials}
                </span>
                <span className="max-w-28 truncate">{displayName}</span>
                <ChevronDown className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-52 rounded-xl border border-border-strong bg-bg-card p-1.5 shadow-xl shadow-black/40"
                >
                  <Link
                    to={ROUTES.PROFILE}
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-10 items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-text-secondary hover:bg-bg-elevated hover:text-text-primary"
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

        <main className="w-full min-w-0 flex-1 px-5 py-6 sm:px-6">
          <div className="mx-auto w-full min-w-0 max-w-5xl space-y-5">
            {banners}
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
