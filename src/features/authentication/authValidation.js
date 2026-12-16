const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_PASSWORD_LENGTH = 8

/**
 * Validates a single email address.
 * @param {string} email
 * @returns {string} Error message or empty string.
 */
export function validateEmail(email) {
  const trimmed = email.trim()
  if (!trimmed) return 'Email address is required.'
  if (!EMAIL_REGEX.test(trimmed)) return 'Enter a valid email address.'
  return ''
}

/**
 * Validates login form fields.
 */
export function validateLoginForm({ email, password }) {
  const errors = {}
  const emailError = validateEmail(email)
  if (emailError) errors.email = emailError
  if (!password) errors.password = 'Password is required.'
  return errors
}

/**
 * Validates sign-up form fields.
 */
export function validateSignUpForm({
  fullName,
  email,
  password,
  confirmPassword,
  acceptedTerms,
}) {
  const errors = {}
  if (!fullName.trim()) {
    errors.fullName = 'Full name is required.'
  } else if (fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.'
  }

  const emailError = validateEmail(email)
  if (emailError) errors.email = emailError

  if (!password) {
    errors.password = 'Password is required.'
  } else if (password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Confirm your password.'
  } else if (confirmPassword !== password) {
    errors.confirmPassword = 'Passwords do not match.'
  }

  if (!acceptedTerms) {
    errors.acceptedTerms = 'You must accept the Terms & Conditions to continue.'
  }

  return errors
}

/**
 * Validates forgot-password form fields.
 */
export function validateForgotPasswordForm({ email }) {
  const errors = {}
  const emailError = validateEmail(email)
  if (emailError) errors.email = emailError
  return errors
}

/**
 * Validates reset-password form fields.
 */
export function validateResetPasswordForm({ password, confirmPassword }) {
  const errors = {}
  if (!password) {
    errors.password = 'New password is required.'
  } else if (password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Confirm your new password.'
  } else if (confirmPassword !== password) {
    errors.confirmPassword = 'Passwords do not match.'
  }

  return errors
}
