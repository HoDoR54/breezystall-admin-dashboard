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

const FAKE_SUMMARY: DashboardSummary = {
    kpis: {
        activeSubscriptions: 128,
        pastDueSubscriptions: 6,
        trialingSubscriptions: 14,
        activeTenants: 24,
        suspendedTenants: 2,
        newTenantsLast30Days: 7,
        newTenantsPrevious30Days: 4,
    },
    attention: [
        {
            type: "TENANT_MIGRATION",
            tenantId: "t-1",
            tenantName: "Corner Cafe Yangon",
            detail: "Shop migration failed",
            migrationState: "FAILED",
            date: "2025-01-14",
        },
        {
            type: "TENANT_MIGRATION",
            tenantId: "t-2",
            tenantName: "Mandalay Tea House",
            detail: "3 tenant migration(s) pending",
            migrationState: "PENDING_MIGRATIONS",
            date: null,
        },
        {
            type: "SUBSCRIPTION_PAST_DUE",
            tenantId: "t-3",
            tenantName: "Inya Road Bakery",
            detail: "Subscription past due since Jan 2",
            migrationState: null,
            date: "2025-01-02",
        },
        {
            type: "SUBSCRIPTION_PAST_DUE",
            tenantId: "t-4",
            tenantName: "Botahtaung Books",
            detail: "Subscription past due since Dec 28",
            migrationState: null,
            date: "2024-12-28",
        },
        {
            type: "SUBSCRIPTION_ENDING_SOON",
            tenantId: "t-5",
            tenantName: "Sanchaung Gym",
            detail: "Trial ends in 3 days",
            migrationState: null,
            date: "2025-01-17",
        },
        {
            type: "SUBSCRIPTION_ENDING_SOON",
            tenantId: "t-6",
            tenantName: "Hledan Market",
            detail: "Billing period ends in 5 days",
            migrationState: null,
            date: "2025-01-19",
        },
    ],
    recentTenants: [
        { id: "t-7", name: "Dagon Coffee Roasters", slug: "dagon-coffee", status: "ACTIVE", createdAt: "2025-01-12T09:30:00Z" },
        { id: "t-8", name: "Thingyan Sweets", slug: "thingyan-sweets", status: "ACTIVE", createdAt: "2025-01-09T14:15:00Z" },
        { id: "t-9", name: "Pazundaung Tailors", slug: "pazundaung-tailors", status: "SUSPENDED", createdAt: "2025-01-05T11:00:00Z" },
        { id: "t-10", name: "Ahlone Pharmacy", slug: "ahlone-pharmacy", status: "ACTIVE", createdAt: "2024-12-30T08:45:00Z" },
        { id: "t-11", name: "Kyauktada Electronics", slug: "kyauktada-electronics", status: "INACTIVE", createdAt: "2024-12-22T16:20:00Z" },
    ],
    tenantGrowth: (() => {
        const counts = [2, 1, 3, 2, 4, 3, 5, 4, 6, 5, 7, 7]
        const now = new Date()
        return counts.map((count, i) => {
            const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (counts.length - 1 - i), 1))
            return { month: `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`, count }
        })
    })(),
    upcomingEndings: [
        { trials: 3, billingPeriods: 5 },
        { trials: 2, billingPeriods: 4 },
        { trials: 4, billingPeriods: 3 },
        { trials: 5, billingPeriods: 6 },
    ],
}

export const dashboardApi = {
    getSummary: (): Promise<DashboardSummary> =>
        import.meta.env.DEV
            ? Promise.resolve(FAKE_SUMMARY)
            : api
                  .get<ApiResponse<DashboardSummary>>("/platform/dashboard/summary")
                  .then((res) => res.data.data),
}