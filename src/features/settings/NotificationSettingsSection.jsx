import { useState } from 'react'
import { AlertCircle, Bell, BellOff, CheckCircle2, Info } from 'lucide-react'
import { Badge } from '../../components/ui/Badge.jsx'
import { Checkbox } from '../../components/ui/Checkbox.jsx'
import { SecondaryButton } from '../../components/ui/SecondaryButton.jsx'
import {
  getBrowserNotificationPermission,
  getPushCapabilityStatus,
  normalizeNotificationSettings,
  requestBrowserNotificationPermission,
  subscribeBrowserToWebPush,
} from '../../services/browserNotificationService.js'
import { supabaseDataService } from '../../services/supabaseDataService.js'
import { useAuth } from '../../hooks/useAuth.js'
import { SettingsSection } from './SettingsSection.jsx'

const LEAD_TIME_OPTIONS = [
  { value: 15, label: '15 minutes before' },
  { value: 30, label: '30 minutes before' },
  { value: 60, label: '1 hour before' },
]

/**
 * Browser Notification Preferences & Permission Management inside Settings.
 */
export function NotificationSettingsSection({ settings, onUpdateSettings }) {
  const { user } = useAuth()
  const prefs = normalizeNotificationSettings(settings?.notifications)
  const [permission, setPermission] = useState(getBrowserNotificationPermission)
  const [pushMessage, setPushMessage] = useState('')
  const pushCapability = getPushCapabilityStatus()

  const updatePrefs = (patch) => {
    onUpdateSettings({
      notifications: {
        ...(settings?.notifications ?? {}),
        ...prefs,
        ...patch,
      },
    })
  }

  const handleEnableToggle = async () => {
    if (prefs.enabled) {
      updatePrefs({ enabled: false })
      setPushMessage('')
      return
    }

    const nextPermission = await requestBrowserNotificationPermission()
    setPermission(nextPermission)

    if (nextPermission === 'denied' || nextPermission === 'unsupported') {
      updatePrefs({ enabled: false })
      return
    }

    updatePrefs({ enabled: true })

    if (pushCapability.backgroundPushReady && user?.id) {
      const subRes = await subscribeBrowserToWebPush()
      if (subRes.ok && subRes.subscription) {
        await supabaseDataService.savePushSubscription(user.id, subRes.subscription)
        setPushMessage('Background Web Push subscription saved.')
      } else if (subRes.reason) {
        setPushMessage(subRes.reason)
      }
    }
  }

  const permissionBadge =
    permission === 'granted' ? (
      <Badge variant="success">
        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
        <span>Permission Granted</span>
      </Badge>
    ) : permission === 'denied' ? (
      <Badge variant="error">
        <BellOff className="h-3 w-3" aria-hidden="true" />
        <span>Blocked in Browser</span>
      </Badge>
    ) : permission === 'unsupported' ? (
      <Badge variant="neutral">Unsupported</Badge>
    ) : (
      <Badge variant="warning">Not Requested</Badge>
    )

  return (
    <SettingsSection
      title="Notifications"
      description="Configure browser reminders for due dates, upcoming tasks, daily check-ins, and companion milestones."
    >
      <div className="space-y-4">
        <div className="flex flex-col gap-3 rounded-lg border border-border-subtle bg-bg-secondary/60 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium text-text-primary">
                Browser Notifications
              </span>
              {permissionBadge}
            </div>
            <p className="text-xs text-text-muted">
              {permission === 'denied'
                ? 'Notifications are blocked by your browser. Open Chrome Site Settings (lock/tune icon in address bar → Site settings → Notifications → Allow).'
                : 'Receive reminders while TASKBOUND is open. Permission is only requested when you enable notifications.'}
            </p>
          </div>

          <SecondaryButton
            size="sm"
            leftIcon={prefs.enabled ? BellOff : Bell}
            disabled={permission === 'unsupported'}
            onClick={handleEnableToggle}
            className="min-h-10 shrink-0 sm:min-h-8"
          >
            {prefs.enabled ? 'Disable' : 'Enable Notifications'}
          </SecondaryButton>
        </div>

        {permission === 'denied' && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-error/30 bg-error/10 px-3.5 py-2.5 text-xs text-error"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Browser notification permission is denied. Enable Notifications for
              this site in Chrome Settings, then click Enable Notifications again.
            </span>
          </div>
        )}

        <div className="space-y-3 rounded-lg border border-border-subtle bg-bg-secondary/40 p-4">
          <Checkbox
            label="Task due-date reminders (tasks due today)"
            checked={prefs.dueDateReminders}
            disabled={!prefs.enabled}
            onChange={(e) => updatePrefs({ dueDateReminders: e.target.checked })}
          />

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <Checkbox
              label="Upcoming task reminders (timed tasks)"
              checked={prefs.upcomingReminders}
              disabled={!prefs.enabled}
              onChange={(e) => updatePrefs({ upcomingReminders: e.target.checked })}
            />
            <select
              aria-label="Upcoming reminder lead time"
              disabled={!prefs.enabled || !prefs.upcomingReminders}
              value={prefs.upcomingLeadMinutes}
              onChange={(e) =>
                updatePrefs({ upcomingLeadMinutes: Number(e.target.value) })
              }
              className="h-9 rounded-lg border border-border-subtle bg-bg-card px-2.5 text-xs text-text-primary disabled:opacity-50"
            >
              {LEAD_TIME_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <Checkbox
              label="Daily productivity reminder"
              checked={prefs.dailyReminders}
              disabled={!prefs.enabled}
              onChange={(e) => updatePrefs({ dailyReminders: e.target.checked })}
            />
            <input
              type="time"
              aria-label="Daily reminder time"
              disabled={!prefs.enabled || !prefs.dailyReminders}
              value={prefs.dailyReminderTime}
              onChange={(e) => updatePrefs({ dailyReminderTime: e.target.value })}
              className="h-9 rounded-lg border border-border-subtle bg-bg-card px-2.5 text-xs text-text-primary disabled:opacity-50"
            />
          </div>

          <Checkbox
            label="Streak milestones, pet unlocks & evolution alerts"
            checked={prefs.milestoneReminders}
            disabled={!prefs.enabled}
            onChange={(e) => updatePrefs({ milestoneReminders: e.target.checked })}
          />
        </div>

        <div className="flex items-start gap-2 rounded-lg border border-border-subtle bg-bg-secondary/30 px-3.5 py-2.5 text-[11px] text-text-muted">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-primary-soft" aria-hidden="true" />
          <span>
            {pushCapability.backgroundPushReady
              ? pushMessage || 'Foreground notifications and Web Push subscription are supported.'
              : 'Foreground browser notifications work while TASKBOUND is open. Background Web Push when closed requires VITE_VAPID_PUBLIC_KEY and a server push scheduler.'}
          </span>
        </div>
      </div>
    </SettingsSection>
  )
}
