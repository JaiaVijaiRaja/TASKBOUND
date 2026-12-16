import {
  addCalendarDays,
  getUserTimeZone,
  toCalendarDateInTimeZone,
} from '../streaks/streakDateUtils.js'
import { TASK_PRIORITIES, TASK_STATUSES } from '../tasks/taskConstants.js'
import { isTimestampInDateRange } from './dateRangeUtils.js'

function isTaskOverdue(task, todayStr) {
  if (task.status === TASK_STATUSES.COMPLETED) return false
  if (!task.dueDate) return false
  return task.dueDate < todayStr
}

function buildDailyTrend(completedTasks, bounds, timeZone) {
  const endDateStr = bounds.endDateStr || toCalendarDateInTimeZone(new Date(), timeZone)
  const dayCount = bounds.days ? Math.min(bounds.days, 14) : 14
  const countsByDate = new Map()

  for (const task of completedTasks) {
    const dateStr = toCalendarDateInTimeZone(task.completedAt || task.updatedAt, timeZone)
    if (dateStr) {
      countsByDate.set(dateStr, (countsByDate.get(dateStr) ?? 0) + 1)
    }
  }

  const series = []
  for (let i = dayCount - 1; i >= 0; i -= 1) {
    const dateStr = addCalendarDays(endDateStr, -i)
    series.push({
      key: dateStr,
      label: dateStr.slice(5),
      value: countsByDate.get(dateStr) ?? 0,
    })
  }
  return series
}

function buildWeeklyTrend(completedTasks, bounds, timeZone) {
  const endDateStr = bounds.endDateStr || toCalendarDateInTimeZone(new Date(), timeZone)
  const weeksCount = 6
  const buckets = []

  for (let w = weeksCount - 1; w >= 0; w -= 1) {
    const weekEnd = addCalendarDays(endDateStr, -(w * 7))
    const weekStart = addCalendarDays(weekEnd, -6)
    let count = 0

    for (const task of completedTasks) {
      const dateStr = toCalendarDateInTimeZone(task.completedAt || task.updatedAt, timeZone)
      if (dateStr && dateStr >= weekStart && dateStr <= weekEnd) {
        count += 1
      }
    }

    buckets.push({
      key: `${weekStart}_${weekEnd}`,
      label: weekStart.slice(5),
      value: count,
    })
  }

  return buckets
}

function buildMonthlyTrend(completedTasks, bounds, timeZone) {
  const endDateStr = bounds.endDateStr || toCalendarDateInTimeZone(new Date(), timeZone)
  const [endYear, endMonth] = endDateStr.split('-').map(Number)
  const monthsCount = 6
  const countsByMonth = new Map()

  for (const task of completedTasks) {
    const dateStr = toCalendarDateInTimeZone(task.completedAt || task.updatedAt, timeZone)
    if (dateStr) {
      const ym = dateStr.slice(0, 7)
      countsByMonth.set(ym, (countsByMonth.get(ym) ?? 0) + 1)
    }
  }

  const series = []
  for (let i = monthsCount - 1; i >= 0; i -= 1) {
    const date = new Date(Date.UTC(endYear, endMonth - 1 - i, 1))
    const ym = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`
    const label = new Intl.DateTimeFormat('en-US', {
      timeZone: 'UTC',
      month: 'short',
    }).format(date)

    series.push({
      key: ym,
      label,
      value: countsByMonth.get(ym) ?? 0,
    })
  }

  return series
}

/**
 * Computes pure task analytics for the selected date range without mutating tasks.
 */
export function computeTaskAnalytics({
  tasks = [],
  bounds,
  timeZone = getUserTimeZone(),
}) {
  const todayStr = bounds.endDateStr || toCalendarDateInTimeZone(new Date(), timeZone)

  const tasksInPeriod =
    bounds.startDateStr === null
      ? tasks
      : tasks.filter(
          (task) =>
            isTimestampInDateRange(task.createdAt, bounds, timeZone) ||
            isTimestampInDateRange(task.completedAt, bounds, timeZone),
        )

  const completedTasks = tasksInPeriod.filter(
    (task) => task.status === TASK_STATUSES.COMPLETED,
  )
  const pendingTasks = tasksInPeriod.filter(
    (task) => task.status !== TASK_STATUSES.COMPLETED,
  )
  const overdueTasks = pendingTasks.filter((task) => isTaskOverdue(task, todayStr))

  const totalCreated = tasksInPeriod.length
  const totalCompleted = completedTasks.length
  const totalPending = pendingTasks.length
  const totalOverdue = overdueTasks.length
  const completionRate =
    totalCreated > 0 ? Math.round((totalCompleted / totalCreated) * 100) : 0

  const priorityCounts = {
    [TASK_PRIORITIES.HIGH]: 0,
    [TASK_PRIORITIES.MEDIUM]: 0,
    [TASK_PRIORITIES.LOW]: 0,
  }

  for (const task of tasksInPeriod) {
    if (priorityCounts[task.priority] !== undefined) {
      priorityCounts[task.priority] += 1
    }
  }

  return {
    totalCreated,
    totalCompleted,
    totalPending,
    totalOverdue,
    completionRate,
    statusDistribution: [
      { key: 'completed', label: 'Completed', count: totalCompleted, tone: 'success' },
      { key: 'pending', label: 'Pending', count: totalPending, tone: 'primary' },
      { key: 'overdue', label: 'Overdue', count: totalOverdue, tone: 'error' },
    ],
    priorityDistribution: [
      { key: 'High', label: 'High Priority', count: priorityCounts.High, tone: 'error' },
      { key: 'Medium', label: 'Medium Priority', count: priorityCounts.Medium, tone: 'warning' },
      { key: 'Low', label: 'Low Priority', count: priorityCounts.Low, tone: 'neutral' },
    ],
    trends: {
      daily: buildDailyTrend(completedTasks, bounds, timeZone),
      weekly: buildWeeklyTrend(completedTasks, bounds, timeZone),
      monthly: buildMonthlyTrend(completedTasks, bounds, timeZone),
    },
  }
}
