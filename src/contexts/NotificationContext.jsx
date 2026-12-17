import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ToastViewport } from '../components/ui/ToastViewport.jsx'
import { NOTIFICATION_TYPES } from '../services/errors/errorTypes.js'
import {
  addNotificationWithDedupe,
  NotificationContext,
} from './notificationContext.js'

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([])
  const timersRef = useRef(new Map())

  const dismiss = useCallback((id) => {
    const timer = timersRef.current.get(id)
    if (timer) {
      clearTimeout(timer)
      timersRef.current.delete(id)
    }
    setNotifications((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const notify = useCallback(
    (payload) => {
      if (!payload?.message) return null
      const id =
        payload.id ||
        `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
      const durationMs = payload.durationMs ?? 5000

      setNotifications((prev) =>
        addNotificationWithDedupe(prev, { ...payload, id, durationMs }),
      )

      if (durationMs > 0 && typeof window !== 'undefined') {
        const timer = window.setTimeout(() => {
          dismiss(id)
        }, durationMs)
        timersRef.current.set(id, timer)
      }
      return id
    },
    [dismiss],
  )

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      for (const timer of timers.values()) {
        clearTimeout(timer)
      }
      timers.clear()
    }
  }, [])

  const notifySuccess = useCallback(
    (message, opts = {}) =>
      notify({ type: NOTIFICATION_TYPES.SUCCESS, message, ...opts }),
    [notify],
  )

  const notifyError = useCallback(
    (message, opts = {}) =>
      notify({
        type: NOTIFICATION_TYPES.ERROR,
        message,
        durationMs: 6500,
        ...opts,
      }),
    [notify],
  )

  const notifyWarning = useCallback(
    (message, opts = {}) =>
      notify({ type: NOTIFICATION_TYPES.WARNING, message, ...opts }),
    [notify],
  )

  const notifyInfo = useCallback(
    (message, opts = {}) =>
      notify({ type: NOTIFICATION_TYPES.INFO, message, ...opts }),
    [notify],
  )

  const value = useMemo(
    () => ({
      notifications,
      notify,
      notifySuccess,
      notifyError,
      notifyWarning,
      notifyInfo,
      dismiss,
    }),
    [
      notifications,
      notify,
      notifySuccess,
      notifyError,
      notifyWarning,
      notifyInfo,
      dismiss,
    ],
  )

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <ToastViewport notifications={notifications} onDismiss={dismiss} />
    </NotificationContext.Provider>
  )
}
