# SESSION 37 — PROJECT MOBIUS: Mobile Experience Quality Audit Report

**Project:** TASKBOUND  
**Website:** `https://taskbound-vert.vercel.app`  
**Audit Type:** Code-Level & Responsive Architecture Audit (Read-Only; No Source Code Modified)  
**Priority:** Mobile UX (`320px`, `360px`, `375px`, `390px`, `412px`, `430px`, `480px`) + Desktop Regression Check

---

## 1. Executive Summary

The **PROJECT TRINITY** responsive architecture (`ResponsiveProvider`, `useResponsiveExperience`, `DesktopShell`, `TabletShell`, `MobileShell`, `MobileBottomNav`) cleanly separates navigation and layout shells across Mobile (`< 768px`), Tablet (`768px–1023px`), and Desktop (`>= 1024px`) without duplicating business logic or Supabase integration.

However, a deep inspection of all pages, forms, cards, modals, and auth screens identified **8 concrete mobile UX issues** (0 Critical `P0`, 3 High `P1`, 3 Medium `P2`, 2 Low `P3`) caused by missing `min-w-0` flex guards, non-wrapping `Card` headers, desktop-calibrated `AuthLayout` vertical offsets (`pt-[31vh]`), `DragonCompanion` fixed bottom-corner overlap on narrow screens, and sub-44px mobile touch targets.

**Live Browser Visual QA Status:** **NOT TESTED** — Chrome remote debugging was unavailable (`DevToolsActivePort` ENOENT on the local environment), so live visual rendering across viewports could not be captured. All findings below are strictly grounded in direct source/CSS inspection.

---

## 2. Routes Inspected (Code-Level)

| Route | Component | Access Type | Inspected |
| --- | --- | --- | --- |
| `/login` | `LoginPage.jsx` | Public | Yes (code) |
| `/signup` | `SignUpPage.jsx` | Public | Yes (code) |
| `/forgot-password` | `ForgotPasswordPage.jsx` | Public | Yes (code) |
| `/reset-password` | `ResetPasswordPage.jsx` | Public / Recovery-gated | Yes (code) |
| `/verify-email` | `VerifyEmailPage.jsx` | Public / Callback | Yes (code) |
| `/onboarding` | `OnboardingPage.jsx` | Protected (Auth + Verified) | Yes (code) |
| `/select-pet` | `PetSelectionPage.jsx` | Protected (Auth + Verified) | Yes (code) |
| `/tasks` | `Tasks.jsx` | Protected (`AppLayout`) | Yes (code) |
| `/pets` | `MyPets.jsx` | Protected (`AppLayout`) | Yes (code) |
| `/statistics` | `Statistics.jsx` | Protected (`AppLayout`) | Yes (code) |
| `/settings` | `Settings.jsx` | Protected (`AppLayout`) | Yes (code) |
| `/profile` | `ProfilePage.jsx` | Protected (`AppLayout`) | Yes (code) |

---

## 3. Viewports & Evidence Status

- **Target Mobile Widths:** `320px`, `360px`, `375px`, `390px`, `412px`, `430px`, `480px` (Portrait & Landscape)
- **Live Browser Evidence:** **NOT TESTED** (Chrome DevTools connection failed: `Could not find DevToolsActivePort`).
- **Desktop Regression Check (Code-Level):** `DesktopShell.jsx` preserves `Sidebar`, `SpiderThreadController`, `Topbar`, and `max-w-6xl` layout at `>= 1024px`. No desktop layout regressions were introduced by `PROJECT TRINITY` or the Password Recovery fix.

---

## 4. Issues Discovered & Root-Cause Analysis

### P1 — High

1. **MOB-01: Quick-Add Task Input + Button Crowding on `320px–360px`**
   - **Location:** `src/pages/Tasks.jsx` lines 126–144
   - **Root Cause:** `<form className="flex gap-2">` contains `<input className="h-10 flex-1 ...">` without `min-w-0`. Because HTML `<input>` defaults to an intrinsic minimum width (`size=20`), `flex-1` without `min-w-0` prevents the input from shrinking below ~160–180px, crowding or clipping the `Quick Add` button inside `320px` viewports (`292px` inner width).

2. **MOB-02: `AuthLayout` Vertical Offset (`pt-[31vh]`) & `DragonCompanion` Overlap on Mobile/Landscape**
   - **Location:** `src/features/authentication/AuthLayout.jsx` lines 14, 29; `src/features/authentication/components/DragonCompanion.jsx` lines 39–44
   - **Root Cause:** `AuthLayout` applies `pt-[31vh]` unconditionally to align over the desktop castle/moon background artwork. On short screens (`320x568`) or mobile landscape (`667x375`), `pt-[31vh]` pushes the auth card down so the submit button sits below the fold. Additionally, `DragonCompanion` anchors `fixed` at `bottomY = vh - 92px` on `vw < 720`, overlapping the bottom of the full-width auth card.

3. **MOB-03: Non-Wrapping `Card` Headers on `Statistics` & `MonthlyActivityCalendar` (`320px–375px`)**
   - **Location:** `src/components/ui/Card.jsx` lines 28–34; `src/pages/Statistics.jsx` lines 85–111; `src/features/statistics/MonthlyActivityCalendar.jsx` lines 65–86
   - **Root Cause:** `Card` renders `<div className="flex items-start justify-between gap-4">` without `flex-wrap` or `flex-col sm:flex-row`. On `320px–375px`, `headerAction` (`[Daily | Weekly | Monthly]` or `[< Month Year >]` with `min-w-28`) forces the card title/description into an ultra-narrow column or causes horizontal crowding.

### P2 — Medium

4. **MOB-04: `MobileShell` Topbar Title Truncation at `320px`**
   - **Location:** `src/components/layout/MobileShell.jsx` lines 53–68; `src/components/common/BrandMark.jsx`
   - **Root Cause:** `BrandMark` (emblem + `TASKBOUND` with `tracking-[0.2em]`), divider, `pageTitle`, `HangingBulbToggle`, and account pill share one `h-14` row (`292px` inner width at `320px`), leaving minimal space for `pageTitle`.

5. **MOB-05: Sub-44px Touch Targets on `IconButton` (`sm`), `TaskFilters`, and `DateRangeSelector`**
   - **Location:** `src/components/ui/IconButton.jsx` line 9 (`h-8 w-8` = `32px`); `src/features/tasks/TaskFilters.jsx` line 30 (`h-9` = `36px`); `src/features/statistics/DateRangeSelector.jsx` line 23 (`h-9` = `36px`)
   - **Root Cause:** Interactive icon buttons (Edit/Delete in `TaskCard`, Prev/Next in `MonthlyActivityCalendar`) and filter pills are `32px–36px` tall instead of `44px` (`min-h-11` / `h-11 w-11`) on mobile touch screens.

6. **MOB-06: Long Unspaced Task Titles Not Protected Against Overflow**
   - **Location:** `src/features/tasks/TaskCard.jsx` lines 45–54
   - **Root Cause:** `<h3>` lacks `wrap-safe` (`overflow-wrap: anywhere`) or `break-words`, allowing long unspaced strings/URLs to push flex boundaries.

### P3 — Low

7. **MOB-07: `overflow-x-clip` Masks Child Overflow Rather Than Resolving Flex Shrink**
   - **Location:** `src/components/layout/MobileShell.jsx` line 52; `src/styles/index.css`
   - **Root Cause:** Global/shell `overflow-x-clip` hides horizontal scrollbars cleanly, but can mask inner flex clipping (such as `MOB-01` and `MOB-03`) unless child flex items also have `min-w-0` and `flex-wrap`.

8. **MOB-08: `PetSelectionPage` Section Headers Lack `flex-wrap` at `320px`**
   - **Location:** `src/pages/PetSelectionPage.jsx` lines 127, 152
   - **Root Cause:** `flex items-center justify-between` without `flex-wrap gap-2` can crowd `"Mythical Pets"` and `"6 Locked · Unlock via Streaks"` on `320px`.

---

## 5. Desktop Regression Findings

- **None found.** `DesktopShell.jsx` preserves the existing `Sidebar`, `SpiderThreadController`, `Topbar`, `HangingBulbToggle`, and `max-w-6xl` layout at `>= 1024px`.

---

## 6. Recommended Correction Order (Next Session)

1. **Fix `P1` layout/flex issues first:**
   - Add `min-w-0` to Quick Add `<input>` (or stack on `< 360px`) in `Tasks.jsx` (`MOB-01`).
   - Make `Card` header responsive (`flex-col gap-3 sm:flex-row sm:items-start sm:justify-between`) in `Card.jsx` (`MOB-03`).
   - Adjust `AuthLayout.jsx` (`pt-10 sm:pt-[22vh] lg:pt-[31vh]` or responsive top offset on short/mobile screens) and hide or reposition `DragonCompanion` on mobile/short viewports so it never covers auth inputs/buttons (`MOB-02`).
2. **Fix `P2` usability & wrapping:**
   - Compact `MobileShell` topbar at `< 360px` (e.g., hide `TASKBOUND` wordmark text on `< 380px` so the emblem + page title + bulb + avatar fit comfortably) (`MOB-04`).
   - Increase mobile touch targets to `min-h-10`/`min-h-11` on `IconButton`, `TaskFilters`, and `DateRangeSelector` (`MOB-05`).
   - Add `wrap-safe` / `break-words` to `TaskCard` title & description (`MOB-06`).
3. **Fix `P3` polish & run live Chrome DevTools visual QA** across `320px`, `375px`, `430px`, `667x375`, and `1280x800`.

---

## 7. Untested Items

- Live rendered screenshots and computed DOM bounding-box checks in Google Chrome across all mobile viewports (`320px–480px`) and authenticated routes (`/tasks`, `/pets`, `/statistics`, `/settings`, `/profile`, `/onboarding`, `/select-pet`) remain **NOT TESTED** pending Chrome remote debugging availability.
