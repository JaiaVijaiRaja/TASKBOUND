import { useCallback, useEffect, useMemo, useState } from 'react'
import { APP_CONFIG } from '../constants/app.js'
import { activePetService } from '../features/pets/activePetService.js'
import { evolutionService } from '../features/pets/evolutionService.js'
import { PET_CATALOGUE } from '../features/pets/petCatalogue.js'
import { petCollectionService } from '../features/pets/petCollectionService.js'
import { profileService } from '../features/profile/profileService.js'
import { xpService } from '../features/progression/xpService.js'
import { settingsService } from '../features/settings/settingsService.js'
import { getEffectiveCurrentStreak } from '../features/streaks/streakModel.js'
import { streakService } from '../features/streaks/streakService.js'
import { TASK_STATUSES } from '../features/tasks/taskConstants.js'
import { taskService } from '../features/tasks/taskService.js'
import { useAuth } from '../hooks/useAuth.js'
import { isSupabaseConfigured } from '../services/supabaseClient.js'
import { supabaseDataService } from '../services/supabaseDataService.js'
import { AppContext } from './appContext.js'

/**
 * Root application context provider managing global config, profile state,
 * task operations, isolated XP/companion progression, daily streaks, and pet collection.
 */
export function AppProvider({ children }) {
  const { user, isAuthenticated } = useAuth()
  const [initialProfile] = useState(() => profileService.getProfile())
  const [profile, setProfile] = useState(initialProfile.profile)
  const [profileError, setProfileError] = useState(initialProfile.error)

  const [initialSettings] = useState(() => settingsService.getSettings())
  const [settings, setSettings] = useState(initialSettings.settings)
  const [settingsError, setSettingsError] = useState(initialSettings.error)

  const [{ tasks: initialTasks, error: initialTaskError }] = useState(() =>
    taskService.getTasks(),
  )
  const [tasks, setTasks] = useState(initialTasks)
  const [taskError, setTaskError] = useState(initialTaskError)

  const [initialProgression] = useState(() => xpService.getProgressionState())
  const [xpTransactions, setXpTransactions] = useState(
    initialProgression.transactions,
  )
  const [petProgressMap, setPetProgressMap] = useState(
    initialProgression.petProgressMap,
  )
  const [progressionError, setProgressionError] = useState(
    initialProgression.error,
  )
  const [lastXpReward, setLastXpReward] = useState(null)

  const [initialStreak] = useState(() => streakService.getStreakState())
  const [streakState, setStreakState] = useState(initialStreak.streakState)
  const [streakError, setStreakError] = useState(initialStreak.error)

  const [initialCollection] = useState(() =>
    petCollectionService.getCollectionState(
      initialProgression.activePetId,
      initialProgression.petProgressMap,
    ),
  )
  const [collectionState, setCollectionState] = useState(
    initialCollection.collectionState,
  )
  const [collectionError, setCollectionError] = useState(initialCollection.error)
  const [pendingUnlockEvent, setPendingUnlockEvent] = useState(null)

  const [initialEvolution] = useState(() =>
    evolutionService.getEvolutionHistory(),
  )
  const [evolutionHistory, setEvolutionHistory] = useState(
    initialEvolution.evolutionHistory,
  )
  const [pendingEvolutionEvent, setPendingEvolutionEvent] = useState(null)

  useEffect(() => {
    if (!isSupabaseConfigured || !isAuthenticated || !user?.id) return undefined

    let active = true
    supabaseDataService.hydrateUserWorkspace(user.id).then(({ data, error }) => {
      if (!active || error || !data) return
      if (data.profile) setProfile((prev) => ({ ...prev, ...data.profile }))
      if (data.settings) setSettings((prev) => ({ ...prev, ...data.settings }))
      if (Array.isArray(data.tasks)) setTasks(data.tasks)
      if (Array.isArray(data.ownedPets)) {
        setCollectionState((prev) => ({ ...prev, ownedPets: data.ownedPets }))
      }
      if (Array.isArray(data.xpTransactions)) setXpTransactions(data.xpTransactions)
    })

    return () => {
      active = false
    }
  }, [isAuthenticated, user?.id])

  useEffect(() => {
    if (!lastXpReward) return undefined
    const timer = setTimeout(() => setLastXpReward(null), 3500)
    return () => clearTimeout(timer)
  }, [lastXpReward])

  const ownedPets = useMemo(() => {
    return collectionState.ownedPets
      .map((owned) => {
        const species = PET_CATALOGUE.find((item) => item.id === owned.speciesId)
        if (!species) return null
        return {
          ...owned,
          species,
        }
      })
      .filter(Boolean)
  }, [collectionState.ownedPets])

  const activePet = useMemo(
    () => ownedPets.find((pet) => pet.isActive) ?? null,
    [ownedPets],
  )

  const effectiveCurrentStreak = useMemo(
    () => getEffectiveCurrentStreak(streakState),
    [streakState],
  )

  const selectActivePet = useCallback(
    ({ petId: speciesId, customName, stage }) => {
      const colResult = petCollectionService.addStarterPet(collectionState, {
        petId: speciesId,
        customName,
        stage,
      })
      setCollectionState(colResult.collectionState)
      setCollectionError(colResult.error)

      if (colResult.starterPet) {
        const xpResult = xpService.selectActivePet(petProgressMap, {
          ownedPetId: colResult.starterPet.id,
          speciesId: colResult.starterPet.speciesId,
          customName: colResult.starterPet.customName,
          stage: colResult.starterPet.stage,
        })
        setPetProgressMap(xpResult.petProgressMap)
        setProgressionError(xpResult.error)
      }
    },
    [petProgressMap, collectionState],
  )

  const switchActivePet = useCallback(
    (targetOwnedPetId) => {
      const result = activePetService.switchActivePet(
        collectionState,
        targetOwnedPetId,
      )
      if (result.error) {
        setCollectionError(result.error)
        return
      }
      if (!result.switched) {
        return
      }

      setCollectionError(null)
      setCollectionState(result.collectionState)

      if (result.activePet) {
        const xpResult = xpService.selectActivePet(petProgressMap, {
          ownedPetId: result.activePet.id,
          speciesId: result.activePet.speciesId,
          customName: result.activePet.customName,
          stage: result.activePet.stage,
        })
        setPetProgressMap(xpResult.petProgressMap)
        setProgressionError(xpResult.error)
      }
    },
    [collectionState, petProgressMap],
  )

  const updateProfile = useCallback(
    (updates) => {
      const result = profileService.updateProfile(profile, updates)
      setProfile(result.profile)
      setProfileError(result.error)
      if (isSupabaseConfigured && user?.id) {
        supabaseDataService.updateProfile(user.id, result.profile)
      }
      return result
    },
    [profile, user],
  )

  const setDisplayName = useCallback(
    (name) => {
      updateProfile({ displayName: name })
    },
    [updateProfile],
  )

  const updateSettings = useCallback(
    (partial) => {
      const result = settingsService.updateSettings(settings, partial)
      setSettings(result.settings)
      setSettingsError(result.error)
      if (isSupabaseConfigured && user?.id) {
        supabaseDataService.updatePreferences(user.id, result.settings)
      }
      return result
    },
    [settings, user],
  )

  const dismissUnlockEvent = useCallback(() => {
    setPendingUnlockEvent(null)
  }, [])

  const dismissEvolutionEvent = useCallback(() => {
    setPendingEvolutionEvent(null)
  }, [])

  const createTask = useCallback((payload) => {
    setTasks((prev) => {
      const result = taskService.createTask(prev, payload)
      setTaskError(result.error)
      return result.tasks
    })
  }, [])

  const updateTask = useCallback((taskId, payload) => {
    setTasks((prev) => {
      const result = taskService.updateTask(prev, taskId, payload)
      setTaskError(result.error)
      return result.tasks
    })
  }, [])

  const deleteTask = useCallback((taskId) => {
    setTasks((prev) => {
      const result = taskService.deleteTask(prev, taskId)
      setTaskError(result.error)
      return result.tasks
    })
  }, [])

  const toggleTaskStatus = useCallback(
    (taskId) => {
      const targetTask = tasks.find((task) => task.id === taskId)
      if (!targetTask) return

      const previousStatus = targetTask.status
      const nextStatus =
        previousStatus === TASK_STATUSES.COMPLETED
          ? TASK_STATUSES.PENDING
          : TASK_STATUSES.COMPLETED

      const taskResult = taskService.toggleTaskStatus(tasks, taskId)
      setTaskError(taskResult.error)
      if (taskResult.error) {
        return
      }
      setTasks(taskResult.tasks)

      if (nextStatus === TASK_STATUSES.COMPLETED) {
        const updatedTask = taskResult.tasks.find((t) => t.id === taskId) ?? targetTask
        let latestCollectionState = collectionState

        const rewardResult = xpService.processTaskCompletionReward({
          task: targetTask,
          previousStatus,
          nextStatus,
          activePet,
          existingTransactions: xpTransactions,
          petProgressMap,
        })

        if (rewardResult.error) {
          setProgressionError(rewardResult.error)
        } else if (rewardResult.awarded && rewardResult.transaction) {
          setProgressionError(null)
          setXpTransactions(rewardResult.transactions)
          setPetProgressMap(rewardResult.petProgressMap)

          const creditResult = petCollectionService.creditOwnedPetXp(
            latestCollectionState,
            activePet.id,
            rewardResult.transaction.xpAmount,
          )
          if (creditResult.error) {
            setCollectionError(creditResult.error)
          } else if (creditResult.updated) {
            latestCollectionState = creditResult.collectionState
            setCollectionState(creditResult.collectionState)

            const evoResult = evolutionService.processCollectionPetEvolution({
              collectionState: latestCollectionState,
              ownedPetId: activePet.id,
              evolutionHistory,
            })

            if (evoResult.error) {
              setCollectionError(evoResult.error)
            } else if (evoResult.evolved) {
              latestCollectionState = evoResult.collectionState
              setCollectionState(evoResult.collectionState)
              setEvolutionHistory(evoResult.evolutionHistory)
              if (evoResult.latestEvent) {
                setPendingEvolutionEvent(evoResult.latestEvent)
              }
            }
          }

          setLastXpReward({
            id: rewardResult.transaction.id,
            amount: rewardResult.transaction.xpAmount,
            petId: activePet.id,
            petName: activePet.customName,
          })
        }

        const streakResult = streakService.processTaskCompletion({
          streakState,
          task: updatedTask,
          previousStatus,
          nextStatus,
          completionTimestamp: updatedTask.completedAt || new Date().toISOString(),
        })

        if (streakResult.error) {
          setStreakError(streakResult.error)
        } else if (streakResult.updated) {
          setStreakError(null)
          setStreakState(streakResult.streakState)

          const unlockResult = petCollectionService.processStreakUnlocks({
            collectionState: latestCollectionState,
            currentStreak: streakResult.streakState.currentStreak,
          })

          if (unlockResult.error) {
            setCollectionError(unlockResult.error)
          } else if (unlockResult.updated) {
            setCollectionError(null)
            setCollectionState(unlockResult.collectionState)
            const petUnlock = unlockResult.unlockedEvents.find(
              (ev) => ev.status === 'pet_unlocked' || ev.status === 'bonus_claimed',
            )
            if (petUnlock) {
              setPendingUnlockEvent(petUnlock)
            }
          }
        }
      }
    },
    [
      tasks,
      activePet,
      xpTransactions,
      petProgressMap,
      streakState,
      collectionState,
      evolutionHistory,
    ],
  )

  const value = useMemo(
    () => ({
      appName: APP_CONFIG.name,
      version: APP_CONFIG.version,
      profile,
      profileError,
      updateProfile,
      settings,
      settingsError,
      updateSettings,
      displayName: profile.displayName,
      setDisplayName,
      activePet,
      selectActivePet,
      switchActivePet,
      ownedPets,
      collectionState,
      collectionError,
      pendingUnlockEvent,
      dismissUnlockEvent,
      evolutionHistory,
      pendingEvolutionEvent,
      dismissEvolutionEvent,
      petProgressMap,
      xpTransactions,
      progressionError,
      lastXpReward,
      streakState,
      effectiveCurrentStreak,
      streakError,
      tasks,
      taskError,
      createTask,
      updateTask,
      deleteTask,
      toggleTaskStatus,
    }),
    [
      profile,
      profileError,
      updateProfile,
      settings,
      settingsError,
      updateSettings,
      setDisplayName,
      activePet,
      selectActivePet,
      switchActivePet,
      ownedPets,
      collectionState,
      collectionError,
      pendingUnlockEvent,
      dismissUnlockEvent,
      evolutionHistory,
      pendingEvolutionEvent,
      dismissEvolutionEvent,
      petProgressMap,
      xpTransactions,
      progressionError,
      lastXpReward,
      streakState,
      effectiveCurrentStreak,
      streakError,
      tasks,
      taskError,
      createTask,
      updateTask,
      deleteTask,
      toggleTaskStatus,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
