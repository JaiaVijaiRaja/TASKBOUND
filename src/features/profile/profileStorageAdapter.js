import { AVATAR_OPTIONS, DEFAULT_PROFILE } from './profileConstants.js'

/**
 * Temporary localStorage persistence adapter for Session 14 profile data.
 * NOTE: Temporary development persistence; replace with Supabase Auth/Profiles later.
 */
const PROFILE_STORAGE_KEY = 'taskbound_profile_v1'

const VALID_AVATAR_IDS = new Set(AVATAR_OPTIONS.map((a) => a.id))

export function loadProfileState() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { profile: { ...DEFAULT_PROFILE }, error: null }
    }
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY)
    if (!raw) {
      return { profile: { ...DEFAULT_PROFILE }, error: null }
    }
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {
        profile: { ...DEFAULT_PROFILE },
        error: 'Stored profile data was invalid and has been restored to defaults.',
      }
    }

    return {
      profile: {
        displayName:
          typeof parsed.displayName === 'string' && parsed.displayName.trim()
            ? parsed.displayName.trim()
            : DEFAULT_PROFILE.displayName,
        avatarId: VALID_AVATAR_IDS.has(parsed.avatarId)
          ? parsed.avatarId
          : DEFAULT_PROFILE.avatarId,
        email:
          typeof parsed.email === 'string' && parsed.email
            ? parsed.email
            : DEFAULT_PROFILE.email,
        createdAt:
          typeof parsed.createdAt === 'string' && parsed.createdAt
            ? parsed.createdAt
            : DEFAULT_PROFILE.createdAt,
      },
      error: null,
    }
  } catch {
    return {
      profile: { ...DEFAULT_PROFILE },
      error: 'Unable to read locally saved profile.',
    }
  }
}

export function saveProfileState(profile) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { ok: false, error: 'Local storage is unavailable.' }
    }
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile))
    return { ok: true, error: null }
  } catch {
    return { ok: false, error: 'Unable to save profile changes locally.' }
  }
}
