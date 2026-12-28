import { api } from "@/lib/api"
import type { ApiResponse } from "@/lib/types"
import type {
    TenantMigrationState,
    TenantStatus,
} from "@/features/tenants/api"

export type DashboardAttentionType =
    | "TENANT_MIGRATION"
    | "SUBSCRIPTION_PAST_DUE"
    | "SUBSCRIPTION_ENDING_SOON"

export interface DashboardAttentionItem {
    type: DashboardAttentionType
    tenantId: string
    tenantName: string
    detail: string
    migrationState: TenantMigrationState | null
    date: string | null
}

export interface DashboardSummary {
    kpis: {
        activeSubscriptions: number
        pastDueSubscriptions: number
        trialingSubscriptions: number
        activeTenants: number
        suspendedTenants: number
        newTenantsLast30Days: number
        newTenantsPrevious30Days: number
    }
    attention: DashboardAttentionItem[]
    recentTenants: {
        id: string
        name: string
        slug: string
        status: TenantStatus
        createdAt: string
    }[]
    /** Oldest first. `month` is "yyyy-MM" in UTC; the last entry is the current month. */
    tenantGrowth: { month: string; count: number }[]
    /** Four 7-day windows counted from now, soonest first. */
    upcomingEndings: { trials: number; billingPeriods: number }[]
}

export const dashboardApi = {
    getSummary: (): Promise<DashboardSummary> =>
        api
            .get<ApiResponse<DashboardSummary>>("/platform/dashboard/summary")
            .then((res) => res.data.data),
}