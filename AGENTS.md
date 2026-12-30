# AGENTS.md

React 19 / TypeScript admin dashboard (Vite 8, Tailwind v4, shadcn "base-nova" on `@base-ui/react`) for the BreezyStall platform. Talks to `breezystall-backend` (`../breezystall-backend`, Spring Boot) — backend conventions live in its `AGENTS.md`.

## Commands

- Dev server: `npm run dev` — backend expected at `VITE_API_BASE_URL` (default `http://localhost:8080`, see `.env` / `.env.example`).
- Build: `npm run build` (`tsc -b && vite build`) — typecheck is part of the build; run it before claiming work done.
- Lint: `npm lint` (eslint flat config + prettier compat).
- Preview: `npm run preview`.
- Add UI primitive: `npx shadcn@latest add <name>` — registry style `base-nova`, aliases in `components.json`.

## Architecture

- Entry: `src/main.tsx` → `src/app/App.tsx` → `src/app/Providers.tsx` (next-themes → TooltipProvider → RouterProvider). Router is `createBrowserRouter` in `src/app/router.tsx`; layouts are route wrappers (`AuthLayout` for `/login`, `DashboardLayout` for authenticated pages, `ProtectedRoute` as the auth gate — currently a stub).
- **Feature folders** under `src/features/<domain>/` (`api.ts`, `hooks.ts`, `store.ts`, `components/`, `pages/`); shared infra in `src/lib/`, shared UI in `src/components/` (`ui/` primitives, `navigation/`, `theme/`). Path alias `@/` → `src/`.
- **State split**: server state is always `@tanstack/react-query` v5 (no manual fetch state, mutations invalidate query keys); client state is `zustand` v5 (`persist` middleware → localStorage for auth tokens/user). The shared `QueryClient` instance lives in `src/lib/queryClient.ts` (import it — don't create another).
- **Route prefetching**: `src/app/routePrefetch.ts` maps route patterns (incl. `:param` segments) to `prefetchQuery` entries — default first-page params only, each gated by its required `:read` permission from the JWT. A `loader` on the `DashboardLayout` route fires it on every navigation; `NavMain` links also fire it on hover/focus. **Every new page must register a `ROUTE_PREFETCH` entry whose `queryKey` exactly matches the page's `useQuery` keys** (undefined filter fields hash identically to `{}`), otherwise prefetch silently misses the cache.
- **Forms**: `react-hook-form` + `zod` via `@hookform/resolvers`. **Toasts**: `sonner`. **Icons**: `lucide-react`.

## Auth & API

- Backend contract: `BACKEND_API.md` at repo root currently documents the platform tenant module. Envelope: non-paginated `{success, message?, data, timestamp}`; paginated adds `pageMetadata`. Errors are un-enveloped `{errorCode, message, validationErrors?}` — branch on `errorCode`, never `message`.
- Platform auth is stateless JWT Bearer (`/api/v1/platform/auth/**` public: login/refresh/logout; `/me` Bearer). Access ~15 min, refresh ~7 d, **refresh rotates on every use — serialize refresh calls** (single-flight in the axios interceptor).
- Tokens in localStorage via zustand persist — backend sets no cookies and JS cannot create `httpOnly` ones, so cookie storage would be equivalent-insecurity with more complexity. XSS exposure accepted for an internal admin dashboard.
- On any 401: try `/refresh` once, retry original request; refresh 401 → clear tokens → `/login`. Schedule proactive refresh at `expiresIn − 60s`.
- Permissions are baked into the JWT at issue time — RBAC changes propagate only on refresh (~15 min). `/me` returns the claim snapshot, not live DB state. After mutating roles, tell the user and refresh own session.
- **Platform user management** exists at `/platform/users` (create/list/get/update/suspend/delete, `platform_user:*` perms; create page at `/users/new`). There is **no admin-initiated password reset** for platform users — only self-service `POST /platform/auth/change-password` (see `PlatformAuthController`). See `PlatformUserController` in `breezystall-backend` for the contract.
- `AuthUser.mustChangePassword` marks temporary-password accounts (admin-created users/tenants). The backend 401s their tokens on every non-auth endpoint; `ProtectedRoute` redirects them to `/change-password` (`features/auth/ChangePasswordPage.tsx`), which clears the session on success (refresh tokens are revoked) and returns to `/login?passwordChanged=1`.
- `system:true` roles can't be updated/deleted (backend 500s); duplicate role names and deleting in-use roles also 500 — check client-side, hide actions in UI.

## UI conventions

Full design system doc: `docs/design-system.md` — read it before building UI. Highlights:

- Tailwind v4 CSS-first tokens in `src/index.css` (`@theme inline`); use semantic tokens (`bg-card`, `text-muted-foreground`, …), never raw hex. Dark mode via `next-themes` + `.dark` variant.
- Primitives in `src/components/ui/` are Base UI (NOT Radix) + cva + `cn()`, every root has `data-slot`. Missing primitives (`card`, `form`, `table`, `dialog`, `select`, `badge`, …) must be added via the shadcn CLI first.
- Navigation is config-driven: `src/components/navigation/navigation.ts` (`NavSection[]`); extend there, not inline.

## Agent tooling

- `docs/agent-log/` — history of meaningful agent-assisted work (see its README; copy `_TEMPLATE.md`, name `YYYY-MM-DD-<short-name>.md`). This file holds current knowledge; the log holds history.
- `docs/design-system.md` — UI standards; `BACKEND_API.md` — current backend module contract (tenant APIs).

## Known gaps

- Billing module implemented at `/features`, `/plans` (+ `/plans/new`, `/plans/:id/edit`), `/subscriptions` — consumes the `breezystall-backend` billing API (`feature:*`, `plan:*`, `subscription:*` perms). `/payments` and `/settings/payment-credentials` are "Coming soon" placeholders pending MMQR.
- Auth module implemented (`src/features/auth/` + `src/lib/api.ts` interceptors) but not yet verified against a running backend.
- Tenant module is implemented at `/tenants` (list/create/edit plus suspend, reactivate, and migrate actions). Route/nav items still are not permission-filtered; tenant actions are gated with `<Can>`.
- `ProtectedRoute` accepts an optional `permission` prop and `<Can>`/`useHasPermission` exist in `features/auth/hooks.ts`, but no route uses them yet.
- No test setup at all (no vitest/jest, no test script). `npm run lint` has 4 pre-existing errors in generated `ui/` primitives + `use-mobile.ts` (`react-refresh/only-export-components`, `set-state-in-effect`).
