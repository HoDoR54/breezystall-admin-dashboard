# Agent Development Log Entry

- **Date:** 2026-12-21
- **Feature / task:** Route-level prefetching for all dashboard pages
- **Agent / model:** Devin (SWE-2 Flash)
- **Goal:** Warm the react-query cache before navigation so page transitions render instantly.

## Requirements / acceptance criteria

- Prefetch data for every page, without blocking navigation on slow APIs.
- Reuse existing `useQuery` hooks — no changes to page components.

## Implementation decisions

- Extracted the `QueryClient` into `src/lib/queryClient.ts` so `Providers.tsx` and the prefetch layer share one cache.
- `src/app/routePrefetch.ts` holds a `ROUTE_PREFETCH` registry: route patterns (including `:param` segments) → `{ queryKey, queryFn, permission? }` entries. `prefetchForPath(pathname)` matches the path (exact first, then segment patterns), skips entries when the JWT lacks the required `:read` permission, and fires non-blocking `queryClient.prefetchQuery`.
- A `loader` on the `DashboardLayout` route calls `prefetchForPath` on every navigation (covers initial load + all child routes with one hook); `NavMain` `NavLink`s also call it on `onMouseEnter`/`onFocus` for hover prefetch.
- Only default first-page params are prefetched (`{page:0,size:20}` lists, `{page:0,size:100}` dropdown catalogs); filtered/paginated states still fetch on demand. Detail/edit pages prefetch only their static dependencies (e.g. roles catalog) since record ids are dynamic.
- Audit-log prefetch uses `{}` filters — the page's `useMemo` filters object has all-`undefined` fields, which hash identically.

## Files / components affected

- `src/lib/queryClient.ts` (new), `src/app/routePrefetch.ts` (new), `src/app/router.tsx`, `src/app/Providers.tsx`, `src/components/navigation/NavMain.tsx`
- `AGENTS.md`, `docs/design-system.md` — documented the convention: new pages must register a `ROUTE_PREFETCH` entry with keys matching their hooks

## API / contract changes

- None — prefetches call the same api functions the pages already use.

## Permissions / security changes

- Prefetch entries are gated client-side by JWT `permissions` (`tenant:read`, `platform_user:read`, `platform_role:read`, `platform_permission:read`, `platform_audit:read`, `platform_setting:read`, `tenant_migration:read`) to avoid 403 noise; backend enforcement unchanged.

## Verification performed

- `npx tsc -b` clean; `npx eslint` on touched files clean.
- Not exercised against a running backend.

## Issues encountered

- None.

## Follow-up work

- If instant first paint is needed on cold cache, consider `ensureQueryData` in per-route loaders (blocks navigation — deliberately not chosen).
- `ProtectedRoute` is still a stub; permission-gated nav filtering remains open.

## Git commit

-
