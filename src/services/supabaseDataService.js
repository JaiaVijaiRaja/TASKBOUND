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
  return {
    id: row.id,
    speciesId: row.species_id,
    customName: row.custom_name,
    rarity: species?.rarity ?? 'Normal',
    stage: row.current_stage,
    currentXp: row.current_xp ?? 0,
    unlockedAt: row.unlocked_at,
    unlockSource: row.unlock_source ?? 'starter',
    isActive: Boolean(row.is_active),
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
      ] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
        supabase.from('user_preferences').select('*').eq('user_id', userId).maybeSingle(),
        supabase.from('tasks').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
        supabase.from('owned_pets').select('*').eq('user_id', userId).order('unlocked_at', { ascending: true }),
        supabase.from('xp_transactions').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
        supabase.from('streak_history').select('*').eq('user_id', userId).order('qualifying_date', { ascending: true }),
        supabase.from('pet_unlock_history').select('*').eq('user_id', userId).order('unlocked_at', { ascending: false }),
        supabase.from('evolution_history').select('*').eq('user_id', userId).order('evolved_at', { ascending: false }),
      ])

      const firstError =
        profileRes.error ||
        prefsRes.error ||
        tasksRes.error ||
        petsRes.error ||
        txRes.error ||
        streakRes.error ||
        unlockRes.error ||
        evoRes.error

      if (firstError) {
        return { data: null, error: formatSupabaseError(firstError) }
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
          unlockHistory: unlockRes.data ?? [],
          evolutionHistory: evoRes.data ?? [],
        },
        error: null,
      }
    } catch (err) {
      return { data: null, error: formatSupabaseError(err) }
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
    return { error: error ? formatSupabaseError(error) : null }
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
    return { error: error ? formatSupabaseError(error) : null }
  },

  async switchActivePet(ownedPetId) {
    if (!supabase) return { error: null }
    const { error } = await supabase.rpc('switch_active_pet', {
      p_owned_pet_id: ownedPetId,
    })
    return { error: error ? formatSupabaseError(error) : null }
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
}
