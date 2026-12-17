const SENSITIVE_KEY_PATTERN =
  /(password|token|secret|key|authorization|cookie|jwt|session|credential)/i

const MAX_LOG_HISTORY = 50
const recentErrorLogs = []

export function generateErrorRefId() {
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase()
  const ts = Date.now().toString(36).slice(-4).toUpperCase()
  return `TB-${ts}-${rand}`
}

/**
 * Redacts sensitive keys and token-like substrings before storing or logging diagnostics.
 */
export function sanitizeDiagnostics(input, depth = 0) {
  if (input === null || input === undefined) return input
  if (depth > 3) return '[truncated]'

  if (typeof input === 'string') {
    return input
      .replace(/Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi, 'Bearer [REDACTED]')
      .replace(/eyJ[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+/g, '[REDACTED_JWT]')
      .slice(0, 400)
  }

  if (typeof input !== 'object') return input

  if (Array.isArray(input)) {
    return input.slice(0, 10).map((item) => sanitizeDiagnostics(item, depth + 1))
  }

  const sanitized = {}
  for (const [k, v] of Object.entries(input)) {
    if (SENSITIVE_KEY_PATTERN.test(k)) {
      sanitized[k] = '[REDACTED]'
    } else {
      sanitized[k] = sanitizeDiagnostics(v, depth + 1)
    }
  }
  return sanitized
}

/**
 * Records sanitized error diagnostics locally.
 * Note: No external telemetry backend is configured; logs remain local in memory
 * and are printed to console only in development mode.
 */
export function logAppError(normalizedError, extraContext = {}) {
  const entry = {
    refId: normalizedError.id,
    category: normalizedError.category,
    timestamp: normalizedError.timestamp,
    feature: normalizedError.feature,
    operation: normalizedError.operation,
    code: normalizedError.code ?? null,
    userMessage: normalizedError.message,
    technicalDetails: sanitizeDiagnostics({
      message: normalizedError.technicalMessage,
      ...extraContext,
    }),
  }

  recentErrorLogs.unshift(entry)
  if (recentErrorLogs.length > MAX_LOG_HISTORY) {
    recentErrorLogs.length = MAX_LOG_HISTORY
  }

  if (import.meta.env?.DEV && typeof console !== 'undefined') {
    console.error(
      `[TASKBOUND ${entry.refId}] (${entry.category}/${entry.feature}:${entry.operation})`,
      entry,
    )
  }

  return entry
}

export function getRecentErrorLogs() {
  return [...recentErrorLogs]
}

export function clearErrorLogs() {
  recentErrorLogs.length = 0
}
