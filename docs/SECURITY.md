# TASKBOUND Security Architecture & Hardening Guide

## 1. Security Architecture Overview

TASKBOUND uses a defense-in-depth model combining:
- **Client-side route & validation guards:** React Router `ProtectedRoute`, `AuthContext`, and pure input validators.
- **Database-level Row Level Security (RLS):** Every user-owned PostgreSQL table enforces `auth.uid()` ownership checks.
- **Database constraints & triggers:** Unique indexes, check constraints, immutable audit tables, and `BEFORE UPDATE` triggers prevent client-side tampering.
- **Transactional RPCs:** Sensitive multi-row operations (`switch_active_pet`, `record_task_completion_xp`) execute server-side using `auth.uid()`.

## 2. Row Level Security (RLS) Overview

| Table | RLS Enabled | Access Model |
|---|---|---|
| `pet_species` | Yes | Public read-only (`SELECT`); `INSERT/UPDATE/DELETE` revoked from `anon` and `authenticated` |
| `profiles` | Yes | Owner-only (`auth.uid() = id`); `id`, `email`, and `created_at` protected against client spoofing via trigger |
| `user_preferences` | Yes | Owner-only (`auth.uid() = user_id`) |
| `tasks` | Yes | Owner-only CRUD (`auth.uid() = user_id`) |
| `owned_pets` | Yes | Owner-only `SELECT/INSERT/UPDATE`; `current_xp` protected via `protect_owned_pet_progression` trigger |
| `xp_transactions` | Yes | Owner-only `SELECT/INSERT`; verifies `owned_pet_id` and `related_task_id` ownership; `UPDATE/DELETE` revoked |
| `streak_history` | Yes | Owner-only `SELECT/INSERT`; `UPDATE/DELETE` revoked |
| `pet_unlock_history` | Yes | Owner-only `SELECT/INSERT`; verifies `owned_pet_id` ownership when present; `UPDATE/DELETE` revoked |
| `evolution_history` | Yes | Owner-only `SELECT/INSERT`; verifies `owned_pet_id` ownership; `UPDATE/DELETE` revoked |

Anonymous (`anon`) access is revoked from all user-owned tables.

## 3. Database Integrity Rules

- **Single Active Pet:** Partial unique index `idx_owned_pets_single_active` on `owned_pets(user_id) WHERE is_active = true`.
- **Duplicate XP Prevention:** `UNIQUE (user_id, completion_event_id)` on `xp_transactions` + `record_task_completion_xp` RPC verifying task ownership, `status = 'completed'`, active pet ownership, and fixed reward (`10 XP`).
- **Duplicate Streak Prevention:** `UNIQUE (user_id, qualifying_date)` on `streak_history`.
- **Duplicate Milestone Prevention:** `UNIQUE (user_id, milestone_id)` on `pet_unlock_history`.
- **Duplicate Evolution Prevention:** `UNIQUE (user_id, event_key)` on `evolution_history`.

## 4. Authentication & Error Handling

- Authentication is managed centrally via `AuthContext` and `authService` (`supabase.auth`).
- `ProtectedRoute` blocks unauthenticated access when Supabase is configured and redirects to `/login`.
- `formatSupabaseError` maps error codes into safe user-facing messages and never leaks raw PostgreSQL constraint or schema details.

## 5. Environment Variable Safety

- `.env` and `.env.*` are excluded in `.gitignore` (except `.env.example`).
- `.env.example` contains placeholder values only.
- Only `VITE_SUPABASE_URL` and the public `VITE_SUPABASE_ANON_KEY` are exposed to the Vite frontend.
- **Never** expose `service_role` keys in frontend code or `VITE_*` variables.

## 6. Applying SQL Migrations Safely

Review and apply migrations in order in your Supabase SQL Editor or via Supabase CLI (`supabase db push`):
1. `supabase/migrations/202612160001_initial_schema.sql`
2. `supabase/migrations/202612160002_rls_and_functions.sql`
3. `supabase/migrations/202612160003_security_hardening.sql`

## 7. Security Testing Checklist (Manual Live Verification)

Once connected to a live Supabase project with two test accounts (User A and User B):
1. Verify unauthenticated requests to `profiles`, `tasks`, `owned_pets`, and `xp_transactions` fail with `401`/`403` or empty results.
2. Verify `pet_species` is readable by `anon` and `authenticated`, and rejects writes.
3. Verify User A cannot `SELECT`, `INSERT`, `UPDATE`, or `DELETE` User B's rows.
4. Verify User A cannot insert an `xp_transactions` row referencing User B's `owned_pet_id` or `related_task_id`.
5. Verify direct `UPDATE` on `owned_pets.current_xp` raises `Direct XP modification is not permitted`.
6. Verify calling `record_task_completion_xp` twice for the same `completion_event_id` returns `false` on the second call.
7. Verify `streak_history`, `pet_unlock_history`, and `evolution_history` reject duplicate keys.

## 8. Known Limitations

- Live RLS penetration tests against a hosted Supabase PostgreSQL instance have not yet been executed because `.env` credentials are not configured in this workspace.
- In local preview mode (when `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` are unset), `ProtectedRoute` permits local UI exploration using `localStorage` adapters.
- `owned_pets.current_stage` updates for evolution are not yet wrapped in a dedicated server-side `evolve_owned_pet` RPC; this should be added before production launch if client-side stage tampering must be blocked identically to `current_xp`.
