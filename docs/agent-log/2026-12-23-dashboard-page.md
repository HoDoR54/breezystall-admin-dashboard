# Agent Development Log Entry

- **Date:** 2026-12-23
- **Feature / task:** Admin dashboard page (index route)
- **Agent / model:** Devin (SWE-2 Flash Medium)
- **Goal:** Replace the `<>Dashboard</>` placeholder at `/` with a real dashboard UI backed by the new `GET /platform/dashboard/summary` endpoint.

## Requirements / acceptance criteria

- KPI stat cards, needs-attention panel, recent tenants list, enquiries placeholder.
- Data from the backend summary endpoint (not client-side aggregation).
- No charts; payments/revenue widgets deferred.

## Implementation decisions

- New `src/features/dashboard/` feature folder: `api.ts` (typed `DashboardSummary` + `dashboardApi.getSummary()`), `hooks.ts` (`useDashboardSummary`, queryKey `["dashboard", "summary"]`), `pages/DashboardPage.tsx`.
- Reuses `PageBreadcrumb`, `ErrorState`, `Card`/`Badge`/`Skeleton` primitives, and the tenant status-badge styling from `features/tenants/columns.tsx`.
- Attention rows link by type: `TENANT_MIGRATION` → `/tenants/:id/edit`, subscription types → `/subscriptions`.
- Enquiries card is a static empty state ("No enquiries yet") until the backend module exists — the API type already carries `enquiries: unknown[]`.
- Registered `ROUTE_PREFETCH` entry for `"/"` gated on `platform_dashboard:read`; query key matches the page hook exactly.

## Files / components affected

- `src/features/dashboard/{api.ts,hooks.ts,pages/DashboardPage.tsx}` — new
- `src/app/router.tsx` — index route now renders `DashboardPage`
- `src/app/routePrefetch.ts` — `"/"` prefetch entry

## API / contract changes

- Consumes `GET /api/v1/platform/dashboard/summary` (envelope `{success, data, timestamp}`). Added in `breezystall-backend` (`platform/dashboard` module); see that repo's agent log `2026-12-23-dashboard-summary-endpoint.md`.

## Permissions / security changes

- Page relies on backend enforcement (`platform_dashboard:read`); no route-level `permission` prop used (consistent with existing pages — nav/route permission filtering is still a known gap).

## Verification performed

- `npm run build` (tsc + vite) clean; `npm run lint` shows only the 4 pre-existing errors in `ui/` primitives + `use-mobile.ts`.

## Issues encountered

- None.

## Follow-up work

- Wire real enquiry data when the enquiries module ships.
- Consider `<Can>`-gating or a friendlier 403 state if non-admin roles should reach `/`.

## Git commit

-
