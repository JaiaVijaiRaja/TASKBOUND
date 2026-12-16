const MIN_NAME_LENGTH = 2
const MAX_NAME_LENGTH = 24

/**
 * Validates the user's onboarding display name.
 *
 * @param {string} displayName
 * @returns {string} Error message or empty string when valid.
 */
export function validateDisplayName(displayName) {
  const trimmed = displayName.trim()
  if (!trimmed) {
    return 'Display name is required to continue.'
  }
  if (trimmed.length < MIN_NAME_LENGTH) {
    return `Display name must be at least ${MIN_NAME_LENGTH} characters.`
  }
  if (trimmed.length > MAX_NAME_LENGTH) {
    return `Display name must be ${MAX_NAME_LENGTH} characters or fewer.`
  }
  return ''
}
