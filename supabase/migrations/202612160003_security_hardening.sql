-- TASKBOUND Session 17 — Security Hardening Migration
-- Non-destructive hardening of RLS policies, grants, triggers, and RPC validation.

-- 1. Restrict anonymous role access: anon may only read public pet_species catalogue
revoke all on public.profiles from anon;
revoke all on public.user_preferences from anon;
revoke all on public.tasks from anon;
revoke all on public.owned_pets from anon;
revoke all on public.xp_transactions from anon;
revoke all on public.streak_history from anon;
revoke all on public.pet_unlock_history from anon;
revoke all on public.evolution_history from anon;

revoke insert, update, delete on public.pet_species from anon, authenticated;
grant select on public.pet_species to anon, authenticated;

-- 2. Enforce append-only immutability on audit/progression history tables
revoke update, delete on public.xp_transactions from authenticated;
revoke update, delete on public.streak_history from authenticated;
revoke update, delete on public.pet_unlock_history from authenticated;
revoke update, delete on public.evolution_history from authenticated;

-- 3. Tighten RLS INSERT policies to validate cross-table ownership relationships
drop policy if exists "Users can insert own xp transactions" on public.xp_transactions;
create policy "Users can insert own xp transactions"
  on public.xp_transactions for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.owned_pets p
      where p.id = owned_pet_id and p.user_id = auth.uid()
    )
    and (
      related_task_id is null
      or exists (
        select 1 from public.tasks t
        where t.id = related_task_id and t.user_id = auth.uid()
      )
    )
  );

drop policy if exists "Users can insert own unlock history" on public.pet_unlock_history;
create policy "Users can insert own unlock history"
  on public.pet_unlock_history for insert
  with check (
    auth.uid() = user_id
    and (
      owned_pet_id is null
      or exists (
        select 1 from public.owned_pets p
        where p.id = owned_pet_id and p.user_id = auth.uid()
      )
    )
  );

drop policy if exists "Users can insert own evolution history" on public.evolution_history;
create policy "Users can insert own evolution history"
  on public.evolution_history for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.owned_pets p
      where p.id = owned_pet_id and p.user_id = auth.uid()
    )
  );

-- 4. Protect profiles.email and profiles.created_at from client-side spoofing
create or replace function public.protect_profile_immutable_fields()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.id := old.id;
  new.email := old.email;
  new.created_at := old.created_at;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_immutable on public.profiles;
create trigger trg_protect_profile_immutable
  before update on public.profiles
  for each row execute function public.protect_profile_immutable_fields();

-- 5. Protect owned_pets.current_xp and owned_pets.user_id from direct client tampering
create or replace function public.protect_owned_pet_progression()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.id := old.id;
  new.user_id := old.user_id;
  new.species_id := old.species_id;
  new.unlocked_at := old.unlocked_at;

  if new.current_xp is distinct from old.current_xp then
    if current_setting('app.allow_xp_rpc', true) is distinct from 'true' then
      raise exception 'Direct XP modification is not permitted';
    end if;
    if new.current_xp < old.current_xp then
      raise exception 'XP cannot be reduced';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_protect_owned_pet_progression on public.owned_pets;
create trigger trg_protect_owned_pet_progression
  before update on public.owned_pets
  for each row execute function public.protect_owned_pet_progression();

-- 6. Harden record_task_completion_xp RPC: verify task ownership, completed status, and fixed reward bounds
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
  set current_xp = current_xp + v_reward
  where id = p_owned_pet_id and user_id = v_user_id;

  return true;
end;
$$;
