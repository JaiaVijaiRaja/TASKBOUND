import {
  Award,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Clock,
  Flame,
  Percent,
  Sparkles,
  Trophy,
} from 'lucide-react'
import { OverviewStatCard } from '../dashboard/OverviewStatCard.jsx'

/**
 * 9-card statistics overview displaying task, streak, collection, and XP metrics.
 */
export function StatisticsOverviewGrid({ analytics }) {
  const { taskAnalytics, xpAnalytics, petAnalytics, streakAnalytics } = analytics

  const cards = [
    {
      label: 'Total Tasks Created',
      value: taskAnalytics.totalCreated,
      hint: 'Within selected period',
      icon: ClipboardList,
      accent: 'primary',
    },
    {
      label: 'Tasks Completed',
      value: taskAnalytics.totalCompleted,
      hint: 'Within selected period',
      icon: CheckCircle2,
      accent: 'success',
    },
    {
      label: 'Pending Tasks',
      value: taskAnalytics.totalPending,
      hint: `${taskAnalytics.totalOverdue} overdue`,
      icon: Clock,
      accent: 'warning',
    },
    {
      label: 'Completion Rate',
      value: `${taskAnalytics.completionRate}%`,
      hint: 'Completed / Total × 100',
      icon: Percent,
      accent: 'primary',
    },
    {
      label: 'Current Streak (Current)',
      value: `${streakAnalytics.currentStreak} ${streakAnalytics.currentStreak === 1 ? 'day' : 'days'}`,
      hint: 'Active consecutive days',
      icon: Flame,
      accent: 'warning',
    },
    {
      label: 'Longest Streak (Lifetime)',
      value: `${streakAnalytics.longestStreak} ${streakAnalytics.longestStreak === 1 ? 'day' : 'days'}`,
      hint: 'All-time personal record',
      icon: Trophy,
      accent: 'secondary',
    },
    {
      label: 'Total Active Days (Lifetime)',
      value: streakAnalytics.totalActiveDays,
      hint: 'All-time qualifying days',
      icon: CalendarCheck,
      accent: 'success',
    },
    {
      label: 'Total Pets Collected',
      value: petAnalytics.totalOwned,
      hint: `${petAnalytics.normalCount} Normal · ${petAnalytics.mythicalCount} Mythical`,
      icon: Award,
      accent: 'secondary',
    },
    {
      label: 'Lifetime XP Balance',
      value: `${xpAnalytics.totalLifetimeBalance} XP`,
      hint: `${xpAnalytics.periodXpEarned} XP earned in period`,
      icon: Sparkles,
      accent: 'primary',
    },
  ]

  return (
    <section aria-label="Statistics overview">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <OverviewStatCard key={card.label} {...card} />
        ))}
      </div>
    </section>
  )
}
