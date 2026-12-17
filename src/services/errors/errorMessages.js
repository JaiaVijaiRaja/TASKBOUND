import { ERROR_CATEGORIES } from './errorTypes.js'

/**
 * Centralized user-facing error, success, and warning messages.
 * Never expose raw SQL, stack traces, internal paths, or auth tokens.
 */
export const USER_ERROR_MESSAGES = {
  [ERROR_CATEGORIES.NETWORK]: {
    offline: "You're currently offline. Check your internet connection and try again.",
    timeout: 'The request timed out. Please check your connection and try again.',
    unavailable: "We couldn't reach TASKBOUND servers right now. Please try again shortly.",
  },
  [ERROR_CATEGORIES.AUTH]: {
    invalidCredentials: 'The email or password you entered is incorrect.',
    emailAlreadyRegistered:
      'This email address is already registered. Try signing in instead.',
    invalidEmail: 'Please enter a valid email address.',
    unverifiedEmail:
      'Please verify your email address before signing in. Check your inbox or request a new verification link.',
    sessionExpired: 'Your session has expired. Please sign in again.',
    invalidVerificationLink:
      'This verification link is invalid, expired, or has already been used. Please request a new one.',
    weakPassword: 'Your password does not meet the minimum security requirements.',
    rateLimited: 'Too many requests right now. Please wait a moment before trying again.',
    default: 'Authentication could not be completed. Please try again.',
  },
  [ERROR_CATEGORIES.DATABASE]: {
    unavailable: "We couldn't connect to our servers. Please try again shortly.",
    permissionDenied: 'You do not have permission to perform this action.',
    notFound: 'The requested record could not be found. Refresh and try again.',
    duplicate: 'This action has already been recorded.',
    constraint: 'The submitted data could not be saved because a validation rule was not met.',
    timeout: 'The server took too long to respond. Please try again.',
    default: "We couldn't save your changes to the server. Please try again.",
  },
  [ERROR_CATEGORIES.TASK]: {
    create: "Your task couldn't be created. Please try again.",
    update: "Your task changes couldn't be saved. Please try again.",
    delete: "This task couldn't be deleted. Please try again.",
    complete: "Your task completion couldn't be saved. Please try again.",
    restore: "Your task couldn't be restored to pending. Please try again.",
    hydrate: "We couldn't load your tasks. Check your connection and retry.",
    default: "Your task couldn't be saved. Please try again.",
  },
  [ERROR_CATEGORIES.PET]: {
    hydrate: "We couldn't load your companion collection. Please retry.",
    starter: "We couldn't save your starter companion. Please try again.",
    switch:
      "We couldn't update your active companion. Your existing pet progress is safe.",
    unlock: "We couldn't record your new companion unlock. Please refresh before trying again.",
    ownership: 'Only companions you own can be activated.',
    evolve: "We couldn't save your companion's evolution stage. Your XP is safe.",
    default: "We couldn't update your companion right now. Your progress is safe.",
  },
  [ERROR_CATEGORIES.PROGRESSION]: {
    xp: "Your XP update couldn't be confirmed. Please refresh your progress before trying again.",
    duplicateXp: 'XP for this task completion was already recorded.',
    streak:
      "We couldn't sync today's streak update. Your existing streak history is safe.",
    milestone: "We couldn't record your streak milestone reward. Please try again.",
    evolution: "We couldn't save your evolution history. Your XP remains intact.",
    default: "Your progression update couldn't be confirmed. Please try again.",
  },
  [ERROR_CATEGORIES.PROFILE_SETTINGS]: {
    profile: "Your profile changes couldn't be saved. Please try again.",
    theme: "Your theme preference couldn't be synced right now.",
    settings: "Your settings couldn't be saved to the server. Please try again.",
    default: "Your preferences couldn't be updated. Please try again.",
  },
  [ERROR_CATEGORIES.UNKNOWN]: {
    default:
      'Something unexpected happened. Please try again. If this continues, contact support with the error reference.',
  },
}

export const SUCCESS_MESSAGES = {
  workspaceSynced: 'Workspace synchronized.',
  taskCreated: 'Task created.',
  taskUpdated: 'Task updated.',
  taskDeleted: 'Task deleted.',
  petSwitched: 'Active companion updated.',
  profileUpdated: 'Profile saved.',
  settingsUpdated: 'Preferences saved.',
}

export const WARNING_MESSAGES = {
  offlineMode: 'You appear to be offline. Changes require an active connection to sync.',
  syncPending: 'Synchronization is still pending.',
}
