import { EVOLUTION_STAGES } from '../pets/evolutionConfig.js'
import { TASK_STATUSES } from '../tasks/taskConstants.js'
import { loadProfileState, saveProfileState } from './profileStorageAdapter.js'

/**
 * Computes real profile & productivity journey statistics from existing services' state.
 */
export function computeProfileStats({
  tasks = [],
  ownedPets = [],
  streakState = {},
  effectiveCurrentStreak = 0,
}) {
  const totalCompletedTasks = tasks.filter(
    (task) => task.status === TASK_STATUSES.COMPLETED,
  ).length

  const totalPetsCollected = ownedPets.length
  const totalXpEarned = ownedPets.reduce(
    (sum, pet) => sum + (pet.currentXp ?? 0),
    0,
  )

  let highestStageOrder = 0
  let highestStageLabel = 'None'

  for (const pet of ownedPets) {
    const matched = EVOLUTION_STAGES.find(
      (s) => s.label.toLowerCase() === String(pet.stage || '').toLowerCase(),
    )
    if (matched && matched.order > highestStageOrder) {
      highestStageOrder = matched.order
      highestStageLabel = matched.label
    }
  }

  return {
    totalCompletedTasks,
    totalPetsCollected,
    currentStreak: effectiveCurrentStreak,
    longestStreak: streakState?.longestStreak ?? 0,
    totalActiveDays: streakState?.totalActiveDays ?? 0,
    totalXpEarned,
    highestEvolutionStage: highestStageLabel,
  }
}

export const profileService = {
  getProfile() {
    return loadProfileState()
  },

  updateProfile(currentProfile, updates) {
    const nextProfile = {
      ...currentProfile,
      displayName: updates.displayName?.trim() || currentProfile.displayName,
      avatarId: updates.avatarId || currentProfile.avatarId,
    }

    const saveResult = saveProfileState(nextProfile)
    if (!saveResult.ok) {
      return { profile: currentProfile, error: saveResult.error }
    }

    return { profile: nextProfile, error: null }
  },
}
