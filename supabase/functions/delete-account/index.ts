// Supabase Edge Function: delete-account
// Verifies the caller's JWT, deletes all user-owned TASKBOUND records,
// and permanently removes the authenticated user from auth.users.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const CONFIRMATION_PHRASE = 'DELETE MY ACCOUNT'
const activeDeletions = new Set<string>()

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405)
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

  if (!supabaseUrl || !supabaseAnonKey || !serviceRoleKey) {
    return jsonResponse({ error: 'Account deletion service is not configured.' }, 500)
  }

  const authHeader = req.headers.get('Authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return jsonResponse({ error: 'Authentication required.' }, 401)
  }

  let body: { confirmation?: string } = {}
  try {
    body = await req.json()
  } catch {
    return jsonResponse({ error: 'Invalid request payload.' }, 400)
  }

  if (body?.confirmation !== CONFIRMATION_PHRASE) {
    return jsonResponse({ error: 'Confirmation phrase does not match DELETE MY ACCOUNT.' }, 400)
  }

  // Verify the caller's JWT and derive user identity strictly from Supabase Auth
  const userClient = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false },
  })

  const {
    data: { user },
    error: authError,
  } = await userClient.auth.getUser()

  if (authError || !user?.id) {
    return jsonResponse({ error: 'Invalid or expired session. Please sign in again.' }, 401)
  }

  const userId = user.id

  if (activeDeletions.has(userId)) {
    return jsonResponse({ error: 'Account deletion is already in progress.' }, 409)
  }

  activeDeletions.add(userId)

  try {
    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false },
    })

    // Delete user-owned records in dependency-safe order (preserving global pet_species)
    const userTables = [
      { table: 'xp_reward_outbox', column: 'user_id' },
      { table: 'xp_transactions', column: 'user_id' },
      { table: 'evolution_history', column: 'user_id' },
      { table: 'pet_unlock_history', column: 'user_id' },
      { table: 'streak_history', column: 'user_id' },
      { table: 'owned_pets', column: 'user_id' },
      { table: 'tasks', column: 'user_id' },
      { table: 'user_preferences', column: 'user_id' },
      { table: 'profiles', column: 'id' },
    ]

    for (const { table, column } of userTables) {
      const { error: deleteTableError } = await adminClient
        .from(table)
        .delete()
        .eq(column, userId)

      if (deleteTableError) {
        return jsonResponse(
          { error: 'Unable to remove all user data. Please try again.' },
          500,
        )
      }
    }

    const { error: deleteUserError } = await adminClient.auth.admin.deleteUser(userId)
    if (deleteUserError) {
      const msg = String(deleteUserError.message || '').toLowerCase()
      if (msg.includes('not found')) {
        return jsonResponse({ error: 'This account has already been deleted.' }, 404)
      }
      return jsonResponse({ error: 'Unable to delete authentication account.' }, 500)
    }

    return jsonResponse({ deleted: true }, 200)
  } finally {
    activeDeletions.delete(userId)
  }
})
