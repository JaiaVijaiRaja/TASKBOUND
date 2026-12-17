-- TASKBOUND Session 25 — Secure Pet Unlock RPCs & Durable XP Recovery Outbox
-- Non-destructive migration: preserves all existing user records, owned pets, XP, and streaks.

-- ============================================================================
-- 1. DURABLE XP REWARD OUTBOX
-- ============================================================================
create table if not exists public.xp_reward_outbox (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  task_id uuid not null references public.tasks(id) on delete cascade,
  owned_pet_id uuid not null references public.owned_pets(id) on delete cascade,
  completion_event_id text not null,
  xp_amount integer not null default 10 check (xp_amount = 10),
  status text not null default 'pending' check (status in ('pending', 'processing', 'completed', 'failed')),
  attempt_count integer not null default 0 check (attempt_count >= 0),
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz,
  unique (user_id, completion_event_id)
);

create index if not exists idx_xp_reward_outbox_user_status
  on public.xp_reward_outbox(user_id, status);

alter table public.xp_reward_outbox enable row level security;

revoke all on public.xp_reward_outbox from anon;
revoke delete on public.xp_reward_outbox from authenticated;

drop policy if exists "Users can view own xp outbox" on public.xp_reward_outbox;
create policy "Users can view own xp outbox"
  on public.xp_reward_outbox for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own xp outbox" on public.xp_reward_outbox;
create policy "Users can insert own xp outbox"
  on public.xp_reward_outbox for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.tasks t
      where t.id = task_id and t.user_id = auth.uid()
    )
    and exists (
      select 1 from public.owned_pets p
      where p.id = owned_pet_id and p.user_id = auth.uid()
    )
  );

drop policy if exists "Users can update own xp outbox" on public.xp_reward_outbox;
create policy "Users can update own xp outbox"
  on public.xp_reward_outbox for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================================
-- 2. IDEMPOTENT XP RECOVERY RPC (honors pinned owned_pet_id)
-- ============================================================================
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

grant execute on function public.recover_pending_xp_reward(text) to authenticated;

-- ============================================================================
-- 3. SERVER-SIDE STARTER PET & MILESTONE UNLOCK RPCs
-- ============================================================================
create or replace function public.claim_starter_pet(
  p_species_id text,
  p_custom_name text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_existing public.owned_pets%rowtype;
  v_trimmed_name text := trim(coalesce(p_custom_name, ''));
  v_species public.pet_species%rowtype;
  v_created public.owned_pets%rowtype;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  perform pg_advisory_xact_lock(hashtext(v_user_id::text || ':starter_pet'));

  select * into v_existing
  from public.owned_pets
  where user_id = v_user_id
  order by unlocked_at asc
  limit 1;

  if found then
    return jsonb_build_object('created', false, 'pet', row_to_json(v_existing));
  end if;

  if char_length(v_trimmed_name) < 2 or char_length(v_trimmed_name) > 20 then
    raise exception 'Pet name must be between 2 and 20 characters';
  end if;

  select * into v_species
  from public.pet_species
  where id = p_species_id and rarity = 'Normal';

  if not found then
    raise exception 'Invalid starter pet species';
  end if;

  insert into public.owned_pets (
    user_id, species_id, custom_name, current_xp, lifetime_xp, current_stage, unlock_source, is_active
  )
  values (
    v_user_id, v_species.id, v_trimmed_name, 0, 0, 'Baby', 'starter', true
  )
  returning * into v_created;

  return jsonb_build_object('created', true, 'pet', row_to_json(v_created));
end;
$$;

create or replace function public.claim_streak_pet_reward(p_milestone_id text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_required_days integer;
  v_reward_type text;
  v_allowed_rarities text[];
  v_current_streak integer := 0;
  v_prev_date date := null;
  v_row record;
  v_chosen public.pet_species%rowtype;
  v_created public.owned_pets%rowtype;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  -- Serialize concurrent claims for the same user & milestone
  perform pg_advisory_xact_lock(hashtext(v_user_id::text || ':' || coalesce(p_milestone_id, '')));

  case p_milestone_id
    when 'streak-3' then
      v_required_days := 3;
      v_reward_type := 'bonus';
      v_allowed_rarities := array[]::text[];
    when 'streak-7' then
      v_required_days := 7;
      v_reward_type := 'pet';
      v_allowed_rarities := array['Normal', 'Mythical'];
    when 'streak-14' then
      v_required_days := 14;
      v_reward_type := 'pet';
      v_allowed_rarities := array['Normal', 'Mythical'];
    when 'streak-30' then
      v_required_days := 30;
      v_reward_type := 'pet';
      v_allowed_rarities := array['Normal', 'Mythical'];
    when 'streak-60' then
      v_required_days := 60;
      v_reward_type := 'pet';
      v_allowed_rarities := array['Mythical'];
    when 'streak-100' then
      v_required_days := 100;
      v_reward_type := 'pet';
      v_allowed_rarities := array['Mythical'];
    else
      raise exception 'Invalid milestone';
  end case;

  if exists (
    select 1 from public.pet_unlock_history
    where user_id = v_user_id and milestone_id = p_milestone_id
  ) then
    raise exception 'Milestone already claimed';
  end if;

  -- Compute latest consecutive run length from server-side streak_history
  for v_row in
    select distinct qualifying_date
    from public.streak_history
    where user_id = v_user_id
    order by qualifying_date asc
  loop
    if v_prev_date is not null and v_row.qualifying_date = v_prev_date + 1 then
      v_current_streak := v_current_streak + 1;
    else
      v_current_streak := 1;
    end if;
    v_prev_date := v_row.qualifying_date;
  end loop;

  if v_current_streak < v_required_days then
    raise exception 'Insufficient streak for this milestone';
  end if;

  if v_reward_type <> 'pet' then
    insert into public.pet_unlock_history (user_id, owned_pet_id, milestone_id, status)
    values (v_user_id, null, p_milestone_id, 'bonus_claimed');

    return jsonb_build_object(
      'status', 'bonus_claimed',
      'milestoneId', p_milestone_id,
      'pet', null
    );
  end if;

  -- Uniform random selection among unowned eligible species
  select *
  into v_chosen
  from public.pet_species s
  where s.rarity = any(v_allowed_rarities)
    and not exists (
      select 1 from public.owned_pets p
      where p.user_id = v_user_id and p.species_id = s.id
    )
  order by random()
  limit 1;

  if not found then
    insert into public.pet_unlock_history (user_id, owned_pet_id, milestone_id, status)
    values (v_user_id, null, p_milestone_id, 'exhausted');

    return jsonb_build_object(
      'status', 'category_exhausted',
      'milestoneId', p_milestone_id,
      'pet', null
    );
  end if;

  insert into public.owned_pets (
    user_id, species_id, custom_name, current_xp, lifetime_xp, current_stage, unlock_source, is_active
  )
  values (
    v_user_id, v_chosen.id, v_chosen.name, 0, 0, 'Baby', p_milestone_id, false
  )
  returning * into v_created;

  insert into public.pet_unlock_history (user_id, owned_pet_id, milestone_id, status)
  values (v_user_id, v_created.id, p_milestone_id, 'pet_unlocked');

  return jsonb_build_object(
    'status', 'pet_unlocked',
    'milestoneId', p_milestone_id,
    'pet', row_to_json(v_created),
    'species', row_to_json(v_chosen)
  );
end;
$$;

grant execute on function public.claim_starter_pet(text, text) to authenticated;
grant execute on function public.claim_streak_pet_reward(text) to authenticated;

-- ============================================================================
-- 4. LOCK DOWN DIRECT CLIENT INSERT ON owned_pets & pet_unlock_history
-- ============================================================================
drop policy if exists "Users can insert own pets" on public.owned_pets;
drop policy if exists "Users can insert own unlock history" on public.pet_unlock_history;

revoke insert on public.owned_pets from authenticated;
revoke insert on public.pet_unlock_history from authenticated;
