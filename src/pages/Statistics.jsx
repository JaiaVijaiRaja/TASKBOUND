import { useMemo, useState } from 'react'
import { Card } from '../components/ui/Card.jsx'
import { XpHistoryCard } from '../features/progression/XpHistoryCard.jsx'
import { DateRangeSelector } from '../features/statistics/DateRangeSelector.jsx'
import { DistributionList } from '../features/statistics/DistributionList.jsx'
import { MonthlyActivityCalendar } from '../features/statistics/MonthlyActivityCalendar.jsx'
import { SimpleBarChart } from '../features/statistics/SimpleBarChart.jsx'
import { StatisticsOverviewGrid } from '../features/statistics/StatisticsOverviewGrid.jsx'
import { DATE_RANGES } from '../features/statistics/dateRangeUtils.js'
import { statisticsService } from '../features/statistics/statisticsService.js'
import { useApp } from '../hooks/useApp.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { cn } from '../utils/cn.js'

const TREND_MODES = [
  { key: 'daily', label: 'Daily' },
  { key: 'weekly', label: 'Weekly' },
  { key: 'monthly', label: 'Monthly' },
]

/**
 * Statistics & Productivity Analytics Dashboard powered by live tasks, XP, streaks, and pets.
 */
export function Statistics() {
  useDocumentTitle('Statistics')
  const {
    tasks,
    xpTransactions,
    ownedPets,
    activePet,
    streakState,
    effectiveCurrentStreak,
    settings,
  } = useApp()

  const [rangeKey, setRangeKey] = useState(DATE_RANGES.LAST_30_DAYS)
  const [trendMode, setTrendMode] = useState('daily')

  const timeZone = settings?.timeZone || streakState?.timeZone

  const analytics = useMemo(
    () =>
      statisticsService.buildDashboardAnalytics({
        rangeKey,
        tasks,
        xpTransactions,
        ownedPets,
        activePet,
        streakState,
        effectiveCurrentStreak,
        timeZone,
      }),
    [
      rangeKey,
      tasks,
      xpTransactions,
      ownedPets,
      activePet,
      streakState,
      effectiveCurrentStreak,
      timeZone,
    ],
  )

  const { taskAnalytics, xpAnalytics, petAnalytics } = analytics

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 border-b border-border-subtle pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1.5">
          <h2 className="type-page-heading">Statistics</h2>
          <p className="type-body">
            Productivity trends, completion rates, companion XP, and streak
            consistency.
          </p>
        </div>

        <DateRangeSelector value={rangeKey} onChange={setRangeKey} />
      </div>

      <StatisticsOverviewGrid analytics={analytics} />

      {/* Task Analytics */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Card
            title="Task Completion Trend"
            description="Completed tasks grouped by day, week, or month."
            headerAction={
              <div
                role="group"
                aria-label="Trend granularity"
                className="inline-flex rounded-lg border border-border-subtle bg-bg-secondary p-0.5"
              >
                {TREND_MODES.map((mode) => (
                  <button
                    key={mode.key}
                    type="button"
                    aria-pressed={trendMode === mode.key}
                    onClick={() => setTrendMode(mode.key)}
                    className={cn(
                      'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                      trendMode === mode.key
                        ? 'bg-accent-primary text-text-primary'
                        : 'text-text-secondary hover:text-text-primary',
                    )}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            }
          >
            <SimpleBarChart
              data={taskAnalytics.trends[trendMode]}
              emptyTitle="No completed tasks in this period"
              emptyDescription="Complete tasks to visualize your daily, weekly, and monthly momentum."
            />
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <Card
            title="Task Status Distribution"
            description={`Completion rate: ${taskAnalytics.completionRate}%`}
          >
            <DistributionList
              items={taskAnalytics.statusDistribution}
              total={taskAnalytics.totalCreated}
            />
          </Card>

          <Card
            title="Priority Distribution"
            description="Breakdown of tasks in the selected period."
          >
            <DistributionList
              items={taskAnalytics.priorityDistribution}
              total={taskAnalytics.totalCreated}
            />
          </Card>
        </div>
      </div>

      {/* Activity Calendar & XP Analytics */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <MonthlyActivityCalendar
            streakState={streakState}
            currentStreak={effectiveCurrentStreak}
            firstDayOfWeek={settings?.firstDayOfWeek}
            timeZone={timeZone}
          />
        </div>

        <div className="space-y-6 lg:col-span-6">
          <Card
            title="XP Distribution by Pet"
            description={`Current balance: ${xpAnalytics.totalLifetimeBalance} XP · Historical transactions: ${xpAnalytics.totalHistoricalTxXp} XP`}
          >
            <SimpleBarChart
              data={xpAnalytics.xpByPet}
              accent="secondary"
              unit=" XP"
              emptyTitle="No companion XP recorded"
              emptyDescription="Select a companion and complete tasks to track XP distribution."
            />
          </Card>

          <XpHistoryCard transactions={xpAnalytics.periodTransactions} />
        </div>
      </div>

      {/* Pet Collection Analytics */}
      <Card
        title="Pet Collection Analytics"
        description={`Highest stage reached: ${petAnalytics.highestStage} · Active companion: ${petAnalytics.activePet ? petAnalytics.activePet.customName : 'None'}`}
      >
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          <div className="grid grid-cols-3 gap-3 md:col-span-5">
            <div className="rounded-lg border border-border-subtle bg-bg-secondary/50 p-3.5">
              <p className="text-xs text-text-muted">Total Owned</p>
              <p className="mt-1 text-xl font-semibold tabular-nums text-text-primary">
                {petAnalytics.totalOwned}
              </p>
            </div>
            <div className="rounded-lg border border-border-subtle bg-bg-secondary/50 p-3.5">
              <p className="text-xs text-text-muted">Normal</p>
              <p className="mt-1 text-xl font-semibold tabular-nums text-accent-primary-soft">
                {petAnalytics.normalCount}
              </p>
            </div>
            <div className="rounded-lg border border-border-subtle bg-bg-secondary/50 p-3.5">
              <p className="text-xs text-text-muted">Mythical</p>
              <p className="mt-1 text-xl font-semibold tabular-nums text-accent-secondary-soft">
                {petAnalytics.mythicalCount}
              </p>
            </div>
          </div>

          <div className="md:col-span-7">
            <DistributionList
              items={petAnalytics.byStage}
              total={petAnalytics.totalOwned}
            />
          </div>
        </div>
      </Card>
    </div>
  )
}
