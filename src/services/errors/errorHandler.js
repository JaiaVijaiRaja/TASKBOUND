import { generateErrorRefId, logAppError } from './errorLogger.js'
import { USER_ERROR_MESSAGES } from './errorMessages.js'
import { ERROR_CATEGORIES } from './errorTypes.js'

function isNavigatorOffline() {
  return typeof navigator !== 'undefined' && navigator.onLine === false
}

function resolveOperationMessage(category, operation, fallback) {
  const bucket = USER_ERROR_MESSAGES[category]
  if (!bucket) return fallback
  if (operation && bucket[operation]) return bucket[operation]
  return bucket.default || fallback
}

/**
 * Normalizes raw Error, Supabase Auth/PostgREST error, or string into a structured
 * application error with category, actionable user message, and diagnostic metadata.
 */
export function normalizeError(error, context = {}) {
  const feature = context.feature || 'app'
  const operation = context.operation || 'unknown'
  const timestamp = new Date().toISOString()
  const id = generateErrorRefId()

  if (!error) {
    return {
      id,
      category: ERROR_CATEGORIES.UNKNOWN,
      code: null,
      message: USER_ERROR_MESSAGES[ERROR_CATEGORIES.UNKNOWN].default,
      technicalMessage: 'Unknown empty error',
      feature,
      operation,
      timestamp,
      retryable: true,
      isOffline: false,
    }
  }

  const rawMessage =
    typeof error === 'string' ? error : String(error.message || error.error_description || '')
  const lower = rawMessage.toLowerCase()
  const code = error.code ? String(error.code) : null
  const status = typeof error.status === 'number' ? error.status : null

  // 1. Network / Connectivity / Timeout
  if (
    isNavigatorOffline() ||
    lower.includes('failed to fetch') ||
    lower.includes('networkerror') ||
    lower.includes('network request failed') ||
    lower.includes('err_internet_disconnected') ||
    lower.includes('load failed')
  ) {
    return {
      id,
      category: ERROR_CATEGORIES.NETWORK,
      code,
      message: USER_ERROR_MESSAGES[ERROR_CATEGORIES.NETWORK].offline,
      technicalMessage: rawMessage,
      feature,
      operation,
      timestamp,
      retryable: true,
      isOffline: true,
    }
  }

  if (lower.includes('timeout') || lower.includes('timed out') || code === '57014') {
    return {
      id,
      category:
        code === '57014' ? ERROR_CATEGORIES.DATABASE : ERROR_CATEGORIES.NETWORK,
      code,
      message:
        code === '57014'
          ? USER_ERROR_MESSAGES[ERROR_CATEGORIES.DATABASE].timeout
          : USER_ERROR_MESSAGES[ERROR_CATEGORIES.NETWORK].timeout,
      technicalMessage: rawMessage,
      feature,
      operation,
      timestamp,
      retryable: true,
      isOffline: false,
    }
  }

  // 2. Authentication & Session Errors
  if (lower.includes('invalid login credentials')) {
    return {
      id,
      category: ERROR_CATEGORIES.AUTH,
      code,
      message: USER_ERROR_MESSAGES[ERROR_CATEGORIES.AUTH].invalidCredentials,
      technicalMessage: rawMessage,
      feature,
      operation,
      timestamp,
      retryable: false,
      isOffline: false,
    }
  }

  if (lower.includes('email not confirmed')) {
    return {
      id,
      category: ERROR_CATEGORIES.AUTH,
      code,
      message: USER_ERROR_MESSAGES[ERROR_CATEGORIES.AUTH].unverifiedEmail,
      technicalMessage: rawMessage,
      feature,
      operation,
      timestamp,
      retryable: false,
      isOffline: false,
    }
  }

  if (
    lower.includes('otp_expired') ||
    lower.includes('expired') ||
    lower.includes('invalid token')
  ) {
    const isJwt = lower.includes('jwt') || lower.includes('session')
    return {
      id,
      category: ERROR_CATEGORIES.AUTH,
      code,
      message: isJwt
        ? USER_ERROR_MESSAGES[ERROR_CATEGORIES.AUTH].sessionExpired
        : USER_ERROR_MESSAGES[ERROR_CATEGORIES.AUTH].invalidVerificationLink,
      technicalMessage: rawMessage,
      feature,
      operation,
      timestamp,
      retryable: false,
      isOffline: false,
    }
  }

  if (lower.includes('jwt') || lower.includes('authentication required') || status === 401) {
    return {
      id,
      category: ERROR_CATEGORIES.AUTH,
      code,
      message: USER_ERROR_MESSAGES[ERROR_CATEGORIES.AUTH].sessionExpired,
      technicalMessage: rawMessage,
      feature,
      operation,
      timestamp,
      retryable: false,
      isOffline: false,
    }
  }

  if (lower.includes('user already registered') || code === 'user_already_exists') {
    return {
      id,
      category: ERROR_CATEGORIES.AUTH,
      code,
      message: USER_ERROR_MESSAGES[ERROR_CATEGORIES.AUTH].emailAlreadyRegistered,
      technicalMessage: rawMessage,
      feature,
      operation,
      timestamp,
      retryable: false,
      isOffline: false,
    }
  }

  if (code === 'email_address_invalid' || lower.includes('unable to validate email address')) {
    return {
      id,
      category: ERROR_CATEGORIES.AUTH,
      code,
      message: USER_ERROR_MESSAGES[ERROR_CATEGORIES.AUTH].invalidEmail,
      technicalMessage: rawMessage,
      feature,
      operation,
      timestamp,
      retryable: false,
      isOffline: false,
    }
  }

  if (lower.includes('password should be at least') || lower.includes('weak password')) {
    return {
      id,
      category: ERROR_CATEGORIES.AUTH,
      code,
      message: USER_ERROR_MESSAGES[ERROR_CATEGORIES.AUTH].weakPassword,
      technicalMessage: rawMessage,
      feature,
      operation,
      timestamp,
      retryable: false,
      isOffline: false,
    }
  }

  if (
    code === 'over_email_send_rate_limit' ||
    lower.includes('rate limit') ||
    lower.includes('too many requests') ||
    status === 429
  ) {
    return {
      id,
      category: ERROR_CATEGORIES.AUTH,
      code,
      message: USER_ERROR_MESSAGES[ERROR_CATEGORIES.AUTH].rateLimited,
      technicalMessage: rawMessage,
      feature,
      operation,
      timestamp,
      retryable: true,
      isOffline: false,
    }
  }

  if (lower.includes('sending confirmation') || lower.includes('sending email')) {
    return {
      id,
      category: ERROR_CATEGORIES.AUTH,
      code,
      message:
        'Unable to send the verification email right now (email limit or mail server issue). Please try again shortly.',
      technicalMessage: rawMessage,
      feature,
      operation,
      timestamp,
      retryable: true,
      isOffline: false,
    }
  }

  if (lower.includes('signups not allowed') || lower.includes('signup is disabled')) {
    return {
      id,
      category: ERROR_CATEGORIES.AUTH,
      code,
      message: 'New account signups are currently disabled in Supabase Auth settings.',
      technicalMessage: rawMessage,
      feature,
      operation,
      timestamp,
      retryable: false,
      isOffline: false,
    }
  }

  if (lower.includes('database error saving new user')) {
    return {
      id,
      category: ERROR_CATEGORIES.DATABASE,
      code,
      message:
        'Could not initialize your user profile in the database. Check Supabase Auth & profiles trigger logs.',
      technicalMessage: rawMessage,
      feature,
      operation,
      timestamp,
      retryable: true,
      isOffline: false,
    }
  }

  // 3. Database / PostgreSQL / PostgREST Error Codes
  if (code === '42501' || status === 403) {
    return {
      id,
      category: ERROR_CATEGORIES.DATABASE,
      code,
      message: USER_ERROR_MESSAGES[ERROR_CATEGORIES.DATABASE].permissionDenied,
      technicalMessage: rawMessage,
      feature,
      operation,
      timestamp,
      retryable: false,
      isOffline: false,
    }
  }

  if (code === '23505') {
    const isXp = feature === 'progression' || operation === 'xp'
    return {
      id,
      category: isXp ? ERROR_CATEGORIES.PROGRESSION : ERROR_CATEGORIES.DATABASE,
      code,
      message: isXp
        ? USER_ERROR_MESSAGES[ERROR_CATEGORIES.PROGRESSION].duplicateXp
        : USER_ERROR_MESSAGES[ERROR_CATEGORIES.DATABASE].duplicate,
      technicalMessage: rawMessage,
      feature,
      operation,
      timestamp,
      retryable: false,
      isOffline: false,
    }
  }

  if (code === '23503' || code === '23514' || code === '22P02') {
    return {
      id,
      category: ERROR_CATEGORIES.DATABASE,
      code,
      message: USER_ERROR_MESSAGES[ERROR_CATEGORIES.DATABASE].constraint,
      technicalMessage: rawMessage,
      feature,
      operation,
      timestamp,
      retryable: false,
      isOffline: false,
    }
  }

  if (code === 'PGRST116') {
    return {
      id,
      category: ERROR_CATEGORIES.DATABASE,
      code,
      message: USER_ERROR_MESSAGES[ERROR_CATEGORIES.DATABASE].notFound,
      technicalMessage: rawMessage,
      feature,
      operation,
      timestamp,
      retryable: false,
      isOffline: false,
    }
  }

  if (status && status >= 500) {
    return {
      id,
      category: ERROR_CATEGORIES.DATABASE,
      code,
      message: USER_ERROR_MESSAGES[ERROR_CATEGORIES.DATABASE].unavailable,
      technicalMessage: rawMessage,
      feature,
      operation,
      timestamp,
      retryable: true,
      isOffline: false,
    }
  }

  // 4. Domain-specific contextual mapping
  const featureCategoryMap = {
    task: ERROR_CATEGORIES.TASK,
    pet: ERROR_CATEGORIES.PET,
    progression: ERROR_CATEGORIES.PROGRESSION,
    profile_settings: ERROR_CATEGORIES.PROFILE_SETTINGS,
    auth: ERROR_CATEGORIES.AUTH,
  }

  const mappedCategory = featureCategoryMap[feature]
  if (mappedCategory) {
    return {
      id,
      category: mappedCategory,
      code,
      message: resolveOperationMessage(
        mappedCategory,
        operation,
        USER_ERROR_MESSAGES[ERROR_CATEGORIES.UNKNOWN].default,
      ),
      technicalMessage: rawMessage,
      feature,
      operation,
      timestamp,
      retryable: true,
      isOffline: false,
    }
  }

  // 5. Unknown fallback
  return {
    id,
    category: ERROR_CATEGORIES.UNKNOWN,
    code,
    message: context.fallback || USER_ERROR_MESSAGES[ERROR_CATEGORIES.UNKNOWN].default,
    technicalMessage: rawMessage,
    feature,
    operation,
    timestamp,
    retryable: true,
    isOffline: false,
  }
}

/**
 * Normalizes and logs an error, returning the structured result for UI & state handling.
 */
export function handleAppError(error, context = {}) {
  const normalized = normalizeError(error, context)
  logAppError(normalized, context.extra)
  return normalized
}
