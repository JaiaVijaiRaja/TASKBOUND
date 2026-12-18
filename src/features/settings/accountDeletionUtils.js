export const CONFIRMATION_PHRASE = 'DELETE MY ACCOUNT'

/**
 * Validates whether the typed confirmation phrase matches DELETE MY ACCOUNT exactly.
 */
export function isDeletionConfirmationValid(input) {
  return String(input || '').trim() === CONFIRMATION_PHRASE
}

/**
 * Validates inputs required before invoking backend-enforced account deletion.
 */
export function validateAccountDeletionInput({
  confirmation,
  password,
  requiresPassword,
}) {
  if (requiresPassword && !String(password || '').trim()) {
    return {
      valid: false,
      error: 'Please enter your current password to verify your identity.',
    }
  }

  if (!isDeletionConfirmationValid(confirmation)) {
    return {
      valid: false,
      error: `Please type "${CONFIRMATION_PHRASE}" exactly to confirm.`,
    }
  }

  return { valid: true, error: null }
}
