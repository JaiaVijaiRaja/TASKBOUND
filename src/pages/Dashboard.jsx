import { useMemo } from 'react'
import { ActivePetCard } from '../features/dashboard/ActivePetCard.jsx'
import { DailyProgressCard } from '../features/dashboard/DailyProgressCard.jsx'
import { ProductivityOverview } from '../features/dashboard/ProductivityOverview.jsx'
import { QuickActions } from '../features/dashboard/QuickActions.jsx'
import { TodaysTasksPreview } from '../features/dashboard/TodaysTasksPreview.jsx'
import { WelcomeHeader } from '../features/dashboard/WelcomeHeader.jsx'
import { XpHistoryCard } from '../features/progression/XpHistoryCard.jsx'
import { getTaskSummary } from '../features/tasks/taskUtils.js'
import { useApp } from '../hooks/useApp.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

/**
 * Central TASKBOUND dashboard hub combining greeting, active companion showcase,
 * productivity overview, daily progress, today's tasks, and XP activity history.
 */
export function Dashboard() {
  useDocumentTitle('Dashboard')
  const { displayName, activePet, tasks, xpTransactions, lastXpReward } = useApp()

  const taskSummary = useMemo(() => getTaskSummary(tasks), [tasks])

  const activePetTaskXp = useMemo(() => {
    if (!activePet) return 0
    return xpTransactions
      .filter((tx) => tx.petId === activePet.petId)
      .reduce((sum, tx) => sum + (tx.xpAmount ?? 0), 0)
  }, [activePet, xpTransactions])

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-5 border-b border-border-subtle pb-6 lg:flex-row lg:items-end lg:justify-between">
        <WelcomeHeader displayName={displayName} />
        <QuickActions />
      </section>

      <ProductivityOverview activePet={activePet} taskSummary={taskSummary} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="space-y-6 lg:col-span-5">
          <ActivePetCard
            activePet={activePet}
            lastXpReward={lastXpReward}
            taskXpTotal={activePetTaskXp}
          />
          <DailyProgressCard
            completed={taskSummary.completedToday}
            total={taskSummary.todayCount}
          />
        </div>

        <div className="space-y-6 lg:col-span-7">
          <TodaysTasksPreview tasks={taskSummary.todayTasks} />
          <XpHistoryCard transactions={xpTransactions} />
        </div>
      </div>
    </div>
  )
}
