import {
  Award,
  CalendarCheck,
  CheckCircle2,
  Flame,
  Sparkles,
  Trophy,
} from 'lucide-react'
import { Card } from '../../components/ui/Card.jsx'
import { OverviewStatCard } from '../dashboard/OverviewStatCard.jsx'

/**
 * Displays real productivity statistics and "My Productivity Journey" summary.
 */
export function ProfileStatistics({ stats }) {
  const statCards = [
    {
      label: 'Total Tasks Completed',
      value: stats.totalCompletedTasks,
      hint: 'Across all sessions',
      icon: CheckCircle2,
      accent: 'success',
    },
    {
      label: 'Total XP Earned',
      value: `${stats.totalXpEarned} XP`,
      hint: 'Across all owned companions',
      icon: Sparkles,
      accent: 'primary',
    },
    {
      label: 'Pets Collected',
      value: stats.totalPetsCollected,
      hint: `Highest stage: ${stats.highestEvolutionStage}`,
      icon: Award,
      accent: 'secondary',
    },
    {
      label: 'Current Streak',
      value: `${stats.currentStreak} ${stats.currentStreak === 1 ? 'day' : 'days'}`,
      hint: `${stats.totalActiveDays} total active days`,
      icon: Flame,
      accent: 'warning',
    },
    {
      label: 'Longest Streak',
      value: `${stats.longestStreak} ${stats.longestStreak === 1 ? 'day' : 'days'}`,
      hint: 'Personal record',
      icon: Trophy,
      accent: 'secondary',
    },
    {
      label: 'Total Active Days',
      value: stats.totalActiveDays,
      hint: 'Days with completed tasks',
      icon: CalendarCheck,
      accent: 'success',
    },
  ]

  return (
    <Card
      title="My Productivity Journey"
      description="Live summary calculated from your tasks, companions, XP, and streaks."
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((card) => (
          <OverviewStatCard key={card.label} {...card} />
        ))}
      </div>
    </Card>
  )
}
