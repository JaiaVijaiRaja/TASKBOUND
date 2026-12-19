/**
 * Evaluates whether the Reset Password page is authorized to display the
 * password-changing form. Only a verified Supabase recovery session may authorize it.
 */
export function evaluateRecoveryAccess({
  isConfigured,
  isLoading,
  isRecoverySession,
  isAuthenticated,
  isCompleted = false,
  callbackInfo = {},
  tokenVerifyError = '',
  isVerifyingToken = false,
}) {
  if (isCompleted) {
    return { status: 'completed', message: '' }
  }

  if (!isConfigured) {
    return {
      status: 'rejected',
      message:
        'Password recovery is unavailable because authentication is not configured.',
    }
  }

  if (callbackInfo.hasError) {
    return {
      status: 'rejected',
      message:
        callbackInfo.errorMessage ||
        'This password recovery link is invalid, expired, or has already been used.',
    }
  }

  if (tokenVerifyError) {
    return {
      status: 'rejected',
      message: tokenVerifyError,
    }
  }

  if (isRecoverySession) {
    return { status: 'authorized', message: '' }
  }

  if (
    isLoading ||
    isVerifyingToken ||
    callbackInfo.tokenHash ||
    callbackInfo.code ||
    callbackInfo.hasRecoveryHashToken
  ) {
    return { status: 'verifying', message: '' }
  }

  return {
    status: 'unauthorized',
    message: isAuthenticated
      ? 'To change your password, open the recovery link sent to your email. Standard sign-in sessions cannot authorize a password reset.'
      : 'A valid password recovery link from your email is required to reset your password.',
  }
}
