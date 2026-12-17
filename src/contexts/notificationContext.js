import { createContext } from 'react'
import { NOTIFICATION_TYPES } from '../services/errors/errorTypes.js'

export const NotificationContext = createContext(null)

/**
 * Pure helper that appends a toast while preventing duplicate active notifications
 * sharing the same dedupeKey or (type + message).
 */
export function addNotificationWithDedupe(list, notification, maxVisible = 4) {
  const dedupeKey =
    notification.dedupeKey || `${notification.type}:${notification.message}`

  if (list.some((item) => item.dedupeKey === dedupeKey)) {
    return list
  }

  const nextItem = {
    id:
      notification.id ||
      `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type: notification.type || NOTIFICATION_TYPES.INFO,
    title: notification.title || '',
    message: notification.message,
    refId: notification.refId || null,
    dedupeKey,
    durationMs: notification.durationMs ?? 5000,
  }

  return [nextItem, ...list].slice(0, maxVisible)
}
