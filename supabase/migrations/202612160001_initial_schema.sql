-- TASKBOUND Session 16 — Initial Normalized PostgreSQL Schema
-- Review carefully before applying to any live database.

create extension if not exists "pgcrypto";

-- 1. Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Adventurer',
  email text,
  avatar_id text not null default 'user',
  timezone text not null default 'UTC',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. User Preferences
create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  theme text not null default 'dark',
  accent text not null default 'electric-blue',
  notifications jsonb not null default '{"taskReminders": true, "dailyProgressReminders": true, "petEvolutionAlerts": true, "streakMilestoneAlerts": true}'::jsonb,
  date_format text not null default 'MM/DD/YYYY',
  first_day_of_week text not null default 'monday',
  timezone text not null default 'UTC',
  updated_at timestamptz not null default now()
);

-- 3. Pet Species Catalogue
create table if not exists public.pet_species (
  id text primary key,
  name text not null,
  description text not null,
  rarity text not null check (rarity in ('Normal', 'Mythical')),
  evolution_config jsonb not null default '{}'::jsonb
);

insert into public.pet_species (id, name, description, rarity)
values
  ('cat', 'Cat', 'Alert, composed, and fiercely observant during quiet focus sessions.', 'Normal'),
  ('dog', 'Dog', 'Steadfast and loyal, always ready to guard your daily momentum.', 'Normal'),
  ('fish', 'Fish', 'Calm and fluid, thriving in steady, uninterrupted routines.', 'Normal'),
  ('lion', 'Lion', 'Bold and resolute, built for tackling high-priority challenges.', 'Normal'),
  ('phoenix', 'Phoenix', 'Radiant and resilient, rising stronger after every setback.', 'Mythical'),
  ('unicorn', 'Unicorn', 'Graceful and focused, channeling clarity into complex work.', 'Mythical'),
  ('dragon', 'Dragon', 'Ancient and formidable, awakened by disciplined daily mastery.', 'Mythical'),
  ('shadow-wolf', 'Shadow Wolf', 'Silent and relentless, tracking long-term goals through the night.', 'Mythical'),
  ('nine-tailed-fox', 'Nine-Tailed Fox', 'Clever and arcane, weaving strategy into every completed quest.', 'Mythical'),
  ('spirit-deer', 'Spirit Deer', 'Serene and ethereal, guiding balanced, sustainable progress.', 'Mythical')
on conflict (id) do nothing;

-- 4. Tasks
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) >= 2 and char_length(title) <= 100),
  description text not null default '',
  priority text not null default 'Medium' check (priority in ('Low', 'Medium', 'High')),
  due_date date,
  due_time time,
  status text not null default 'pending' check (status in ('pending', 'completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz
);

create index if not exists idx_tasks_user_status on public.tasks(user_id, status);
create index if not exists idx_tasks_user_due_date on public.tasks(user_id, due_date);

-- 5. Owned Pets
create table if not exists public.owned_pets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  species_id text not null references public.pet_species(id),
  custom_name text not null check (char_length(trim(custom_name)) >= 2 and char_length(custom_name) <= 20),
  current_xp integer not null default 0 check (current_xp >= 0),
  current_stage text not null default 'Baby' check (current_stage in ('Baby', 'Youngling', 'Adolescent', 'Adult', 'Legendary')),
  unlock_source text not null default 'starter',
  unlocked_at timestamptz not null default now(),
  is_active boolean not null default false
);

create index if not exists idx_owned_pets_user on public.owned_pets(user_id);
create unique index if not exists idx_owned_pets_single_active
  on public.owned_pets(user_id)
  where is_active = true;

-- 6. XP Transactions
create table if not exists public.xp_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  owned_pet_id uuid not null references public.owned_pets(id) on delete cascade,
  related_task_id uuid references public.tasks(id) on delete set null,
  xp_amount integer not null check (xp_amount > 0),
  transaction_type text not null default 'task_completion',
  completion_event_id text not null,
  created_at timestamptz not null default now(),
  unique (user_id, completion_event_id)
);

create index if not exists idx_xp_transactions_user_created on public.xp_transactions(user_id, created_at desc);

-- 7. Streak History
create table if not exists public.streak_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  qualifying_date date not null,
  completion_event_id text,
  created_at timestamptz not null default now(),
  unique (user_id, qualifying_date)
);

create index if not exists idx_streak_history_user_date on public.streak_history(user_id, qualifying_date desc);

-- 8. Pet Unlock History
create table if not exists public.pet_unlock_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  owned_pet_id uuid references public.owned_pets(id) on delete set null,
  milestone_id text not null,
  status text not null default 'unlocked',
  unlocked_at timestamptz not null default now(),
  unique (user_id, milestone_id)
);

-- 9. Evolution History
create table if not exists public.evolution_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  owned_pet_id uuid not null references public.owned_pets(id) on delete cascade,
  previous_stage text not null,
  new_stage text not null,
  event_key text not null,
  total_xp integer not null check (total_xp >= 0),
  evolved_at timestamptz not null default now(),
  unique (user_id, event_key)
);

create index if not exists idx_evolution_history_pet on public.evolution_history(owned_pet_id, evolved_at desc);
