-- TASKBOUND — Safe Pet Ownership & XP Progression Migration
-- 1. Preserves all existing owned_pets, xp_transactions, and user progress.
-- 2. Adds non-destructive lifetime_xp tracking on owned_pets.
-- 3. Allows Supabase Dashboard Table Editor (postgres / supabase_admin / service_role)
--    to edit current_xp while keeping strict trigger protection against client tampering.

alter table public.owned_pets
  add column if not exists lifetime_xp integer not null default 0 check (lifetime_xp >= 0);

-- Backfill lifetime_xp from existing current_xp without reducing any existing values
update public.owned_pets
set lifetime_xp = greatest(lifetime_xp, current_xp)
where lifetime_xp < current_xp;

-- Update progression protection trigger:
--   * Client roles (authenticated, anon) still cannot directly modify current_xp or lifetime_xp.
--   * Dashboard/admin roles (postgres, supabase_admin, service_role) can edit XP in Table Editor.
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

    -- Keep lifetime_xp >= current_xp when XP is updated via RPC or Dashboard
    if new.current_xp is distinct from old.current_xp and new.lifetime_xp = old.lifetime_xp then
      new.lifetime_xp := greatest(old.lifetime_xp, new.current_xp);
    end if;
  end if;

  return new;
end;
$$;

-- Update record_task_completion_xp RPC to increment both current_xp and lifetime_xp atomically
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

  return true;
end;
$$;
