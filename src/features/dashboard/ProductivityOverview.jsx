import { CheckCircle2, Clock, Flame, Sparkles } from 'lucide-react'
import { OverviewStatCard } from './OverviewStatCard.jsx'
import { PREVIEW_OVERVIEW } from './dashboardPreviewData.js'

/**
 * 4-card productivity overview grid using clearly separated preview metrics.
 */
export function ProductivityOverview({ activePet }) {
  const petXp = activePet ? activePet.currentXp : PREVIEW_OVERVIEW.fallbackPetXp

  const stats = [
    {
      label: 'Tasks Completed Today',
      value: PREVIEW_OVERVIEW.completedToday,
      hint: 'Preview metric',
      icon: CheckCircle2,
      accent: 'success',
    },
    {
      label: 'Pending Tasks',
      value: PREVIEW_OVERVIEW.pendingTasks,
      hint: 'Scheduled for today (preview)',
      icon: Clock,
      accent: 'primary',
    },
    {
      label: 'Current Streak',
      value: `${PREVIEW_OVERVIEW.currentStreakDays} days`,
      hint: 'Daily consistency (preview)',
      icon: Flame,
      accent: 'warning',
    },
    {
      label: 'Active Pet XP',
      value: `${petXp} XP`,
      hint: activePet ? `${activePet.customName}'s XP` : 'Select a pet to track XP',
      icon: Sparkles,
      accent: 'secondary',
    },
  ]

  return (
    <section aria-label="Productivity overview">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <OverviewStatCard key={stat.label} {...stat} />
        ))}
      </div>
    </section>
  )
}
