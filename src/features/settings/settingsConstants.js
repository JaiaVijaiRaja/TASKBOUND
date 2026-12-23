import { getUserTimeZone } from '../streaks/streakDateUtils.js'

export const THEMES = {
  LIGHT: 'light',
  DARK: 'dark',
}

export const THEME_OPTIONS = [
  { value: THEMES.LIGHT, label: 'Light ☀️' },
  { value: THEMES.DARK, label: 'Dark 🌙' },
]

export const ACCENT_OPTIONS = [
  { value: 'electric-blue', label: 'Electric Blue (Default)' },
  { value: 'violet', label: 'Violet' },
]

export const TIMEZONE_OPTIONS = [
  { value: 'America/New_York', label: 'Eastern Time (America/New_York)' },
  { value: 'America/Chicago', label: 'Central Time (America/Chicago)' },
  { value: 'America/Los_Angeles', label: 'Pacific Time (America/Los_Angeles)' },
  { value: 'Europe/London', label: 'London (Europe/London)' },
  { value: 'Europe/Berlin', label: 'Central Europe (Europe/Berlin)' },
  { value: 'Asia/Kolkata', label: 'India Standard Time (Asia/Kolkata)' },
  { value: 'Asia/Tokyo', label: 'Japan Standard Time (Asia/Tokyo)' },
  { value: 'UTC', label: 'UTC' },
]

export const DATE_FORMAT_OPTIONS = [
  { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY (e.g. 12/16/2026)' },
  { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY (e.g. 16/12/2026)' },
  { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD (ISO 2026-12-16)' },
]

export const FIRST_DAY_OPTIONS = [
  { value: 'sunday', label: 'Sunday' },
  { value: 'monday', label: 'Monday' },
]

export function getDefaultSettings() {
  const detectedTz = getDefaultTimeZone()
  return {
    theme: 'dark',
    accent: 'electric-blue',
    sidebarCollapsed: false,
    notifications: {
      enabled: false,
      dueDateReminders: true,
      upcomingReminders: true,
      upcomingLeadMinutes: 30,
      dailyReminders: false,
      dailyReminderTime: '09:00',
      milestoneReminders: true,
      taskReminders: true,
      dailyProgressReminders: true,
      petEvolutionAlerts: true,
      streakMilestoneAlerts: true,
    },
    timeZone: detectedTz,
    dateFormat: 'MM/DD/YYYY',
    firstDayOfWeek: 'monday',
  }
}

function getDefaultTimeZone() {
  const local = getUserTimeZone()
  if (TIMEZONE_OPTIONS.some((opt) => opt.value === local)) {
    return local
  }
  return 'UTC'
}
