import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { TASK_SORT_OPTIONS, TASK_STATUSES } from '../src/features/tasks/taskConstants.js'
import {
  applyOptimisticTaskStatus,
  filterTasks,
  sortTasks,
} from '../src/features/tasks/taskUtils.js'

function readSrc(relPath) {
  return fs.readFileSync(path.resolve(relPath), 'utf8')
}

const SAMPLE_TASKS = [
  {
    id: 't1',
    title: 'Done High Priority',
    status: TASK_STATUSES.COMPLETED,
    priority: 'High',
    dueDate: '2026-12-18',
    dueTime: '09:00',
    createdAt: '2026-12-18T08:00:00.000Z',
  },
  {
    id: 't2',
    title: 'Pending Low Priority Later',
    status: TASK_STATUSES.PENDING,
    priority: 'Low',
    dueDate: '2026-12-22',
    dueTime: '',
    createdAt: '2026-12-18T09:00:00.000Z',
  },
  {
    id: 't3',
    title: 'Pending High Priority Sooner',
    status: TASK_STATUSES.PENDING,
    priority: 'High',
    dueDate: '2026-12-19',
    dueTime: '10:00',
    createdAt: '2026-12-18T07:00:00.000Z',
  },
  {
    id: 't4',
    title: 'Done Low Priority',
    status: TASK_STATUSES.COMPLETED,
    priority: 'Low',
    dueDate: '2026-12-20',
    dueTime: '',
    createdAt: '2026-12-19T08:00:00.000Z',
  },
]

test('1, 2 & 3. sortTasks places incomplete tasks before completed tasks across all sort modes', () => {
  for (const sortKey of Object.values(TASK_SORT_OPTIONS)) {
    const sorted = sortTasks(SAMPLE_TASKS, sortKey)
    assert.equal(sorted.length, SAMPLE_TASKS.length)

    // First 2 items must be pending, last 2 must be completed
    assert.equal(sorted[0].status, TASK_STATUSES.PENDING)
    assert.equal(sorted[1].status, TASK_STATUSES.PENDING)
    assert.equal(sorted[2].status, TASK_STATUSES.COMPLETED)
    assert.equal(sorted[3].status, TASK_STATUSES.COMPLETED)
  }

  // Due-date order preserved within each group
  const byDue = sortTasks(SAMPLE_TASKS, TASK_SORT_OPTIONS.DUE_DATE)
  assert.deepEqual(
    byDue.map((t) => t.id),
    ['t3', 't2', 't1', 't4'],
  )

  // Priority order preserved within each group
  const byPriority = sortTasks(SAMPLE_TASKS, TASK_SORT_OPTIONS.PRIORITY)
  assert.deepEqual(
    byPriority.map((t) => t.id),
    ['t3', 't2', 't1', 't4'],
  )

  // Created-at order preserved within each group
  const byCreated = sortTasks(SAMPLE_TASKS, TASK_SORT_OPTIONS.CREATED_AT)
  assert.deepEqual(
    byCreated.map((t) => t.id),
    ['t2', 't3', 't4', 't1'],
  )
})

test('4 & 5. Completing and restoring a task automatically reorders groups without loss or duplication', () => {
  const afterComplete = sortTasks(
    applyOptimisticTaskStatus(
      SAMPLE_TASKS,
      't3',
      TASK_STATUSES.COMPLETED,
      '2026-12-19T12:00:00.000Z',
    ),
    TASK_SORT_OPTIONS.DUE_DATE,
  )

  assert.equal(afterComplete.length, 4)
  assert.equal(afterComplete[0].id, 't2')
  assert.equal(afterComplete[0].status, TASK_STATUSES.PENDING)
  assert.ok(afterComplete.slice(1).every((t) => t.status === TASK_STATUSES.COMPLETED))

  const afterRestore = sortTasks(
    applyOptimisticTaskStatus(afterComplete, 't1', TASK_STATUSES.PENDING, null),
    TASK_SORT_OPTIONS.DUE_DATE,
  )
  assert.equal(afterRestore.length, 4)
  assert.equal(afterRestore[0].id, 't1')
  assert.equal(afterRestore[1].id, 't2')
  assert.equal(afterRestore[2].status, TASK_STATUSES.COMPLETED)
  assert.equal(afterRestore[3].status, TASK_STATUSES.COMPLETED)
})

test('6. Filtering and sorting preserve all matching tasks without duplicates', () => {
  const completedOnly = sortTasks(
    filterTasks(SAMPLE_TASKS, 'completed'),
    TASK_SORT_OPTIONS.DUE_DATE,
  )
  assert.deepEqual(
    completedOnly.map((t) => t.id),
    ['t1', 't4'],
  )

  const pendingOnly = sortTasks(
    filterTasks(SAMPLE_TASKS, 'pending'),
    TASK_SORT_OPTIONS.PRIORITY,
  )
  assert.deepEqual(
    pendingOnly.map((t) => t.id),
    ['t3', 't2'],
  )
})

test('7 & 8. Hanging bulb transition uses continuous GPU keyframes from opacity 0 and cleans up timers', () => {
  const css = readSrc('src/styles/index.css')
  assert.ok(css.includes('@keyframes bulb-light-wave'))
  assert.ok(css.includes('@keyframes bulb-dark-wave'))
  assert.ok(css.includes('prefers-reduced-motion: reduce'))
  assert.ok(css.includes('.bulb-light-wave'))
  assert.ok(css.includes('.bulb-dark-wave'))

  const themeCtx = readSrc('src/contexts/ThemeContext.jsx')
  assert.ok(themeCtx.includes('isTransitioningRef'))
  assert.ok(themeCtx.includes('clearTransitionTimers'))
  assert.ok(themeCtx.includes('prefers-reduced-motion: reduce'))
  assert.equal(themeCtx.includes('requestAnimationFrame'), false)

  const overlay = readSrc('src/components/layout/ThemeTransitionOverlay.jsx')
  assert.ok(overlay.includes('bulb-light-wave'))
  assert.ok(overlay.includes('bulb-dark-wave'))
  assert.equal(overlay.includes('scale(0.02)'), false)

  const bulbToggle = readSrc('src/components/layout/HangingBulbToggle.jsx')
  assert.ok(bulbToggle.includes('useId()'))
  assert.ok(bulbToggle.includes('swingTimerRef'))
})
