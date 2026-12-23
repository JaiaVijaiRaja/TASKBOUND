import { AlertCircle } from 'lucide-react'
import { AboutSection } from '../features/settings/AboutSection.jsx'
import { AccountActions } from '../features/settings/AccountActions.jsx'
import { DangerZoneSection } from '../features/settings/DangerZoneSection.jsx'
import { NotificationSettingsSection } from '../features/settings/NotificationSettingsSection.jsx'
import { PreferenceSelector } from '../features/settings/PreferenceSelector.jsx'
import { SettingsSection } from '../features/settings/SettingsSection.jsx'
import {
  DATE_FORMAT_OPTIONS,
  FIRST_DAY_OPTIONS,
  TIMEZONE_OPTIONS,
} from '../features/settings/settingsConstants.js'
import { useApp } from '../hooks/useApp.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

/**
 * Application Settings page organizing About TASKBOUND, General Preferences, and Account.
 */
export function Settings() {
  useDocumentTitle('Settings')
  const { profile, settings, settingsError, updateSettings } = useApp()

  return (
    <div className="space-y-6">
      <div className="space-y-1.5 border-b border-border-subtle pb-6">
        <h2 className="type-page-heading">Settings</h2>
        <p className="type-body">
          View application information, configure regional preferences, and manage
          your account.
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

      <AboutSection />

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

      <NotificationSettingsSection
        settings={settings}
        onUpdateSettings={updateSettings}
      />

      <SettingsSection
        title="Account"
        description="Manage session actions and profile details."
      >
        <AccountActions profile={profile} />
      </SettingsSection>

      <DangerZoneSection />
    </div>
  )
}
