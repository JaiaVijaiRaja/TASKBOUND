# TASKBOUND

**Turn Tasks Into Progress.**

TASKBOUND is a gamified personal productivity and task-management web application. It combines a clean, focused SaaS workflow with dark-fantasy RPG companion progression—allowing users to organize daily tasks, earn XP, maintain daily streaks, unlock collectible virtual companions, and evolve their active pet.

---

## Problem Statement

Conventional to-do apps often feel repetitive and fail to sustain long-term daily consistency, while overly gamified habit trackers clutter the interface and obscure core task management. TASKBOUND bridges both worlds by keeping task execution fast and distraction-free while backing every completed task with durable progression, streaks, and collectible companions.

---

## Main Features

- **Focused Main Workspace:** Four primary authenticated pages—**My Tasks**, **My Pets**, **Statistics**, and **Settings**—plus **User Profile**, wrapped in a collapsible sidebar with an interactive hanging-spider-thread controller and a hanging light-bulb Light/Dark theme toggle.
- **Task Management:** Create, quick-add, search, edit, complete, restore, and delete tasks with descriptions, due dates/times, priority levels (`Low`, `Medium`, `High`), filters (`All`, `Pending`, `Completed`, `Today`), and sorting.
- **XP & Evolution Engine:** Completing eligible tasks awards `+10 XP` to the currently active companion via idempotent, server-validated transactions (`record_task_completion_xp`), driving 5-stage species-specific evolution (`Baby` → `Youngling` → `Adolescent` → `Adult` → `Legendary`).
- **Durable XP Outbox & Recovery:** Failed XP awards are queued in `xp_reward_outbox` with the pinned `owned_pet_id` and original `completion_event_id`, surviving refreshes and recovering safely without duplicate rewards.
- **Daily Streak & Server-Side Pet Unlocking:** Timezone-aware calendar-day streak tracking unlocks rewards at `3`, `7`, `14`, `30`, `60`, and `100` consecutive days via `claim_streak_pet_reward` on PostgreSQL (`Normal` + `Mythical` species, with `60` and `100` restricted to `Mythical`).
- **Productivity Analytics:** Real-data charts for daily/weekly/monthly completion trends, priority distribution, completion rate, and monthly activity calendar.
- **Centralized Error Handling & Diagnostics:** Normalized error categorization, sensitive-token redaction, deduplicated toast notifications, and React Error Boundaries.

---

## Technology Stack

- **Frontend:** React 19, JavaScript (ESM), React Router
- **Build & Tooling:** Vite, Oxlint, Node.js built-in test runner (`node --test`)
- **Styling & Icons:** Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React
- **Backend & Database:** Supabase (Authentication, PostgreSQL, Row Level Security, PL/pgSQL RPCs)

---

## Architecture Overview

```text
src/
  components/
    common/       BrandMark, ErrorBoundary
    layout/       AppLayout, Sidebar, HangingBulbToggle, SpiderThreadController, Topbar, MobileNavigation
    ui/           Reusable UI primitives (Card, Modal, ToastViewport, inputs, buttons)
  constants/      Route definitions and navigation items
  contexts/       AuthContext, AppContext, ThemeContext, NotificationContext
  features/       Domain modules (authentication, onboarding, tasks, pets, progression, streaks, statistics, profile, settings)
  hooks/          useAuth, useApp, useTheme, useNotifications, useDocumentTitle
  pages/          Route-level pages (Tasks, MyPets, Statistics, Settings, ProfilePage, Auth, Onboarding, PetSelection)
  services/       supabaseClient, supabaseDataService, userCacheManager, errors/
  styles/         Global design tokens and animations
supabase/
  migrations/     Ordered PostgreSQL schema, RLS, security hardening, and RPC migrations
tests/            Automated unit and simulation test suites
```

---

## Supabase Integration

TASKBOUND uses Supabase Auth (with email verification) and PostgreSQL with strict Row Level Security (`auth.uid() = user_id`):

- **Tables:** `profiles`, `user_preferences`, `pet_species`, `tasks`, `owned_pets`, `xp_transactions`, `streak_history`, `pet_unlock_history`, `evolution_history`, `xp_reward_outbox`
- **Core RPCs:** `claim_starter_pet`, `claim_streak_pet_reward`, `switch_active_pet`, `record_task_completion_xp`, `recover_pending_xp_reward`

### Migrations (Apply in Order)
1. `supabase/migrations/202612160001_initial_schema.sql`
2. `supabase/migrations/202612160002_rls_and_functions.sql`
3. `supabase/migrations/202612160003_security_hardening.sql`
4. `supabase/migrations/202612170001_pet_xp_dashboard_and_lifetime.sql`
5. `supabase/migrations/202612170002_secure_pet_unlock_and_xp_outbox.sql`

---

## XP & Pet Progression Rules

- **One Active Companion:** Users can own multiple pets (`Normal` and `Mythical`), but only one pet is active at a time (`idx_owned_pets_single_active`).
- **Isolated XP:** Only the active pet receives newly earned task XP (`+10 XP` per eligible task completion). Switching pets never transfers or resets XP.
- **Idempotency:** Each completion event uses a unique `completion_event_id` so restoring and re-completing a task or retrying recovery never grants duplicate XP.

---

## Installation & Setup

```bash
git clone <repository-url>
cd TODO
npm install
```

### Environment Variable Configuration

Copy `.env.example` to `.env` and add your public Supabase client credentials:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-public-anon-key
```

> **Security Note:** Never put your Supabase `service_role` key in `.env` or frontend code.

---

## Development & Testing Commands

- `npm run dev` — Start the local Vite development server
- `npm test` — Run all automated unit and simulation tests (`node --test tests/*.test.mjs`)
- `npm run lint` — Run Oxlint across the codebase
- `npm run build` — Build the production bundle into `dist/`
- `npm run preview` — Preview the production build locally

---

## Screenshots

- _Placeholder: My Tasks Workspace (Dark & Light Mode)_
- _Placeholder: My Pets Collection & Evolution Details_
- _Placeholder: Statistics & Monthly Activity Calendar_
- _Placeholder: Login & Onboarding Experience_

---

## Known Limitations

- **Supabase Built-In Email Rate Limit:** On Supabase Free Tier without Custom SMTP, built-in confirmation emails are rate-limited (~2 emails/hour). Configuring Custom SMTP in Supabase Auth Settings is recommended for public deployments.
- **`sidebarCollapsed` Preference:** Currently persisted locally in `localStorage` (`taskbound_settings_v1`) rather than a `user_preferences` database column.
- **Cross-Tab Sync:** Workspace data hydrates on login/session restore and explicit retry; live Supabase Realtime subscriptions across simultaneously open browser tabs are not enabled.
- **Interactive Browser E2E:** Automated unit, simulation, and live Supabase RPC/RLS checks are verified; interactive browser DOM testing should be spot-checked manually when Chrome DevTools remote debugging is unavailable.
