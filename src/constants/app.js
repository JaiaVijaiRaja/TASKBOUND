/**
 * Core application constants and route definitions for TASKBOUND.
 */
export const APP_CONFIG = {
  name: 'TASKBOUND',
  tagline: 'Complete Your Tasks. Evolve Your Journey.',
  version: '0.3.0',
}

export const ROUTES = {
  DASHBOARD: '/dashboard',
  TASKS: '/tasks',
  PETS: '/pets',
  STATISTICS: '/statistics',
  SETTINGS: '/settings',
  PROFILE: '/profile',
  LOGIN: '/login',
  SIGNUP: '/signup',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  VERIFY_EMAIL: '/verify-email',
  ONBOARDING: '/onboarding',
  PET_SELECTION: '/select-pet',
}

export const NAV_ITEMS = [
  { label: 'My Tasks', path: ROUTES.TASKS, icon: 'ListChecks' },
  { label: 'My Pets', path: ROUTES.PETS, icon: 'PawPrint' },
  { label: 'Statistics', path: ROUTES.STATISTICS, icon: 'ChartNoAxesCombined' },
  { label: 'Settings', path: ROUTES.SETTINGS, icon: 'Settings' },
]
