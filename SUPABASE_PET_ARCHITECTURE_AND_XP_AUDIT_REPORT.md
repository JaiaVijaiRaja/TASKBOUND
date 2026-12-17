# TASKBOUND — Supabase Pet Ownership, XP Progression & Table Editing Audit Report

- **Date:** 2026-12-17
- **Scope:** Complete inspection of Supabase migrations, `owned_pets`, `xp_transactions`, triggers, RPCs, RLS policies, frontend services, and root-cause analysis of Supabase Dashboard Table Editor XP editing failure.

---

## 1. Existing Database Architecture Report

TASKBOUND uses 9 normalized PostgreSQL tables in `public`:
1. `profiles` (`id` PK -> `auth.users(id)`)
2. `user_preferences` (`user_id` PK -> `auth.users(id)`)
3. `pet_species` (`id` PK — 10 species catalogue, `Normal` / `Mythical`)
4. `tasks` (`id` PK, `user_id` FK)
5. `owned_pets` (`id` PK, `user_id` FK, `species_id` FK -> `pet_species(id)`, partial unique index `idx_owned_pets_single_active` where `is_active = true`)
6. `xp_transactions` (`id` PK, `user_id` FK, `owned_pet_id` FK -> `owned_pets(id)`, `related_task_id` FK -> `tasks(id)`, `unique (user_id, completion_event_id)`)
7. `streak_history` (`id` PK, `user_id` FK, `unique (user_id, qualifying_date)`)
8. `pet_unlock_history` (`id` PK, `user_id` FK, `owned_pet_id` FK -> `owned_pets(id)`, `unique (user_id, milestone_id)`)
9. `evolution_history` (`id` PK, `user_id` FK, `owned_pet_id` FK -> `owned_pets(id)`, `unique (user_id, event_key)`)

---

## 2. Identified Problems & Root Causes

### Root Cause: Why Lion's XP Could Not Be Edited in Supabase Dashboard Table Editor
- **Cause:** `trg_protect_owned_pet_progression` (`BEFORE UPDATE ON public.owned_pets` in `202612160003_security_hardening.sql`) unconditionally checked:
  ```sql
  if current_setting('app.allow_xp_rpc', true) is distinct from 'true' then
    raise exception 'Direct XP modification is not permitted';
  end if;
  ```
- **Why it blocked the Dashboard:** The Supabase Dashboard Table Editor executes updates as `postgres` / `supabase_admin` / `service_role` without calling `record_task_completion_xp` (so `app.allow_xp_rpc` is `NULL`). Even though `owned_pets` is a normal base table with a UUID primary key (`id`) and writable `current_xp` column, the trigger rejected every manual Dashboard edit.
- **Secondary Gap Found:** `owned_pets` stored `current_xp` without an explicit `lifetime_xp` column.

---

## 3. Corrected Database Relationship Diagram

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : has
  AUTH_USERS ||--|| USER_PREFERENCES : has
  AUTH_USERS ||--o{ TASKS : owns
  AUTH_USERS ||--o{ OWNED_PETS : owns
  PET_SPECIES ||--o{ OWNED_PETS : defines
  OWNED_PETS ||--o{ XP_TRANSACTIONS : receives
  TASKS ||--o{ XP_TRANSACTIONS : triggers
  OWNED_PETS ||--o{ EVOLUTION_HISTORY : records
  OWNED_PETS ||--o{ PET_UNLOCK_HISTORY : unlocked_via
  AUTH_USERS ||--o{ STREAK_HISTORY : logs
```

---

## 4. SQL Migration Files

Created non-destructive migration:
- [202612170001_pet_xp_dashboard_and_lifetime.sql](file:///c:/WORK%20LAB-SL19/Workstation/MY%20PROJECT/ANTIGRAVITY/TODO/supabase/migrations/202612170001_pet_xp_dashboard_and_lifetime.sql)
  - Adds `lifetime_xp integer not null default 0 check (lifetime_xp >= 0)` to `public.owned_pets` and backfills `lifetime_xp = greatest(lifetime_xp, current_xp)` without modifying/deleting existing rows.
  - Updates `protect_owned_pet_progression()` so `authenticated` / `anon` clients remain strictly blocked from direct XP edits (`app.allow_xp_rpc` required), while privileged Dashboard/admin roles (`current_user in ('postgres', 'supabase_admin', 'service_role')`) can edit XP in the Supabase Table Editor.
  - Updates `record_task_completion_xp(...)` to increment both `current_xp` and `lifetime_xp` atomically.

---

## 5. Updated Backend & Frontend Synchronization

- [supabaseDataService.js](file:///c:/WORK%20LAB-SL19/Workstation/MY%20PROJECT/ANTIGRAVITY/TODO/src/services/supabaseDataService.js): Updated `mapOwnedPetFromDb` to expose `lifetimeXp: row.lifetime_xp ?? currentXp`.
- Existing `AppContext.jsx` + `supabaseDataService.js` sync (Session 21) persists starter pet creation, milestone unlocks, active pet switching (`switch_active_pet` RPC), XP awards (`record_task_completion_xp` RPC), and evolution (`recordPetEvolution`).

---

## 6. RLS Policy Verification

- `owned_pets`, `xp_transactions`, `evolution_history`, `pet_unlock_history`, `tasks`, `streak_history`, `profiles`, `user_preferences`: All have RLS enabled and owner-only `auth.uid() = user_id` policies; `anon` has all privileges revoked on user tables and `select`-only on `pet_species`.

---

## 7. Test Results

| Test Case | Description | Status | Evidence |
|---|---|---|---|
| Test 1–5 | Lion (450 XP) & Dragon (120 XP), switch to Dragon, complete task (+10 XP -> Dragon 130 XP, Lion 450 XP), switch back to Lion (450 XP) | **PASS (Automated Unit)** | `tests/petOwnershipAudit.test.mjs` |
| Full Suite | `node --test tests/*.test.mjs` | **PASS** | `18/18` tests passed |
| Lint & Build | `npm run lint` + `npm run build` | **PASS** | `oxlint` `0` warnings/errors (`172` files); `vite build` succeeded |
| Test 6–8 (Live Auth DB) | Live refresh, cross-user RLS deny, and Dashboard XP edit after applying `202612170001` | **BLOCKED / PENDING** | `202612170001_pet_xp_dashboard_and_lifetime.sql` must be applied to the live Supabase project, and authenticated test accounts are not configured in `.env` |

---

## 8. Remaining Manual Step

Apply [202612170001_pet_xp_dashboard_and_lifetime.sql](file:///c:/WORK%20LAB-SL19/Workstation/MY%20PROJECT/ANTIGRAVITY/TODO/supabase/migrations/202612170001_pet_xp_dashboard_and_lifetime.sql) in the Supabase Dashboard SQL Editor (or `supabase db push`) to enable manual `current_xp` editing in the Dashboard Table Editor and add `lifetime_xp` on the live database.
