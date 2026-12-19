# SESSION 41 — PROJECT MENAGERIE: Complete Pet Collection Gallery Report

**Project:** TASKBOUND  
**Scope:** Transform `My Pets` into a complete 10-species Pet Collection Gallery (`Available Pets`, `Locked Pets`, and `Streak Milestone Rewards`)

---

## 1. Initial Findings

1. **`MyPets.jsx` only displayed `ownedPets`** — unowned species from `PET_CATALOGUE` were invisible after onboarding, and there was no loading state (`isHydrating`) or retry button on `collectionError`.
2. **Authoritative Catalogue (`src/features/pets/petCatalogue.js`):** 10 species total — 4 `Normal` (`Cat`, `Dog`, `Fish`, `Lion`) and 6 `Mythical` (`Phoenix`, `Unicorn`, `Dragon`, `Shadow Wolf`, `Nine-Tailed Fox`, `Spirit Deer`).
3. **Backend Unlock Rules (`supabase/migrations/202612170002_secure_pet_unlock_and_xp_outbox.sql` — `claim_streak_pet_reward`):**
   - `streak-3`: `bonus` (no pet)
   - `streak-7`, `streak-14`, `streak-30`: random unowned `Normal` **or** `Mythical` pet (`array['Normal', 'Mythical']`)
   - `streak-60`, `streak-100`: random unowned `Mythical` pet (`array['Mythical']`)

---

## 2. Existing Bugs & Inconsistencies Discovered & Fixed

1. **Misleading Milestone Labels in `src/features/pets/milestoneConfig.js`:**
   - `streak-30` had `rewardLabel: 'Rare pet'` (there is no `Rare` rarity in `PET_RARITIES`).
   - `streak-100` had `rewardLabel: 'Legendary pet'` (`Legendary` is an evolution stage, not a rarity; the backend pool is `Mythical`).
   - Fixed all 6 milestone `rewardLabel` and `rewardDescription` strings to match the exact backend SQL pools without promising a guaranteed species.
2. **Missing Loading & Retry Handling in `MyPets.jsx`:**
   - Added `LoadingIndicator` while `isHydrating && availablePets.length === 0`, plus a `Retry` button on `collectionError`.

---

## 3. Files Changed

### Created
- `src/features/pets/petGalleryUtils.js` (`classifyPetCollection`, `getEligibleMilestonesForSpecies`, `formatLockedSpeciesUnlockHint`, `getMilestoneStatuses`)
- `src/features/pets/LockedPetCard.jsx` (non-selectable locked species card with actual artwork, lock badge, rarity badge, and transparent pool hint)
- `src/features/pets/MilestoneRewardsPanel.jsx` (6-milestone transparency panel showing backend reward pools, claimed status, and non-promissory random-selection notice)
- `tests/petGallery.test.mjs` (5 test blocks / 8 scenarios covering catalogue, deduplication, active pet, milestone SQL parity, and unlock hints)
- `SESSION_41_PROJECT_MENAGERIE_REPORT.md`

### Modified
- `src/features/pets/milestoneConfig.js` (aligned labels/descriptions with backend `claim_streak_pet_reward` RPC)
- `src/features/pets/CollectionSummary.jsx` (displays `Total Pets Owned` as `${ownedPets.length} / ${PET_CATALOGUE.length}`)
- `src/pages/MyPets.jsx` (added `Available Pets`, `Locked Pets`, `MilestoneRewardsPanel`, loading state, and error retry)

---

## 4. Catalogue Source & Ownership Classification Approach

- `classifyPetCollection(ownedPets, PET_CATALOGUE)` deduplicates `ownedPets` by `speciesId` into `availablePets`, then filters `PET_CATALOGUE` by `!ownedSpeciesIds.has(species.id)` into `lockedSpecies`.
- Owned pets appear exclusively in **Available Pets** with `OwnedPetCard` (stage, XP, active status, inspect, set active).
- Unowned species appear exclusively in **Locked Pets** with `LockedPetCard` (non-clickable/non-activatable, actual `/pets/<id>/baby/artwork.svg` artwork).

---

## 5. Verification Status

| Verification Type | Status | Details |
| --- | --- | --- |
| **Implemented** | Complete | All 3 sections (`Available Pets`, `Locked Pets`, `Streak Milestone Rewards`) implemented with responsive `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3` & `min-w-0` / `wrap-safe` guards |
| **Automated-Test Verified** | **PASSED** (`47/47`) | `npm test` (`node --test tests/*.test.mjs`) passed all 47 tests including `tests/petGallery.test.mjs` |
| **Lint Verified** | **PASSED** | `npm run lint` (`oxlint`): `0` warnings, `0` errors across `194` files |
| **Build Verified** | **PASSED** | `npm run build` (`vite build`): built `dist/` cleanly in `2.18s` |
| **Backend SQL Verification** | Code-Inspected | Verified `claim_streak_pet_reward` in `202612170002_secure_pet_unlock_and_xp_outbox.sql`; no live DB mutations performed |
| **Desktop/Mobile Visual QA** | **NOT TESTED** | Chrome remote debugging unavailable (`DevToolsActivePort` ENOENT); live rendering at `320px–480px` and `1280px` not visually captured |

---

## 6. Remaining Limitations

- Live visual browser verification of the updated `My Pets` gallery across `320px–480px` mobile and `1280px` desktop viewports remains pending Chrome remote debugging availability.
