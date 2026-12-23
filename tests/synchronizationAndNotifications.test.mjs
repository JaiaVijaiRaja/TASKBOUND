import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {
  OUTBOX_STATUSES,
  reconcileRecoveryOutcome,
  shouldAutoRetryOutbox,
} from '../src/features/progression/xpRecoveryService.js'
import { applyRealtimeTaskEvent } from '../src/services/taskRealtimeService.js'
import {
  evaluateDailyReminderNotification,
  evaluateDueAndUpcomingNotifications,
  getBrowserNotificationPermission,
  getPushCapabilityStatus,
  normalizeNotificationSettings,
} from '../src/services/browserNotificationService.js'

function readSrc(relPath) {
  return fs.readFileSync(path.resolve(relPath), 'utf8')
}

test('Issue A: reconcileRecoveryOutcome removes recovered, alreadyAwarded, and obsolete failed entries; retains network errors with retry cap', () => {
  const initial = [
    { completionEventId: 'ev-1', attemptCount: 0, status: OUTBOX_STATUSES.PENDING },
    { completionEventId: 'ev-2', attemptCount: 0, status: OUTBOX_STATUSES.PENDING },
    { completionEventId: 'ev-3', attemptCount: 0, status: OUTBOX_STATUSES.PENDING },
    { completionEventId: 'ev-4', attemptCount: 2, status: OUTBOX_STATUSES.FAILED },
  ]

  let list = reconcileRecoveryOutcome(initial, 'ev-1', { recovered: true, error: null })
  list = reconcileRecoveryOutcome(list, 'ev-2', { alreadyAwarded: true, error: null })
  list = reconcileRecoveryOutcome(list, 'ev-3', { recovered: false, alreadyAwarded: false, status: 'failed', error: null })
  list = reconcileRecoveryOutcome(list, 'ev-4', { recovered: false, error: 'Network timeout' })

  assert.equal(list.length, 1)
  assert.equal(list[0].completionEventId, 'ev-4')
  assert.equal(list[0].attemptCount, 3)
  assert.equal(list[0].lastError, 'Network timeout')
  assert.equal(shouldAutoRetryOutbox(list, 3), false)
  assert.equal(shouldAutoRetryOutbox([{ completionEventId: 'ev-5', attemptCount: 1 }], 3), true)

  const appContextSrc = readSrc('src/contexts/AppContext.jsx')
  assert.ok(appContextSrc.includes('recoverPendingXpRewardsRef.current?.(mergedOutbox)'))
})

test('Issue B: TaskFilters uses compact responsive spacing and touch targets without overflow hiding', () => {
  const filtersSrc = readSrc('src/features/tasks/TaskFilters.jsx')
  assert.ok(filtersSrc.includes('flex-wrap'))
  assert.ok(filtersSrc.includes('gap-1.5 sm:gap-2'))
  assert.ok(filtersSrc.includes('px-2.5'))
  assert.ok(filtersSrc.includes('min-h-11'))
  assert.ok(filtersSrc.includes('whitespace-nowrap'))
})

test('Feature C: applyRealtimeTaskEvent handles INSERT, UPDATE, DELETE, dedupe, stale guard, and user isolation', () => {
  const userId = 'user-1'
  const baseTasks = [
    {
      id: 't-1',
      title: 'Existing Task',
      status: 'pending',
      updatedAt: '2026-12-23T10:00:00.000Z',
    },
  ]

  // Cross-user event ignored
  const crossUser = applyRealtimeTaskEvent(
    baseTasks,
    {
      eventType: 'INSERT',
      new: { id: 't-evil', user_id: 'user-2', title: 'Other user', updated_at: '2026-12-23T10:05:00.000Z' },
    },
    userId,
  )
  assert.equal(crossUser.length, 1)

  // INSERT adds new task, duplicate INSERT does not duplicate
  const afterInsert = applyRealtimeTaskEvent(
    baseTasks,
    {
      eventType: 'INSERT',
      new: { id: 't-2', user_id: userId, title: 'Phone Task', status: 'pending', updated_at: '2026-12-23T10:05:00.000Z' },
    },
    userId,
  )
  assert.equal(afterInsert.length, 2)
  const afterDupInsert = applyRealtimeTaskEvent(
    afterInsert,
    {
      eventType: 'INSERT',
      new: { id: 't-2', user_id: userId, title: 'Phone Task', status: 'pending', updated_at: '2026-12-23T10:05:00.000Z' },
    },
    userId,
  )
  assert.equal(afterDupInsert.length, 2)

  // Stale UPDATE does not overwrite newer state
  const afterStale = applyRealtimeTaskEvent(
    afterInsert,
    {
      eventType: 'UPDATE',
      new: { id: 't-2', user_id: userId, title: 'Stale Title', updated_at: '2026-12-23T09:00:00.000Z' },
    },
    userId,
  )
  assert.equal(afterStale.find((t) => t.id === 't-2')?.title, 'Phone Task')

  // Newer UPDATE updates completion status
  const afterUpdate = applyRealtimeTaskEvent(
    afterInsert,
    {
      eventType: 'UPDATE',
      new: { id: 't-2', user_id: userId, title: 'Phone Task', status: 'completed', updated_at: '2026-12-23T10:06:00.000Z' },
    },
    userId,
  )
  assert.equal(afterUpdate.find((t) => t.id === 't-2')?.status, 'completed')

  // DELETE removes task
  const afterDelete = applyRealtimeTaskEvent(
    afterUpdate,
    { eventType: 'DELETE', old: { id: 't-2', user_id: userId } },
    userId,
  )
  assert.equal(afterDelete.length, 1)

  const appCtx = readSrc('src/contexts/AppContext.jsx')
  assert.ok(appCtx.includes('supabase.removeChannel(channel)'))
})

test('Feature D: Notification evaluation respects preferences, categories, timezones, and duplicate prevention', () => {
  assert.equal(getBrowserNotificationPermission(), 'unsupported')
  const cap = getPushCapabilityStatus()
  assert.equal(cap.vapidConfigured, false)
  assert.equal(cap.backgroundPushReady, false)

  // 2026-12-23T09:15:00Z in UTC -> todayIso 2026-12-23, clock 09:15
  const nowMs = Date.parse('2026-12-23T09:15:00.000Z')
  const tasks = [
    { id: 't1', title: 'Due Today', status: 'pending', dueDate: '2026-12-23', dueTime: '09:30' },
    { id: 't2', title: 'Completed Today', status: 'completed', dueDate: '2026-12-23', dueTime: '09:30' },
  ]

  // Disabled -> zero alerts
  assert.deepEqual(
    evaluateDueAndUpcomingNotifications({
      tasks,
      notificationSettings: { enabled: false },
      now: nowMs,
      timeZone: 'UTC',
      deliveredKeys: [],
    }),
    [],
  )

  const prefs = normalizeNotificationSettings({
    enabled: true,
    dueDateReminders: true,
    upcomingReminders: true,
    upcomingLeadMinutes: 30,
    dailyReminders: true,
    dailyReminderTime: '09:00',
  })

  const alerts = evaluateDueAndUpcomingNotifications({
    tasks,
    notificationSettings: prefs,
    now: nowMs,
    timeZone: 'UTC',
    deliveredKeys: [],
  })
  assert.equal(alerts.length, 2) // 1 due_date + 1 upcoming for t1; t2 completed ignored

  // Duplicate keys suppressed
  const deduped = evaluateDueAndUpcomingNotifications({
    tasks,
    notificationSettings: prefs,
    now: nowMs,
    timeZone: 'UTC',
    deliveredKeys: alerts.map((a) => a.key),
  })
  assert.equal(deduped.length, 0)

  const daily = evaluateDailyReminderNotification({
    tasks,
    notificationSettings: prefs,
    now: nowMs,
    timeZone: 'UTC',
    deliveredKeys: [],
  })
  assert.ok(daily && daily.category === 'daily')
  assert.equal(
    evaluateDailyReminderNotification({
      tasks,
      notificationSettings: prefs,
      now: nowMs,
      timeZone: 'UTC',
      deliveredKeys: [daily.key],
    }),
    null,
  )

  const swSrc = readSrc('public/sw.js')
  assert.ok(swSrc.includes("addEventListener('push'"))
  assert.ok(swSrc.includes("addEventListener('notificationclick'"))
})

test('Notification Fix: Asia/Kolkata 18:15 dueTime triggers Task Due Now at 18:16 and uses SW showNotification on Android Chrome', async () => {
  const { deliverForegroundNotification } = await import(
    '../src/services/browserNotificationService.js'
  )

  // 2026-12-23T12:46:00Z === 18:16 Asia/Kolkata
  const kolkata1816 = Date.parse('2026-12-23T12:46:00.000Z')
  const prefs = normalizeNotificationSettings({
    enabled: true,
    dueDateReminders: true,
    upcomingReminders: true,
    upcomingLeadMinutes: 30,
  })
  const tasks = [
    { id: 'k1', title: 'Evening Check', status: 'pending', dueDate: '2026-12-23', dueTime: '18:15' },
  ]

  // Simulate due_date already delivered earlier; due_time must still fire at 18:16
  const alerts = evaluateDueAndUpcomingNotifications({
    tasks,
    notificationSettings: prefs,
    now: kolkata1816,
    timeZone: 'Asia/Kolkata',
    deliveredKeys: ['due:k1:2026-12-23'],
  })
  assert.equal(alerts.length, 1)
  assert.equal(alerts[0].category, 'due_time')
  assert.equal(alerts[0].title, 'Task Due Now')

  // Simulate Android Chrome: Notification.permission === 'granted', new Notification() throws, SW showNotification succeeds
  const prevWindow = globalThis.window
  const prevNotification = globalThis.Notification
  const prevNavigator = globalThis.navigator
  let swShown = null
  try {
    globalThis.window = {}
    globalThis.Notification = class {
      static permission = 'granted'
      constructor() {
        throw new TypeError("Failed to construct 'Notification': Illegal constructor.")
      }
    }
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: {
        serviceWorker: {
          async getRegistration() {
            return {
              async showNotification(title, opts) {
                swShown = { title, opts }
              },
            }
          },
        },
      },
    })

    const delivered = await deliverForegroundNotification({
      title: alerts[0].title,
      body: alerts[0].body,
      tag: alerts[0].tag,
    })
    assert.equal(delivered, true)
    assert.equal(swShown?.title, 'Task Due Now')
    assert.equal(swShown?.opts?.tag, alerts[0].tag)
  } finally {
    globalThis.window = prevWindow
    globalThis.Notification = prevNotification
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: prevNavigator,
    })
  }
})
