# Backend API Reference — Platform Admin (auth + RBAC + users + settings)

Base path: `/api/v1/platform/...`.

## Conventions

- Auth: `Authorization: Bearer <accessToken>` on every non-public request. Stateless, no cookies.
- Public endpoints: everything under `/api/v1/platform/auth/**`.
- Non-paginated 2xx → `{success, message?, data, timestamp}` (`message` omitted when null).
- Paginated 2xx → `{success, message?, data[], timestamp, pageMetadata:{page,size,totalElements,totalPages,first,last,empty}}`.
- Void mutations → 200 empty body or 204.
- Errors (never enveloped): `{timestamp,status,error,message,path,errorCode,validationErrors?}` — branch on `errorCode`.
- Pagination params (query): `page` (0-based, ≥0), `size` (1–100, default 20), `sortBy` (default `createdAt`), `direction` (`ASC`/`DESC`, default `DESC`).
- UUIDs everywhere. ISO-8601 UTC timestamps.

| Status | errorCode | Meaning |
|---|---|---|
| 400 | `VALIDATION_ERROR` | bean validation; has `validationErrors` map |
| 400 | `MAIL_HOST_REQUIRED` / `MAIL_FROM_REQUIRED` | mail enabled but host/from missing |
| 400 | `MAIL_SECRETS_KEY_MISSING` | `APP_SECRETS_KEY` unset — SMTP password can't be stored |
| 401 | `AUTHENTICATION_REQUIRED` | missing/expired/bad token (message explains which) |
| 401 | `AUTH_INVALID_CREDENTIALS` / `AUTH_ACCOUNT_DISABLED` | bad password / disabled account |
| 401 | `AUTH_INVALID_REFRESH_TOKEN` | unknown/revoked/expired refresh token |
| 403 | `ACCESS_DENIED` | authenticated but lacks permission |
| 404 | `USER_NOT_FOUND` / `ROLE_NOT_FOUND` / `PERMISSION_NOT_FOUND` / `PLATFORM_SETTING_NOT_FOUND` | entity missing |
| 409 | `PLATFORM_USER_EMAIL_ALREADY_EXISTS` | email taken by another platform user |
| 500 | `INTERNAL_SERVER_ERROR` | unmapped errors (see caveats) |

On any 401 → try `/refresh` once, retry; if refresh 401s → clear tokens → `/login`.

## Auth — `/api/v1/platform/auth`

Access token: JWT `purpose=access`, ~15 min. Refresh token: JWT `purpose=refresh`, ~7 days, stored server-side as SHA-256 hash, **rotated on every use** (single-use — serialize refresh calls client-side). Refresh token cannot be used as Bearer.

Access claims: `sub`=userId, `purpose`, `email`, `roleId`, `tenantId`(null), `type`=`PLATFORM`, `enabled`, `permissions`=["resource:action",...], `iss`, `iat`, `exp`.

### POST `/login` — public

```json
{ "email": "admin@example.com", "password": "secret" }
```

200 → `data`: `{accessToken, refreshToken, expiresIn (seconds), user:{id,firstName,lastName,email,role:{id,name},permissions:[...]}}`. Schedule refresh at ~`expiresIn`−60s.

Errors: `400 VALIDATION_ERROR`; **`404 USER_NOT_FOUND` for unknown email** (show same generic message as bad password); `401 AUTH_INVALID_CREDENTIALS`; `401 AUTH_ACCOUNT_DISABLED`.

### GET `/me` — Bearer required

Returns `{id,firstName,lastName,email,role:{id,name},permissions:[...]}` — the **token's claim snapshot**, not live DB state.

### POST `/refresh` — public

```json
{ "refreshToken": "..." }
```

200 → same shape as login (new pair + user; **replace both stored tokens**). `401 AUTH_INVALID_REFRESH_TOKEN` otherwise.

### POST `/logout` — public

```json
{ "refreshToken": "..." }
```

204 empty. Revokes refresh token only — access token stays valid until expiry; discard it client-side. `400 VALIDATION_ERROR` if blank; `401 AUTH_INVALID_REFRESH_TOKEN` if bad.

### Bootstrap

Super admin created at startup from `SUPER_ADMIN_EMAIL`/`SUPER_ADMIN_PASSWORD` env vars, role `SUPER_ADMIN` (`system:true`) auto-granted all permissions. No self-registration, no password change/reset for platform users.

## RBAC

### Permission catalog (read-only — no create/update/delete endpoints)

19 seeded permissions; response object `{id, resource, action, description, permission:"resource:action"}`:

- `platform_role:{create,read,update,delete,manage_permissions}`
- `platform_permission:read`
- `platform_audit:read`
- `tenant:{create,read,update,suspend,migrate}`
- `platform_setting:{read,update,delete}`
- `platform_user:{read,update,suspend,delete}`

### GET `/platform/permissions` — perm `platform_permission:read`

Paginated list. `GET /platform/permissions/{id}` → single (404 `PERMISSION_NOT_FOUND`).

### Roles — `/platform/roles`

`PlatformRoleResponse`: `{id, name (unique ≤100), description, system, active}`.

- `system:true` roles (SUPER_ADMIN) **cannot be updated/deleted** — backend throws `BusinessException` → **400** `SYSTEM_ROLE_PROTECTED`. Hide edit/delete in UI.
- Duplicate `name` → **409** `DUPLICATE_RESOURCE` (unique violations are mapped globally). Still check existence client-side for a field-level message.
- Deleting a role that still has users → **400** `ROLE_IN_USE`. Permission assignments (`platform_role_permissions` rows) are removed automatically on delete.

| Method+Path | Perm | Body | Response |
|---|---|---|---|
| `POST /platform/roles` | `platform_role:create` | `{name, description, system:false, active:true, permissionIds?:[uuid...]}` (all fields sent explicitly; primitives default false if omitted) | 200 role |
| `GET /platform/roles` | `platform_role:read` | — | paginated |
| `GET /platform/roles/{id}` | `platform_role:read` | — | 200 role / 404 |
| `PUT /platform/roles/{id}` | `platform_role:update` | `{name, description, active}` — full replacement, `system` immutable; system role → 400 `SYSTEM_ROLE_PROTECTED` | 200 role |
| `DELETE /platform/roles/{id}` | `platform_role:delete` | — | 204 |

### Permission assignment — `/platform/roles/{id}/permissions*`

All require `platform_role:manage_permissions` (separate from role CRUD perms).

| Method+Path | Response | Notes |
|---|---|---|
| `GET /platform/roles/{id}/permissions` | 200 `data:["resource:action",...]` (Set, unordered) | join with `/platform/permissions` for labels |
| `POST /platform/roles/{id}/permissions/{permissionId}` | 200 empty | grant one; idempotent; 404 role/perm |
| `POST /platform/roles/{id}/permissions/all` | 200 empty | grant entire catalog; idempotent |
| `DELETE /platform/roles/{id}/permissions/{permissionId}` | 200 empty | revoke one; idempotent |

No bulk-set endpoint — diff current keys vs desired and issue individual grant/revoke calls.

> **Staleness:** permissions are baked into the JWT at issue time. Changes propagate only on token refresh (~15 min). `/me` shows the stale snapshot. After mutating, tell the user "takes effect within ~15 min"; call `/refresh` for own session.

## Platform user management — `/platform/users`

`PlatformUserResponse`: `{id, firstName, lastName, email, role:{id,name}, enabled, emailVerified, createdAt, updatedAt}` — `passwordHash` is never exposed.

| Method+Path | Perm | Body | Response |
|---|---|---|---|
| `POST /platform/users` | `platform_user:create` | `{firstName*, lastName*, email*, password* (min 8), roleId*:uuid}` | 200 user |
| `GET /platform/users` | `platform_user:read` | — | paginated |
| `GET /platform/users/{id}` | `platform_user:read` | — | 200 user / 404 `USER_NOT_FOUND` |
| `PUT /platform/users/{id}` | `platform_user:update` | `{firstName*, lastName*, email*, roleId*:uuid, enabled?}` — full update; `enabled` omitted = unchanged | 200 user |
| `PATCH /platform/users/{id}/suspend` | `platform_user:suspend` | — | 200 empty; sets `enabled=false` + deletes all refresh tokens |
| `DELETE /platform/users/{id}` | `platform_user:delete` | — | 204; deletes user + all refresh tokens |

Notes:

- Created users are `enabled=true` + `emailVerified=true` (no platform email-verification flow exists). The super admin is still also created at startup from `SUPER_ADMIN_*` env vars when absent.
- **No password change/reset** for platform users.
- Create/update errors: `400 VALIDATION_ERROR`; `400 SYSTEM_ROLE_NOT_ASSIGNABLE` (assigning a `system:true` role like SUPER_ADMIN — there is only ever one; keeping the same system role on update is allowed); `404 USER_NOT_FOUND` / `404 ROLE_NOT_FOUND` (bad `roleId`); `409 PLATFORM_USER_EMAIL_ALREADY_EXISTS` (email taken by a *different* user — re-sending the same email, any case, is fine).
- Re-enable a suspended user via `PUT` with `enabled:true`. Suspend/delete revoke refresh tokens immediately, but an already-issued access token stays valid until expiry (~15 min) — the user simply cannot refresh afterwards.
- `DELETE` is a hard delete (platform users have no soft delete).

## Settings — `/platform/settings`

### Generic key-value settings

`PlatformSettingResponse`: `{id, key, value, description, createdAt, updatedAt}` — `value` is a plain string; known keys include the `mail.*` family (see below).

| Method+Path | Perm | Body | Response |
|---|---|---|---|
| `GET /platform/settings` | `platform_setting:read` | — | paginated |
| `GET /platform/settings/{key}` | `platform_setting:read` | — | 200 setting / 404 `PLATFORM_SETTING_NOT_FOUND` |
| `PUT /platform/settings/{key}` | `platform_setting:update` | `{value*:string, description?}` — upsert | 200 setting |
| `DELETE /platform/settings/{key}` | `platform_setting:delete` | — | 204 / 404 |

> **Caveat:** `mail.*` keys are managed by the dedicated mail endpoint below. Writing them through this generic API stores values verbatim — e.g. a plaintext `mail.smtp.password` will NOT be encrypted and the running mail config will NOT reload until restart. Prefer `/platform/settings/mail` for anything mail-related.

### Mail (SMTP) settings — `/platform/settings/mail`

Platform-wide outbound email config (used for tenant 2FA codes, password-reset emails). When `enabled:false` or SMTP unreachable, emails are only logged server-side.

On first boot, `MailSettingsBootstrap` seeds absent `mail.*` keys from env vars (`MAIL_ENABLED`, `MAIL_SMTP_HOST`, `MAIL_SMTP_PORT`, `MAIL_SMTP_USERNAME`, `MAIL_SMTP_PASSWORD`, `MAIL_FROM` — e.g. Gmail defaults in `.env`). Seed-once only: keys already in `platform_settings` are never overwritten, so values edited via this endpoint persist across restarts. To adopt new env values later, update via the endpoint or delete the rows.

`MailSettingsResponse`: `{enabled, host, port, username, from, passwordConfigured}` — the password is **never returned**; `passwordConfigured` indicates one is stored.

`PUT /platform/settings/mail` — perm `platform_setting:update`, full replacement:

```json
{ "enabled": true, "host": "smtp.example.com", "port": 587, "username": "user", "password": "secret", "from": "noreply@example.com" }
```

- `password` optional: **blank keeps the stored password**; there is no way to clear it via the API.
- Validation (400): `MAIL_HOST_REQUIRED` and `MAIL_FROM_REQUIRED` when `enabled:true` and the field is blank; `MAIL_SECRETS_KEY_MISSING` when setting a password while `APP_SECRETS_KEY` is unset.
- Stored password is AES-256-GCM encrypted (`enc:v1:` prefix). Changes take effect **immediately** — the cached mail config reloads on update.
- `GET /platform/settings/mail` — perm `platform_setting:read`.

## Audit logs — `/platform/audits`

Read-only record of audited platform actions (writes to `platform_audit_logs` via `@Audit` on service methods; only fires for `PLATFORM` principals). Both endpoints require `platform_audit:read` and return paginated results.

`AuditResponse`: `{id, requestId, userId, action, resource, entityId, description, success, createdAt}` — `userId`/`entityId` are bare UUIDs (no join data); `requestId` matches the `X-Request-Id` response header.

| Method+Path | Response | Notes |
|---|---|---|
| `GET /platform/audits` | paginated | all records, newest first (`createdAt` DESC default) |
| `GET /platform/audits/request/{requestId}` | paginated | all records for one request — the "trace this call" drill-down |

Notes:

- No filters beyond pagination params — no action/resource/date/user filters server-side. Filter client-side over the fetched page, or use the `requestId` lookup for targeted tracing.
- `success:false` rows are failed audited operations (e.g. a denied/errored mutation) — worth a visual badge.
- Coverage is partial: only methods annotated `@Audit` are recorded (currently mail-settings updates and similar); absence of a row does not prove an action didn't happen.

## Suggested build order

1. Auth shell: login page, token storage, axios interceptor (refresh-on-401, single-flight refresh), `ProtectedRoute` on `permissions`.
2. RBAC screens: roles list/detail, permission picker (`GET /platform/permissions` + per-role keys), grant/revoke.
3. Users screen: list/detail, edit (name/email/role/enabled), suspend, delete — gated on `platform_user:*`.
4. Settings screens: mail form (`GET/PUT /platform/settings/mail`) + generic settings table (`/platform/settings`).
5. Audit logs screen: paginated table + `requestId` drill-down — read-only, gated on `platform_audit:read`.
