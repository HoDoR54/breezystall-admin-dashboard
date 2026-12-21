# Design System — BreezyStall Platform Admin Dashboard

Single source of truth for UI conventions. Read this before building any feature.
Backend API contract lives in `BACKEND_API.md` (currently scoped to the platform tenant module).

## Stack

- React 19 + TypeScript (strict, `verbatimModuleSyntax`, no enums/`erasableSyntaxOnly`)
- Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`, CSS-first config — no `tailwind.config`)
- Routing: `react-router-dom` v7 (`createBrowserRouter`, routes in `src/app/router.tsx`)
- Server state: `@tanstack/react-query` v5
- Client state: `zustand` v5 (with `persist` for localStorage)
- Forms: `react-hook-form` + `zod` (`@hookform/resolvers`)
- HTTP: `axios` (instance in `src/lib/api.ts`)
- Toasts: `sonner`
- Icons: `lucide-react`
- Component primitives: `@base-ui/react` (NOT Radix) + shadcn "base-nova" style

## Theming

Tokens are CSS variables in `src/index.css`, mapped to Tailwind utilities via `@theme inline`. Dark mode via `next-themes` (`class` strategy, `.dark` variant registered with `@custom-variant`).

### Color tokens (use these, never raw hex)

| Token | Light | Dark | Use |
|---|---|---|---|
| `background` | `#f1f1f1` | `#17181a` | page background |
| `foreground` | `#1e293b` | `#f8fafc` | primary text |
| `card` / `card-foreground` | `#fcfcfc` | `#1f2124` | card surfaces |
| `popover` | `#ffffff` | `#26282c` | floating surfaces |
| `primary` / `primary-foreground` | `#5789d9` / white | `#6d9ae3` / white | brand blue, primary actions |
| `secondary` / `secondary-foreground` | `#e7edf7` / `#334155` | `#2d3034` / `#e5e7eb` | secondary buttons, subtle fills |
| `accent` / `accent-foreground` | `#7e4d3a` / white | `#4f3429` / white | warm brown accent — use sparingly |
| `muted` / `muted-foreground` | `#eceff3` / `#64748b` | `#2b2e32` / `#a8b0bf` | disabled/subtle areas, secondary text |
| `border` / `input` | `#d6dbe3` | `#3c4045` | borders, input outlines |
| `ring` | `#5789d9` | `#6d9ae3` | focus rings |
| `success` / `warning` / `destructive` / `info` | `#16a34a` / `#f59e0b` / `#dc2626` / `#0ea5e9` | `#22c55e` / `#fbbf24` / `#ef4444` / `#38bdf8` | semantic states (+ `-foreground` pairs) |
| `chart-1..5`, `sidebar-*` | defined | defined | charts and sidebar chrome |

### Radius & typography

- `--radius: 0.75rem`; derived `rounded-sm/md/lg/xl/2xl/3xl/4xl` utilities available.
- Font: **Inter Variable** (`font-sans` everywhere, `font-heading` aliases it).
- Base border: `border-border`; focus: `outline-ring/50` globally.

## Component conventions

UI primitives live in `src/components/ui/` and are generated in **base-nova shadcn style**:

- Built on `@base-ui/react` primitives (not Radix). Check props against Base UI docs, not Radix.
- Styling via `cva` variants + `cn()` (`src/lib/utils.ts`, clsx + tailwind-merge).
- Every component sets `data-slot="<name>"` on its root.
- Import alias: `@/` → `src/` (vite-tsconfig-paths).

Available primitives: `avatar`, `badge`, `breadcrumb`, `button`, `card`, `collapsible`, `dropdown-menu`, `input`, `label`, `separator`, `sheet`, `sidebar`, `skeleton`, `sonner`, `tooltip`.

**Missing and likely needed soon** — add via `npx shadcn@latest add <name>` (registry style `base-nova`):
`form`, `table`, `dialog`, `select`, `checkbox`, `tabs`, `pagination`, `textarea` (card/label/sonner/badge already added).

### Button variants

`accent` (**default** — brand brown `#7e4d3a`, the primary action color) · `default` (blue `primary`) · `outline` · `secondary` · `ghost` · `destructive` · `link`. Sizes: `xs sm default lg icon icon-xs icon-sm icon-lg`.

Note: blue `primary` is NOT the action color in this theme — it's used for links/ring/info accents. Brand/action color is `accent` brown (also drives sidebar active states). Bare `<Button>` renders brown; pass `variant="default"` explicitly for blue.

## App shell (observed from the template — match this)

Two layouts, both in `src/layouts/`:

- **`DashboardLayout`** (authenticated): `SidebarProvider` > `AppSidebar` + `SidebarInset` containing `Header` and `<main className="flex-1 p-6">`.
  - `Header`: `h-16`, `border-b`, `px-6`, `justify-between` — `SidebarTrigger` on the left, `ThemeToggle` on the right. No page title/breadcrumbs yet.
  - `AppSidebar`: `SidebarHeader` holds the **brand block** (`px-2 py-2` > logo + `BreezyStall` wordmark); `SidebarContent` renders `NavMain`; `SidebarFooter` holds `NavUser`.
  - `NavMain` (`navigation.ts` config): sections separated by `SidebarSeparator`; group labels are `text-[11px] font-medium uppercase tracking-wide text-muted-foreground/70`; leaf items are `SidebarMenuButton size="sm"` with `text-sm font-medium`, icon `h-4 w-4`, active state via `isActive`; items with children are `Collapsible` groups (`ChevronRight` rotates on open, sub-items `pl-3 py-3`).
- **`AuthLayout`** (`/login` etc.): `relative flex min-h-screen items-center justify-center p-6` with `ThemeToggle` pinned `absolute top-4 right-4` — auth pages get the same theme toggle as the dashboard header.

### Branding & logo rule

- Brand = theme-aware logo + bold `BreezyStall` wordmark. **Always use `src/components/Brand.tsx` (`<Logo>`/`<Brand>`)** — never import the PNGs directly.
- Two assets: `logo-dark.png` is the dark artwork shown on **light** backgrounds (`dark:hidden`); `logo.png` is the light artwork shown on **dark** backgrounds (`hidden dark:block`). Default logo size in the sidebar is `h-8 w-8`; auth pages may go larger (`h-12 w-12`).

### Page content conventions

- Page body sits on `bg-background` with `p-6` padding inside the header-bordered shell.
- Surfaces use `Card` (`bg-card`, `border`, `rounded-lg` via `--radius: 0.75rem`). Primary actions use `<Button>` (defaults to `accent` — brand brown `#7e4d3a`).
- Secondary text: `text-muted-foreground`; section labels follow the nav pattern above.
- Icons: `lucide-react`, sized `h-4 w-4`/`size-4` inline, `h-5 w-5` in header buttons.

## Feature folder convention

```
src/features/<domain>/
  api.ts        # typed API calls + zod/TS types for request/response
  hooks.ts      # react-query hooks (useXQuery, useXMutation)
  store.ts      # zustand store (only if client state needed)
  components/   # feature-local components
  pages/        # route-level components
```

Shared code goes in `src/lib/` (api client, types, utils) or `src/components/` (ui, navigation, theme).

## Patterns

- **Server state**: always react-query. Mutations invalidate relevant query keys; no manual refetch state.
- **Prefetching**: new pages register a `ROUTE_PREFETCH` entry in `src/app/routePrefetch.ts` (query keys must match the page's hooks exactly); navigation prefetch runs via the `DashboardLayout` loader and `NavMain` hover/focus — don't add ad-hoc prefetch calls in pages.
- **Forms**: `react-hook-form` + `zod` resolver; `Input` from ui; field errors under inputs.
- **Toasts**: `sonner` (`toast.success/error`) for mutation results and API errors — not inline banners, except login page which shows inline error.
- **Loading**: `Skeleton` primitives matching final layout; `Button` `disabled` + spinner during mutations.
- **Permissions**: `useHasPermission("resource:action")` hook + `<Can>` wrapper (to be built in auth feature). Never hide security client-side only — backend enforces; UI gating is UX.
- **API envelope** (see BACKEND_API.md): non-paginated `{success, message?, data, timestamp}`; paginated adds `pageMetadata`. Errors are raw `{errorCode, message, validationErrors?}` — branch on `errorCode`, never on `message`.

## Env config

- `VITE_API_BASE_URL` — backend origin (default `http://localhost:8080` in `.env`). Axios baseURL = `${VITE_API_BASE_URL}/api/v1`.
- Never commit `.env`; commit `.env.example`.

## Auth module

- Implemented in `src/features/auth/` (`api.ts`, `store.ts`, `hooks.ts`, `LoginPage.tsx`) + `src/lib/api.ts` (axios instance, interceptors) + `src/lib/types.ts` (envelope/error types).
- Tokens (access ~15min JWT, refresh ~7d) in zustand `persist` → localStorage (`breezystall-auth` key).
- Axios: request interceptor adds `Bearer`; response interceptor on 401 → single-flight `/refresh` (deduped via module-level promise, refresh call uses bare axios to avoid recursion) → retry once → on failure clear store + redirect `/login`. Public auth endpoints (`login`/`refresh`/`logout`) are excluded from retry.
- Proactive refresh: `scheduleRefresh(expiresIn)` / `scheduleRefreshAt(expiresAt)` set a `setTimeout` at `expiresIn − 60s`; called on login and from `ProtectedRoute` on boot.
- `ProtectedRoute` redirects to `/login` without a token, hydrates `user` via `/me` only when missing from the persisted store, accepts an optional `permission` prop; `<Can>` + `useHasPermission` in `features/auth/hooks.ts`.
- `/me` returns the JWT claim snapshot, not live DB state. Permissions baked into JWT — RBAC changes take ~15 min; after mutating roles, tell the user and refresh own session.
