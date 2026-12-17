import {
  ACCENT_OPTIONS,
  DATE_FORMAT_OPTIONS,
  FIRST_DAY_OPTIONS,
  THEME_OPTIONS,
  getDefaultSettings,
} from './settingsConstants.js'

/**
 * Temporary localStorage persistence adapter for Session 14 application preferences.
 * NOTE: Temporary development persistence; replace with Supabase user settings later.
 */
const SETTINGS_STORAGE_KEY = 'taskbound_settings_v1'

const VALID_THEMES = new Set(THEME_OPTIONS.map((o) => o.value))
const VALID_ACCENTS = new Set(ACCENT_OPTIONS.map((o) => o.value))
const VALID_DATE_FORMATS = new Set(DATE_FORMAT_OPTIONS.map((o) => o.value))
const VALID_FIRST_DAYS = new Set(FIRST_DAY_OPTIONS.map((o) => o.value))

export function loadSettingsState() {
  const defaults = getDefaultSettings()

  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { settings: defaults, error: null }
    }
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (!raw) {
      return { settings: defaults, error: null }
    }
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {
        settings: defaults,
        error: 'Stored settings were invalid and have been restored to defaults.',
      }
    }

    const rawNotifs =
      parsed.notifications && typeof parsed.notifications === 'object'
        ? parsed.notifications
        : {}

    return {
      settings: {
        theme: VALID_THEMES.has(parsed.theme) ? parsed.theme : defaults.theme,
        accent: VALID_ACCENTS.has(parsed.accent) ? parsed.accent : defaults.accent,
        sidebarCollapsed:
          typeof parsed.sidebarCollapsed === 'boolean'
            ? parsed.sidebarCollapsed
            : defaults.sidebarCollapsed,
        notifications: {
          taskReminders:
            typeof rawNotifs.taskReminders === 'boolean'
              ? rawNotifs.taskReminders
              : defaults.notifications.taskReminders,
          dailyProgressReminders:
            typeof rawNotifs.dailyProgressReminders === 'boolean'
              ? rawNotifs.dailyProgressReminders
              : defaults.notifications.dailyProgressReminders,
          petEvolutionAlerts:
            typeof rawNotifs.petEvolutionAlerts === 'boolean'
              ? rawNotifs.petEvolutionAlerts
              : defaults.notifications.petEvolutionAlerts,
          streakMilestoneAlerts:
            typeof rawNotifs.streakMilestoneAlerts === 'boolean'
              ? rawNotifs.streakMilestoneAlerts
              : defaults.notifications.streakMilestoneAlerts,
        },
        timeZone:
          typeof parsed.timeZone === 'string' && parsed.timeZone
            ? parsed.timeZone
            : defaults.timeZone,
        dateFormat: VALID_DATE_FORMATS.has(parsed.dateFormat)
          ? parsed.dateFormat
          : defaults.dateFormat,
        firstDayOfWeek: VALID_FIRST_DAYS.has(parsed.firstDayOfWeek)
          ? parsed.firstDayOfWeek
          : defaults.firstDayOfWeek,
      },
      error: null,
    }
  } catch {
    return {
      settings: defaults,
      error: 'Unable to read locally saved preferences.',
    }
  }
}

export function saveSettingsState(settings) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { ok: false, error: 'Local storage is unavailable.' }
    }
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings))
    return { ok: true, error: null }
  } catch {
    return { ok: false, error: 'Unable to save preferences locally.' }
  }
}
