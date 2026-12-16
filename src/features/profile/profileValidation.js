const MIN_DISPLAY_NAME = 2
const MAX_DISPLAY_NAME = 24

/**
 * Validates editable profile fields.
 */
export function validateProfileForm({ displayName }) {
  const errors = {}
  const trimmed = (displayName || '').trim()

  if (!trimmed) {
    errors.displayName = 'Display name is required.'
  } else if (trimmed.length < MIN_DISPLAY_NAME) {
    errors.displayName = `Display name must be at least ${MIN_DISPLAY_NAME} characters.`
  } else if (trimmed.length > MAX_DISPLAY_NAME) {
    errors.displayName = `Display name must be ${MAX_DISPLAY_NAME} characters or fewer.`
  }

  return errors
}
