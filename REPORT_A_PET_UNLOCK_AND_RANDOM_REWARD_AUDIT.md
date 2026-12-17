# REPORT A — Pet Unlock and Random Reward Audit

- **Date:** 2026-12-17
- **Scope:** Starter pet assignment, streak-milestone unlocking, random species selection, rarity probabilities, Supabase persistence, security, and simulation testing.

---

## 1. Execution Path & Existing Implementation

```text
USER ACTION (Complete Task)
  ↓ AppContext.toggleTaskStatus()
UNLOCK CONDITION (Streak >= milestone.streakDays & milestoneId not in claimedMilestones)
  ↓ src/features/pets/milestoneConfig.js (STREAK_MILESTONES)
RANDOM SELECTION & RARITY FILTER
  ↓ evaluateStreakMilestones() / AppContext.jsx (filters unowned species matching rarityFilter, uniform Math.random())
DATABASE INSERTION & UNLOCK HISTORY
  ↓ supabaseDataService.createUnlockedPet() -> public.owned_pets (is_active: false, current_xp: 0, stage: 'Baby')
  ↓ supabaseDataService.recordPetUnlock() -> public.pet_unlock_history (unique (user_id, milestone_id))
FRONTEND REWARD DISPLAY
  ↓ PetUnlockModal.jsx (displays species artwork, badge, custom name, stage)
```

---

## 2. Unlocking Conditions & Actual Rarity Probabilities

From `src/features/pets/milestoneConfig.js` and `src/features/pets/petCatalogue.js` (4 Normal, 6 Mythical):

| Milestone | Streak Days | Reward Type | Rarity Filter | Actual Selection Probability |
|---|---|---|---|---|
| `streak-3` | 3 | `bonus` | `[]` | Bonus acknowledgement (no pet) |
| `streak-7` | 7 | `pet` | `[Normal, Mythical]` | Uniform `1 / N` across unowned species (~33.3% Normal / ~66.7% Mythical when 1 Normal starter is owned) |
| `streak-14` | 14 | `pet` | `[Normal, Mythical]` | Uniform `1 / N` across remaining unowned species |
| `streak-30` | 30 | `pet` | `[Normal, Mythical]` | Uniform `1 / N` across remaining unowned species |
| `streak-60` | 60 | `pet` | `[Mythical]` | `100%` Mythical (uniform `1 / N` among unowned Mythical species) |
| `streak-100` | 100 | `pet` | `[Mythical]` | `100%` Mythical (uniform `1 / N` among unowned Mythical species) |

- **No separate weighted rarity percentages** are configured in code; selection is uniform over unowned species matching `rarityFilter`.

---

## 3. Database Relationships & Security Findings

- **Tables:** `owned_pets` (`user_id` FK -> `auth.users(id)`, `species_id` FK -> `pet_species(id)`, unique active index `idx_owned_pets_single_active`) and `pet_unlock_history` (`unique (user_id, milestone_id)`, append-only).
- **WARNING (Client-Side Randomness):** Random species selection executes in the frontend (`AppContext.jsx` / `petCollectionService.js`), and `owned_pets` / `pet_unlock_history` allow authenticated `INSERT` via RLS (`auth.uid() = user_id`). While `unique (user_id, milestone_id)` prevents duplicate milestone claims in `pet_unlock_history`, a determined client could call `owned_pets` insert directly via REST. Moving milestone claiming into a server-side transactional RPC would harden this further.

---

## 4. Bugs Found & Fixed During Audit

1. **FIXED (`AppContext.jsx`):** `setPendingUnlockEvent` omitted `species: chosen` on remote Supabase unlocks, causing `PetUnlockModal` (`status === 'pet_unlocked' && pet && species`) to fall back to the generic bonus view without pet artwork.
2. **FIXED (`AppContext.jsx`):** `supabaseDataService.recordPetUnlock` was not checking `{ error }`; now checks `unlockHistErr` and surfaces errors without silently proceeding.

---

## 5. Test Results & Classifications

| Test | Classification | Notes |
|---|---|---|
| Starter pet assignment & duplicate prevention | **PASS (Code + Unit)** | `createStarterPet` checks existing `owned_pets` first |
| 1,000-run random unlock & probability simulation | **PASS (Automated)** | `tests/gameMechanicsAndErrorAudit.test.mjs`: valid species, no duplicates, uniform ~33%/~67% split on `streak-7`, 100% Mythical on `streak-60`, `isActive: false`, `0 XP` |
| Multi-pet independent XP & switching | **PASS (Automated)** | `tests/petOwnershipAudit.test.mjs` |
| Live authenticated DB Tests 7–9, 11–12 | **NOT TESTED** | Requires verified Supabase Auth test accounts in live environment |
