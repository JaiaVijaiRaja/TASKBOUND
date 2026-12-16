import { CheckCircle2, Clock, Flame, Sparkles } from 'lucide-react'
import { OverviewStatCard } from './OverviewStatCard.jsx'
import { PREVIEW_OVERVIEW } from './dashboardPreviewData.js'

/**
 * 4-card productivity overview grid combining real task counts with preview streak/XP placeholders.
 */
export function ProductivityOverview({ activePet, taskSummary }) {
  const petXp = activePet ? activePet.currentXp : PREVIEW_OVERVIEW.fallbackPetXp

  const stats = [
    {
      label: 'Tasks Completed Today',
      value: taskSummary.completedToday,
      hint: `${taskSummary.completed} total completed`,
      icon: CheckCircle2,
      accent: 'success',
    },
    {
      label: 'Pending Tasks',
      value: taskSummary.pending,
      hint: `${taskSummary.todayCount} scheduled for today`,
      icon: Clock,
      accent: 'primary',
    },
    {
      label: 'Current Streak',
      value: `${PREVIEW_OVERVIEW.currentStreakDays} days`,
      hint: 'Streak preview (Session 10)',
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
