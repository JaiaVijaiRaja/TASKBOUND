import { Calendar } from 'lucide-react'
import { APP_CONFIG } from '../../constants/app.js'

function getTimeGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

function getFormattedDate() {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date())
}

/**
 * Personalized dashboard greeting header with current date and motivational subtitle.
 */
export function WelcomeHeader({ displayName }) {
  const name = displayName?.trim() || 'Adventurer'

  return (
    <div className="space-y-2">
      <div className="inline-flex items-center gap-2 text-xs font-medium text-text-muted">
        <Calendar className="h-3.5 w-3.5 text-accent-primary-soft" aria-hidden="true" />
        <span>{getFormattedDate()}</span>
      </div>

      <h2 className="type-display">
        {getTimeGreeting()}, {name}
      </h2>

      <p className="type-body max-w-2xl">
        {APP_CONFIG.tagline} Focus on today&apos;s priorities to keep your momentum
        moving forward.
      </p>
    </div>
  )
}
