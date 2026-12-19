# PROJECT TRINITY — Architecture & Responsive Implementation Report

**Project:** TASKBOUND  
**Architecture:** Three Experiences. One Application. (`Desktop`, `Tablet`, `Mobile`)  
**Production URL:** `https://taskbound-vert.vercel.app/`

---

## 1. Executive Summary

PROJECT TRINITY introduces a centralized viewport-driven presentation layer for TASKBOUND while keeping authentication, Supabase data persistence, React state (`AppContext`, `AuthContext`, `ThemeContext`), routing, XP, streaks, and pet progression completely unified.

Instead of a single `md:` (`768px`) split that forced tablets onto a cramped `256px` desktop sidebar and mobile onto an extra slide-over menu trigger, TASKBOUND now renders three dedicated presentation shells:

1. **Desktop Experience (`>= 1024px`)**: Preserves the full collapsible `Sidebar` (`w-64`), `SpiderThreadController`, `Topbar`, and `max-w-6xl` content column.
2. **Tablet Experience (`768px – 1023px`)**: Introduces a compact `w-20` navigation rail (`Tasks`, `Pets`, `Stats`, `Settings`) with an expandable slide-over drawer, tablet-tuned `px-5 py-6 sm:px-6` spacing, `HangingBulbToggle`, and profile menu.
3. **Mobile Experience (`< 768px`)**: Introduces a mobile-first compact sticky header (`BrandMark`, page title, `HangingBulbToggle`, account menu), fluid `px-3.5 pt-4 pb-24` main container, and a thumb-friendly fixed `MobileBottomNav` with safe-area padding (`pb-[env(safe-area-inset-bottom)]`).

---

## 2. Centralized Breakpoint & Experience Detection

- **Pure Resolver & Constants:** `src/contexts/responsiveContext.js`
  - `EXPERIENCES`: `'mobile' | 'tablet' | 'desktop'`
  - `BREAKPOINTS`:
    - Mobile: `< 768px` (`MOBILE_MAX: 767`)
    - Tablet: `768px` to `1023px` (`TABLET_MIN: 768`, `TABLET_MAX: 1023`)
    - Desktop: `>= 1024px` (`DESKTOP_MIN: 1024`)
  - Functions: `resolveExperienceFromWidth(width)`, `resolveOrientation(width, height)`, `getViewportInfo(width, height)`
- **Provider:** `src/contexts/ResponsiveContext.jsx` (`ResponsiveProvider` mounted in `src/main.jsx`)
  - Listens to `window` `resize` and `orientationchange` via `requestAnimationFrame` and avoids redundant state updates when viewport values are unchanged.
- **Hook:** `src/hooks/useResponsiveExperience.js` (`useResponsiveExperience()`)
  - Exposes `{ experience, width, height, orientation, isMobile, isTablet, isDesktop, isPortrait, isLandscape }`.

---

## 3. Component Inventory

### Shared Infrastructure (Unchanged Core Logic)
- `src/contexts/AuthContext.jsx`, `src/contexts/AppContext.jsx`, `src/contexts/ThemeContext.jsx`
- `src/services/supabaseDataService.js`, `src/services/supabaseAuthService.js`
- `src/pages/*` (`Tasks.jsx`, `MyPets.jsx`, `Statistics.jsx`, `Settings.jsx`, `Profile.jsx`)
- `src/components/layout/AppLayout.jsx` (dispatches `DesktopShell`, `TabletShell`, or `MobileShell` while sharing `syncError` / `pendingXpRewards` banners, `PetUnlockModal`, `EvolutionModal`, and `ThemeTransitionOverlay`)

### Desktop Presentation (`>= 1024px`)
- `src/components/layout/DesktopShell.jsx`
- `src/components/layout/Sidebar.jsx`
- `src/components/layout/SpiderThreadController.jsx`
- `src/components/layout/Topbar.jsx`

### Tablet Presentation (`768px – 1023px`)
- `src/components/layout/TabletShell.jsx` (compact rail + expandable drawer + tablet topbar with `HangingBulbToggle`)

### Mobile Presentation (`< 768px`)
- `src/components/layout/MobileShell.jsx` (compact sticky topbar + `HangingBulbToggle` + account menu + bottom-cleared workspace)
- `src/components/layout/MobileBottomNav.jsx` (4-column bottom navigation bar with `min-h-[48px]` touch targets and safe-area inset support)

---

## 4. Dynamic Sizing & Overflow Guards

- **`src/styles/index.css`:**
  - `overflow-x: clip` on `html` and `body` to prevent horizontal scrollbars across small screens without breaking `position: sticky`.
  - Added `.fluid-grid-cards` (`grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr))`) and `.wrap-safe` (`min-width: 0; overflow-wrap: anywhere`).
- **`src/components/ui/Modal.jsx`:**
  - Constrained dialog panel to `max-h-[90dvh] flex flex-col overflow-hidden` with `min-h-0 flex-1 overflow-y-auto` on the body so tall modals remain scrollable and never clip on `320px–375px` mobile screens.
- **`src/features/authentication/AuthLayout.jsx`:**
  - Added `min-w-0` to the header title wrapper to prevent long titles from pushing `AuthCompanionPeek`.

---

## 5. Verification Results

| Check | Command / Scope | Result |
| --- | --- | --- |
| Automated Unit Tests | `npm test` (`node --test tests/*.test.mjs`) | **PASSED** (`34/34` tests passed, including `6` new tests in `tests/responsiveExperience.test.mjs`) |
| Linter | `npm run lint` (`oxlint`) | **PASSED** (`0` warnings, `0` errors across `188` files) |
| Production Build | `npm run build` (`vite build`) | **PASSED** (built `dist/` cleanly in `1.07s`) |
| Live Browser Viewport QA | Visual rendering across `320px`, `375px`, `768px`, `1024px`, `1440px` | **NOT TESTED** (not executed in a live Chrome DevTools session during this run; recommended for manual/visual verification) |

---

## 6. Recommended Manual Visual Verification Checklist

- [ ] Mobile (`320px`, `375px`, `390px`, `430px`): Confirm `MobileBottomNav` and `MobileShell` header fit cleanly, `HangingBulbToggle` works, and no horizontal overflow occurs on `Tasks`, `My Pets`, `Statistics`, `Settings`, or `Modal` dialogs.
- [ ] Tablet (`768px`, `820px`, `912px` portrait & landscape): Confirm `TabletShell` rail (`w-20`), expandable drawer, and 2-column grids display without cramping.
- [ ] Desktop (`1024px`, `1280px`, `1440px`, `1920px`): Confirm `DesktopShell` preserves the collapsible `Sidebar` and `SpiderThreadController`.
