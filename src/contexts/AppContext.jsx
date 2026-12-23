import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { APP_CONFIG } from '../constants/app.js'
import { activePetService } from '../features/pets/activePetService.js'
import { evolutionService } from '../features/pets/evolutionService.js'
import { saveEvolutionHistory } from '../features/pets/evolutionStorageAdapter.js'
import { STREAK_MILESTONES } from '../features/pets/milestoneConfig.js'
import { PET_CATALOGUE } from '../features/pets/petCatalogue.js'
import { petCollectionService } from '../features/pets/petCollectionService.js'
import { saveCollectionState } from '../features/pets/petCollectionStorage.js'
import { profileService } from '../features/profile/profileService.js'
import { saveProfileState } from '../features/profile/profileStorageAdapter.js'
import { saveProgressionData } from '../features/progression/progressionStorageAdapter.js'
import {
  loadXpOutbox,
  markOutboxCompleted,
  markOutboxFailed,
  reconcileRecoveryOutcome,
  saveXpOutbox,
  shouldAutoRetryOutbox,
  upsertOutboxEntry,
} from '../features/progression/xpRecoveryService.js'
import { XP_TRANSACTION_TYPES } from '../features/progression/xpConstants.js'
import { xpService } from '../features/progression/xpService.js'
import { validateTaskXpEligibility } from '../features/progression/xpValidation.js'
import { settingsService } from '../features/settings/settingsService.js'
import { saveSettingsState } from '../features/settings/settingsStorageAdapter.js'
import { getUserTimeZone } from '../features/streaks/streakDateUtils.js'
import {
  createInitialStreakState,
  getEffectiveCurrentStreak,
  reconstructStreakStateFromDates,
} from '../features/streaks/streakModel.js'
import { applyTaskCompletionToStreak, streakService } from '../features/streaks/streakService.js'
import { saveStreakState } from '../features/streaks/streakStorageAdapter.js'
import { TASK_STATUSES } from '../features/tasks/taskConstants.js'
import { taskService } from '../features/tasks/taskService.js'
import { saveStoredTasks } from '../features/tasks/taskStorageAdapter.js'
import {
  applyOptimisticTaskStatus,
  rollbackTaskStatus,
} from '../features/tasks/taskUtils.js'
import { useAuth } from '../hooks/useAuth.js'
import { useNotifications } from '../hooks/useNotifications.js'
import { isSupabaseConfigured, supabase } from '../services/supabaseClient.js'
import { supabaseDataService } from '../services/supabaseDataService.js'
import { applyRealtimeTaskEvent } from '../services/taskRealtimeService.js'
import {
  deliverForegroundNotification,
  evaluateDailyReminderNotification,
  evaluateDueAndUpcomingNotifications,
  getBrowserNotificationPermission,
  loadDeliveredNotificationKeys,
  normalizeNotificationSettings,
  registerNotificationServiceWorker,
  saveDeliveredNotificationKeys,
} from '../services/browserNotificationService.js'
import { clearUserLocalCaches } from '../services/userCacheManager.js'
import { AppContext } from './appContext.js'

function buildProgressMapFromOwnedPets(pets = []) {
  const map = {}
  for (const pet of pets) {
    map[pet.id] = {
      id: pet.id,
      speciesId: pet.speciesId,
      customName: pet.customName,
      stage: pet.stage,
      currentXp: pet.currentXp ?? 0,
    }
  }
  return map
}

function buildEmptyCollectionState() {
  return {
    ownedPets: [],
    claimedMilestones: [],
    unlockHistory: [],
  }
}

/**
 * Root application context provider managing global config, profile state,
 * task operations, isolated XP/companion progression, daily streaks, and pet collection.
 */
export function AppProvider({ children }) {
  const { user, isAuthenticated } = useAuth()
  const { notifyError, notifySuccess } = useNotifications()
  const useRemote = isSupabaseConfigured && isAuthenticated && Boolean(user?.id)

  const [initialProfile] = useState(() => profileService.getProfile())
  const [profile, setProfile] = useState(initialProfile.profile)
  const [profileError, setProfileError] = useState(initialProfile.error)

  const [initialSettings] = useState(() => settingsService.getSettings())
  const [settings, setSettings] = useState(initialSettings.settings)
  const [settingsError, setSettingsError] = useState(initialSettings.error)

  const [{ tasks: initialTasks, error: initialTaskError }] = useState(() =>
    isSupabaseConfigured ? { tasks: [], error: null } : taskService.getTasks(),
  )
  const [tasks, setTasks] = useState(initialTasks)
  const [taskError, setTaskError] = useState(initialTaskError)

  const [initialProgression] = useState(() =>
    isSupabaseConfigured
      ? { transactions: [], petProgressMap: {}, activePetId: null, error: null }
      : xpService.getProgressionState(),
  )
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

  const [initialStreak] = useState(() =>
    isSupabaseConfigured
      ? { streakState: createInitialStreakState(), error: null }
      : streakService.getStreakState(),
  )
  const [streakState, setStreakState] = useState(initialStreak.streakState)
  const [streakError, setStreakError] = useState(initialStreak.error)

  const [initialCollection] = useState(() =>
    isSupabaseConfigured
      ? { collectionState: buildEmptyCollectionState(), error: null }
      : petCollectionService.getCollectionState(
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
    isSupabaseConfigured
      ? { evolutionHistory: [] }
      : evolutionService.getEvolutionHistory(),
  )
  const [evolutionHistory, setEvolutionHistory] = useState(
    initialEvolution.evolutionHistory,
  )
  const [pendingEvolutionEvent, setPendingEvolutionEvent] = useState(null)

  const [isHydrating, setIsHydrating] = useState(false)
  const [syncStatus, setSyncStatus] = useState('idle')
  const [syncError, setSyncError] = useState(null)
  const [pendingXpRewards, setPendingXpRewards] = useState(() =>
    isSupabaseConfigured ? [] : loadXpOutbox(),
  )
  const [isRecoveringRewards, setIsRecoveringRewards] = useState(false)
  const isRecoveringRef = useRef(false)
  const recoverPendingXpRewardsRef = useRef(null)
  const inFlightTaskTogglesRef = useRef(new Set())
  const [hydrationNonce, setHydrationNonce] = useState(0)

  const retryHydration = useCallback(() => {
    setHydrationNonce((n) => n + 1)
  }, [])

  const recoverPendingXpRewards = useCallback(
    async (overrideItems) => {
      const targetItems = Array.isArray(overrideItems)
        ? overrideItems
        : pendingXpRewards
      if (!useRemote || isRecoveringRef.current || targetItems.length === 0) {
        return { recoveredCount: 0 }
      }

      isRecoveringRef.current = true
      setIsRecoveringRewards(true)
      let recoveredCount = 0
      let workingOutbox = [...targetItems]

      try {
        for (const item of targetItems) {
          await supabaseDataService.enqueueXpReward(user.id, item)
          const rec = await supabaseDataService.recoverPendingXpReward(
            item.completionEventId,
          )

          workingOutbox = reconcileRecoveryOutcome(
            workingOutbox,
            item.completionEventId,
            rec,
          )
          if (!rec.error && rec.recovered) {
            recoveredCount += 1
          }
        }

        setPendingXpRewards(workingOutbox)
        saveXpOutbox(workingOutbox)

        if (recoveredCount > 0) {
          setProgressionError(null)
          notifySuccess(
            `Recovered ${recoveredCount} pending XP reward${recoveredCount === 1 ? '' : 's'}.`,
          )
          retryHydration()
        }
      } finally {
        isRecoveringRef.current = false
        setIsRecoveringRewards(false)
      }

      return { recoveredCount }
    },
    [useRemote, user, pendingXpRewards, notifySuccess, retryHydration],
  )

  useEffect(() => {
    recoverPendingXpRewardsRef.current = recoverPendingXpRewards
  }, [recoverPendingXpRewards])

  useEffect(() => {
    if (
      !useRemote ||
      !shouldAutoRetryOutbox(pendingXpRewards) ||
      typeof window === 'undefined'
    ) {
      return undefined
    }
    const handleOnline = () => {
      recoverPendingXpRewards()
    }
    const handleVisibility = () => {
      if (typeof document !== 'undefined' && !document.hidden) {
        recoverPendingXpRewards()
      }
    }
    window.addEventListener('online', handleOnline)
    document.addEventListener('visibilitychange', handleVisibility)
    return () => {
      window.removeEventListener('online', handleOnline)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [useRemote, pendingXpRewards, recoverPendingXpRewards])

  useEffect(() => {
    if (syncError) {
      notifyError(syncError, { dedupeKey: `sync:${syncError}` })
    }
  }, [syncError, notifyError])

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined

    let active = true

    if (!isAuthenticated || !user?.id) {
      clearUserLocalCaches()
      Promise.resolve().then(() => {
        if (!active) return
        setTasks([])
        setXpTransactions([])
        setPetProgressMap({})
        setStreakState(createInitialStreakState())
        setCollectionState(buildEmptyCollectionState())
        setEvolutionHistory([])
        setTaskError(null)
        setCollectionError(null)
        setProgressionError(null)
        setStreakError(null)
        setSyncError(null)
        setSyncStatus('idle')
        setPendingXpRewards([])
        setIsHydrating(false)
      })
      return () => {
        active = false
      }
    }

    Promise.resolve().then(() => {
      if (!active) return
      setIsHydrating(true)
      setSyncError(null)
    })

    supabaseDataService.hydrateUserWorkspace(user.id).then(({ data, error }) => {
      if (!active) return
      setIsHydrating(false)

      if (error || !data) {
        setSyncStatus('error')
        setSyncError(error || 'Failed to load workspace from Supabase.')
        return
      }

      if (data.profile) {
        setProfile((prev) => {
          const next = { ...prev, ...data.profile }
          saveProfileState(next)
          return next
        })
      }

      if (data.settings) {
        setSettings((prev) => {
          const next = {
            ...prev,
            ...data.settings,
            sidebarCollapsed: prev.sidebarCollapsed ?? false,
          }
          saveSettingsState(next)
          return next
        })
      }

      const nextTasks = Array.isArray(data.tasks) ? data.tasks : []
      setTasks(nextTasks)
      saveStoredTasks(nextTasks)

      const nextPets = Array.isArray(data.ownedPets) ? data.ownedPets : []
      const nextUnlockHistory = Array.isArray(data.unlockHistory) ? data.unlockHistory : []
      const nextClaimedMilestones = nextUnlockHistory.map((item) => ({
        milestoneId: item.milestoneId,
        petId: item.ownedPetId ?? null,
        status: item.status ?? 'unlocked',
        claimedAt: item.unlockedAt,
      }))
      const nextCollection = {
        ownedPets: nextPets,
        claimedMilestones: nextClaimedMilestones,
        unlockHistory: nextUnlockHistory,
      }
      setCollectionState(nextCollection)
      saveCollectionState(nextCollection)

      const nextTx = Array.isArray(data.xpTransactions) ? data.xpTransactions : []
      const nextProgressMap = buildProgressMapFromOwnedPets(nextPets)
      const activeId = nextPets.find((p) => p.isActive)?.id ?? null
      setXpTransactions(nextTx)
      setPetProgressMap(nextProgressMap)
      saveProgressionData({
        activePetId: activeId,
        transactions: nextTx,
        petProgressMap: nextProgressMap,
      })

      const tz = data.settings?.timeZone || getUserTimeZone()
      const nextStreak = reconstructStreakStateFromDates(data.activeDates ?? [], tz)
      setStreakState(nextStreak)
      saveStreakState(nextStreak)

      const nextEvo = Array.isArray(data.evolutionHistory) ? data.evolutionHistory : []
      setEvolutionHistory(nextEvo)
      saveEvolutionHistory(nextEvo)

      const localOutbox = loadXpOutbox()
      const remoteOutbox = Array.isArray(data.pendingXpOutbox) ? data.pendingXpOutbox : []
      const txEventIds = new Set(nextTx.map((t) => t.completionEventId))
      let mergedOutbox = [...remoteOutbox]
      for (const localItem of localOutbox) {
        if (!txEventIds.has(localItem.completionEventId)) {
          mergedOutbox = upsertOutboxEntry(mergedOutbox, localItem)
        }
      }
      setPendingXpRewards(mergedOutbox)
      saveXpOutbox(mergedOutbox)

      setSyncStatus('saved')

      if (shouldAutoRetryOutbox(mergedOutbox)) {
        recoverPendingXpRewardsRef.current?.(mergedOutbox)
      }
    })

    return () => {
      active = false
    }
  }, [isAuthenticated, user?.id, hydrationNonce])

  // Real-time multi-device task synchronization via Supabase Postgres Changes
  useEffect(() => {
    if (!useRemote || !supabase || !user?.id) return undefined

    let active = true
    let needsReconcile = false
    let lastReconcileAt = Date.now()

    const reconcileTasks = async () => {
      if (!active) return
      lastReconcileAt = Date.now()
      const { tasks: remoteTasks, error } = await supabaseDataService.fetchUserTasks(
        user.id,
      )
      if (!active || error || !Array.isArray(remoteTasks)) return
      setTasks(remoteTasks)
      saveStoredTasks(remoteTasks)
      needsReconcile = false
    }

    const channel = supabase
      .channel(`tasks-sync-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tasks',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          if (!active) return
          setTasks((prev) => {
            const next = applyRealtimeTaskEvent(prev, payload, user.id)
            saveStoredTasks(next)
            return next
          })
        },
      )
      .subscribe((status) => {
        if (!active) return
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          needsReconcile = true
        } else if (status === 'SUBSCRIBED' && needsReconcile) {
          reconcileTasks()
        }
      })

    const handleOnline = () => {
      reconcileTasks()
    }
    const handleVisibility = () => {
      if (typeof document !== 'undefined' && !document.hidden) {
        if (needsReconcile || Date.now() - lastReconcileAt > 5000) {
          reconcileTasks()
        }
      }
    }

    window.addEventListener('online', handleOnline)
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      active = false
      window.removeEventListener('online', handleOnline)
      document.removeEventListener('visibilitychange', handleVisibility)
      supabase.removeChannel(channel)
    }
  }, [useRemote, user?.id])

  // Foreground browser notifications for due, upcoming, and daily task reminders
  useEffect(() => {
    const notifPrefs = normalizeNotificationSettings(settings?.notifications)
    if (!notifPrefs.enabled || typeof window === 'undefined') return undefined

    let cancelled = false
    const tz = settings?.timeZone || streakState?.timeZone || getUserTimeZone()

    if (getBrowserNotificationPermission() === 'granted') {
      registerNotificationServiceWorker()
    }

    const runCheck = async () => {
      if (cancelled) return
      if (typeof document !== 'undefined' && document.hidden) return
      const delivered = loadDeliveredNotificationKeys()
      const nextDelivered = [...delivered]

      const taskAlerts = evaluateDueAndUpcomingNotifications({
        tasks,
        notificationSettings: notifPrefs,
        now: Date.now(),
        timeZone: tz,
        deliveredKeys: nextDelivered,
      })

      const dailyAlert = evaluateDailyReminderNotification({
        tasks,
        notificationSettings: notifPrefs,
        now: Date.now(),
        timeZone: tz,
        deliveredKeys: nextDelivered,
      })

      const candidates = dailyAlert ? [...taskAlerts, dailyAlert] : taskAlerts
      let changed = false

      for (const item of candidates) {
        if (cancelled) break
        const ok = await deliverForegroundNotification(item)
        if (ok) {
          nextDelivered.push(item.key)
          changed = true
        }
      }

      if (changed && !cancelled) {
        saveDeliveredNotificationKeys(nextDelivered)
      }
    }

    const handleResume = () => {
      if (typeof document === 'undefined' || !document.hidden) {
        runCheck()
      }
    }

    runCheck()
    const timer = window.setInterval(runCheck, 60000)
    window.addEventListener('focus', handleResume)
    document.addEventListener('visibilitychange', handleResume)
    return () => {
      cancelled = true
      window.clearInterval(timer)
      window.removeEventListener('focus', handleResume)
      document.removeEventListener('visibilitychange', handleResume)
    }
  }, [tasks, settings?.notifications, settings?.timeZone, streakState?.timeZone])

  // Foreground browser notifications for backend-confirmed pet unlocks & evolutions
  useEffect(() => {
    const notifPrefs = normalizeNotificationSettings(settings?.notifications)
    if (!notifPrefs.enabled || !notifPrefs.milestoneReminders) return undefined

    const event = pendingUnlockEvent || pendingEvolutionEvent
    if (!event) return undefined

    const delivered = loadDeliveredNotificationKeys()
    const key = pendingUnlockEvent
      ? `milestone:${pendingUnlockEvent.id || pendingUnlockEvent.milestoneId}`
      : `evolution:${pendingEvolutionEvent.id || pendingEvolutionEvent.newStage}`

    if (delivered.includes(key)) return undefined

    const title = pendingUnlockEvent
      ? 'Companion Milestone Unlocked!'
      : 'Companion Evolved!'
    const body = pendingUnlockEvent
      ? pendingUnlockEvent.pet?.customName
        ? `${pendingUnlockEvent.pet.customName} joined your TASKBOUND collection!`
        : 'You unlocked a new streak milestone reward!'
      : `${pendingEvolutionEvent.petName || 'Your companion'} reached ${pendingEvolutionEvent.newStage}!`

    let cancelled = false
    deliverForegroundNotification({ title, body, tag: key }).then((ok) => {
      if (ok && !cancelled) {
        saveDeliveredNotificationKeys([...delivered, key])
      }
    })
    return () => {
      cancelled = true
    }
  }, [pendingUnlockEvent, pendingEvolutionEvent, settings?.notifications])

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
    async ({ petId: speciesId, customName, stage }) => {
      if (useRemote) {
        setSyncStatus('saving')
        const { pet, error } = await supabaseDataService.createStarterPet(user.id, {
          speciesId,
          customName,
          stage,
        })
        if (error || !pet) {
          const msg = error || 'Unable to save your starter companion.'
          setCollectionError(msg)
          setSyncError(msg)
          setSyncStatus('error')
          return { error: msg }
        }

        const nextCollection = {
          ...collectionState,
          ownedPets: collectionState.ownedPets.some((p) => p.id === pet.id)
            ? collectionState.ownedPets
            : [...collectionState.ownedPets, pet],
        }
        setCollectionState(nextCollection)
        setCollectionError(null)
        saveCollectionState(nextCollection)

        const nextMap = {
          ...petProgressMap,
          [pet.id]: {
            id: pet.id,
            speciesId: pet.speciesId,
            customName: pet.customName,
            stage: pet.stage,
            currentXp: pet.currentXp ?? 0,
          },
        }
        setPetProgressMap(nextMap)
        saveProgressionData({
          activePetId: pet.id,
          transactions: xpTransactions,
          petProgressMap: nextMap,
        })
        setSyncStatus('saved')
        return { pet, error: null }
      }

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
      return { pet: colResult.starterPet ?? null, error: colResult.error }
    },
    [useRemote, user, collectionState, petProgressMap, xpTransactions],
  )

  const switchActivePet = useCallback(
    async (targetOwnedPetId) => {
      const result = activePetService.switchActivePet(
        collectionState,
        targetOwnedPetId,
      )
      if (result.error) {
        setCollectionError(result.error)
        return
      }
      if (!result.switched) return

      if (useRemote) {
        setSyncStatus('saving')
        const { error } = await supabaseDataService.switchActivePet(targetOwnedPetId)
        if (error) {
          setCollectionError(error)
          setSyncError(error)
          setSyncStatus('error')
          return
        }
        setSyncStatus('saved')
      }

      setCollectionError(null)
      setCollectionState(result.collectionState)
      saveCollectionState(result.collectionState)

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
    [useRemote, collectionState, petProgressMap],
  )

  const updateProfile = useCallback(
    async (updates) => {
      const result = profileService.updateProfile(profile, updates)
      if (result.error) {
        setProfileError(result.error)
        return result
      }

      if (useRemote) {
        setSyncStatus('saving')
        const { error } = await supabaseDataService.updateProfile(
          user.id,
          result.profile,
        )
        if (error) {
          setProfileError(error)
          setSyncError(error)
          setSyncStatus('error')
          return { profile, error }
        }
        setSyncStatus('saved')
      }

      setProfile(result.profile)
      setProfileError(null)
      return result
    },
    [useRemote, profile, user],
  )

  const setDisplayName = useCallback(
    (name) => updateProfile({ displayName: name }),
    [updateProfile],
  )

  const updateSettings = useCallback(
    async (partial) => {
      const result = settingsService.updateSettings(settings, partial)
      setSettings(result.settings)
      setSettingsError(result.error)

      if (useRemote) {
        setSyncStatus('saving')
        const { error } = await supabaseDataService.updatePreferences(
          user.id,
          result.settings,
        )
        if (error) {
          setSettingsError(error)
          setSyncError(error)
          setSyncStatus('error')
          return { settings: result.settings, error }
        }
        setSyncStatus('saved')
      }
      return result
    },
    [useRemote, settings, user],
  )

  const dismissUnlockEvent = useCallback(() => {
    setPendingUnlockEvent(null)
  }, [])

  const dismissEvolutionEvent = useCallback(() => {
    setPendingEvolutionEvent(null)
  }, [])

  const createTask = useCallback(
    async (payload) => {
      if (useRemote) {
        setSyncStatus('saving')
        const { task, error } = await supabaseDataService.createTask(user.id, payload)
        if (error || !task) {
          const msg = error || 'Unable to create task.'
          setTaskError(msg)
          setSyncError(msg)
          setSyncStatus('error')
          return { error: msg }
        }
        setTaskError(null)
        setTasks((prev) => {
          const next = prev.some((t) => t.id === task.id)
            ? prev.map((t) => (t.id === task.id ? task : t))
            : [task, ...prev]
          saveStoredTasks(next)
          return next
        })
        setSyncStatus('saved')
        return { task, error: null }
      }

      let localResult
      setTasks((prev) => {
        localResult = taskService.createTask(prev, payload)
        setTaskError(localResult.error)
        return localResult.tasks
      })
      return localResult ?? { error: null }
    },
    [useRemote, user],
  )

  const updateTask = useCallback(
    async (taskId, payload) => {
      if (useRemote) {
        setSyncStatus('saving')
        const { task, error } = await supabaseDataService.updateTask(
          user.id,
          taskId,
          payload,
        )
        if (error || !task) {
          const msg = error || 'Unable to update task.'
          setTaskError(msg)
          setSyncError(msg)
          setSyncStatus('error')
          return { error: msg }
        }
        setTaskError(null)
        setTasks((prev) => {
          const next = prev.map((t) => (t.id === taskId ? task : t))
          saveStoredTasks(next)
          return next
        })
        setSyncStatus('saved')
        return { task, error: null }
      }

      let localResult
      setTasks((prev) => {
        localResult = taskService.updateTask(prev, taskId, payload)
        setTaskError(localResult.error)
        return localResult.tasks
      })
      return localResult ?? { error: null }
    },
    [useRemote, user],
  )

  const deleteTask = useCallback(
    async (taskId) => {
      if (useRemote) {
        setSyncStatus('saving')
        const { error } = await supabaseDataService.deleteTask(user.id, taskId)
        if (error) {
          setTaskError(error)
          setSyncError(error)
          setSyncStatus('error')
          return { error }
        }
        setTaskError(null)
        setTasks((prev) => {
          const next = prev.filter((t) => t.id !== taskId)
          saveStoredTasks(next)
          return next
        })
        setSyncStatus('saved')
        return { error: null }
      }

      let localResult
      setTasks((prev) => {
        localResult = taskService.deleteTask(prev, taskId)
        setTaskError(localResult.error)
        return localResult.tasks
      })
      return localResult ?? { error: null }
    },
    [useRemote, user],
  )

  const toggleTaskStatus = useCallback(
    async (taskId) => {
      if (inFlightTaskTogglesRef.current.has(taskId)) return
      const targetTask = tasks.find((task) => task.id === taskId)
      if (!targetTask) return

      const previousStatus = targetTask.status
      const nextStatus =
        previousStatus === TASK_STATUSES.COMPLETED
          ? TASK_STATUSES.PENDING
          : TASK_STATUSES.COMPLETED
      const completedAt =
        nextStatus === TASK_STATUSES.COMPLETED ? new Date().toISOString() : null

      inFlightTaskTogglesRef.current.add(taskId)
      let updatedTask = null

      try {
        if (useRemote) {
          // Immediate optimistic UI update (checkbox + strike-through on next frame)
          setTaskError(null)
          setSyncStatus('saving')
          setTasks((prev) =>
            applyOptimisticTaskStatus(prev, taskId, nextStatus, completedAt),
          )

          const { task, error } = await supabaseDataService.setTaskStatus(
            user.id,
            taskId,
            nextStatus,
            completedAt,
          )
          if (error || !task) {
            const msg = error || 'Unable to update task status.'
            setTasks((prev) => rollbackTaskStatus(prev, targetTask))
            setTaskError(msg)
            setSyncError(msg)
            setSyncStatus('error')
            notifyError({
              id: `task-toggle-error-${taskId}`,
              title: 'Task Update Failed',
              message: msg,
            })
            return { error: msg }
          }
          updatedTask = task
          setTaskError(null)
          setTasks((prev) => {
            const next = prev.map((t) => (t.id === taskId ? task : t))
            saveStoredTasks(next)
            return next
          })
        } else {
          const taskResult = taskService.toggleTaskStatus(tasks, taskId)
          setTaskError(taskResult.error)
          if (taskResult.error) return
          setTasks(taskResult.tasks)
          updatedTask = taskResult.tasks.find((t) => t.id === taskId) ?? targetTask
        }

        if (nextStatus !== TASK_STATUSES.COMPLETED) {
          if (useRemote) setSyncStatus('saved')
          return
        }

      let latestCollectionState = collectionState

      // 1. XP Progression & Evolution
      if (useRemote) {
        const eligibility = validateTaskXpEligibility({
          task: targetTask,
          previousStatus,
          nextStatus,
          activePet,
          existingTransactions: xpTransactions,
        })

        if (eligibility.eligible && activePet) {
          const rewardAmount = xpService.calculateTaskReward()
          const completionEventId = eligibility.completionEventId
          const outboxItem = {
            completionEventId,
            taskId: targetTask.id,
            ownedPetId: activePet.id,
            xpAmount: rewardAmount,
            status: 'pending',
          }

          setPendingXpRewards((prev) => {
            const next = upsertOutboxEntry(prev, outboxItem)
            saveXpOutbox(next)
            return next
          })
          await supabaseDataService.enqueueXpReward(user.id, outboxItem)

          const { awarded, error: xpErr } =
            await supabaseDataService.recordTaskCompletionXp({
              taskId: targetTask.id,
              ownedPetId: activePet.id,
              xpAmount: rewardAmount,
              completionEventId,
            })

          if (xpErr) {
            setPendingXpRewards((prev) => {
              const next = markOutboxFailed(prev, completionEventId, xpErr)
              saveXpOutbox(next)
              return next
            })
            const pendingMsg = 'Your task is saved. XP reward is pending recovery.'
            setProgressionError(pendingMsg)
            setSyncError(pendingMsg)
            setSyncStatus('error')
          } else if (awarded) {
            setPendingXpRewards((prev) => {
              const next = markOutboxCompleted(prev, completionEventId)
              saveXpOutbox(next)
              return next
            })
            setProgressionError(null)
            const now = new Date().toISOString()
            const newTx = {
              id: completionEventId,
              userId: user.id,
              ownedPetId: activePet.id,
              relatedTaskId: targetTask.id,
              xpAmount: rewardAmount,
              transactionType: XP_TRANSACTION_TYPES.TASK_COMPLETION,
              completionEventId,
              timestamp: now,
            }
            const nextTx = [newTx, ...xpTransactions]
            const newXp = (activePet.currentXp ?? 0) + rewardAmount
            const nextProgressMap = {
              ...petProgressMap,
              [activePet.id]: {
                id: activePet.id,
                speciesId: activePet.speciesId,
                customName: activePet.customName,
                stage: activePet.stage,
                currentXp: newXp,
              },
            }
            setXpTransactions(nextTx)
            setPetProgressMap(nextProgressMap)

            let updatedPet = {
              ...activePet,
              currentXp: newXp,
              lifetimeXp: Math.max(activePet.lifetimeXp ?? 0, newXp),
            }

            const evoRes = await supabaseDataService.evaluatePetEvolution(activePet.id)
            if (evoRes.error) {
              setCollectionError(evoRes.error)
            } else if (evoRes.newStage && evoRes.newStage !== updatedPet.stage) {
              updatedPet = { ...updatedPet, stage: evoRes.newStage }
              nextProgressMap[activePet.id] = {
                ...nextProgressMap[activePet.id],
                stage: updatedPet.stage,
              }
              if (evoRes.events.length > 0) {
                const nextEvoHistory = [...evoRes.events, ...evolutionHistory]
                setEvolutionHistory(nextEvoHistory)
                saveEvolutionHistory(nextEvoHistory)
                setPendingEvolutionEvent(evoRes.events[evoRes.events.length - 1])
              }
            }

            latestCollectionState = {
              ...latestCollectionState,
              ownedPets: latestCollectionState.ownedPets.map((p) =>
                p.id === activePet.id ? updatedPet : p,
              ),
            }
            setCollectionState(latestCollectionState)
            saveCollectionState(latestCollectionState)
            saveProgressionData({
              activePetId: activePet.id,
              transactions: nextTx,
              petProgressMap: nextProgressMap,
            })
            setLastXpReward({
              id: newTx.id,
              amount: rewardAmount,
              petId: activePet.id,
              petName: activePet.customName,
            })
          }
        }
      } else {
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
      }

      // 2. Streak & Milestone Unlocks
      const completionTs = updatedTask.completedAt || new Date().toISOString()
      const streakEval = applyTaskCompletionToStreak({
        streakState,
        task: updatedTask,
        previousStatus,
        nextStatus,
        completionTimestamp: completionTs,
      })

      if (streakEval.updated) {
        if (useRemote) {
          const { error: streakErr } =
            await supabaseDataService.recordTaskCompletionStreak(
              updatedTask.id,
              streakState?.timeZone || settings?.timeZone || getUserTimeZone(),
            )
          if (streakErr) {
            setStreakError(streakErr)
            setSyncStatus('error')
            return
          }
          saveStreakState(streakEval.streakState)
        } else {
          streakService.processTaskCompletion({
            streakState,
            task: updatedTask,
            previousStatus,
            nextStatus,
            completionTimestamp: completionTs,
          })
        }
        setStreakError(null)
        setStreakState(streakEval.streakState)

        if (useRemote) {
          const claimedIds = new Set(
            latestCollectionState.claimedMilestones.map((m) => m.milestoneId),
          )
          const newlyEligible = STREAK_MILESTONES.filter(
            (m) =>
              streakEval.streakState.currentStreak >= m.streakDays &&
              !claimedIds.has(m.id),
          )

          for (const milestone of newlyEligible) {
            const { result: rewardRes, error: rewardErr } =
              await supabaseDataService.claimStreakPetReward(milestone.id)

            if (rewardErr || !rewardRes) {
              if (rewardErr) {
                setCollectionError(rewardErr)
                setSyncError(rewardErr)
                setSyncStatus('error')
              }
              continue
            }

            if (rewardRes.status === 'bonus_claimed') {
              latestCollectionState = {
                ...latestCollectionState,
                claimedMilestones: [
                  ...latestCollectionState.claimedMilestones,
                  {
                    milestoneId: milestone.id,
                    petId: null,
                    status: 'bonus_claimed',
                    claimedAt: new Date().toISOString(),
                  },
                ],
              }
              setPendingUnlockEvent({
                id: milestone.id,
                milestone,
                pet: null,
                status: 'bonus_claimed',
              })
              continue
            }

            if (rewardRes.status === 'pet_unlocked' && rewardRes.pet) {
              const unlockedPet = rewardRes.pet
              const matchedSpecies =
                PET_CATALOGUE.find((sp) => sp.id === unlockedPet.speciesId) ??
                rewardRes.species ??
                null

              latestCollectionState = {
                ...latestCollectionState,
                ownedPets: [...latestCollectionState.ownedPets, unlockedPet],
                claimedMilestones: [
                  ...latestCollectionState.claimedMilestones,
                  {
                    milestoneId: milestone.id,
                    petId: unlockedPet.id,
                    status: 'pet_unlocked',
                    claimedAt: unlockedPet.unlockedAt,
                  },
                ],
              }
              setPendingUnlockEvent({
                id: unlockedPet.id,
                milestone,
                pet: unlockedPet,
                species: matchedSpecies,
                status: 'pet_unlocked',
              })
            }
          }

          setCollectionState(latestCollectionState)
          saveCollectionState(latestCollectionState)
        } else {
          const unlockResult = petCollectionService.processStreakUnlocks({
            collectionState: latestCollectionState,
            currentStreak: streakEval.streakState.currentStreak,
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

      if (useRemote) setSyncStatus('saved')
      return { error: null }
      } finally {
        inFlightTaskTogglesRef.current.delete(taskId)
      }
    },
    [
      useRemote,
      user,
      tasks,
      activePet,
      xpTransactions,
      petProgressMap,
      streakState,
      settings,
      collectionState,
      evolutionHistory,
      notifyError,
    ],
  )

  const value = useMemo(
    () => ({
      appName: APP_CONFIG.name,
      version: APP_CONFIG.version,
      isHydrating,
      syncStatus,
      syncError,
      retryHydration,
      pendingXpRewards,
      isRecoveringRewards,
      recoverPendingXpRewards,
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
      isHydrating,
      syncStatus,
      syncError,
      retryHydration,
      pendingXpRewards,
      isRecoveringRewards,
      recoverPendingXpRewards,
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
