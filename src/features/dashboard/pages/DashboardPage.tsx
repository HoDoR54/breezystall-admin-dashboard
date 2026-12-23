import {
    CheckCircle2,
    Clock,
    CreditCard,
    Database,
    type LucideIcon,
} from "lucide-react"
import { useState, type ReactNode } from "react"
import { Link } from "react-router-dom"

import { ErrorState } from "@/components/ErrorState"
import { PageBreadcrumb } from "@/components/PageBreadcrumb"
import { Badge } from "@/components/ui/badge"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

import type { DashboardAttentionItem, DashboardSummary } from "../api"
import { useDashboardSummary } from "../hooks"

const dateFormatter = new Intl.DateTimeFormat("en", { dateStyle: "medium" })
const monthShort = new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" })
const monthLong = new Intl.DateTimeFormat("en", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
})

const focusRing =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`

/* ---------- headline figures ---------- */

function Metric({
    label,
    value,
    note,
    noteClass,
    href,
}: {
    label: string
    value: number
    note: string
    noteClass?: string
    href: string
}) {
    return (
        <Link
            to={href}
            className={cn("flex flex-col gap-1 bg-card p-4 transition-colors hover:bg-muted", focusRing)}
        >
            <span className="text-sm text-muted-foreground">{label}</span>
            <span className="text-3xl font-semibold tabular-nums">{value}</span>
            <span className={cn("text-xs text-muted-foreground", noteClass)}>{note}</span>
        </Link>
    )
}

function compareToPrevious(current: number, previous: number) {
    const delta = current - previous
    if (delta === 0) return "Same as the previous 30 days"
    return `${Math.abs(delta)} ${delta > 0 ? "more" : "fewer"} than the previous 30 days`
}

function MetricStrip({ summary }: { summary: DashboardSummary }) {
    const { kpis, upcomingEndings } = summary
    const trialsThisWeek = upcomingEndings[0]?.trials ?? 0

    return (
        <Card className="gap-0 overflow-hidden py-0">
            <div className="grid grid-cols-2 gap-px bg-border xl:grid-cols-4">
                <Metric
                    label="Active subscriptions"
                    value={kpis.activeSubscriptions}
                    note={plural(kpis.activeTenants, "active tenant")}
                    href="/subscriptions"
                />
                <Metric
                    label="Past due"
                    value={kpis.pastDueSubscriptions}
                    note={kpis.pastDueSubscriptions > 0 ? "Needs follow-up" : "None overdue"}
                    noteClass={kpis.pastDueSubscriptions > 0 ? "font-medium text-destructive" : undefined}
                    href="/subscriptions"
                />
                <Metric
                    label="Trialing"
                    value={kpis.trialingSubscriptions}
                    note={
                        trialsThisWeek > 0
                            ? `${trialsThisWeek} ending within 7 days`
                            : "None ending within 7 days"
                    }
                    href="/subscriptions"
                />
                <Metric
                    label="New tenants, last 30 days"
                    value={kpis.newTenantsLast30Days}
                    note={compareToPrevious(kpis.newTenantsLast30Days, kpis.newTenantsPrevious30Days)}
                    href="/tenants"
                />
            </div>
        </Card>
    )
}

/* ---------- charts ---------- */

function ChartCard({
    title,
    description,
    className,
    children,
}: {
    title: string
    description: string
    className?: string
    children: ReactNode
}) {
    return (
        <Card className={className}>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col">{children}</CardContent>
        </Card>
    )
}

function axisMax(value: number) {
    const steps = [4, 10, 20, 40, 60, 100, 200, 400, 600, 1000]
    return steps.find((step) => step >= value) ?? Math.ceil(value / 1000) * 1000
}

function TenantGrowthChart({ data }: { data: DashboardSummary["tenantGrowth"] }) {
    const peak = Math.max(...data.map((d) => d.count))
    const max = axisMax(peak)
    const last = data.length - 1

    return (
        <div className="flex flex-1 flex-col">
            <div className="relative mt-4 ml-8 min-h-48 flex-1" aria-hidden="true">
                {[max, max / 2, 0].map((tick) => (
                    <div
                        key={tick}
                        className="absolute inset-x-0 border-t border-border/70"
                        style={{ bottom: `${(tick / max) * 100}%` }}
                    >
                        <span className="absolute -top-2 -left-8 w-6 text-right text-xs tabular-nums text-muted-foreground">
                            {tick}
                        </span>
                    </div>
                ))}
                <div className="absolute inset-0 flex">
                    {data.map((d, i) => (
                        <div
                            key={d.month}
                            tabIndex={-1}
                            className="group relative flex flex-1 items-end justify-center"
                        >
                            <div
                                className={cn(
                                    "relative w-3/5 max-w-10 rounded-t bg-primary transition-opacity group-hover:opacity-80",
                                    i === last && "bg-primary/50"
                                )}
                                style={{ height: `${(d.count / max) * 100}%` }}
                            >
                                {(i === last || d.count === peak) && (
                                    <span className="absolute inset-x-0 -top-5 text-center text-xs font-medium tabular-nums">
                                        {d.count}
                                    </span>
                                )}
                                <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-6 -translate-x-1/2 rounded-md border bg-popover px-2 py-1 text-xs whitespace-nowrap opacity-0 shadow-sm group-hover:opacity-100">
                                    {monthLong.format(new Date(`${d.month}-01T00:00:00Z`))}: {d.count}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            <div className="mt-2 ml-8 flex" aria-hidden="true">
                {data.map((d, i) => (
                    <span key={d.month} className="flex-1 text-center text-xs text-muted-foreground">
                        {monthShort.format(new Date(`${d.month}-01T00:00:00Z`))}
                        {i === last && " so far"}
                    </span>
                ))}
            </div>
            <table className="sr-only">
                <caption>New tenants by month</caption>
                <tbody>
                    {data.map((d) => (
                        <tr key={d.month}>
                            <th scope="row">{monthLong.format(new Date(`${d.month}-01T00:00:00Z`))}</th>
                            <td>{d.count}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

function SubscriptionMix({ kpis }: { kpis: DashboardSummary["kpis"] }) {
    const segments = [
        { label: "Active", count: kpis.activeSubscriptions, color: "bg-success" },
        { label: "Trialing", count: kpis.trialingSubscriptions, color: "bg-info" },
        { label: "Past due", count: kpis.pastDueSubscriptions, color: "bg-destructive" },
    ]
    const total = segments.reduce((sum, s) => sum + s.count, 0)
    const share = (count: number) => Math.round((count / total) * 100)

    return (
        <div className="flex flex-col gap-4">
            <div className="flex h-3 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
                {segments
                    .filter((s) => s.count > 0)
                    .map((s) => (
                        <div
                            key={s.label}
                            className={s.color}
                            style={{ flexGrow: s.count, flexBasis: 0 }}
                            title={`${s.label}: ${s.count}`}
                        />
                    ))}
            </div>
            <ul className="flex flex-col gap-2 text-sm">
                {segments.map((s) => (
                    <li key={s.label} className="flex items-center gap-2">
                        <span className={cn("size-2 rounded-full", s.color)} />
                        <span className="flex-1">{s.label}</span>
                        <span className="font-medium tabular-nums">{s.count}</span>
                        <span className="w-10 text-right text-xs tabular-nums text-muted-foreground">
                            {share(s.count)}%
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    )
}

const WEEK_LABELS = ["0–6 days", "7–13 days", "14–20 days", "21–27 days"]

function UpcomingEndings({ weeks }: { weeks: DashboardSummary["upcomingEndings"] }) {
    const max = Math.max(...weeks.map((w) => w.trials + w.billingPeriods))

    return (
        <ul className="flex flex-col gap-3">
            {weeks.map((week, i) => {
                const total = week.trials + week.billingPeriods
                const parts = [
                    week.trials > 0 && plural(week.trials, "trial"),
                    week.billingPeriods > 0 && plural(week.billingPeriods, "billing period"),
                ].filter(Boolean)

                return (
                    <li key={WEEK_LABELS[i]} className="flex flex-col gap-1">
                        <div className="flex justify-between gap-2 text-xs">
                            <span className="text-muted-foreground">{WEEK_LABELS[i]}</span>
                            <span className="tabular-nums">{parts.join(", ") || "None"}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-muted" aria-hidden="true">
                            <div
                                className="h-full rounded-full bg-primary"
                                style={{ width: `${(total / max) * 100}%` }}
                            />
                        </div>
                    </li>
                )
            })}
        </ul>
    )
}

/* ---------- attention ---------- */

const GROUPS: {
    type: DashboardAttentionItem["type"]
    title: string
    icon: LucideIcon
    iconClass: string
}[] = [
    { type: "TENANT_MIGRATION", title: "Tenant databases", icon: Database, iconClass: "text-warning" },
    { type: "SUBSCRIPTION_PAST_DUE", title: "Past due", icon: CreditCard, iconClass: "text-destructive" },
    { type: "SUBSCRIPTION_ENDING_SOON", title: "Ending within 7 days", icon: Clock, iconClass: "text-info" },
]

const PREVIEW_ROWS = 5

function AttentionGroup({
    group,
    items,
}: {
    group: (typeof GROUPS)[number]
    items: DashboardAttentionItem[]
}) {
    const [expanded, setExpanded] = useState(false)
    const visible = expanded ? items : items.slice(0, PREVIEW_ROWS)
    const hidden = items.length - PREVIEW_ROWS
    const broken = items.some(
        (i) => i.migrationState === "FAILED" || i.migrationState === "UNAVAILABLE"
    )
    const Icon = group.icon

    return (
        <section>
            <h3 className="flex items-center gap-2 px-2 pb-1 text-sm font-medium">
                <Icon className={cn("size-4", broken ? "text-destructive" : group.iconClass)} />
                {group.title}
                <span className="text-muted-foreground tabular-nums">{items.length}</span>
            </h3>
            <ul className="divide-y">
                {visible.map((item, index) => (
                    <li key={`${item.tenantId}-${index}`}>
                        <Link
                            to={
                                item.type === "TENANT_MIGRATION"
                                    ? `/tenants/${item.tenantId}/edit`
                                    : "/subscriptions"
                            }
                            className={cn(
                                "flex flex-col rounded-sm px-2 py-2 text-sm transition-colors hover:bg-muted sm:flex-row sm:items-center sm:justify-between sm:gap-4",
                                focusRing
                            )}
                        >
                            <span className="truncate">{item.tenantName}</span>
                            {item.type !== "SUBSCRIPTION_PAST_DUE" && (
                                <span className="text-xs text-muted-foreground sm:shrink-0">
                                    {item.detail}
                                    {item.date && ` · ${dateFormatter.format(new Date(item.date))}`}
                                </span>
                            )}
                        </Link>
                    </li>
                ))}
            </ul>
            {hidden > 0 && (
                <button
                    type="button"
                    onClick={() => setExpanded((v) => !v)}
                    className={cn("rounded-sm px-2 py-1 text-xs font-medium text-primary hover:underline", focusRing)}
                >
                    {expanded ? "Show fewer" : `Show ${hidden} more`}
                </button>
            )}
        </section>
    )
}

function Attention({ items, className }: { items: DashboardAttentionItem[]; className?: string }) {
    return (
        <Card className={className}>
            <CardHeader>
                <CardTitle>Needs attention</CardTitle>
                <CardDescription>
                    {items.length === 0 ? "No open issues" : plural(items.length, "open issue")}
                </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                {items.length === 0 ? (
                    <p className="flex items-center gap-2 py-4 text-sm text-muted-foreground">
                        <CheckCircle2 className="size-4 text-success" />
                        Nothing needs attention right now
                    </p>
                ) : (
                    GROUPS.map((group) => {
                        const inGroup = items.filter((i) => i.type === group.type)
                        return inGroup.length === 0 ? null : (
                            <AttentionGroup key={group.type} group={group} items={inGroup} />
                        )
                    })
                )}
            </CardContent>
        </Card>
    )
}

/* ---------- recent activity ---------- */

function RecentTenants({ tenants }: { tenants: DashboardSummary["recentTenants"] }) {
    return (
        <Card>
            <CardHeader className="flex items-center justify-between gap-4">
                <CardTitle>Recent tenants</CardTitle>
                <Link to="/tenants" className="text-xs font-medium text-primary hover:underline">
                    View all
                </Link>
            </CardHeader>
            <CardContent>
                {tenants.length === 0 ? (
                    <p className="py-4 text-sm text-muted-foreground">No tenants yet</p>
                ) : (
                    <ul className="divide-y">
                        {tenants.map((tenant) => (
                            <li key={tenant.id}>
                                <Link
                                    to={`/tenants/${tenant.id}/edit`}
                                    className={cn(
                                        "flex items-center justify-between gap-3 rounded-sm px-2 py-2 transition-colors hover:bg-muted",
                                        focusRing
                                    )}
                                >
                                    <span className="flex min-w-0 items-center gap-2 text-sm">
                                        <span className="truncate">{tenant.name}</span>
                                        {tenant.status !== "ACTIVE" && (
                                            <Badge variant={tenant.status === "SUSPENDED" ? "destructive" : "outline"}>
                                                {tenant.status === "SUSPENDED" ? "Suspended" : "Inactive"}
                                            </Badge>
                                        )}
                                    </span>
                                    <span className="shrink-0 text-xs text-muted-foreground">
                                        {dateFormatter.format(new Date(tenant.createdAt))}
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </CardContent>
        </Card>
    )
}

/* ---------- page ---------- */

function DashboardContent({ summary }: { summary: DashboardSummary }) {
    const { kpis, attention, recentTenants, tenantGrowth, upcomingEndings } = summary

    // A chart with nothing to show is left out, and its neighbour takes the space.
    const hasGrowth = tenantGrowth.some((m) => m.count > 0)
    const hasSubscriptions =
        kpis.activeSubscriptions + kpis.trialingSubscriptions + kpis.pastDueSubscriptions > 0
    const hasEndings = upcomingEndings.some((w) => w.trials + w.billingPeriods > 0)

    return (
        <>
            // Note: fake data
            <MetricStrip summary={summary} />

            {(hasGrowth || hasSubscriptions) && (
                <div className="grid gap-4 lg:grid-cols-3">
                    {hasGrowth && (
                        <ChartCard
                            title="New tenants"
                            description={
                                kpis.suspendedTenants > 0
                                    ? `Last 6 months. ${kpis.suspendedTenants} currently suspended`
                                    : "Last 6 months"
                            }
                            className={hasSubscriptions ? "lg:col-span-2" : "lg:col-span-3"}
                        >
                            <TenantGrowthChart data={tenantGrowth} />
                        </ChartCard>
                    )}
                    {hasSubscriptions && (
                        <ChartCard
                            title="Subscriptions"
                            description="Current status"
                            className={hasGrowth ? undefined : "lg:col-span-3"}
                        >
                            <SubscriptionMix kpis={kpis} />
                        </ChartCard>
                    )}
                </div>
            )}

            <div className="grid items-start gap-4 lg:grid-cols-3">
                <Attention items={attention} className="lg:col-span-2" />
                <div className="flex flex-col gap-4">
                    {hasEndings && (
                        <ChartCard title="Ending soon" description="Trials and billing periods, next 4 weeks">
                            <UpcomingEndings weeks={upcomingEndings} />
                        </ChartCard>
                    )}
                    <RecentTenants tenants={recentTenants} />
                </div>
            </div>
        </>
    )
}

function DashboardSkeleton() {
    return (
        <>
            <Skeleton className="h-28 rounded-xl" />
            <div className="grid gap-4 lg:grid-cols-3">
                <Skeleton className="h-72 rounded-xl lg:col-span-2" />
                <Skeleton className="h-72 rounded-xl" />
            </div>
            <div className="grid gap-4 lg:grid-cols-3">
                <Skeleton className="h-80 rounded-xl lg:col-span-2" />
                <Skeleton className="h-80 rounded-xl" />
            </div>
        </>
    )
}

export default function DashboardPage() {
    const summaryQuery = useDashboardSummary()

    return (
        <div className="flex flex-col gap-4">
            <PageBreadcrumb />

            {summaryQuery.isPending ? (
                <DashboardSkeleton />
            ) : summaryQuery.isError ? (
                <ErrorState error={summaryQuery.error} fallback="Failed to load dashboard." />
            ) : summaryQuery.data ? (
                <DashboardContent summary={summaryQuery.data} />
            ) : null}
        </div>
    )
}