import { useCallback, useEffect, useMemo, useState } from 'react'
import { APP_CONFIG } from '../constants/app.js'
import { PET_CATALOGUE } from '../features/pets/petCatalogue.js'
import { petCollectionService } from '../features/pets/petCollectionService.js'
import { xpService } from '../features/progression/xpService.js'
import { getEffectiveCurrentStreak } from '../features/streaks/streakModel.js'
import { streakService } from '../features/streaks/streakService.js'
import { TASK_STATUSES } from '../features/tasks/taskConstants.js'
import { taskService } from '../features/tasks/taskService.js'
import { AppContext } from './appContext.js'

/**
 * Root application context provider managing global config, profile state,
 * task operations, XP/companion progression, daily streaks, and pet collection.
 */
export function AppProvider({ children }) {
  const [displayName, setDisplayName] = useState('')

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
  const [activePetId, setActivePetId] = useState(initialProgression.activePetId)
  const [progressionError, setProgressionError] = useState(
    initialProgression.error,
  )
  const [lastXpReward, setLastXpReward] = useState(null)

  const [initialStreak] = useState(() => streakService.getStreakState())
  const [streakState, setStreakState] = useState(initialStreak.streakState)
  const [streakError, setStreakError] = useState(initialStreak.error)

  const [initialCollection] = useState(() =>
    petCollectionService.getCollectionState(),
  )
  const [collectionState, setCollectionState] = useState(
    initialCollection.collectionState,
  )
  const [collectionError, setCollectionError] = useState(initialCollection.error)
  const [pendingUnlockEvent, setPendingUnlockEvent] = useState(null)

  useEffect(() => {
    if (!lastXpReward) return undefined
    const timer = setTimeout(() => setLastXpReward(null), 3500)
    return () => clearTimeout(timer)
  }, [lastXpReward])

  const activePet = useMemo(
    () => (activePetId ? petProgressMap[activePetId] ?? null : null),
    [activePetId, petProgressMap],
  )

  const ownedPets = useMemo(() => {
    return collectionState.ownedPets
      .map((owned) => {
        const species = PET_CATALOGUE.find((item) => item.id === owned.petId)
        if (!species) return null
        const progress = petProgressMap[owned.petId]
        return {
          ...owned,
          species,
          currentXp: progress?.currentXp ?? 0,
          stage: progress?.stage ?? owned.stage,
          isActive: owned.petId === activePetId,
        }
      })
      .filter(Boolean)
  }, [collectionState.ownedPets, petProgressMap, activePetId])

  const effectiveCurrentStreak = useMemo(
    () => getEffectiveCurrentStreak(streakState),
    [streakState],
  )

  const selectActivePet = useCallback(
    ({ petId, customName, stage }) => {
      const xpResult = xpService.selectActivePet(petProgressMap, {
        petId,
        customName,
        stage,
      })
      setPetProgressMap(xpResult.petProgressMap)
      setActivePetId(xpResult.activePetId)
      setProgressionError(xpResult.error)

      const colResult = petCollectionService.addStarterPet(collectionState, {
        petId,
        customName,
        stage,
      })
      setCollectionState(colResult.collectionState)
      setCollectionError(colResult.error)
    },
    [petProgressMap, collectionState],
  )

  const switchActivePet = useCallback(
    (petId) => {
      const target = collectionState.ownedPets.find((p) => p.petId === petId)
      if (!target) return

      const xpResult = xpService.selectActivePet(petProgressMap, {
        petId: target.petId,
        customName: target.customName,
        stage: target.stage,
      })
      setPetProgressMap(xpResult.petProgressMap)
      setActivePetId(xpResult.activePetId)
      setProgressionError(xpResult.error)
    },
    [collectionState.ownedPets, petProgressMap],
  )

  const dismissUnlockEvent = useCallback(() => {
    setPendingUnlockEvent(null)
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
          setLastXpReward({
            id: rewardResult.transaction.id,
            amount: rewardResult.transaction.xpAmount,
            petId: rewardResult.transaction.petId,
            petName: rewardResult.transaction.petName,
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
            collectionState,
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
    [tasks, activePet, xpTransactions, petProgressMap, streakState, collectionState],
  )

  const value = useMemo(
    () => ({
      appName: APP_CONFIG.name,
      version: APP_CONFIG.version,
      displayName,
      setDisplayName,
      activePet,
      selectActivePet,
      switchActivePet,
      ownedPets,
      collectionState,
      collectionError,
      pendingUnlockEvent,
      dismissUnlockEvent,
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
      displayName,
      activePet,
      selectActivePet,
      switchActivePet,
      ownedPets,
      collectionState,
      collectionError,
      pendingUnlockEvent,
      dismissUnlockEvent,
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
