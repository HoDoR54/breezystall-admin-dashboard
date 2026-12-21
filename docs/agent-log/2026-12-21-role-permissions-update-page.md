# Agent Development Log Entry

- **Date:** 2026-12-21
- **Feature / task:** Permissions editor on the role update page
- **Agent / model:** Devin (SWE-2 Flash)
- **Goal:** Make `/roles/:id/edit` look and behave like the create page — show the permissions card and persist changes.

## Requirements / acceptance criteria

- Update page must display the same grouped permission checkboxes as create, pre-checked with the role's current grants.
- Saving must persist permission changes, not just role fields.

## Implementation decisions

- Backend gained `PUT /platform/roles/{id}/permissions` (replace-set semantics, returns `resource:action` keys) — consumed via new `rolesApi.getPermissions`/`syncPermissions` and `useRolePermissions`/`useSyncRolePermissions` hooks.
- Page restructured to match `CreateRolePage`: details card (name, description, status) + permissions card + bottom action row; kept the `ConfirmDialog` review step (now includes permission count).
- Current grants are fetched as `resource:action` keys (`GET /{id}/permissions`) and mapped to catalog ids via `PlatformPermission.permission`; selection uses a `selectedOverride ?? initialSelected` derived-state pattern (eslint forbids `setState` in effects).
- Permissions card only renders when the JWT has `platform_role:manage_permissions` (the sync endpoint requires it); submit is disabled until catalog + role permissions resolve so grants can't be wiped by a premature submit.
- Save order: `PUT /roles/{id}` fields first, then `PUT /roles/{id}/permissions`.

## Files / components affected

- `src/features/rbac/api.ts`, `hooks.ts`, `pages/UpdateRolePage.tsx`

## API / contract changes

- Consumes new `GET`/`PUT /api/v1/platform/roles/{id}/permissions` (see breezystall-backend log `2026-12-21-role-permissions-sync`).

## Permissions / security changes

- UI gates the card on `platform_role:manage_permissions`; backend enforces the same.

## Verification performed

- `npx tsc -b` clean; `npx eslint` on touched files clean.
- Not exercised against a running backend.

## Issues encountered

- `react-hooks/set-state-in-effect` lint error on the initial-selection effect → replaced with derived-state override pattern.

## Follow-up work

- Prefetch can't cover per-role permission keys (dynamic id); catalog + roles list are already prefetched for this route.

## Git commit

-
