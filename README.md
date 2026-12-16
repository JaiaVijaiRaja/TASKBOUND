# EIDOLON

**EIDOLON** is a gamified personal productivity web application inspired by dark fantasy RPG progression systems. Users complete daily tasks, earn XP, maintain streaks, unlock virtual companions, collect pets, and evolve their active companion.

## Technology Stack

- **Frontend:** React 19 (JavaScript)
- **Build Tool:** Vite
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Icons:** Lucide React
- **Backend / Auth (Planned):** Supabase
- **Linting:** Oxlint

## Project Structure

```text
src/
  assets/         Static media and bundled assets
  components/
    common/       Shared brand and domain-agnostic components
    layout/       Application shells and structural wrappers
    ui/           Reusable primitive UI components
  constants/      Application-wide constants and route definitions
  contexts/       React Context providers
  features/       Feature-scoped modules (auth, tasks, pets, progression, streaks)
  hooks/          Reusable custom React hooks
  pages/          Top-level route/page components
  services/       External API and backend service clients
  styles/         Global styles and Tailwind CSS theme tokens
  utils/          Pure helper and formatting utilities
public/
  pets/           Companion and pet visual assets
  backgrounds/    Environment and backdrop assets
  icons/          Static icon assets
```

## Available Scripts

- `npm run dev` — Start the local Vite development server
- `npm run build` — Build the production bundle into `dist/`
- `npm run preview` — Preview the production build locally
- `npm run lint` — Run Oxlint across the codebase

## Getting Started

```bash
npm install
npm run dev
```

## Supabase Setup

1. Create a Supabase project at [supabase.com](https://supabase.com).
2. Copy `.env.example` to `.env` and fill in your public project credentials:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - Never expose your `service_role` key in frontend code or `.env`.
3. Review and apply the SQL migrations in `supabase/migrations/` in order:
   - `supabase/migrations/202612160001_initial_schema.sql`
   - `supabase/migrations/202612160002_rls_and_functions.sql`
4. Restart `npm run dev` so Vite loads the environment variables.

