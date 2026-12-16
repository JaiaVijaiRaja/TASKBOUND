import { useMemo } from 'react'
import { ActivePetCard } from '../features/dashboard/ActivePetCard.jsx'
import { DailyProgressCard } from '../features/dashboard/DailyProgressCard.jsx'
import { ProductivityOverview } from '../features/dashboard/ProductivityOverview.jsx'
import { QuickActions } from '../features/dashboard/QuickActions.jsx'
import { TodaysTasksPreview } from '../features/dashboard/TodaysTasksPreview.jsx'
import { WelcomeHeader } from '../features/dashboard/WelcomeHeader.jsx'
import { getTaskSummary } from '../features/tasks/taskUtils.js'
import { useApp } from '../hooks/useApp.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

/**
 * Central TASKBOUND dashboard hub combining greeting, active companion showcase,
 * productivity overview, daily progress, and today's real tasks.
 */
export function Dashboard() {
  useDocumentTitle('Dashboard')
  const { displayName, activePet, tasks } = useApp()

  const taskSummary = useMemo(() => getTaskSummary(tasks), [tasks])

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-5 border-b border-border-subtle pb-6 lg:flex-row lg:items-end lg:justify-between">
        <WelcomeHeader displayName={displayName} />
        <QuickActions />
      </section>

      <ProductivityOverview activePet={activePet} taskSummary={taskSummary} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="space-y-6 lg:col-span-5">
          <ActivePetCard activePet={activePet} />
          <DailyProgressCard
            completed={taskSummary.completedToday}
            total={taskSummary.todayCount}
          />
        </div>

        <div className="lg:col-span-7">
          <TodaysTasksPreview tasks={taskSummary.todayTasks} />
        </div>
      </div>
    </div>
  )
}
