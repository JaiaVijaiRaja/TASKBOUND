# SESSION 46 — PROJECT AURORA: Global Task Reordering & Bulb Theme Animation Report

**Project:** TASKBOUND  
**Scope:** Priority 1 (Global Completed Task Reordering) & Priority 2 (Hanging Bulb Theme Animation Refinement)

---

## 1. Priority 1 — Global Completed Task Reordering

### Root Cause
`sortTasks(tasks, sortKey)` in `src/features/tasks/taskUtils.js` sorted solely by `PRIORITY`, `DUE_DATE`, or `CREATED_AT` without partitioning by completion status. As a result, completed tasks remained mixed between incomplete tasks across `Tasks.jsx` (All, Today, Search, and sorted views) and `TodaysTasksPreview.jsx`.

### Task-List Components Inspected
- `src/pages/Tasks.jsx` (uses `sortTasks(searched, sortBy)` for All, Pending, Completed, Today's Tasks, and Search)
- `src/features/tasks/TaskList.jsx` (renders `tasks` passed from `Tasks.jsx`)
- `src/features/dashboard/TodaysTasksPreview.jsx` (rendered `tasks.map(...)` directly without sorting)

### Implementation
- **`src/features/tasks/taskUtils.js`:** Updated `sortTasks(tasks, sortKey)` to compare completion status first (`incomplete` = `0`, `completed` = `1`), then apply the active secondary sort (`DUE_DATE`, `PRIORITY`, or `CREATED_AT`) within each group.
- **`src/features/dashboard/TodaysTasksPreview.jsx`:** Wrapped `tasks` with `sortTasks(tasks)` so Today's Tasks preview also places incomplete tasks before completed tasks.
- **Automatic Reordering & Rollback:** Works seamlessly with `AppContext.toggleTaskStatus()`'s immediate optimistic update and failure rollback—zero database schema changes, zero artificial delays, and zero duplicate tasks.

---

## 2. Priority 2 — Hanging Bulb Theme Animation Refinement

### Root Cause of Initial Circle / Lag Glitch
1. `ThemeTransitionOverlay.jsx` mounted during `phase: 'prepare'` with `transform: scale(0.02)` (`to-light`) or `scale(0.01)` (`to-dark`) at `opacity: 1` (a visible `~30px–60px` static circle over the bulb).
2. `ThemeContext.jsx` waited through a **double `requestAnimationFrame`** (`~33ms`) before switching `phase` to `'reveal'` to start the CSS transition, and triggered additional `settle` React re-renders mid-animation.
3. `HangingBulbToggle.jsx` used static `#taskbound-bulb-on` / `#taskbound-bulb-off` SVG gradient IDs and an uncleaned `window.setTimeout`.

### Animation Improvements
- **`src/styles/index.css`:** Added GPU-accelerated `@keyframes bulb-light-wave` (`500ms`) and `@keyframes bulb-dark-wave` (`520ms`) starting at `transform: scale(0); opacity: 0` so there is **no initial static circle** before the wave expands, plus `prefers-reduced-motion: reduce` disable rules.
- **`src/contexts/ThemeContext.jsx`:** Removed the double-rAF `prepare`/`reveal`/`settle` multi-phase state machine; added `isTransitioningRef` to prevent conflicting rapid toggles, immediate theme switch on `to-light`, timed switch (`260ms`) on `to-dark`, and unmount timer cleanup (`clearTransitionTimers`).
- **`src/components/layout/ThemeTransitionOverlay.jsx`:** Renders a single keyed GPU keyframe wave (`bulb-light-wave` / `bulb-dark-wave`) with zero intermediate React state re-renders.
- **`src/components/layout/HangingBulbToggle.jsx`:** Added unique per-instance SVG gradient IDs via `useId()` and unmount cleanup for `swingTimerRef`.

---

## 3. Files Changed

- `src/features/tasks/taskUtils.js`
- `src/features/dashboard/TodaysTasksPreview.jsx`
- `src/styles/index.css`
- `src/contexts/ThemeContext.jsx`
- `src/components/layout/ThemeTransitionOverlay.jsx`
- `src/components/layout/HangingBulbToggle.jsx`
- `tests/auroraFeatures.test.mjs`
- `SESSION_46_PROJECT_AURORA_REPORT.md`

---

## 4. Verification Results

| Check | Status | Details |
| --- | --- | --- |
| `npm test` (`node --test tests/*.test.mjs`) | **Automated-test verified (64/64 passed)** | Includes 4 new test blocks in `tests/auroraFeatures.test.mjs` |
| `npm run lint` (`oxlint`) | **PASSED** | `0` warnings, `0` errors across `199` files |
| `npm run build` (`vite build`) | **PASSED** | `dist/` built cleanly in `627ms` |
| Code Inspection (Desktop, Tablet, Mobile) | **Code-inspected** | `Tasks`, `TodaysTasksPreview`, `ThemeContext`, `ThemeTransitionOverlay`, `HangingBulbToggle` |
| Browser Visual QA (`320px–480px`, `1280x800`) | **Not tested** | Chrome remote debugging unavailable (`DevToolsActivePort` ENOENT) |

---

## 5. Remaining Limitations

- Live visual frame-by-frame inspection of the bulb transition and task list reordering in Chrome across `320px–480px` mobile and `1280x800` desktop remains **Not tested** until Chrome remote debugging is enabled.
