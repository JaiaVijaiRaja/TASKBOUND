# TASKBOUND — Session 20 Audit Report

**Complete Supabase Database Architecture, Data Persistence & Synchronization Validation**

- **Date:** 2026-12-17
- **Scope:** Read-only code, schema, RLS, `localStorage`, and live `anon` connectivity audit
- **Safety:** No user data, XP, streaks, tasks, or pets were modified or deleted; no credentials or keys are included

---

## Executive Summary

While the PostgreSQL schema, Row Level Security (RLS) policies, triggers, and transactional RPCs in `supabase/migrations/` are well-structured and live on the connected Supabase project, **most frontend mutations in `AppContext.jsx` are not wired to `supabaseDataService.js`**. Tasks, starter pet selection, milestone pet unlocks, XP rewards, daily streaks, and pet evolutions currently persist **only to unscoped `localStorage` keys**.

---

## 1. Supabase Architecture Overview

| Area | Status | Evidence |
|---|---|---|
| Supabase Client (`src/services/supabaseClient.js`) | **PASS** | Uses `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` with `persistSession: true`, `autoRefreshToken: true`, `detectSessionInUrl: true`. |
| Secrets & `.gitignore` | **PASS** | `.env` is ignored in `.gitignore`; `.env.example` contains placeholders only; no `SERVICE_ROLE_KEY` in `.env` or `src/`. |
| Frontend-to-Supabase Data Flow | **FAIL** | `AppContext.jsx` hydrates partial state on login and writes most mutations to `localStorage` only. |

### Current Data-Flow Map

```text
Profile / Preferences Update:
  User Action -> AppContext -> profileService / settingsService (localStorage)
                            -> supabaseDataService (fire-and-forget, no await/error check)

Tasks / Starter Pet / Active Pet Switch / XP / Streaks / Unlocks / Evolution:
  User Action -> AppContext -> Feature Service (localStorage ONLY)
                            -> [MISSING] Supabase write / RPC call
```

---

## 2. Database Tables, Relationships & Live `anon` Check

Verified across `supabase/migrations/202612160001_initial_schema.sql`, `202612160002_rls_and_functions.sql`, and `202612160003_security_hardening.sql`, and checked against the live Supabase project with the `anon` client:

| Table | Primary Relationship | Live `anon` Check | Status |
|---|---|---|---|
| `public.pet_species` | Public catalogue (`id` PK, 10 species) | Readable (`count = 10`) | **PASS** |
| `public.profiles` | `id` -> `auth.users(id)` | `BLOCKED` | **PASS** |
| `public.user_preferences` | `user_id` -> `auth.users(id)` | `BLOCKED` | **PASS** |
| `public.tasks` | `user_id` -> `auth.users(id)` | `BLOCKED` | **PASS** |
| `public.owned_pets` | `user_id` -> `auth.users(id)`, `species_id` -> `pet_species(id)`, unique active index | `BLOCKED` | **PASS** |
| `public.xp_transactions` | `user_id`, `owned_pet_id` -> `owned_pets(id)`, `related_task_id` -> `tasks(id)`, `unique (user_id, completion_event_id)` | `BLOCKED` | **PASS** |
| `public.streak_history` | `user_id`, `unique (user_id, qualifying_date)` | `BLOCKED` | **PASS** |
| `public.pet_unlock_history` | `user_id`, `owned_pet_id`, `unique (user_id, milestone_id)` | `BLOCKED` | **PASS** |
| `public.evolution_history` | `user_id`, `owned_pet_id`, `unique (user_id, event_key)` | `BLOCKED` | **PASS** |

---

## 3. Domain-by-Domain Audit Results

| # | Domain | Status | Key Findings |
|---|---|---|---|
| 3 | User Profile & Auth Data | **FAIL (Partial)** | `handle_new_user` trigger & `trg_protect_profile_immutable` pass; `AppContext.updateProfile` calls `supabaseDataService.updateProfile` without `await` or error handling. |
| 4 | Initial Pet Selection | **FAIL** | `selectActivePet` in `AppContext.jsx` writes only to `localStorage` (`petCollectionService.addStarterPet`). No `owned_pets` insert in `supabaseDataService.js`. |
| 5 | Random Pet Unlocks | **FAIL** | `processStreakUnlocks` writes only to `localStorage`. `hydrateUserWorkspace` returns `unlockHistory`, but `AppContext.jsx` ignores it. |
| 6 | Active Pet & Collection | **FAIL** | `supabaseDataService.switchActivePet(ownedPetId)` exists and calls the `switch_active_pet` RPC, but `AppContext.switchActivePet` never calls it. |
| 7 | XP Transactions & Balance | **FAIL** | `supabaseDataService.recordTaskCompletionXp(...)` exists and calls the hardened `record_task_completion_xp` RPC, but `AppContext.toggleTaskStatus` never calls it. `petProgressMap` is not rebuilt from Supabase data on hydration. |
| 8 | Streak System | **FAIL** | `streakService.processTaskCompletion` writes only to `localStorage`. `hydrateUserWorkspace` returns `activeDates`, but `AppContext.jsx` ignores it and never writes to `streak_history`. |
| 9 | Task Management | **FAIL** | `createTask`, `updateTask`, `deleteTask`, and `toggleTaskStatus` write only to `localStorage`. `supabaseDataService.js` has no task write methods. |
| 10 | Evolution History | **FAIL** | `evolutionService.processCollectionPetEvolution` writes only to `localStorage`. `AppContext.jsx` ignores `data.evolutionHistory` on hydration and never writes to `evolution_history` or `owned_pets.current_stage`. |
| 11 | Statistics Consistency | **FAIL (Inherited)** | Calculation logic in `statisticsService` is real (no mock data), but relies on local/un-synced `tasks` and `streakState`. |
| 12 | User Preferences & Settings | **FAIL (Partial)** | `updatePreferences` is fire-and-forget without error surfacing; `sidebarCollapsed` is stored in `localStorage` only and absent from `user_preferences`. |
| 13 | Cross-Session & Multi-Tab Sync | **FAIL / NOT TESTED** | Unscoped `taskbound_*_v1` `localStorage` keys are not cleared on `signOut`, risking cross-user cache leakage on shared browsers. Live multi-tab & offline tests were not executed. |
| 14 | RLS & Security Hardening | **PASS / NOT TESTED** | Live `anon` access to all 8 user tables is `BLOCKED`; `pet_species` is readable (`10` rows). Authenticated cross-user penetration testing (User A vs User B) was `NOT TESTED` (no test accounts used). |

---

## 4. Classified Issues

### CRITICAL
1. **Core User Data Not Persisted to Supabase**
   - **Affected:** `src/contexts/AppContext.jsx`, `src/services/supabaseDataService.js`, `tasks`, `owned_pets`, `xp_transactions`, `streak_history`, `pet_unlock_history`, `evolution_history`.
   - **Root Cause:** `supabaseDataService.js` lacks write methods for tasks, starter/unlocked pets, streaks, and evolution, and `AppContext.jsx` never invokes `switchActivePet` or `recordTaskCompletionXp`.
2. **Unscoped `localStorage` Cache Leakage Across Accounts**
   - **Affected:** All `*StorageAdapter.js` / `petCollectionStorage.js` modules, `AuthContext.jsx` (`signOut`), `AppContext.jsx`.
   - **Root Cause:** Global `taskbound_*_v1` keys are loaded before auth hydration and not cleared on `signOut` or scoped by `user.id`.

### HIGH
3. **Incomplete Hydration in `AppContext.jsx`**
   - **Affected:** `src/contexts/AppContext.jsx` (lines 79–88).
   - **Root Cause:** `data.activeDates`, `data.unlockHistory`, and `data.evolutionHistory` returned by `hydrateUserWorkspace` are ignored, and `petProgressMap` is not reconstructed from Supabase `ownedPets` / `xpTransactions`.
4. **Silent Failure on `updateProfile` and `updatePreferences`**
   - **Affected:** `src/contexts/AppContext.jsx` (lines 184–186, 204–206).
   - **Root Cause:** Async Supabase calls are not awaited and errors are discarded.

### MEDIUM
5. **`sidebarCollapsed` Not Persisted to `user_preferences`**
   - **Affected:** `public.user_preferences`, `src/services/supabaseDataService.js`.
6. **No Cross-Session Refresh / Realtime Sync**
   - **Affected:** `src/contexts/AppContext.jsx` (hydrates only once when `user.id` changes).

### LOW
7. **Unused Legacy `localMigrationService.js`**
   - **Affected:** `src/features/migration/localMigrationService.js` (references outdated keys `taskbound_xp_transactions_v1` and `taskbound_streak_v1`).

---

## 5. Recommended Non-Destructive Repair Plan

1. **Extend `supabaseDataService.js`:** Add user-scoped CRUD and sync methods for `tasks`, `owned_pets` (starter + milestone unlocks), `streak_history`, `pet_unlock_history`, and `evolution_history`.
2. **Wire `AppContext.jsx` to Supabase:**
   - Hydrate all returned fields (`activeDates`, `unlockHistory`, `evolutionHistory`, and rebuild `petProgressMap`).
   - `await` Supabase writes on every mutation (including `switchActivePet` and `recordTaskCompletionXp`) and surface errors in context error states.
3. **Isolate/Clear Local Cache:** Scope or clear `taskbound_*_v1` `localStorage` keys and reset in-memory state on `signOut` and `user.id` transitions.
4. **Non-Destructive Schema Addition (Optional):** Add `sidebar_collapsed boolean not null default false` to `public.user_preferences` and map it in `supabaseDataService.js`.
