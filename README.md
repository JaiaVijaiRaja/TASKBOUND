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
