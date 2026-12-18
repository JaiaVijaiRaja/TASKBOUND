-- TASKBOUND Session 33 — PROJECT FORTRESS: Backend Authority & Security Hardening
-- Non-destructive migration: preserves all existing user records, pets, XP, stages, and streaks.
-- 1. Server-authoritative pet evolution (locks owned_pets.current_stage & evolution_history)
-- 2. Server-authoritative streak progression (locks streak_history direct inserts)
-- 3. Immutable XP reward outbox fields (prevents redirecting owned_pet_id/task_id/xp_amount)

-- ============================================================================
-- 1. LOCK DOWN owned_pets.current_stage & evolution_history
-- ============================================================================
create or replace function public.protect_owned_pet_progression()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  v_is_privileged boolean := current_user in ('postgres', 'supabase_admin', 'service_role');
begin
  new.id := old.id;
  new.user_id := old.user_id;
  new.species_id := old.species_id;
  new.unlocked_at := old.unlocked_at;

  if new.current_xp is distinct from old.current_xp
     or new.lifetime_xp is distinct from old.lifetime_xp then
    if not v_is_privileged
       and current_setting('app.allow_xp_rpc', true) is distinct from 'true' then
      raise exception 'Direct XP modification is not permitted';
    end if;

    if not v_is_privileged and new.current_xp < old.current_xp then
      raise exception 'XP cannot be reduced';
    end if;

    if new.current_xp is distinct from old.current_xp and new.lifetime_xp = old.lifetime_xp then
      new.lifetime_xp := greatest(old.lifetime_xp, new.current_xp);
    end if;
  end if;

  if new.current_stage is distinct from old.current_stage then
    if not v_is_privileged
       and current_setting('app.allow_evolution_rpc', true) is distinct from 'true' then
      raise exception 'Direct stage modification is not permitted';
    end if;
  end if;

  return new;
end;
$$;

drop policy if exists "Users can insert own evolution history" on public.evolution_history;
revoke insert on public.evolution_history from authenticated;

-- Server-authoritative evolution evaluator using exact project thresholds
create or replace function public.evaluate_owned_pet_evolution(p_owned_pet_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_pet public.owned_pets%rowtype;
  v_rarity text;
  v_xp integer;
  v_thresholds integer[];
  v_stages text[] := array['Baby', 'Youngling', 'Adolescent', 'Adult', 'Legendary'];
  v_current_order integer;
  v_prev_stage text;
  v_i integer;
  v_event_key text;
  v_evolved boolean := false;
  v_events jsonb := '[]'::jsonb;
  v_now timestamptz := now();
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select * into v_pet
  from public.owned_pets
  where id = p_owned_pet_id and user_id = v_user_id
  for update;

  if not found then
    raise exception 'Owned pet not found';
  end if;

  select rarity into v_rarity
  from public.pet_species
  where id = v_pet.species_id;

  v_xp := greatest(coalesce(v_pet.current_xp, 0), coalesce(v_pet.lifetime_xp, 0));

  if v_pet.species_id = 'dragon' then
    v_thresholds := array[0, 100, 260, 560, 1100];
  elsif v_rarity = 'Mythical' then
    v_thresholds := array[0, 80, 220, 500, 1000];
  else
    v_thresholds := array[0, 50, 150, 350, 700];
  end if;

  v_current_order := array_position(v_stages, v_pet.current_stage);
  if v_current_order is null then
    v_current_order := 1;
  end if;
  v_prev_stage := v_stages[v_current_order];

  for v_i in (v_current_order + 1)..5 loop
    if v_xp >= v_thresholds[v_i] then
      v_event_key := v_pet.id::text || ':' || v_prev_stage || '->' || v_stages[v_i];

      insert into public.evolution_history (
        user_id, owned_pet_id, previous_stage, new_stage, event_key, total_xp, evolved_at
      )
      values (
        v_user_id, v_pet.id, v_prev_stage, v_stages[v_i], v_event_key, v_xp, v_now
      )
      on conflict (user_id, event_key) do nothing;

      if found then
        v_evolved := true;
        v_events := v_events || jsonb_build_object(
          'ownedPetId', v_pet.id,
          'previousStage', v_prev_stage,
          'newStage', v_stages[v_i],
          'eventKey', v_event_key,
          'totalXp', v_xp,
          'evolvedAt', v_now
        );
      end if;

      v_prev_stage := v_stages[v_i];
    end if;
  end loop;

  if v_prev_stage is distinct from v_pet.current_stage then
    perform set_config('app.allow_evolution_rpc', 'true', true);
    update public.owned_pets
    set current_stage = v_prev_stage
    where id = v_pet.id and user_id = v_user_id;
  end if;

  return jsonb_build_object(
    'evolved', v_evolved,
    'newStage', v_prev_stage,
    'events', v_events
  );
end;
$$;

grant execute on function public.evaluate_owned_pet_evolution(uuid) to authenticated;

-- Automatically evaluate evolution inside record_task_completion_xp & recover_pending_xp_reward
create or replace function public.record_task_completion_xp(
  p_task_id uuid,
  p_owned_pet_id uuid,
  p_xp_amount integer,
  p_completion_event_id text
)
returns boolean
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_reward integer := 10;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  if p_xp_amount is null or p_xp_amount <> v_reward then
    raise exception 'Invalid XP reward amount';
  end if;

  if not exists (
    select 1 from public.tasks
    where id = p_task_id and user_id = v_user_id and status = 'completed'
  ) then
    return false;
  end if;

  if not exists (
    select 1 from public.owned_pets
    where id = p_owned_pet_id and user_id = v_user_id and is_active = true
  ) then
    return false;
  end if;

  insert into public.xp_transactions (
    user_id, owned_pet_id, related_task_id, xp_amount, transaction_type, completion_event_id
  )
  values (
    v_user_id, p_owned_pet_id, p_task_id, v_reward, 'task_completion', p_completion_event_id
  )
  on conflict (user_id, completion_event_id) do nothing;

  if not found then
    return false;
  end if;

  perform set_config('app.allow_xp_rpc', 'true', true);

  update public.owned_pets
  set
    current_xp = current_xp + v_reward,
    lifetime_xp = greatest(lifetime_xp, current_xp) + v_reward
  where id = p_owned_pet_id and user_id = v_user_id;

  perform public.evaluate_owned_pet_evolution(p_owned_pet_id);

  return true;
end;
$$;

create or replace function public.recover_pending_xp_reward(p_completion_event_id text)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_outbox public.xp_reward_outbox%rowtype;
  v_reward integer := 10;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select *
  into v_outbox
  from public.xp_reward_outbox
  where user_id = v_user_id
    and completion_event_id = p_completion_event_id
  for update;

  if not found then
    raise exception 'Pending XP reward not found';
  end if;

  if v_outbox.status = 'completed' then
    return jsonb_build_object(
      'recovered', false,
      'alreadyAwarded', true,
      'status', 'completed',
      'ownedPetId', v_outbox.owned_pet_id,
      'xpAmount', v_outbox.xp_amount
    );
  end if;

  update public.xp_reward_outbox
  set
    status = 'processing',
    attempt_count = attempt_count + 1,
    updated_at = now()
  where id = v_outbox.id;

  if not exists (
    select 1 from public.tasks
    where id = v_outbox.task_id
      and user_id = v_user_id
      and status = 'completed'
  ) then
    update public.xp_reward_outbox
    set status = 'failed', last_error = 'Task is not completed', updated_at = now()
    where id = v_outbox.id;

    return jsonb_build_object('recovered', false, 'alreadyAwarded', false, 'status', 'failed');
  end if;

  insert into public.xp_transactions (
    user_id, owned_pet_id, related_task_id, xp_amount, transaction_type, completion_event_id
  )
  values (
    v_user_id, v_outbox.owned_pet_id, v_outbox.task_id, v_reward, 'task_completion', p_completion_event_id
  )
  on conflict (user_id, completion_event_id) do nothing;

  if found then
    perform set_config('app.allow_xp_rpc', 'true', true);

    update public.owned_pets
    set
      current_xp = current_xp + v_reward,
      lifetime_xp = greatest(lifetime_xp, current_xp) + v_reward
    where id = v_outbox.owned_pet_id
      and user_id = v_user_id;

    perform public.evaluate_owned_pet_evolution(v_outbox.owned_pet_id);
  end if;

  update public.xp_reward_outbox
  set
    status = 'completed',
    last_error = null,
    completed_at = coalesce(completed_at, now()),
    updated_at = now()
  where id = v_outbox.id;

  return jsonb_build_object(
    'recovered', true,
    'alreadyAwarded', false,
    'status', 'completed',
    'ownedPetId', v_outbox.owned_pet_id,
    'xpAmount', v_reward
  );
end;
$$;

-- ============================================================================
-- 2. SERVER-AUTHORITATIVE STREAK PROGRESSION
-- ============================================================================
drop policy if exists "Users can insert own streak history" on public.streak_history;
revoke insert on public.streak_history from authenticated;

create or replace function public.record_task_completion_streak(
  p_task_id uuid,
  p_timezone text default 'UTC'
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_task public.tasks%rowtype;
  v_tz text := coalesce(nullif(trim(p_timezone), ''), 'UTC');
  v_qualifying_date date;
  v_today date;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select * into v_task
  from public.tasks
  where id = p_task_id and user_id = v_user_id and status = 'completed';

  if not found or v_task.completed_at is null then
    raise exception 'Completed task not found';
  end if;

  -- Validate timezone safely, falling back to UTC if unknown
  if not exists (select 1 from pg_timezone_names where name = v_tz) then
    v_tz := 'UTC';
  end if;

  v_qualifying_date := (v_task.completed_at at time zone v_tz)::date;
  v_today := (now() at time zone v_tz)::date;

  if v_qualifying_date > v_today then
    raise exception 'Invalid future qualifying date';
  end if;

  insert into public.streak_history (user_id, qualifying_date, completion_event_id)
  values (v_user_id, v_qualifying_date, v_task.id::text)
  on conflict (user_id, qualifying_date) do nothing;

  return jsonb_build_object(
    'recorded', found,
    'qualifyingDate', v_qualifying_date::text
  );
end;
$$;

grant execute on function public.record_task_completion_streak(uuid, text) to authenticated;

-- ============================================================================
-- 3. IMMUTABLE XP REWARD OUTBOX FIELDS
-- ============================================================================
create or replace function public.protect_xp_outbox_immutable_fields()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  v_is_privileged boolean := current_user in ('postgres', 'supabase_admin', 'service_role');
begin
  if not v_is_privileged then
    if new.id is distinct from old.id
       or new.user_id is distinct from old.user_id
       or new.task_id is distinct from old.task_id
       or new.owned_pet_id is distinct from old.owned_pet_id
       or new.completion_event_id is distinct from old.completion_event_id
       or new.xp_amount is distinct from old.xp_amount
       or new.created_at is distinct from old.created_at then
      raise exception 'Immutable XP outbox fields cannot be modified';
    end if;
  end if;

  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_protect_xp_outbox_immutable on public.xp_reward_outbox;
create trigger trg_protect_xp_outbox_immutable
  before update on public.xp_reward_outbox
  for each row execute function public.protect_xp_outbox_immutable_fields();
