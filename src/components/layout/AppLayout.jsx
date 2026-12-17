import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { NAV_ITEMS, ROUTES } from '../../constants/app.js'
import { useApp } from '../../hooks/useApp.js'
import { EvolutionModal } from '../../features/pets/EvolutionModal.jsx'
import { PetUnlockModal } from '../../features/pets/PetUnlockModal.jsx'
import { MobileNavigation } from './MobileNavigation.jsx'
import { Sidebar } from './Sidebar.jsx'
import { Topbar } from './Topbar.jsx'

/**
 * Main application layout combining persistent sidebar, mobile drawer, topbar, and content area.
 */
export function AppLayout() {
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)
  const { pathname } = useLocation()
  const {
    pendingUnlockEvent,
    dismissUnlockEvent,
    pendingEvolutionEvent,
    dismissEvolutionEvent,
  } = useApp()

  const activeNav = NAV_ITEMS.find((item) => item.path === pathname)
  const pageTitle = activeNav
    ? activeNav.label
    : pathname === ROUTES.PROFILE
      ? 'Profile'
      : 'Dashboard'

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-bg-primary text-text-primary">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(139,92,246,0.06),transparent_55%)]"
      />
      <Sidebar />
      <MobileNavigation
        isOpen={isMobileNavOpen}
        onClose={() => setIsMobileNavOpen(false)}
      />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <Topbar
          title={pageTitle}
          onOpenMobileNav={() => setIsMobileNavOpen(true)}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="mx-auto w-full max-w-6xl">
            <Outlet />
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
    </div>
  )
}
