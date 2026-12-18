# Backend API Reference — Platform Tenant Module

Base path: `/api/v1/platform/tenants`.

All endpoints require a platform access token (`Authorization: Bearer <accessToken>`) and the tenant permission shown for each route. Platform authentication endpoints are outside this module.

## Conventions

- Stateless JWT Bearer auth; no cookies.
- Non-paginated 2xx responses are wrapped as `{success, message?, data, timestamp}` (`message` omitted when null).
- Paginated 2xx responses are `{success, message?, data[], timestamp, pageMetadata:{page,size,totalElements,totalPages,first,last,empty}}`.
- Suspend/unsuspend return `200` with an empty body.
- Errors are not enveloped: `{timestamp,status,error,message,path,errorCode,validationErrors?}` — branch on `errorCode`.
- Pagination query params: `page` (0-based, default `0`), `size` (1–100, default `20`), `sortBy` (default `createdAt`), `direction` (`ASC`/`DESC`, default `DESC`). Safe tenant sort fields: `name`, `slug`, `status`, `contactEmail`, `contactPhone`, `databaseName`, `createdAt`, `updatedAt`.
- IDs are UUIDs; timestamps are ISO-8601.
- `TenantStatus` is `ACTIVE`, `INACTIVE`, or `SUSPENDED`. The tenant lifecycle currently uses `ACTIVE` and `SUSPENDED`.

| Status | errorCode | Meaning |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Bean validation failed; `validationErrors` maps fields to messages |
| 400 | `MISSING_REQUIRED_VALUE` | Required database value missing |
| 401 | `AUTHENTICATION_REQUIRED` | Missing, expired, or invalid bearer token |
| 403 | `ACCESS_DENIED` | Authenticated user lacks the required `tenant:*` permission |
| 404 | `TENANT_NOT_FOUND` | Tenant ID does not exist |
| 404 | `ENTITY_NOT_FOUND` / `NOT_FOUND` | Malformed path or missing resource |
| 409 | `TENANT_SLUG_ALREADY_EXISTS` | Generated slug is already used |
| 409 | `TENANT_DATABASE_ALREADY_EXISTS` | `databaseName` is already registered |
| 409 | `DUPLICATE_RESOURCE` / `DATA_INTEGRITY_VIOLATION` | Database unique constraint fallback |
| 500 | `INTERNAL_SERVER_ERROR` | Provisioning, migration, or unexpected backend failure |

## Tenant object

`TenantResponse`:

```json
{
  "id": "7f4c8f3e-8f7d-4f1a-9c49-52f0f35ee111",
  "name": "Acme School",
  "slug": "acme-school",
  "status": "ACTIVE",
  "contactEmail": "admin@acme.edu",
  "contactPhone": "+959123456789",
  "databaseName": "tenant_acme_school",
  "createdAt": "2026-12-18T10:15:30",
  "updatedAt": "2026-12-18T10:15:30"
}
```

`slug` and `databaseName` are immutable after creation. `contactPhone` may be `null`.

## Create tenant

`POST /api/v1/platform/tenants` — permission `tenant:create`

```json
{
  "name": "Acme School",
  "contactEmail": "admin@acme.edu",
  "contactPhone": "+959123456789",
  "databaseName": "tenant_acme_school"
}
```

- `name`, `contactEmail`, and `databaseName` are required; `contactEmail` must be a valid email; `contactPhone` is optional.
- `slug` is generated server-side from `name`; it is not accepted in the request.
- `databaseName` must be a safe PostgreSQL identifier (`[A-Za-z_][A-Za-z0-9_]*`, practical max 63 chars) and unique. Invalid names can surface as `500 INTERNAL_SERVER_ERROR` from migration provisioning.
- Creation provisions the tenant database, applies tenant migrations, and creates a ROOT tenant user whose email is `contactEmail`.
- Response `200` → `data` is `TenantCreatedResponse`: all `TenantResponse` fields plus `rootUser:{id,email,temporaryPassword}`.
- `rootUser.temporaryPassword` is returned **once** and is not retrievable later. The UI must display it immediately and warn the operator to copy it.
- If provisioning fails after the tenant row is saved, the backend compensates by dropping a database it just created; pre-existing databases are left untouched.

Errors: `400 VALIDATION_ERROR`; `409 TENANT_SLUG_ALREADY_EXISTS`; `409 TENANT_DATABASE_ALREADY_EXISTS`; `409 DUPLICATE_RESOURCE`; `500 INTERNAL_SERVER_ERROR`.

## List tenants

`GET /api/v1/platform/tenants` — permission `tenant:read`

Returns a paginated `TenantResponse` list.

## Get tenant

`GET /api/v1/platform/tenants/{id}` — permission `tenant:read`

Returns `200` → `data: TenantResponse`, or `404 TENANT_NOT_FOUND`.

## Update tenant

`PUT /api/v1/platform/tenants/{id}` — permission `tenant:update`

Full replacement of editable fields:

```json
{
  "name": "Acme School Myanmar",
  "contactEmail": "it@acme.edu",
  "contactPhone": null
}
```

- `name` and `contactEmail` are required; `contactEmail` must be valid; `contactPhone` is optional.
- `slug`, `status`, and `databaseName` cannot be changed through this endpoint.
- Returns `200` → `data: TenantResponse`; `404 TENANT_NOT_FOUND` when missing.

Errors: `400 VALIDATION_ERROR`; `404 TENANT_NOT_FOUND`.

## Suspend tenant

`PATCH /api/v1/platform/tenants/{id}/suspend` — permission `tenant:suspend`

Sets `status` to `SUSPENDED` and evicts the tenant's cached connection pool. Tenant users cannot authenticate while suspended. Returns `200` empty. Repeating the call leaves the tenant suspended.

## Unsuspend tenant

`PATCH /api/v1/platform/tenants/{id}/unsuspend` — permission `tenant:suspend`

Sets `status` back to `ACTIVE`. Returns `200` empty. The tenant datasource is recreated lazily on the next tenant request.

## Migrate tenant database

`POST /api/v1/platform/tenants/{id}/migrate` — permission `tenant:migrate`

Runs pending tenant Flyway migrations for the tenant's `databaseName`. It is idempotent and safe to call repeatedly; an already-current database is a no-op. Returns `200` → `data: TenantResponse`; `404 TENANT_NOT_FOUND` when missing.

Errors: `404 TENANT_NOT_FOUND`; `500 INTERNAL_SERVER_ERROR` when the database cannot be reached or migrated.

## Permissions

| Permission | Endpoints |
|---|---|
| `tenant:create` | `POST /` |
| `tenant:read` | `GET /`, `GET /{id}` |
| `tenant:update` | `PUT /{id}` |
| `tenant:suspend` | `PATCH /{id}/suspend`, `PATCH /{id}/unsuspend` |
| `tenant:migrate` | `POST /{id}/migrate` |

There is no tenant delete endpoint.
