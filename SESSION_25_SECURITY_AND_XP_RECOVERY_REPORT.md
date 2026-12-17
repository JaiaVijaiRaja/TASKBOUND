# TASKBOUND — Session 25 Final Implementation Report

**Gameplay Security & Reliable XP Recovery**

- **Date:** 2026-12-17
- **Migration Created:** `supabase/migrations/202612170002_secure_pet_unlock_and_xp_outbox.sql`

---

## REPORT A — PET UNLOCK SECURITY IMPLEMENTATION

### 1. Previous Architecture & Security Weakness
- Previously, random species selection (`Math.random()`) ran on the frontend in `AppContext.jsx`, and authenticated clients could potentially `INSERT` directly into `public.owned_pets` or `public.pet_unlock_history` via Supabase REST APIs if they satisfied the `auth.uid() = user_id` RLS policy.

### 2. Database & RLS Changes (`202612170002_secure_pet_unlock_and_xp_outbox.sql`)
- **Dropped Direct Client `INSERT` Policies & Privileges:**
  - Dropped `"Users can insert own pets"` on `public.owned_pets` and `"Users can insert own unlock history"` on `public.pet_unlock_history`.
  - Executed `revoke insert on public.owned_pets from authenticated;` and `revoke insert on public.pet_unlock_history from authenticated;`.
- **New `SECURITY DEFINER` RPCs (`set search_path = public`):**
  1. `public.claim_starter_pet(p_species_id text, p_custom_name text)`: Validates `auth.uid()`, acquires `pg_advisory_xact_lock`, prevents duplicate starter pets, validates `Normal` species & name length (2–20), inserts `owned_pets` (`is_active = true`, `unlock_source = 'starter'`).
  2. `public.claim_streak_pet_reward(p_milestone_id text)`: Validates `auth.uid()`, acquires `pg_advisory_xact_lock` per `(user_id, milestone_id)`, validates milestone rules (`streak-3` bonus; `streak-7/14/30` Normal/Mythical; `streak-60/100` Mythical), computes the user's consecutive streak server-side from `public.streak_history`, prevents duplicate claims via `pet_unlock_history`, selects a uniform random unowned eligible species via `order by random() limit 1`, inserts `owned_pets` (`is_active = false`, `current_xp = 0`, `lifetime_xp = 0`, `current_stage = 'Baby'`) and `pet_unlock_history` atomically, and returns `{ status, milestoneId, pet, species }`.

### 3. Frontend Integration
- `src/services/supabaseDataService.js`: `createStarterPet` now calls `claim_starter_pet` RPC; added `claimStreakPetReward(milestoneId)` calling `claim_streak_pet_reward` RPC.
- `src/contexts/AppContext.jsx`: Replaced client-side `Math.random()` unlock insertion with `supabaseDataService.claimStreakPetReward(milestone.id)` and wired the returned `pet` + `species` to `PetUnlockModal`.

### 4. Test Results & Remaining Limitations
- **Unit & Simulation Tests (`tests/gameMechanicsAndErrorAudit.test.mjs`, `tests/petOwnershipAudit.test.mjs`):** **PASS** (uniform distribution, duplicate exclusion, active pet preservation).
- **Live Authenticated RPC / Direct REST Rejection Tests:** **NOT TESTED** in CLI (requires applying `202612170002_secure_pet_unlock_and_xp_outbox.sql` to the live Supabase project and running with authenticated test accounts).

---

## REPORT B — XP RECOVERY IMPLEMENTATION

### 1. Previous Failure Scenario
- If a task completion succeeded in `public.tasks` but `record_task_completion_xp` failed (e.g. network drop), the user had to restore and re-complete the task or reconcile manually.

### 2. New Recovery Architecture & Idempotency
- **Database Outbox (`public.xp_reward_outbox`):**
  - Stores `(user_id, task_id, owned_pet_id, completion_event_id, xp_amount, status, attempt_count, last_error, completed_at)` with `unique (user_id, completion_event_id)` and owner-only RLS (no `DELETE`).
  - Pins `owned_pet_id` at task-completion time so switching pets before recovery never redirects XP to another pet.
- **Idempotent Recovery RPC (`public.recover_pending_xp_reward(p_completion_event_id text)`):**
  - Locks the outbox row `FOR UPDATE`, marks `processing`, verifies task completion, inserts into `xp_transactions` (`on conflict (user_id, completion_event_id) do nothing`), increments `current_xp` and `lifetime_xp` on the pinned `owned_pet_id` via `app.allow_xp_rpc = 'true'`, and marks the outbox row `completed`.

### 3. Frontend Recovery Workflow
- `src/features/progression/xpRecoveryService.js`: Manages durable local outbox persistence (`taskbound_xp_outbox_v1`, cleared on `signOut` via `userCacheManager.js`).
- `src/contexts/AppContext.jsx`:
  - Enqueues pending XP rewards before calling `recordTaskCompletionXp`.
  - If XP fails, keeps the task `completed`, marks the outbox item `failed`, and notifies `"Your task is saved. XP reward is pending recovery."`
  - `recoverPendingXpRewards()` runs automatically when the browser fires `'online'` or when the user clicks **Recover Rewards** in `AppLayout.jsx`.

### 4. Test Results & Remaining Limitations
- **Unit Tests (`tests/session25SecurityAndRecovery.test.mjs`):** **PASS** (pinned `ownedPetId`, refresh persistence, duplicate `completionEventId` idempotency, logout cleanup).
- **Full Test Suite (`node --test tests/*.test.mjs`):** **PASS** (`22/22` passed).
- **Lint (`npm run lint`):** **PASS** (`oxlint`: `0` warnings, `0` errors across `175` files).
- **Production Build (`npm run build`):** **PASS** (`vite build` succeeded).
- **Live Authenticated Recovery Tests:** **NOT TESTED** in CLI (requires applying `202612170002_secure_pet_unlock_and_xp_outbox.sql` and testing with authenticated Supabase accounts).

---

## Manual Supabase Dashboard Steps Required

1. Open the **Supabase Dashboard → SQL Editor** and execute:
   - `supabase/migrations/202612170001_pet_xp_dashboard_and_lifetime.sql` (if not yet applied)
   - `supabase/migrations/202612170002_secure_pet_unlock_and_xp_outbox.sql`
2. Verify in **Database → Functions** that `claim_starter_pet`, `claim_streak_pet_reward`, and `recover_pending_xp_reward` exist and are granted to `authenticated`.
