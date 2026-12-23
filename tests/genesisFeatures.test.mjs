import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { PET_CATALOGUE } from '../src/features/pets/petCatalogue.js'
import {
  getBulkSelectionStats,
  runBulkTaskOperation,
  selectAllVisibleTasks,
  toggleTaskSelection,
} from '../src/features/tasks/bulkTaskUtils.js'
import { TASK_SORT_OPTIONS, TASK_STATUSES } from '../src/features/tasks/taskConstants.js'
import { isTaskDueToday, isTaskOverdue, sortTasks } from '../src/features/tasks/taskUtils.js'
import { validateTaskForm } from '../src/features/tasks/taskValidation.js'

function readSrc(relPath) {
  return fs.readFileSync(path.resolve(relPath), 'utf8')
}

test('Priority 1: Task creation and editing allow empty dueDate without false overdue or due-today flags', () => {
  const errors = validateTaskForm({
    title: 'Ongoing reference task',
    description: 'No fixed deadline',
    dueDate: '',
    dueTime: '',
    priority: 'Medium',
  })
  assert.deepEqual(errors, {})

  const undatedTask = {
    id: 't-undated',
    title: 'Ongoing reference task',
    status: TASK_STATUSES.PENDING,
    dueDate: '',
    dueTime: '',
    priority: 'Medium',
    createdAt: '2026-12-20T10:00:00.000Z',
  }
  assert.equal(isTaskOverdue(undatedTask, '2026-12-20'), false)
  assert.equal(isTaskDueToday(undatedTask, '2026-12-20'), false)

  const datedTask = {
    id: 't-dated',
    title: 'Dated task',
    status: TASK_STATUSES.PENDING,
    dueDate: '2026-12-25',
    dueTime: '',
    priority: 'Low',
    createdAt: '2026-12-20T09:00:00.000Z',
  }
  const sorted = sortTasks([undatedTask, datedTask], TASK_SORT_OPTIONS.DUE_DATE)
  assert.deepEqual(
    sorted.map((t) => t.id),
    ['t-dated', 't-undated'],
  )
})

test('Priority 2: Bulk selection toggles, scopes Select All to visible tasks, and tracks pending vs completed', () => {
  let selected = []
  selected = toggleTaskSelection(selected, 't1')
  selected = toggleTaskSelection(selected, 't2')
  assert.deepEqual(selected, ['t1', 't2'])
  selected = toggleTaskSelection(selected, 't1')
  assert.deepEqual(selected, ['t2'])

  const allTasks = [
    { id: 't1', status: TASK_STATUSES.PENDING },
    { id: 't2', status: TASK_STATUSES.COMPLETED },
    { id: 't3', status: TASK_STATUSES.PENDING },
  ]
  const visibleTasks = [allTasks[0], allTasks[2]] // e.g. Pending filter active

  const visibleIds = selectAllVisibleTasks(visibleTasks)
  assert.deepEqual(visibleIds, ['t1', 't3'])

  const stats = getBulkSelectionStats(['t1', 't2'], allTasks, visibleTasks)
  assert.equal(stats.selectedCount, 2)
  assert.equal(stats.allVisibleSelected, false)
  assert.deepEqual(stats.pendingSelectedIds, ['t1'])
  assert.deepEqual(stats.completedSelectedIds, ['t2'])

  const allVisibleStats = getBulkSelectionStats(visibleIds, allTasks, visibleTasks)
  assert.equal(allVisibleStats.allVisibleSelected, true)
})

test('Priority 2: runBulkTaskOperation runs sequentially and reports partial failures cleanly', async () => {
  const order = []
  const result = await runBulkTaskOperation(['a', 'b', 'c'], async (id) => {
    order.push(id)
    if (id === 'b') return { error: 'Network error on b' }
    if (id === 'c') throw new Error('Unexpected failure on c')
    return { error: null }
  })

  assert.deepEqual(order, ['a', 'b', 'c'])
  assert.deepEqual(result.succeededIds, ['a'])
  assert.deepEqual(result.failedIds, ['b', 'c'])
  assert.equal(result.errors.length, 2)
})

test('Priority 3 & 4: TaskSummary uses balanced 2x2 mobile grid and AboutSection displays JAIA VIJAI RAJA PE', () => {
  const summarySrc = readSrc('src/features/tasks/TaskSummary.jsx')
  assert.ok(summarySrc.includes('grid-cols-2'))
  assert.ok(summarySrc.includes('sm:grid-cols-4'))
  assert.ok(summarySrc.includes('min-w-0'))

  const aboutSrc = readSrc('src/features/settings/AboutSection.jsx')
  assert.ok(aboutSrc.includes('JAIA VIJAI RAJA PE'))
})

test('Priority 5: All 10 catalogue species have valid SVG assets on disk and PetArtwork provides error fallback', () => {
  for (const species of PET_CATALOGUE) {
    const assetPath = path.resolve(`public/pets/${species.id}/baby/artwork.svg`)
    assert.equal(fs.existsSync(assetPath), true, `Missing artwork at ${assetPath}`)
  }

  const petArtworkSrc = readSrc('src/features/pets/PetArtwork.jsx')
  assert.ok(petArtworkSrc.includes('onError'))
  assert.ok(petArtworkSrc.includes('decoding="async"'))
  assert.ok(petArtworkSrc.includes('PawPrint'))
})

test('Priority 6: ResetPasswordPage applies black-and-gold theme on isMobile || isTablet while preserving security', () => {
  const resetSrc = readSrc('src/pages/auth/ResetPasswordPage.jsx')
  assert.ok(resetSrc.includes('useResponsiveExperience'))
  assert.ok(resetSrc.includes('if (isMobile || isTablet)'))
  assert.ok(resetSrc.includes('<MobileAuthLayout'))
  assert.ok(resetSrc.includes('<AuthLayout'))
  assert.ok(resetSrc.includes('evaluateRecoveryAccess'))
  assert.ok(resetSrc.includes('isRecoveryVerified: isRecoverySession'))
})

test('Project Finale: BulkActionsToolbar preserves 3-column mobile row with h-auto content containment and handles 1-18+ selections', () => {
  const toolbarSrc = readSrc('src/features/tasks/BulkActionsToolbar.jsx')
  const secondaryBtnSrc = readSrc('src/components/ui/SecondaryButton.jsx')
  assert.ok(toolbarSrc.includes('grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap'))
  assert.ok(toolbarSrc.includes('h-auto min-h-[54px] w-full min-w-0 flex-col'))
  assert.ok(toolbarSrc.includes('break-words'))
  assert.ok(toolbarSrc.includes('tabular-nums'))
  assert.ok(toolbarSrc.includes('Mark Completed'))
  assert.ok(toolbarSrc.includes('Mark Pending'))
  assert.ok(toolbarSrc.includes('Delete'))
  assert.ok(secondaryBtnSrc.includes('shrink-0'))
  assert.ok(secondaryBtnSrc.includes('<span className="min-w-0">{children}</span>'))

  // Verify selection stats accuracy for 1, 7, 10, and 18 tasks
  const tasks = Array.from({ length: 18 }, (_, index) => ({
    id: `task-${index + 1}`,
    status: index % 2 === 0 ? TASK_STATUSES.PENDING : TASK_STATUSES.COMPLETED,
  }))
  for (const count of [1, 7, 10, 18]) {
    const selectedIds = tasks.slice(0, count).map((t) => t.id)
    const stats = getBulkSelectionStats(selectedIds, tasks, tasks)
    assert.equal(stats.selectedCount, count)
    assert.equal(stats.pendingSelectedIds.length + stats.completedSelectedIds.length, count)
    assert.equal(stats.allVisibleSelected, count === 18)
  }
})
