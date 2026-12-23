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

// Made-up figures for the dashboard page. Set to false to load real data.
const SHOW_SAMPLE_DATA = true

const DAY = 24 * 60 * 60 * 1000

/** An ISO date `days` from today (negative for the past), so the sample never goes stale. */
const daysFromNow = (days: number) => new Date(Date.now() + days * DAY).toISOString()

/** "yyyy-MM" for the month `ago` months before the current one, in UTC. */
function monthsAgo(ago: number) {
    const now = new Date()
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - ago, 1))
        .toISOString()
        .slice(0, 7)
}

function attention(
    type: DashboardAttentionItem["type"],
    tenantName: string,
    detail: string,
    extra: Partial<Pick<DashboardAttentionItem, "migrationState" | "date">> = {}
): DashboardAttentionItem {
    return {
        type,
        tenantId: `sample-${tenantName.toLowerCase().replace(/\s+/g, "-")}`,
        tenantName,
        detail,
        migrationState: null,
        date: null,
        ...extra,
    }
}

function sampleSummary(): DashboardSummary {
    const tenants = [
        { name: "Golden Lotus Mart", status: "ACTIVE", age: 1 },
        { name: "Padauk Fashion", status: "ACTIVE", age: 3 },
        { name: "River Side Electronics", status: "ACTIVE", age: 4 },
        { name: "Jade Home Goods", status: "SUSPENDED", age: 6 },
        { name: "Morning Star Cosmetics", status: "ACTIVE", age: 8 },
    ] as const

    return {
        kpis: {
            activeSubscriptions: 42,
            pastDueSubscriptions: 3,
            trialingSubscriptions: 7,
            activeTenants: 51,
            suspendedTenants: 1,
            newTenantsLast30Days: 15,
            newTenantsPrevious30Days: 12,
        },
        attention: [
            attention("TENANT_MIGRATION", "City Book House", "Tenant migration failed", {
                migrationState: "FAILED",
            }),
            attention("TENANT_MIGRATION", "Sunrise Bakery", "2 tenant migration(s) pending", {
                migrationState: "PENDING_MIGRATIONS",
            }),
            attention("SUBSCRIPTION_PAST_DUE", "Emerald Mobile", "Subscription is past due"),
            attention("SUBSCRIPTION_PAST_DUE", "Lucky Seven Store", "Subscription is past due"),
            attention("SUBSCRIPTION_PAST_DUE", "Orchid Beauty", "Subscription is past due"),
            attention("SUBSCRIPTION_ENDING_SOON", "Bamboo Crafts", "Trial ends soon", {
                date: daysFromNow(2),
            }),
            attention("SUBSCRIPTION_ENDING_SOON", "Hill Top Coffee", "Trial ends soon", {
                date: daysFromNow(5),
            }),
            attention("SUBSCRIPTION_ENDING_SOON", "Blue Sky Stationery", "Billing period ends soon", {
                date: daysFromNow(1),
            }),
            attention("SUBSCRIPTION_ENDING_SOON", "Family Pharmacy", "Billing period ends soon", {
                date: daysFromNow(3),
            }),
            attention("SUBSCRIPTION_ENDING_SOON", "Royal Shoe Center", "Billing period ends soon", {
                date: daysFromNow(6),
            }),
        ],
        recentTenants: tenants.map(({ name, status, age }) => ({
            id: `sample-${name.toLowerCase().replace(/\s+/g, "-")}`,
            name,
            slug: name.toLowerCase().replace(/\s+/g, "-"),
            status,
            createdAt: daysFromNow(-age),
        })),
        tenantGrowth: [4, 6, 7, 10, 14, 11].map((count, i) => ({
            month: monthsAgo(5 - i),
            count,
        })),
        // The first week matches the "ending soon" rows above.
        upcomingEndings: [
            { trials: 2, billingPeriods: 3 },
            { trials: 1, billingPeriods: 8 },
            { trials: 3, billingPeriods: 11 },
            { trials: 1, billingPeriods: 9 },
        ],
    }
}

export const dashboardApi = {
    getSummary: (): Promise<DashboardSummary> =>
        SHOW_SAMPLE_DATA
            ? Promise.resolve(sampleSummary())
            : api
                  .get<ApiResponse<DashboardSummary>>("/platform/dashboard/summary")
                  .then((res) => res.data.data),
}