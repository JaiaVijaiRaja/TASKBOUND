-- TASKBOUND Session 16 — Row Level Security Policies & Atomic RPCs

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.user_preferences enable row level security;
alter table public.pet_species enable row level security;
alter table public.tasks enable row level security;
alter table public.owned_pets enable row level security;
alter table public.xp_transactions enable row level security;
alter table public.streak_history enable row level security;
alter table public.pet_unlock_history enable row level security;
alter table public.evolution_history enable row level security;

-- Pet Species: public read-only catalogue
create policy "Anyone can read pet species"
  on public.pet_species for select
  using (true);

-- Profiles: owner-only
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- User Preferences: owner-only
create policy "Users can view own preferences"
  on public.user_preferences for select
  using (auth.uid() = user_id);

create policy "Users can upsert own preferences"
  on public.user_preferences for insert
  with check (auth.uid() = user_id);

create policy "Users can update own preferences"
  on public.user_preferences for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Tasks: owner-only CRUD
create policy "Users can manage own tasks"
  on public.tasks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Owned Pets: owner-only
create policy "Users can view own pets"
  on public.owned_pets for select
  using (auth.uid() = user_id);

create policy "Users can insert own pets"
  on public.owned_pets for insert
  with check (auth.uid() = user_id);

create policy "Users can update own pets"
  on public.owned_pets for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- XP Transactions: owner-only read & insert (immutable)
create policy "Users can view own xp transactions"
  on public.xp_transactions for select
  using (auth.uid() = user_id);

create policy "Users can insert own xp transactions"
  on public.xp_transactions for insert
  with check (auth.uid() = user_id);

-- Streak History: owner-only read & insert
create policy "Users can view own streak history"
  on public.streak_history for select
  using (auth.uid() = user_id);

create policy "Users can insert own streak history"
  on public.streak_history for insert
  with check (auth.uid() = user_id);

-- Pet Unlock History: owner-only read & insert
create policy "Users can view own unlock history"
  on public.pet_unlock_history for select
  using (auth.uid() = user_id);

create policy "Users can insert own unlock history"
  on public.pet_unlock_history for insert
  with check (auth.uid() = user_id);

-- Evolution History: owner-only read & insert
create policy "Users can view own evolution history"
  on public.evolution_history for select
  using (auth.uid() = user_id);

create policy "Users can insert own evolution history"
  on public.evolution_history for insert
  with check (auth.uid() = user_id);

-- Auto-create profile and preferences on new Supabase Auth user
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, email)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), 'Adventurer'),
    new.email
  )
  on conflict (id) do nothing;

  insert into public.user_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Transactional RPC: safely switch active pet for the authenticated user
create or replace function public.switch_active_pet(p_owned_pet_id uuid)
returns void
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  if not exists (
    select 1 from public.owned_pets
    where id = p_owned_pet_id and user_id = v_user_id
  ) then
    raise exception 'Owned pet not found';
  end if;

  update public.owned_pets
  set is_active = false
  where user_id = v_user_id and is_active = true;

  update public.owned_pets
  set is_active = true
  where id = p_owned_pet_id and user_id = v_user_id;
end;
$$;

-- Transactional RPC: atomically record task completion XP for the active pet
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
begin
  if v_user_id is null then
    raise exception 'Authentication required';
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
    v_user_id, p_owned_pet_id, p_task_id, p_xp_amount, 'task_completion', p_completion_event_id
  )
  on conflict (user_id, completion_event_id) do nothing;

  if not found then
    return false;
  end if;

  update public.owned_pets
  set current_xp = current_xp + p_xp_amount
  where id = p_owned_pet_id and user_id = v_user_id;

  return true;
end;
$$;
