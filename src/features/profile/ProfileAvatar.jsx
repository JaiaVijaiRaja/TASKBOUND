import {
  Compass,
  Crown,
  Flame,
  Shield,
  Sparkles,
  User,
} from 'lucide-react'
import { cn } from '../../utils/cn.js'
import { AVATAR_OPTIONS } from './profileConstants.js'

const ICON_MAP = {
  User,
  Shield,
  Sparkles,
  Flame,
  Compass,
  Crown,
}

const SIZE_CLASSES = {
  xs: 'h-6 w-6',
  sm: 'h-8 w-8',
  md: 'h-12 w-12',
  lg: 'h-16 w-16',
}

const ICON_SIZE_CLASSES = {
  xs: 'h-3.5 w-3.5',
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-7 w-7',
}

const ACCENT_CLASSES = {
  primary: 'border-accent-primary/35 bg-accent-primary/15 text-accent-primary-soft',
  secondary: 'border-accent-secondary/35 bg-accent-secondary/15 text-accent-secondary-soft',
  warning: 'border-warning/35 bg-warning/15 text-warning',
}

/**
 * Predefined profile avatar emblem component.
 */
export function ProfileAvatar({ avatarId = 'user', size = 'sm', className }) {
  const option =
    AVATAR_OPTIONS.find((item) => item.id === avatarId) ?? AVATAR_OPTIONS[0]
  const Icon = ICON_MAP[option.icon] ?? User

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full border',
        ACCENT_CLASSES[option.accent] ?? ACCENT_CLASSES.primary,
        SIZE_CLASSES[size] ?? SIZE_CLASSES.sm,
        className,
      )}
      aria-label={`${option.label} avatar`}
    >
      <Icon
        className={ICON_SIZE_CLASSES[size] ?? ICON_SIZE_CLASSES.sm}
        aria-hidden="true"
      />
    </span>
  )
}
