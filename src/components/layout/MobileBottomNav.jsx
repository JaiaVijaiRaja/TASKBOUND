import { ChartNoAxesCombined, ListChecks, PawPrint, Settings } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { NAV_ITEMS } from '../../constants/app.js'
import { cn } from '../../utils/cn.js'

const ICON_MAP = {
  ListChecks,
  PawPrint,
  ChartNoAxesCombined,
  Settings,
}

const SHORT_LABELS = {
  'My Tasks': 'Tasks',
  'My Pets': 'Pets',
  Statistics: 'Stats',
  Settings: 'Settings',
}

/**
 * Thumb-friendly fixed bottom navigation bar for the Mobile experience (< 768px).
 */
export function MobileBottomNav() {
  return (
    <nav
      aria-label="Mobile primary navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border-subtle bg-bg-secondary/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto grid max-w-md grid-cols-4 gap-1 px-2 py-1.5">
        {NAV_ITEMS.map((item) => {
          const Icon = ICON_MAP[item.icon]
          const label = SHORT_LABELS[item.label] ?? item.label
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                cn(
                  'relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1.5 py-1.5 text-[11px] font-medium transition-colors duration-150',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary-soft',
                  isActive
                    ? 'bg-accent-primary/14 text-text-primary'
                    : 'text-text-secondary hover:bg-bg-elevated/70 hover:text-text-primary',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute top-0 left-1/2 h-0.5 w-7 -translate-x-1/2 rounded-full bg-accent-primary"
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
                  <span className="truncate leading-tight">{label}</span>
                </>
              )}
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}
