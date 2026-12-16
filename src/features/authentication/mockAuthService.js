/**
 * Simulated authentication responses for Session 04 UI verification.
 * Replace these functions with Supabase Auth calls in a future session.
 */

function delay(ms = 650) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function simulateLogin({ email }) {
  await delay()
  return {
    ok: true,
    message: `UI simulation complete for ${email}. Real authentication will be connected in a later session.`,
  }
}

export async function simulateSignUp({ fullName, email }) {
  await delay()
  return {
    ok: true,
    message: `Account preview prepared for ${fullName} (${email}). Real registration will be connected in a later session.`,
  }
}

export async function simulateForgotPassword({ email }) {
  await delay()
  if (email.toLowerCase().includes('error')) {
    return {
      ok: false,
      message: 'Simulated error: Unable to send reset link to this address.',
    }
  }
  return {
    ok: true,
    message: `If an account exists for ${email}, a password reset link has been dispatched.`,
  }
}

export async function simulateResetPassword() {
  await delay()
  return {
    ok: true,
    message: 'Password reset preview complete. You may now return to sign in.',
  }
}
