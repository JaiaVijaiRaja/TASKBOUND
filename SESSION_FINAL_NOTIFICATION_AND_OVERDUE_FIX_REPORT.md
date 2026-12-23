# SESSION FINAL — NOTIFICATION & OVERDUE FIX REPORT

**Project:** TASKBOUND  
**Scope:** Android Chrome Notification Delivery & Overdue Task Visual Regression  

---

## 1. Notification Root Cause

1. **Android Chrome `new Notification()` Failure:** `deliverForegroundNotification()` in `src/services/browserNotificationService.js` previously called `new Notification(title, options)` inside a `try/catch` that silently returned `false` on error. On Android Chrome, `new Notification()` throws `TypeError: Illegal constructor` because Android Chrome requires `ServiceWorkerRegistration.showNotification()`.
2. **Service Worker Not Registered Without VAPID:** `/sw.js` was previously only registered inside `subscribeBrowserToWebPush()`, which returned early when `VITE_VAPID_PUBLIC_KEY` was unset.
3. **Missing Exact Due-Time Alert Window:** `evaluateDueAndUpcomingNotifications()` only emitted `due_date` (today) and `upcoming` (`diff > 0 && diff <= leadMinutes`). Once a task passed `18:15` (at `18:16`), `diff` became `-1`, so no due-time reminder fired if `due_date` had already been consumed or suppressed.
4. **No Immediate Resume Check:** Foreground checks only ran on mount and every `60000ms` (`setInterval`), without re-checking immediately on `visibilitychange` (`!document.hidden`) or `focus`.

---

## 2. Browser Permission and Preference Findings

- `NotificationSettingsSection.jsx` only requests browser permission on explicit user click (`requestBrowserNotificationPermission()`), persists preferences via `user_preferences.notifications`, and clearly displays `Blocked in Browser` instructions when `Notification.permission === 'denied'`.
- `AppContext.jsx` now registers `/sw.js` whenever `notifPrefs.enabled && getBrowserNotificationPermission() === 'granted'`, awaits `deliverForegroundNotification(item)`, and records `deliveredKeys` only when delivery actually returns `true`.

---

## 3. Foreground Delivery Verification

- **Implemented & Automated-tested:**
  - `deliverForegroundNotification()` now prefers `navigator.serviceWorker.getRegistration('/sw.js')` (or `registerNotificationServiceWorker()`) + `registration.showNotification(...)` before falling back to `new Notification(...)`.
  - `evaluateDueAndUpcomingNotifications()` now emits `due_time` (`"Task Due Now"`) within a 5-minute window after `dueTime` (`nowMinutes >= dueMinutes && nowMinutes - dueMinutes <= 5`), verified in `tests/synchronizationAndNotifications.test.mjs` for `Asia/Kolkata` (`18:15` task checked at `18:16`) and simulated Android Chrome (`new Notification()` throwing `Illegal constructor`, `registration.showNotification()` succeeding).
- **Live Android Chrome Delivery:** **Not tested** in a live Android Chrome session in this environment.

---

## 4. Background Push Configuration Status

- Foreground Service Worker notifications (`registration.showNotification`) work **when the app is open/active in the browser**.
- **True Background Web Push (when the app/browser tab is closed)** remains **unconfigured** in this repo/environment and still requires:
  1. Generating VAPID keys and setting `VITE_VAPID_PUBLIC_KEY` in `.env` / Vercel.
  2. Deploying a server-side Supabase Edge Function using the VAPID private key to send Web Push payloads to `public.push_subscriptions`.
  3. Scheduling that Edge Function (e.g., Supabase Cron).

---

## 5. Overdue Colour Root Cause

- `--color-error` (`#ef4444` dark / `#dc2626` light) and `TaskCard.jsx` overdue styling (`border-error/45`, `<Badge variant="error">Overdue</Badge>`, `font-medium text-error`) did **not** regress in CSS.
- The root cause was `isTaskOverdue()` in `src/features/tasks/taskUtils.js`: it previously only checked `task.dueDate < todayIso` (previous calendar days) and ignored `task.dueTime` on `todayIso`. As a result, an incomplete task due **today (Dec 23) at 18:15** was treated as `dueToday` (`text-accent-primary-soft` — blue on mobile/desktop, gold on tablet) instead of `overdue` (`text-error` red) at `18:16`.
- **Fix:** `isTaskOverdue(task, todayIso, nowTimeHHMM)` now returns `true` when `task.dueDate < todayIso` **or** when `task.dueDate === todayIso` and `task.dueTime < nowTimeHHMM`, while keeping date-only tasks due today (`dueTime` empty) and completed tasks non-overdue.

---

## 6. Files Modified

- `src/services/browserNotificationService.js`
- `src/contexts/AppContext.jsx`
- `src/features/tasks/taskUtils.js`
- `tests/synchronizationAndNotifications.test.mjs`
- `tests/velocityFeatures.test.mjs`
- `SESSION_FINAL_NOTIFICATION_AND_OVERDUE_FIX_REPORT.md`

---

## 7. Automated Test Results

- `npm test` (`node --test tests/*.test.mjs`): **90/90 passed** (`0` failed, `0` skipped).
- `npm run lint` (`oxlint`): **0 warnings, 0 errors** across **210 files**.
- `npm run build` (`vite build`): **Passed** (`dist/` built cleanly in `549ms`).

---

## 8. Actual Browser/Device Verification

- **Not tested** on a live Android Chrome device in this environment. Android Chrome notification delivery (`registration.showNotification`) and same-day missed-`dueTime` red overdue rendering should be verified on device after deploying.

---

## 9. Deployment Status

- **Not deployed automatically** (per instructions). Local workspace build (`dist/`) is verified.

---

## 10. Remaining Limitations

1. Background Web Push when the browser/app is completely closed requires `VITE_VAPID_PUBLIC_KEY`, a server-side Web Push Edge Function, and a Cron scheduler.
2. Live Android Chrome notification shade verification and live multi-device visual verification remain pending post-deployment testing on physical devices.
