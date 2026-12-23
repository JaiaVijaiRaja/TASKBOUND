import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { TASK_STATUSES } from '../src/features/tasks/taskConstants.js'
import {
  applyOptimisticTaskStatus,
  isTaskDueToday,
  isTaskOverdue,
  rollbackTaskStatus,
} from '../src/features/tasks/taskUtils.js'
import { validateTaskXpEligibility } from '../src/features/progression/xpValidation.js'

test('1. BrandMark uses unique per-instance gradient IDs and theme-safe fill', () => {
  const brandMarkSource = fs.readFileSync(
    path.resolve('src/components/common/BrandMark.jsx'),
    'utf8',
  )
  assert.ok(brandMarkSource.includes('useId()'))
  assert.equal(brandMarkSource.includes('id="taskbound-brand-grad"'), false)
  assert.equal(brandMarkSource.includes('fill="#F8FAFC"'), false)
})

test('2, 3 & 4. Optimistic task completion updates immediately and rolls back cleanly on failure', () => {
  const originalTask = {
    id: 'task-1',
    title: 'Ship Project Velocity',
    status: TASK_STATUSES.PENDING,
    completedAt: null,
  }
  const initialTasks = [
    originalTask,
    { id: 'task-2', title: 'Other task', status: TASK_STATUSES.PENDING, completedAt: null },
  ]

  const completedAt = '2026-12-19T15:45:00.000Z'
  const optimistic = applyOptimisticTaskStatus(
    initialTasks,
    'task-1',
    TASK_STATUSES.COMPLETED,
    completedAt,
  )

  assert.equal(optimistic[0].status, TASK_STATUSES.COMPLETED)
  assert.equal(optimistic[0].completedAt, completedAt)
  assert.equal(optimistic[1].status, TASK_STATUSES.PENDING)

  // Rollback on backend error restores exact original task
  const rolledBack = rollbackTaskStatus(optimistic, originalTask)
  assert.equal(rolledBack[0].status, TASK_STATUSES.PENDING)
  assert.equal(rolledBack[0].completedAt, null)
})

test('5 & 6. Duplicate completion guard and XP eligibility integrity', () => {
  const pendingTask = { id: 'task-99', status: TASK_STATUSES.PENDING }
  const activePet = { id: 'pet-1' }

  const eligible = validateTaskXpEligibility({
    task: pendingTask,
    previousStatus: TASK_STATUSES.PENDING,
    nextStatus: TASK_STATUSES.COMPLETED,
    activePet,
    existingTransactions: [],
  })
  assert.equal(eligible.eligible, true)
  assert.ok(eligible.completionEventId)

  // Duplicate transaction with same completionEventId is blocked
  const duplicate = validateTaskXpEligibility({
    task: pendingTask,
    previousStatus: TASK_STATUSES.PENDING,
    nextStatus: TASK_STATUSES.COMPLETED,
    activePet,
    existingTransactions: [{ completionEventId: eligible.completionEventId }],
  })
  assert.equal(duplicate.eligible, false)
})

test('7. Future due date is never marked overdue', () => {
  const task = {
    id: 't-future',
    status: TASK_STATUSES.PENDING,
    dueDate: '2026-12-20',
  }
  assert.equal(isTaskOverdue(task, '2026-12-19'), false)
  assert.equal(isTaskDueToday(task, '2026-12-19'), false)
})

test('8. Due-today incomplete task is NOT marked overdue', () => {
  const task = {
    id: 't-today',
    status: TASK_STATUSES.PENDING,
    dueDate: '2026-12-19',
  }
  assert.equal(isTaskOverdue(task, '2026-12-19'), false)
  assert.equal(isTaskDueToday(task, '2026-12-19'), true)
})

test('9. Past due-date incomplete task IS marked overdue', () => {
  const task = {
    id: 't-past',
    status: TASK_STATUSES.PENDING,
    dueDate: '2026-12-18',
  }
  assert.equal(isTaskOverdue(task, '2026-12-19'), true)
})

test('10. Completed task with past due date is NOT marked overdue', () => {
  const task = {
    id: 't-done',
    status: TASK_STATUSES.COMPLETED,
    dueDate: '2026-12-10',
  }
  assert.equal(isTaskOverdue(task, '2026-12-19'), false)
})

test('11 & 12. Tasks without due dates or malformed dates return false safely', () => {
  assert.equal(
    isTaskOverdue({ id: 't-none', status: TASK_STATUSES.PENDING, dueDate: '' }, '2026-12-19'),
    false,
  )
  assert.equal(
    isTaskOverdue({ id: 't-null', status: TASK_STATUSES.PENDING, dueDate: null }, '2026-12-19'),
    false,
  )
  assert.equal(
    isTaskOverdue({ id: 't-bad', status: TASK_STATUSES.PENDING, dueDate: 'invalid-date' }, '2026-12-19'),
    false,
  )
  // Year boundary edge case (timezone-independent YYYY-MM-DD comparison)
  assert.equal(
    isTaskOverdue({ id: 't-yr', status: TASK_STATUSES.PENDING, dueDate: '2026-12-31' }, '2027-01-01'),
    true,
  )
})

test('13. Same-day task with missed dueTime IS marked overdue, while future dueTime or completed is NOT', () => {
  const missedTask = {
    id: 't-missed-time',
    status: TASK_STATUSES.PENDING,
    dueDate: '2026-12-23',
    dueTime: '18:15',
  }
  assert.equal(isTaskOverdue(missedTask, '2026-12-23', '18:16'), true)
  assert.equal(isTaskOverdue(missedTask, '2026-12-23', '18:15'), false)
  assert.equal(isTaskOverdue(missedTask, '2026-12-23', '18:10'), false)
  assert.equal(
    isTaskOverdue({ ...missedTask, status: TASK_STATUSES.COMPLETED }, '2026-12-23', '18:16'),
    false,
  )
})
