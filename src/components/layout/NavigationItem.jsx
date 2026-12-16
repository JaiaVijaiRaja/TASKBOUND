import {
  BarChart3,
  CheckSquare,
  LayoutDashboard,
  Settings,
  Sparkles,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { cn } from '../../utils/cn.js'

const ICON_MAP = {
  LayoutDashboard,
  CheckSquare,
  Sparkles,
  BarChart3,
  Settings,
}

/**
 * Accessible sidebar and drawer navigation link with active state styling.
 */
export function NavigationItem({ label, path, icon, onClick }) {
  const Icon = ICON_MAP[icon]

  return (
    <NavLink
      to={path}
      onClick={onClick}
      className={({ isActive }) =>
        cn(
          'group relative flex min-h-10 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary-soft focus-visible:ring-offset-2 focus-visible:ring-offset-bg-secondary',
          isActive
            ? 'bg-accent-primary/12 text-text-primary'
            : 'text-text-secondary hover:bg-bg-elevated hover:text-text-primary',
        )
      }
    >
      {({ isActive }) => (
        <>
          <span
            aria-hidden="true"
            className={cn(
              'absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-r transition-opacity duration-150',
              isActive ? 'bg-accent-primary opacity-100' : 'opacity-0',
            )}
          />
          {Icon && (
            <Icon
              className={cn(
                'h-4 w-4 shrink-0 transition-colors duration-150',
                isActive
                  ? 'text-accent-primary-soft'
                  : 'text-text-muted group-hover:text-text-secondary',
              )}
              aria-hidden="true"
            />
          )}
          <span className="truncate">{label}</span>
        </>
      )}
    </NavLink>
  )
}
