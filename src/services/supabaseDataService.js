import { PET_CATALOGUE } from '../features/pets/petCatalogue.js'
import { supabase } from './supabaseClient.js'
import { formatSupabaseError } from './supabaseErrors.js'

function mapTaskFromDb(row) {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    description: row.description ?? '',
    priority: row.priority,
    dueDate: row.due_date ?? '',
    dueTime: row.due_time ? String(row.due_time).slice(0, 5) : '',
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    completedAt: row.completed_at,
  }
}

function mapOwnedPetFromDb(row) {
  const species = PET_CATALOGUE.find((s) => s.id === row.species_id)
  const currentXp = row.current_xp ?? 0
  return {
    id: row.id,
    speciesId: row.species_id,
    customName: row.custom_name,
    rarity: species?.rarity ?? 'Normal',
    stage: row.current_stage,
    currentXp,
    lifetimeXp: row.lifetime_xp ?? currentXp,
    unlockedAt: row.unlocked_at,
    unlockSource: row.unlock_source ?? 'starter',
    isActive: Boolean(row.is_active),
  }
}

function mapUnlockHistoryFromDb(row) {
  return {
    id: row.id,
    ownedPetId: row.owned_pet_id,
    milestoneId: row.milestone_id,
    status: row.status,
    unlockedAt: row.unlocked_at,
  }
}

function mapEvolutionFromDb(row) {
  return {
    id: row.id,
    ownedPetId: row.owned_pet_id,
    previousStage: row.previous_stage,
    newStage: row.new_stage,
    eventKey: row.event_key,
    totalXp: row.total_xp,
    evolvedAt: row.evolved_at,
  }
}

/**
 * Centralized Supabase PostgreSQL data service.
 * All queries are scoped to the authenticated user and rely on RLS + atomic RPCs.
 */
export const supabaseDataService = {
  async hydrateUserWorkspace(userId) {
    if (!supabase || !userId) return { data: null, error: null }

    try {
      const [
        profileRes,
        prefsRes,
        tasksRes,
        petsRes,
        txRes,
        streakRes,
        unlockRes,
        evoRes,
        outboxRes,
      ] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
        supabase.from('user_preferences').select('*').eq('user_id', userId).maybeSingle(),
        supabase.from('tasks').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
        supabase.from('owned_pets').select('*').eq('user_id', userId).order('unlocked_at', { ascending: true }),
        supabase.from('xp_transactions').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
        supabase.from('streak_history').select('*').eq('user_id', userId).order('qualifying_date', { ascending: true }),
        supabase.from('pet_unlock_history').select('*').eq('user_id', userId).order('unlocked_at', { ascending: false }),
        supabase.from('evolution_history').select('*').eq('user_id', userId).order('evolved_at', { ascending: false }),
        supabase
          .from('xp_reward_outbox')
          .select('*')
          .eq('user_id', userId)
          .in('status', ['pending', 'processing', 'failed'])
          .order('created_at', { ascending: true }),
      ])

      const firstError =
        profileRes.error ||
        prefsRes.error ||
        tasksRes.error ||
        petsRes.error ||
        txRes.error ||
        streakRes.error ||
        unlockRes.error ||
        evoRes.error ||
        outboxRes.error

      if (firstError) {
        return {
          data: null,
          error: formatSupabaseError(firstError, { feature: 'app', operation: 'hydrate' }),
        }
      }

      return {
        data: {
          profile: profileRes.data
            ? {
                displayName: profileRes.data.display_name,
                email: profileRes.data.email,
                avatarId: profileRes.data.avatar_id,
                createdAt: profileRes.data.created_at,
              }
            : null,
          settings: prefsRes.data
            ? {
                theme: prefsRes.data.theme,
                accent: prefsRes.data.accent,
                notifications: prefsRes.data.notifications,
                dateFormat: prefsRes.data.date_format,
                firstDayOfWeek: prefsRes.data.first_day_of_week,
                timeZone: prefsRes.data.timezone,
              }
            : null,
          tasks: (tasksRes.data ?? []).map(mapTaskFromDb),
          ownedPets: (petsRes.data ?? []).map(mapOwnedPetFromDb),
          xpTransactions: (txRes.data ?? []).map((tx) => ({
            id: tx.id,
            userId: tx.user_id,
            ownedPetId: tx.owned_pet_id,
            relatedTaskId: tx.related_task_id,
            xpAmount: tx.xp_amount,
            transactionType: tx.transaction_type,
            completionEventId: tx.completion_event_id,
            timestamp: tx.created_at,
          })),
          activeDates: (streakRes.data ?? []).map((s) => s.qualifying_date),
          unlockHistory: (unlockRes.data ?? []).map(mapUnlockHistoryFromDb),
          evolutionHistory: (evoRes.data ?? []).map(mapEvolutionFromDb),
          pendingXpOutbox: (outboxRes.data ?? []).map((row) => ({
            completionEventId: row.completion_event_id,
            taskId: row.task_id,
            ownedPetId: row.owned_pet_id,
            xpAmount: row.xp_amount ?? 10,
            status: row.status,
            attemptCount: row.attempt_count ?? 0,
            lastError: row.last_error ?? null,
            createdAt: row.created_at,
          })),
        },
        error: null,
      }
    } catch (err) {
      return { data: null, error: formatSupabaseError(err) }
    }
  },

  async fetchUserTasks(userId) {
    if (!supabase || !userId) return { tasks: null, error: null }
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    return {
      tasks: data ? data.map(mapTaskFromDb) : null,
      error: error
        ? formatSupabaseError(error, { feature: 'task', operation: 'hydrate' })
        : null,
    }
  },

  async createTask(userId, payload) {
    if (!supabase || !userId) return { task: null, error: null }
    const { data, error } = await supabase
      .from('tasks')
      .insert({
        user_id: userId,
        title: payload.title.trim(),
        description: payload.description?.trim() ?? '',
        priority: payload.priority ?? 'Medium',
        due_date: payload.dueDate || null,
        due_time: payload.dueTime || null,
        status: 'pending',
      })
      .select()
      .single()

    return {
      task: data ? mapTaskFromDb(data) : null,
      error: error ? formatSupabaseError(error, { feature: 'task', operation: 'create' }) : null,
    }
  },

  async updateTask(userId, taskId, payload) {
    if (!supabase || !userId) return { task: null, error: null }
    const { data, error } = await supabase
      .from('tasks')
      .update({
        title: payload.title.trim(),
        description: payload.description?.trim() ?? '',
        priority: payload.priority,
        due_date: payload.dueDate || null,
        due_time: payload.dueTime || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', taskId)
      .eq('user_id', userId)
      .select()
      .single()

    return {
      task: data ? mapTaskFromDb(data) : null,
      error: error ? formatSupabaseError(error, { feature: 'task', operation: 'create' }) : null,
    }
  },

  async setTaskStatus(userId, taskId, status, completedAt) {
    if (!supabase || !userId) return { task: null, error: null }
    const { data, error } = await supabase
      .from('tasks')
      .update({
        status,
        completed_at: completedAt,
        updated_at: new Date().toISOString(),
      })
      .eq('id', taskId)
      .eq('user_id', userId)
      .select()
      .single()

    return {
      task: data ? mapTaskFromDb(data) : null,
      error: error ? formatSupabaseError(error, { feature: 'task', operation: 'create' }) : null,
    }
  },

  async deleteTask(userId, taskId) {
    if (!supabase || !userId) return { error: null }
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', taskId)
      .eq('user_id', userId)
    return {
      error: error ? formatSupabaseError(error, { feature: 'task', operation: 'delete' }) : null,
    }
  },

  async createStarterPet(userId, { speciesId, customName }) {
    if (!supabase || !userId) return { pet: null, error: null }
    const { data, error } = await supabase.rpc('claim_starter_pet', {
      p_species_id: speciesId,
      p_custom_name: customName.trim(),
    })

    if (error) {
      return {
        pet: null,
        error: formatSupabaseError(error, { feature: 'pet', operation: 'starter' }),
      }
    }

    return {
      pet: data?.pet ? mapOwnedPetFromDb(data.pet) : null,
      error: null,
    }
  },

  async claimStreakPetReward(milestoneId) {
    if (!supabase) return { result: null, error: null }
    const { data, error } = await supabase.rpc('claim_streak_pet_reward', {
      p_milestone_id: milestoneId,
    })

    if (error) {
      return {
        result: null,
        error: formatSupabaseError(error, { feature: 'pet', operation: 'unlock' }),
      }
    }

    return {
      result: data
        ? {
            status: data.status,
            milestoneId: data.milestoneId,
            pet: data.pet ? mapOwnedPetFromDb(data.pet) : null,
            species: data.species ?? null,
          }
        : null,
      error: null,
    }
  },

  async enqueueXpReward(userId, { taskId, ownedPetId, xpAmount, completionEventId }) {
    if (!supabase || !userId) return { error: null }
    const { error } = await supabase
      .from('xp_reward_outbox')
      .upsert(
        {
          user_id: userId,
          task_id: taskId,
          owned_pet_id: ownedPetId,
          xp_amount: xpAmount,
          completion_event_id: completionEventId,
          status: 'pending',
        },
        { onConflict: 'user_id,completion_event_id', ignoreDuplicates: true },
      )
    return {
      error: error
        ? formatSupabaseError(error, { feature: 'progression', operation: 'xp' })
        : null,
    }
  },

  async deleteOwnAccount({ confirmation, email, password }) {
    if (!supabase) {
      return { deleted: false, error: 'Supabase is not configured.' }
    }

    // Re-authenticate with current password before invoking permanent deletion
    if (email && password) {
      const { error: reauthError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (reauthError) {
        return {
          deleted: false,
          error: formatSupabaseError(reauthError, {
            feature: 'auth',
            operation: 'reauthenticate',
          }),
        }
      }
    }

    try {
      const { data, error } = await supabase.functions.invoke('delete-account', {
        body: { confirmation },
      })

      if (error) {
        const msg = String(error.message || '').toLowerCase()
        if (msg.includes('failed to send a request') || msg.includes('relay')) {
          return {
            deleted: false,
            error:
              'Account deletion service is currently unavailable. Ensure the delete-account Edge Function is deployed.',
          }
        }
        return {
          deleted: false,
          error: formatSupabaseError(error, {
            feature: 'profile_settings',
            operation: 'settings',
          }),
        }
      }

      if (data?.error) {
        return { deleted: false, error: String(data.error) }
      }

      return { deleted: Boolean(data?.deleted), error: null }
    } catch (err) {
      return {
        deleted: false,
        error: formatSupabaseError(err, {
          feature: 'profile_settings',
          operation: 'settings',
        }),
      }
    }
  },

  async recoverPendingXpReward(completionEventId) {
    if (!supabase) return { recovered: false, alreadyAwarded: false, error: null }
    const { data, error } = await supabase.rpc('recover_pending_xp_reward', {
      p_completion_event_id: completionEventId,
    })
    if (error) {
      return {
        recovered: false,
        alreadyAwarded: false,
        error: formatSupabaseError(error, { feature: 'progression', operation: 'xp' }),
      }
    }
    return {
      recovered: Boolean(data?.recovered),
      alreadyAwarded: Boolean(data?.alreadyAwarded),
      status: data?.status ?? null,
      ownedPetId: data?.ownedPetId ?? null,
      xpAmount: data?.xpAmount ?? 10,
      error: null,
    }
  },

  async recordTaskCompletionStreak(taskId, timeZone = 'UTC') {
    if (!supabase || !taskId) return { recorded: false, qualifyingDate: null, error: null }
    const { data, error } = await supabase.rpc('record_task_completion_streak', {
      p_task_id: taskId,
      p_timezone: timeZone || 'UTC',
    })
    return {
      recorded: Boolean(data?.recorded),
      qualifyingDate: data?.qualifyingDate ?? null,
      error: error
        ? formatSupabaseError(error, { feature: 'progression', operation: 'streak' })
        : null,
    }
  },

  async evaluatePetEvolution(ownedPetId) {
    if (!supabase || !ownedPetId) {
      return { evolved: false, newStage: null, events: [], error: null }
    }
    const { data, error } = await supabase.rpc('evaluate_owned_pet_evolution', {
      p_owned_pet_id: ownedPetId,
    })
    if (error) {
      return {
        evolved: false,
        newStage: null,
        events: [],
        error: formatSupabaseError(error, { feature: 'pet', operation: 'evolve' }),
      }
    }
    return {
      evolved: Boolean(data?.evolved),
      newStage: data?.newStage ?? null,
      events: Array.isArray(data?.events) ? data.events : [],
      error: null,
    }
  },

  async updateProfile(userId, { displayName, avatarId }) {
    if (!supabase || !userId) return { error: null }
    const { error } = await supabase
      .from('profiles')
      .update({
        display_name: displayName,
        avatar_id: avatarId,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId)
    return {
      error: error ? formatSupabaseError(error, { feature: 'task', operation: 'delete' }) : null,
    }
  },

  async updatePreferences(userId, settings) {
    if (!supabase || !userId) return { error: null }
    const { error } = await supabase
      .from('user_preferences')
      .upsert({
        user_id: userId,
        theme: settings.theme,
        accent: settings.accent,
        notifications: settings.notifications,
        date_format: settings.dateFormat,
        first_day_of_week: settings.firstDayOfWeek,
        timezone: settings.timeZone,
        updated_at: new Date().toISOString(),
      })
    return {
      error: error ? formatSupabaseError(error, { feature: 'task', operation: 'delete' }) : null,
    }
  },

  async switchActivePet(ownedPetId) {
    if (!supabase) return { error: null }
    const { error } = await supabase.rpc('switch_active_pet', {
      p_owned_pet_id: ownedPetId,
    })
    return {
      error: error ? formatSupabaseError(error, { feature: 'task', operation: 'delete' }) : null,
    }
  },

  async recordTaskCompletionXp({ taskId, ownedPetId, xpAmount, completionEventId }) {
    if (!supabase) return { awarded: false, error: null }
    const { data, error } = await supabase.rpc('record_task_completion_xp', {
      p_task_id: taskId,
      p_owned_pet_id: ownedPetId,
      p_xp_amount: xpAmount,
      p_completion_event_id: completionEventId,
    })
    return {
      awarded: Boolean(data),
      error: error ? formatSupabaseError(error) : null,
    }
  },

  async savePushSubscription(userId, subscription) {
    if (!supabase || !userId || !subscription?.endpoint) return { error: null }
    const json = subscription.toJSON ? subscription.toJSON() : subscription
    const keys = json?.keys ?? {}
    const { error } = await supabase.from('push_subscriptions').upsert(
      {
        user_id: userId,
        endpoint: subscription.endpoint,
        p256dh: keys.p256dh ?? '',
        auth: keys.auth ?? '',
        user_agent: typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 200) : '',
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,endpoint' },
    )
    return { error: error ? formatSupabaseError(error) : null }
  },

  async deletePushSubscription(userId, endpoint) {
    if (!supabase || !userId || !endpoint) return { error: null }
    const { error } = await supabase
      .from('push_subscriptions')
      .delete()
      .eq('user_id', userId)
      .eq('endpoint', endpoint)
    return { error: error ? formatSupabaseError(error) : null }
  },
}
