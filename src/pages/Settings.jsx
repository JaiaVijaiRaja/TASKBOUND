import { AlertCircle } from 'lucide-react'
import { AccountActions } from '../features/settings/AccountActions.jsx'
import { PreferenceSelector } from '../features/settings/PreferenceSelector.jsx'
import { PreferenceToggle } from '../features/settings/PreferenceToggle.jsx'
import { SettingsSection } from '../features/settings/SettingsSection.jsx'
import {
  ACCENT_OPTIONS,
  DATE_FORMAT_OPTIONS,
  FIRST_DAY_OPTIONS,
  THEME_OPTIONS,
  TIMEZONE_OPTIONS,
} from '../features/settings/settingsConstants.js'
import { useApp } from '../hooks/useApp.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { useTheme } from '../hooks/useTheme.js'

/**
 * Application Settings page organizing Appearance, Notifications, General Preferences, and Account.
 */
export function Settings() {
  useDocumentTitle('Settings')
  const { profile, settings, settingsError, updateSettings } = useApp()
  const { theme, setTheme } = useTheme()

  const handleNotificationToggle = (key) => (nextValue) => {
    updateSettings({
      notifications: {
        [key]: nextValue,
      },
    })
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1.5 border-b border-border-subtle pb-6">
        <h2 className="type-page-heading">Settings</h2>
        <p className="type-body">
          Customize your workspace preferences. Changes are saved locally in this
          browser.
        </p>
      </div>

      {settingsError && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-lg border border-error/30 bg-error/10 px-4 py-3 text-xs text-error"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{settingsError}</span>
        </div>
      )}

      <SettingsSection
        title="Appearance"
        description="Theme and accent preferences for your main TASKBOUND workspace."
      >
        <PreferenceSelector
          label="Theme"
          description="Applies to My Tasks, Statistics, Settings, and Profile."
          value={theme}
          options={THEME_OPTIONS}
          onChange={setTheme}
        />
        <PreferenceSelector
          label="Accent Preference"
          description="Preferred highlight tone for personal workspace customization."
          value={settings.accent}
          options={ACCENT_OPTIONS}
          onChange={(accent) => updateSettings({ accent })}
        />
      </SettingsSection>

      <SettingsSection
        title="Notifications"
        description="Local UI notification preferences (browser push notifications are not active yet)."
      >
        <PreferenceToggle
          label="Task Reminders"
          description="Show reminder preferences for upcoming due tasks."
          checked={settings.notifications.taskReminders}
          onChange={handleNotificationToggle('taskReminders')}
        />
        <PreferenceToggle
          label="Daily Progress Reminders"
          description="Show daily completion summary prompts."
          checked={settings.notifications.dailyProgressReminders}
          onChange={handleNotificationToggle('dailyProgressReminders')}
        />
        <PreferenceToggle
          label="Pet Evolution Notifications"
          description="Display celebratory modal alerts when a companion evolves."
          checked={settings.notifications.petEvolutionAlerts}
          onChange={handleNotificationToggle('petEvolutionAlerts')}
        />
        <PreferenceToggle
          label="Streak Milestone Notifications"
          description="Display reward alerts when reaching streak milestones."
          checked={settings.notifications.streakMilestoneAlerts}
          onChange={handleNotificationToggle('streakMilestoneAlerts')}
        />
      </SettingsSection>

      <SettingsSection
        title="General Preferences"
        description="Regional calendar and date display settings."
      >
        <PreferenceSelector
          label="Timezone"
          description="Used as your preferred display timezone."
          value={settings.timeZone}
          options={TIMEZONE_OPTIONS}
          onChange={(timeZone) => updateSettings({ timeZone })}
        />
        <PreferenceSelector
          label="Date Format"
          description="Preferred calendar date format."
          value={settings.dateFormat}
          options={DATE_FORMAT_OPTIONS}
          onChange={(dateFormat) => updateSettings({ dateFormat })}
        />
        <PreferenceSelector
          label="First Day of the Week"
          description="Preferred starting day for weekly calendar views."
          value={settings.firstDayOfWeek}
          options={FIRST_DAY_OPTIONS}
          onChange={(firstDayOfWeek) => updateSettings({ firstDayOfWeek })}
        />
      </SettingsSection>

      <SettingsSection
        title="Account"
        description="Manage session actions and future Supabase account options."
      >
        <AccountActions profile={profile} />
      </SettingsSection>
    </div>
  )
}
