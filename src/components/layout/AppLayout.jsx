import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { NAV_ITEMS, ROUTES } from '../../constants/app.js'
import { useApp } from '../../hooks/useApp.js'
import { useTheme } from '../../hooks/useTheme.js'
import { cn } from '../../utils/cn.js'
import { EvolutionModal } from '../../features/pets/EvolutionModal.jsx'
import { PetUnlockModal } from '../../features/pets/PetUnlockModal.jsx'
import { ErrorBoundary } from '../common/ErrorBoundary.jsx'
import { LoadingIndicator } from '../ui/LoadingIndicator.jsx'
import { SecondaryButton } from '../ui/SecondaryButton.jsx'
import { MobileNavigation } from './MobileNavigation.jsx'
import { Sidebar } from './Sidebar.jsx'
import { SpiderThreadController } from './SpiderThreadController.jsx'
import { ThemeTransitionOverlay } from './ThemeTransitionOverlay.jsx'
import { Topbar } from './Topbar.jsx'

/**
 * Main application layout combining collapsible sidebar, hanging spider controller, mobile drawer, topbar, and content area.
 */
export function AppLayout() {
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)
  const { pathname } = useLocation()
  const {
    isHydrating,
    syncError,
    retryHydration,
    pendingXpRewards,
    isRecoveringRewards,
    recoverPendingXpRewards,
    settings,
    updateSettings,
    pendingUnlockEvent,
    dismissUnlockEvent,
    pendingEvolutionEvent,
    dismissEvolutionEvent,
  } = useApp()
  const { resolvedTheme } = useTheme()

  const isSidebarCollapsed = Boolean(settings?.sidebarCollapsed)

  const handleToggleSidebar = () => {
    updateSettings({ sidebarCollapsed: !isSidebarCollapsed })
  }

  const activeNav = NAV_ITEMS.find((item) => item.path === pathname)
  const pageTitle = activeNav
    ? activeNav.label
    : pathname === ROUTES.PROFILE
      ? 'Profile'
      : 'My Tasks'

  return (
    <div
      data-app-theme={resolvedTheme}
      className={cn(
        'relative min-h-screen overflow-x-hidden bg-bg-primary text-text-primary transition-colors duration-200',
        resolvedTheme === 'light' ? 'taskbound-theme-light' : 'taskbound-theme-dark',
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(139,92,246,0.06),transparent_55%)]"
      />
      <Sidebar isCollapsed={isSidebarCollapsed} />

      {/* Desktop & tablet hanging spider thread controller */}
      <div
        className={cn(
          'pointer-events-none fixed top-0 z-40 hidden md:block',
          'transition-[left] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
          isSidebarCollapsed ? 'left-3' : 'left-[242px]',
        )}
      >
        <SpiderThreadController
          isCollapsed={isSidebarCollapsed}
          onToggle={handleToggleSidebar}
        />
      </div>

      {/* Mobile hanging spider thread controller */}
      {!isMobileNavOpen && (
        <div className="pointer-events-none fixed left-3 top-14 z-40 md:hidden">
          <SpiderThreadController
            isCollapsed
            label="Open navigation menu"
            onToggle={() => setIsMobileNavOpen(true)}
          />
        </div>
      )}

      <MobileNavigation
        isOpen={isMobileNavOpen}
        onClose={() => setIsMobileNavOpen(false)}
      />

      <div
        className={cn(
          'flex min-h-screen flex-col transition-[padding] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
          isSidebarCollapsed ? 'md:pl-0' : 'md:pl-64',
        )}
      >
        <Topbar
          title={pageTitle}
          isSidebarCollapsed={isSidebarCollapsed}
          onOpenMobileNav={() => setIsMobileNavOpen(true)}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="mx-auto w-full max-w-6xl">
            {syncError && (
              <div
                role="alert"
                className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-error/30 bg-error/10 px-4 py-3 text-xs text-error"
              >
                <span>{syncError}</span>
                <SecondaryButton size="sm" onClick={retryHydration}>
                  Retry Sync
                </SecondaryButton>
              </div>
            )}
            {pendingXpRewards?.length > 0 && (
              <div
                role="status"
                className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-warning/35 bg-warning/10 px-4 py-3 text-xs text-warning"
              >
                <span>
                  {pendingXpRewards.length} pending XP reward
                  {pendingXpRewards.length === 1 ? '' : 's'} waiting to sync.
                </span>
                <SecondaryButton
                  size="sm"
                  disabled={isRecoveringRewards}
                  onClick={recoverPendingXpRewards}
                >
                  {isRecoveringRewards ? 'Recovering...' : 'Recover Rewards'}
                </SecondaryButton>
              </div>
            )}
            {isHydrating ? (
              <div className="flex min-h-[50vh] items-center justify-center">
                <LoadingIndicator size="lg" label="Syncing your workspace..." />
              </div>
            ) : (
              <ErrorBoundary feature="workspace" key={pathname}>
                <Outlet />
              </ErrorBoundary>
            )}
          </div>
        </main>
      </div>

      <PetUnlockModal
        unlockEvent={pendingUnlockEvent}
        onClose={dismissUnlockEvent}
      />

      <EvolutionModal
        evolutionEvent={pendingEvolutionEvent}
        onClose={dismissEvolutionEvent}
      />

      <ThemeTransitionOverlay />
    </div>
  )
}
