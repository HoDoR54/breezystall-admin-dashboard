import { useAuthStore } from "@/features/auth/store"
import { auditApi } from "@/features/audit/api"
import { cmsApi } from "@/features/cms/api"
import { dashboardApi } from "@/features/dashboard/api"
import { demoRequestsApi } from "@/features/demo-requests/api"
import { featuresApi, plansApi, subscriptionsApi } from "@/features/billing/api"
import { mailSettingsApi } from "@/features/settings/api"
import { permissionsApi, rolesApi } from "@/features/rbac/api"
import { tenantsApi } from "@/features/tenants/api"
import { usersApi } from "@/features/users/api"
import { queryClient } from "@/lib/queryClient"
import type { PageParams } from "@/lib/types"

const LIST_PARAMS: PageParams = { page: 0, size: 20 }
const ALL_PARAMS: PageParams = { page: 0, size: 100 }

interface PrefetchEntry {
    permission?: string
    queryKey: readonly unknown[]
    queryFn: () => Promise<unknown>
}

const entry = (
    queryKey: readonly unknown[],
    queryFn: () => Promise<unknown>,
    permission?: string
): PrefetchEntry => ({ permission, queryKey, queryFn })

const usersList = entry(
    ["users", LIST_PARAMS],
    () => usersApi.getAll(LIST_PARAMS),
    "platform_user:read"
)
const rolesList = entry(
    ["roles", LIST_PARAMS],
    () => rolesApi.getAll(LIST_PARAMS),
    "platform_role:read"
)
const rolesAll = entry(
    ["roles", ALL_PARAMS],
    () => rolesApi.getAll(ALL_PARAMS),
    "platform_role:read"
)
const permissionsAll = entry(
    ["permissions", ALL_PARAMS],
    () => permissionsApi.getAll(ALL_PARAMS),
    "platform_permission:read"
)
const tenantsList = entry(
    ["tenants", LIST_PARAMS],
    () => tenantsApi.getAll(LIST_PARAMS),
    "tenant:read"
)
const migrationCatalog = entry(
    ["tenants", "migration-catalog"],
    () => tenantsApi.getMigrationCatalog(),
    "tenant_migration:read"
)
const demoRequestsList = entry(
    ["demo-requests", LIST_PARAMS],
    () => demoRequestsApi.getAll(LIST_PARAMS),
    "demo_request:read"
)
const auditLogs = entry(
    ["audit-logs", LIST_PARAMS, {}],
    () => auditApi.getAll(LIST_PARAMS),
    "platform_audit:read"
)
const auditResources = entry(
    ["audit-resources"],
    () => auditApi.getResources(),
    "platform_audit:read"
)
const mailSettings = entry(
    ["settings", "mail"],
    () => mailSettingsApi.get(),
    "platform_setting:read"
)
const featuresList = entry(
    ["features", LIST_PARAMS],
    () => featuresApi.getAll(LIST_PARAMS),
    "feature:read"
)
const featureCatalog = entry(
    ["features", ALL_PARAMS],
    () => featuresApi.getAll(ALL_PARAMS),
    "feature:read"
)
const plansList = entry(
    ["plans", LIST_PARAMS],
    () => plansApi.getAll(LIST_PARAMS),
    "plan:read"
)
const subscriptionsList = entry(
    ["subscriptions", LIST_PARAMS],
    () => subscriptionsApi.getAll(LIST_PARAMS),
    "subscription:read"
)
const plansAll = entry(
    ["plans", ALL_PARAMS],
    () => plansApi.getAll(ALL_PARAMS),
    "plan:read"
)
const dashboardSummary = entry(
    ["dashboard", "summary"],
    () => dashboardApi.getSummary(),
    "platform_dashboard:read"
)
const cmsHome = entry(["cms", "home"], () => cmsApi.getHome(), "cms:read")
const cmsFeatures = entry(
    ["cms", "features"],
    () => cmsApi.listFeatures(),
    "cms:read"
)
const cmsSteps = entry(
    ["cms", "steps"],
    () => cmsApi.listSteps(),
    "cms:read"
)
const cmsFaqs = entry(["cms", "faqs"], () => cmsApi.listFaqs(), "cms:read")

const ROUTE_PREFETCH: Record<string, PrefetchEntry[]> = {
    "/": [dashboardSummary],
    "/users": [usersList, rolesAll],
    "/users/new": [rolesAll],
    "/users/:id/edit": [rolesAll],
    "/tenants": [tenantsList],
    "/tenants/migrations": [migrationCatalog],
    "/demo-requests": [demoRequestsList],
    "/roles": [rolesList],
    "/roles/new": [rolesAll, permissionsAll],
    "/roles/:id/edit": [rolesAll, permissionsAll],
    "/permissions": [permissionsAll],
    "/features": [featuresList],
    "/plans": [plansList],
    "/plans/new": [featureCatalog],
    "/plans/:id/edit": [featureCatalog],
    "/subscriptions": [subscriptionsList],
    "/content/hero": [cmsHome],
    "/content/features": [cmsFeatures],
    "/content/how-it-works": [cmsSteps],
    "/content/plan-bullets": [plansAll],
    "/content/plan-bullets/:planId": [plansAll],
    "/content/faqs": [cmsFaqs],
    "/settings/smtp": [mailSettings],
    "/audit-logs": [auditLogs, auditResources],
}

function entriesForPath(pathname: string): PrefetchEntry[] {
    const exact = ROUTE_PREFETCH[pathname]
    if (exact) return exact

    const segments = pathname.split("/").filter(Boolean)
    for (const [pattern, entries] of Object.entries(ROUTE_PREFETCH)) {
        const patternSegments = pattern.split("/").filter(Boolean)
        if (patternSegments.length !== segments.length) continue
        if (
            patternSegments.every(
                (seg, i) => seg.startsWith(":") || seg === segments[i]
            )
        ) {
            return entries
        }
    }
    return []
}

export function prefetchForPath(pathname: string): void {
    const { accessToken, user } = useAuthStore.getState()
    if (!accessToken) return

    const permissions = user?.permissions ?? []
    for (const { permission, queryKey, queryFn } of entriesForPath(pathname)) {
        if (permission && !permissions.includes(permission)) continue
        void queryClient.prefetchQuery({ queryKey, queryFn })
    }
}
