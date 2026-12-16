const MIN_PET_NAME_LENGTH = 2
const MAX_PET_NAME_LENGTH = 20

/**
 * Validates a custom companion name.
 *
 * @param {string} name
 * @returns {string} Error message or empty string when valid.
 */
export function validatePetName(name) {
  const trimmed = name.trim()
  if (!trimmed) {
    return 'Give your companion a name before confirming.'
  }
  if (trimmed.length < MIN_PET_NAME_LENGTH) {
    return `Companion name must be at least ${MIN_PET_NAME_LENGTH} characters.`
  }
  if (trimmed.length > MAX_PET_NAME_LENGTH) {
    return `Companion name must be ${MAX_PET_NAME_LENGTH} characters or fewer.`
  }
  return ''
}
