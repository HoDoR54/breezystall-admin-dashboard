# Agent Development Log Entry

- **Date:** 2026-12-15
- **Feature / task:** Platform auth module — login page, token storage, axios refresh interceptor, route protection, user menu
- **Agent / model:** Devin (SWE-2 Flash)
- **Goal:** Implement the auth shell per `BACKEND_API.md` (platform auth + RBAC contract): login, JWT Bearer handling with single-flight refresh, protected routing, permission helpers — ahead of the RBAC screens.

## Requirements / acceptance criteria

- Login with email/password against `POST /api/v1/platform/auth/login`; generic "Invalid email or password" for both `404 USER_NOT_FOUND` and `401 AUTH_INVALID_CREDENTIALS`; `AUTH_ACCOUNT_DISABLED` shows its own message.
- Access (~15 min) + refresh (~7 d, single-use rotation) tokens persisted; `Authorization: Bearer` on all non-public requests.
- On any 401: refresh once, retry; refresh failure → clear tokens → `/login`. Refresh calls serialized (single-flight).
- `/me` hydrates the user when absent from the persisted store; `ProtectedRoute` gates routes and supports a `permission` prop.
- Logout revokes the refresh token (best-effort) and clears local state.

## Implementation decisions

- **Tokens in localStorage** via zustand `persist` (`breezystall-auth` key). Backend is Bearer-only and JS cannot create `httpOnly` cookies, so cookie storage would be equal-insecurity with more complexity — localStorage chosen deliberately.
- **Refresh uses bare `axios`**, not the `api` instance, so it bypasses both interceptors (no recursive 401 → refresh loops). Single-flight via module-level `refreshPromise`.
- **Retry exclusion**: `NO_RETRY_PATTERN` skips refresh-and-retry for `/platform/auth/{login,refresh,logout}` — a failed login must not trigger a refresh attempt or redirect.
- **Proactive refresh** via `scheduleRefresh(expiresIn)` (`setTimeout` at `expiresIn − 60s`, floor 5s) called on login and `scheduleRefreshAt(expiresAt)` from `ProtectedRoute` on boot (expiry survives reloads via persisted `expiresAt`).
- **`/me` only when needed**: user is persisted at login, so `ProtectedRoute` skips `/me` when a user is already in the store; it fetches only when `accessToken` exists but `user` is null. Non-401 `/me` failures render the route anyway (permissions then deny gated routes).
- **`ProtectedRoute` takes `permission?: string`** — renders an access-denied message when the JWT `permissions` claim lacks it. `<Can permission>` + `useHasPermission`/`usePermissions` hooks in `features/auth/hooks.ts` for finer-grained UI gating.
- **State split**: tokens/user/expiry in zustand; server state reserved for react-query (QueryClientProvider added to `Providers` with `staleTime: 30s`, `retry: 1`, no refetch-on-focus).
- shadcn primitives added via CLI: `card`, `label`, `sonner`, `badge` (base-nova registry).

## Files / components affected

- New: `src/lib/types.ts` (`ApiResponse`/`PageResponse`/`ApiErrorBody`/`ApiError`/`toApiError` lives in api.ts), `src/lib/api.ts` (axios instance + interceptors + refresh scheduling), `src/features/auth/{api,store,hooks}.ts`, `src/features/auth/LoginPage.tsx`, `src/components/ui/{card,label,sonner,badge}.tsx`.
- Changed: `src/app/ProtectedRoute.tsx` (real gate), `src/app/router.tsx` (`/login` → LoginPage), `src/app/Providers.tsx` (QueryClient + Toaster), `src/components/navigation/NavUser.tsx` (real user + logout dropdown), `.env`/`.env.example` (`VITE_API_BASE_URL`).
- Docs: `AGENTS.md`, `README.md`, `docs/design-system.md`, `docs/agent-log/` created earlier same session.

## API / contract changes

- Consumes `POST /platform/auth/login`, `GET /platform/auth/me`, `POST /platform/auth/refresh`, `POST /platform/auth/logout` per `BACKEND_API.md`. No backend changes.

## Permissions / security changes

- Client-side gating only (UX); backend enforces via JWT `permissions` claim. `system:true` role caveat and ~15 min permission staleness documented in AGENTS.md/design-system.md for the upcoming RBAC screens.

## Verification performed

- `npm run build` (`tsc -b && vite build`) — clean.
- `npx eslint` on all new/changed files — clean. Repo-wide `npm run lint` still reports 4 pre-existing errors in generated `ui/` primitives (`button`, `badge`, `sidebar` variant exports) and `src/hooks/use-mobile.ts` — untouched.
- Dev server smoke test: `/login` returns 200. **Not verified end-to-end** — backend was not running (`localhost:8080` unreachable), so no real login/refresh cycle exercised yet.

## Issues encountered

- `react-hooks/set-state-in-effect` flagged synchronous `setHydrated` in `ProtectedRoute` — fixed by splitting effects (refresh scheduling vs `/me` hydration) and only setting state inside promise callbacks.
- `vite-tsconfig-paths` deprecation notice from Vite 8 — informational only, left as-is.

## Follow-up work

- Verify login → refresh → logout against a running backend; then delete `BACKEND_API.md` per its own instruction.
- RBAC screens next (roles list/detail, permission picker) per the doc's build order; wire `ProtectedRoute permission` prop + nav filtering.
- Consider fixing the 4 pre-existing lint errors (eslint-disable in generated ui files or config allowlist).

## Git commit

-
