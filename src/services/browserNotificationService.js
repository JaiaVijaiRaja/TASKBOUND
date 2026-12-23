import { TASK_STATUSES } from '../features/tasks/taskConstants.js'
import { toCalendarDateInTimeZone } from '../features/streaks/streakDateUtils.js'

const DELIVERED_KEYS_STORAGE = 'taskbound_notified_keys_v1'
const MAX_STORED_KEYS = 200

export const DEFAULT_NOTIFICATION_PREFS = Object.freeze({
  enabled: false,
  dueDateReminders: true,
  upcomingReminders: true,
  upcomingLeadMinutes: 30,
  dailyReminders: false,
  dailyReminderTime: '09:00',
  milestoneReminders: true,
})

export function normalizeNotificationSettings(raw) {
  const source = raw && typeof raw === 'object' ? raw : {}
  const lead = Number(source.upcomingLeadMinutes)
  return {
    enabled: Boolean(source.enabled),
    dueDateReminders:
      source.dueDateReminders ?? source.taskReminders ?? DEFAULT_NOTIFICATION_PREFS.dueDateReminders,
    upcomingReminders:
      source.upcomingReminders ?? source.taskReminders ?? DEFAULT_NOTIFICATION_PREFS.upcomingReminders,
    upcomingLeadMinutes: [15, 30, 60].includes(lead)
      ? lead
      : DEFAULT_NOTIFICATION_PREFS.upcomingLeadMinutes,
    dailyReminders:
      source.dailyReminders ??
      source.dailyProgressReminders ??
      DEFAULT_NOTIFICATION_PREFS.dailyReminders,
    dailyReminderTime:
      typeof source.dailyReminderTime === 'string' && /^\d{2}:\d{2}$/.test(source.dailyReminderTime)
        ? source.dailyReminderTime
        : DEFAULT_NOTIFICATION_PREFS.dailyReminderTime,
    milestoneReminders:
      source.milestoneReminders ??
      (source.petEvolutionAlerts !== false && source.streakMilestoneAlerts !== false),
  }
}

export function getBrowserNotificationPermission() {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') {
    return 'unsupported'
  }
  return Notification.permission
}

/**
 * Requests browser Notification permission ONLY when called from an explicit user action.
 */
export async function requestBrowserNotificationPermission() {
  const current = getBrowserNotificationPermission()
  if (current === 'unsupported' || current === 'granted' || current === 'denied') {
    return current
  }
  try {
    return await Notification.requestPermission()
  } catch {
    return getBrowserNotificationPermission()
  }
}

export function getPushCapabilityStatus() {
  const hasSw =
    typeof navigator !== 'undefined' && 'serviceWorker' in navigator
  const hasPushManager =
    typeof window !== 'undefined' && 'PushManager' in window
  const vapidPublicKey =
    typeof import.meta !== 'undefined' && import.meta.env?.VITE_VAPID_PUBLIC_KEY
      ? import.meta.env.VITE_VAPID_PUBLIC_KEY.trim()
      : ''

  return {
    serviceWorkerSupported: hasSw,
    pushManagerSupported: hasPushManager,
    vapidConfigured: Boolean(vapidPublicKey),
    vapidPublicKey,
    backgroundPushReady: Boolean(hasSw && hasPushManager && vapidPublicKey),
  }
}

export function loadDeliveredNotificationKeys() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return []
    const raw = window.localStorage.getItem(DELIVERED_KEYS_STORAGE)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveDeliveredNotificationKeys(keys = []) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return
    const trimmed = keys.slice(-MAX_STORED_KEYS)
    window.localStorage.setItem(DELIVERED_KEYS_STORAGE, JSON.stringify(trimmed))
  } catch {
    // Ignore storage errors
  }
}

function getLocalClockHHMM(nowMs, timeZone) {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: timeZone || undefined,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(new Date(nowMs))
    const hour = parts.find((p) => p.type === 'hour')?.value ?? '00'
    const minute = parts.find((p) => p.type === 'minute')?.value ?? '00'
    return `${hour}:${minute}`
  } catch {
    const d = new Date(nowMs)
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
  }
}

function toMinutesOfDay(hhmm) {
  if (!hhmm || !/^\d{2}:\d{2}$/.test(hhmm)) return null
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

/**
 * Evaluates due-date and upcoming timed task reminders without duplicating
 * already-delivered keys.
 */
export function evaluateDueAndUpcomingNotifications({
  tasks = [],
  notificationSettings,
  now = Date.now(),
  timeZone,
  deliveredKeys = [],
}) {
  const prefs = normalizeNotificationSettings(notificationSettings)
  if (!prefs.enabled) return []

  const todayIso = toCalendarDateInTimeZone(now, timeZone)
  const nowHHMM = getLocalClockHHMM(now, timeZone)
  const nowMinutes = toMinutesOfDay(nowHHMM)
  const deliveredSet = new Set(deliveredKeys)
  const notifications = []

  for (const task of Array.isArray(tasks) ? tasks : []) {
    if (!task || task.status === TASK_STATUSES.COMPLETED || !task.dueDate) continue

    if (prefs.dueDateReminders && task.dueDate === todayIso) {
      const dueKey = `due:${task.id}:${todayIso}`
      if (!deliveredSet.has(dueKey)) {
        notifications.push({
          key: dueKey,
          category: 'due_date',
          title: 'Task Due Today',
          body: task.dueTime
            ? `"${task.title}" is due today at ${task.dueTime}.`
            : `"${task.title}" is due today.`,
          tag: dueKey,
        })
      }
    }

    if (
      prefs.dueDateReminders &&
      task.dueDate === todayIso &&
      task.dueTime &&
      nowMinutes !== null
    ) {
      const dueMinutes = toMinutesOfDay(task.dueTime)
      if (dueMinutes !== null && nowMinutes >= dueMinutes && nowMinutes - dueMinutes <= 5) {
        const dueTimeKey = `due-time:${task.id}:${todayIso}:${task.dueTime}`
        if (!deliveredSet.has(dueTimeKey)) {
          notifications.push({
            key: dueTimeKey,
            category: 'due_time',
            title: 'Task Due Now',
            body: `"${task.title}" was due at ${task.dueTime}.`,
            tag: dueTimeKey,
          })
        }
      }
    }

    if (
      prefs.upcomingReminders &&
      task.dueDate === todayIso &&
      task.dueTime &&
      nowMinutes !== null
    ) {
      const dueMinutes = toMinutesOfDay(task.dueTime)
      if (dueMinutes !== null) {
        const diff = dueMinutes - nowMinutes
        if (diff > 0 && diff <= prefs.upcomingLeadMinutes) {
          const upcomingKey = `upcoming:${task.id}:${todayIso}:${task.dueTime}:${prefs.upcomingLeadMinutes}`
          if (!deliveredSet.has(upcomingKey)) {
            notifications.push({
              key: upcomingKey,
              category: 'upcoming',
              title: 'Upcoming Task Reminder',
              body: `"${task.title}" is due in ${diff} minute${diff === 1 ? '' : 's'}.`,
              tag: upcomingKey,
            })
          }
        }
      }
    }
  }

  return notifications
}

/**
 * Evaluates whether the daily productivity reminder should fire for today's date.
 */
export function evaluateDailyReminderNotification({
  tasks = [],
  notificationSettings,
  now = Date.now(),
  timeZone,
  deliveredKeys = [],
}) {
  const prefs = normalizeNotificationSettings(notificationSettings)
  if (!prefs.enabled || !prefs.dailyReminders) return null

  const todayIso = toCalendarDateInTimeZone(now, timeZone)
  const dailyKey = `daily:${todayIso}:${prefs.dailyReminderTime}`
  if (new Set(deliveredKeys).has(dailyKey)) return null

  const nowMinutes = toMinutesOfDay(getLocalClockHHMM(now, timeZone))
  const targetMinutes = toMinutesOfDay(prefs.dailyReminderTime)
  if (nowMinutes === null || targetMinutes === null || nowMinutes < targetMinutes) {
    return null
  }

  const pendingCount = (Array.isArray(tasks) ? tasks : []).filter(
    (t) => t?.status !== TASK_STATUSES.COMPLETED,
  ).length

  return {
    key: dailyKey,
    category: 'daily',
    title: 'Daily TASKBOUND Check-In',
    body:
      pendingCount > 0
        ? `You have ${pendingCount} pending task${pendingCount === 1 ? '' : 's'} waiting today.`
        : 'All caught up! Add a quest to keep your momentum going.',
    tag: dailyKey,
  }
}

export async function deliverForegroundNotification({ title, body, tag }) {
  if (getBrowserNotificationPermission() !== 'granted') return false

  // Android Chrome rejects `new Notification(...)` and requires ServiceWorkerRegistration.showNotification()
  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    try {
      const existingReg = await navigator.serviceWorker.getRegistration('/sw.js')
      const registration = existingReg || (await registerNotificationServiceWorker())
      if (registration && typeof registration.showNotification === 'function') {
        await registration.showNotification(title, {
          body,
          tag,
          icon: '/favicon.ico',
          badge: '/favicon.ico',
        })
        return true
      }
    } catch {
      // Fall back to Window Notification constructor if SW registration is unavailable
    }
  }

  try {
    new Notification(title, {
      body,
      tag,
      icon: '/favicon.ico',
    })
    return true
  } catch {
    return false
  }
}

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = window.atob(base64)
  const outputArray = new Uint8Array(rawData.length)
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i)
  }
  return outputArray
}

export async function registerNotificationServiceWorker() {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return null
  }
  try {
    return await navigator.serviceWorker.register('/sw.js')
  } catch {
    return null
  }
}

export async function subscribeBrowserToWebPush() {
  const capability = getPushCapabilityStatus()
  if (!capability.backgroundPushReady) {
    return {
      ok: false,
      configured: false,
      subscription: null,
      reason: 'VAPID public key is not configured.',
    }
  }
  const registration = await registerNotificationServiceWorker()
  if (!registration?.pushManager) {
    return {
      ok: false,
      configured: true,
      subscription: null,
      reason: 'Service Worker push manager is unavailable.',
    }
  }
  try {
    const existing = await registration.pushManager.getSubscription()
    if (existing) {
      return { ok: true, configured: true, subscription: existing, reason: '' }
    }
    const created = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(capability.vapidPublicKey),
    })
    return { ok: true, configured: true, subscription: created, reason: '' }
  } catch (err) {
    return {
      ok: false,
      configured: true,
      subscription: null,
      reason: err?.message || 'Unable to subscribe to Web Push.',
    }
  }
}
