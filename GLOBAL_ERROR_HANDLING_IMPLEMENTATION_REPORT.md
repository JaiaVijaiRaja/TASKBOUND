# TASKBOUND — Global Error Handling & User Feedback Report

- **Date:** 2026-12-17
- **Scope:** Centralized error normalization, diagnostic logging, global toast notifications, React Error Boundaries, Supabase error mapping, and retry/recovery states.

---

## 1. Error Architecture

```text
Raw Error (Network / Auth / PostgREST / Domain / Render)
  └─► handleAppError(error, { feature, operation, extra })
        ├─► normalizeError()   -> category, code, user-friendly message, retryable, isOffline, refId
        ├─► logAppError()      -> sanitizeDiagnostics() + local ring buffer + DEV console.error
        └─► UI Feedback        -> inline error banner + global ToastViewport (deduplicated)
```

---

## 2. Files Created & Modified

### Created
- `src/services/errors/errorTypes.js` — `ERROR_CATEGORIES`, `NOTIFICATION_TYPES`
- `src/services/errors/errorMessages.js` — `USER_ERROR_MESSAGES`, `SUCCESS_MESSAGES`, `WARNING_MESSAGES`
- `src/services/errors/errorLogger.js` — `generateErrorRefId`, `sanitizeDiagnostics`, `logAppError`, `getRecentErrorLogs`, `clearErrorLogs`
- `src/services/errors/errorHandler.js` — `normalizeError`, `handleAppError`
- `src/contexts/notificationContext.js` — `NotificationContext`, `addNotificationWithDedupe`
- `src/contexts/NotificationContext.jsx` — `NotificationProvider`
- `src/hooks/useNotifications.js` — `useNotifications`
- `src/components/ui/ToastViewport.jsx` — Accessible, theme-aware toast viewport
- `src/components/common/ErrorBoundary.jsx` — Reusable React Error Boundary with `Try Again` & `Return to My Tasks`
- `tests/errorHandling.test.mjs` — Automated tests for normalization, deduplication, and redaction

### Modified
- `src/services/supabaseErrors.js` — Delegates `formatSupabaseError` to `handleAppError`
- `src/services/supabaseDataService.js` — Passes `{ feature, operation }` context for contextual messages
- `src/contexts/AppContext.jsx` — Added `retryHydration()` and centralized `notifyError` toast emission on `syncError`
- `src/components/layout/AppLayout.jsx` — Added `ErrorBoundary` around `<Outlet />` and `Retry Sync` button on `syncError`
- `src/App.jsx` — Wrapped app root in `<ErrorBoundary feature="root">` and `<NotificationProvider>`
- `tests/emailVerification.test.mjs` — Updated expected already-registered message to match `USER_ERROR_MESSAGES.auth.emailAlreadyRegistered`

---

## 3. Error Categories & Supabase Mappings

Supported categories (`ERROR_CATEGORIES`):
- `network`: offline (`navigator.onLine === false`, `Failed to fetch`, `NetworkError`), timeouts (`57014`, `timed out`)
- `auth`: `Invalid login credentials`, `User already registered`, `Email not confirmed`, `otp_expired` / `invalid token`, `JWT expired` / `401`, `weak password`, `rate limit` / `429`
- `database`: `42501` / `403` (permission denied), `23505` (duplicate), `23503` / `23514` / `22P02` (constraint), `PGRST116` (not found), `5xx` (unavailable)
- `task`: `create`, `update`, `delete`, `complete`, `restore`, `hydrate`
- `pet`: `starter`, `switch`, `unlock`, `evolve`, `ownership`, `hydrate`
- `progression`: `xp`, `duplicateXp`, `streak`, `milestone`, `evolution`
- `profile_settings`: `profile`, `theme`, `settings`
- `unknown`: Safe fallback with unique `TB-XXXX-XXXX` reference ID

---

## 4. Notification System & Error Boundaries

- **Toast Notifications (`ToastViewport.jsx` + `NotificationContext.jsx`):**
  - Supports `success`, `error`, `warning`, and `info` with `role="status"` / `role="alert"` and `aria-live`.
  - Deduplicates active notifications via `addNotificationWithDedupe` (`dedupeKey` / `type:message`).
  - Uses semantic CSS tokens (`bg-bg-card`, `border-border-strong`, `text-text-primary`, etc.) for Light and Dark mode compatibility.
- **Error Boundaries (`ErrorBoundary.jsx`):**
  - Root boundary (`feature="root"`) in `App.jsx` and per-route workspace boundary (`feature="workspace"`, keyed by `pathname`) in `AppLayout.jsx`.
  - Logs sanitized diagnostics via `handleAppError` and renders `Try Again` + `Return to My Tasks` actions.

---

## 5. Diagnostic Logging & Data Safety

- `sanitizeDiagnostics` redacts keys matching `(password|token|secret|key|authorization|cookie|jwt|session|credential)` and masks `Bearer ...` / `eyJ...` JWT substrings.
- Console diagnostic output is gated behind `import.meta.env?.DEV`; production users see only safe messages and `TB-...` reference IDs.
- Mutations in `AppContext.jsx` await Supabase confirmation before updating state, preventing false save confirmations, duplicate XP, or streak corruption.

---

## 6. Automated Test & Build Results

| Check | Status | Details |
|---|---|---|
| `node --test tests/*.test.mjs` | **PASS** | `17/17` tests passed (`emailVerification`, `errorHandling`, `sidebarPersistence`, `supabaseSync`, `themeSystem`) |
| `npm run lint` (`oxlint`) | **PASS** | `0` warnings, `0` errors across `169` files |
| `npm run build` (`vite build`) | **PASS** | Succeeded (`dist/index.html`, `dist/assets/index-KPXvVsIq.css`, `dist/assets/index-Ci2aVG6W.js`) |
| Live Browser Toast & ErrorBoundary Render | **NOT TESTED** | Interactive DOM/browser rendering of toasts and ErrorBoundary fallback was not executed in this CLI session |

---

## 7. Known Limitations

- **Local-only Telemetry:** No external error monitoring service (e.g. Sentry) is configured; diagnostic logs are stored in a 50-entry in-memory ring buffer (`getRecentErrorLogs()`) and not uploaded to Supabase.
