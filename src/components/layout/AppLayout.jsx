import { Outlet, useLocation } from 'react-router-dom'
import { NAV_ITEMS, ROUTES } from '../../constants/app.js'
import { useApp } from '../../hooks/useApp.js'
import { useResponsiveExperience } from '../../hooks/useResponsiveExperience.js'
import { useTheme } from '../../hooks/useTheme.js'
import { cn } from '../../utils/cn.js'
import { EvolutionModal } from '../../features/pets/EvolutionModal.jsx'
import { PetUnlockModal } from '../../features/pets/PetUnlockModal.jsx'
import { ErrorBoundary } from '../common/ErrorBoundary.jsx'
import { LoadingIndicator } from '../ui/LoadingIndicator.jsx'
import { SecondaryButton } from '../ui/SecondaryButton.jsx'
import { DesktopShell } from './DesktopShell.jsx'
import { MobileShell } from './MobileShell.jsx'
import { TabletShell } from './TabletShell.jsx'
import { ThemeTransitionOverlay } from './ThemeTransitionOverlay.jsx'

/**
 * Main application layout dispatching to Desktop (>=1024px), Tablet (768-1023px),
 * or Mobile (<768px) presentation shells while sharing state, sync, and modals.
 */
export function AppLayout() {
  const { pathname } = useLocation()
  const { experience, isMobile, isTablet } = useResponsiveExperience()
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

  const banners = (
    <>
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
            {isRecoveringRewards
              ? `Syncing ${pendingXpRewards.length} pending XP reward${pendingXpRewards.length === 1 ? '' : 's'}...`
              : `${pendingXpRewards.length} pending XP reward${pendingXpRewards.length === 1 ? '' : 's'} could not sync automatically.${pendingXpRewards[0]?.lastError ? ` (${pendingXpRewards[0].lastError})` : ''}`}
          </span>
          <SecondaryButton
            size="sm"
            disabled={isRecoveringRewards}
            onClick={() => recoverPendingXpRewards()}
          >
            {isRecoveringRewards ? 'Recovering...' : 'Recover Rewards'}
          </SecondaryButton>
        </div>
      )}
    </>
  )

  const workspaceContent = isHydrating ? (
    <div className="flex min-h-[50vh] items-center justify-center">
      <LoadingIndicator size="lg" label="Syncing your workspace..." />
    </div>
  ) : (
    <ErrorBoundary feature="workspace" key={pathname}>
      <Outlet />
    </ErrorBoundary>
  )

  const ActiveShell = isMobile
    ? MobileShell
    : isTablet
      ? TabletShell
      : DesktopShell

  return (
    <div
      data-app-theme={resolvedTheme}
      data-app-experience={experience}
      className={cn(
        'relative min-h-screen overflow-x-clip bg-bg-primary text-text-primary transition-colors duration-200',
        resolvedTheme === 'light' ? 'taskbound-theme-light' : 'taskbound-theme-dark',
      )}
    >
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none fixed inset-0',
          isTablet
            ? 'bg-[radial-gradient(ellipse_at_top_right,rgba(212,175,95,0.10),transparent_58%)]'
            : 'bg-[radial-gradient(ellipse_at_top_right,rgba(139,92,246,0.06),transparent_55%)]',
        )}
      />

      <ActiveShell
        pageTitle={pageTitle}
        isSidebarCollapsed={isSidebarCollapsed}
        onToggleSidebar={handleToggleSidebar}
        banners={banners}
      >
        {workspaceContent}
      </ActiveShell>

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
