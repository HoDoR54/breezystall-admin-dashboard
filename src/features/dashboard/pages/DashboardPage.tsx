import {
    ArrowUpRight,
    CheckCircle2,
    Clock,
    CreditCard,
    Database,
    type LucideIcon,
} from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Pie,
    PieChart,
    XAxis,
    YAxis,
} from "recharts"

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
import {
    ChartContainer,
    ChartLegend,
    ChartLegendContent,
    ChartTooltip,
    ChartTooltipContent,
    type ChartConfig,
} from "@/components/ui/chart"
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

const monthDate = (month: string) => new Date(`${month}-01T00:00:00Z`)

/* ---------- headline figures ---------- */

function useCountUp(to: number, duration = 900) {
    const [value, setValue] = useState(0)
    const fromRef = useRef(0)

    useEffect(() => {
        const from = fromRef.current
        if (from === to) return
        const start = performance.now()
        let raf = 0
        const tick = (now: number) => {
            const t = Math.min((now - start) / duration, 1)
            const eased = 1 - Math.pow(1 - t, 3)
            const v = Math.round(from + (to - from) * eased)
            fromRef.current = v
            setValue(v)
            if (t < 1) raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(raf)
    }, [to, duration])

    return value
}

function StatCard({
    label,
    value,
    note,
    noteClass,
    href,
    hero = false,
}: {
    label: string
    value: number
    note: string
    noteClass?: string
    href: string
    hero?: boolean
}) {
    const shown = useCountUp(value)

    return (
        <Link
            to={href}
            className={cn(
                "group relative flex min-h-36 flex-col rounded-xl p-5 transition-transform duration-300 hover:-translate-y-0.5",
                hero
                    ? "bg-primary text-primary-foreground shadow-lg"
                    : "bg-card ring-1 ring-foreground/10 hover:ring-foreground/20",
                focusRing
            )}
        >
            <div className="flex items-start justify-between gap-2">
                <span
                    className={cn(
                        "text-sm font-medium",
                        hero ? "text-primary-foreground/80" : "text-muted-foreground"
                    )}
                >
                    {label}
                </span>
                <span
                    className={cn(
                        "grid size-8 place-items-center rounded-full transition-transform duration-300 group-hover:rotate-45",
                        hero
                            ? "bg-primary-foreground/15 text-primary-foreground"
                            : "bg-muted text-foreground"
                    )}
                >
                    <ArrowUpRight className="size-4" />
                </span>
            </div>
            <span className="mt-auto text-4xl font-semibold tracking-tight tabular-nums xl:text-5xl">
                {shown}
            </span>
            <span
                className={cn(
                    "mt-1.5 text-xs",
                    hero ? "text-primary-foreground/70" : "text-muted-foreground",
                    noteClass
                )}
            >
                {note}
            </span>
        </Link>
    )
}

function compareToPrevious(current: number, previous: number) {
    const delta = current - previous
    if (delta === 0) return "Same as the previous 30 days"
    return `${Math.abs(delta)} ${delta > 0 ? "more" : "fewer"} than the previous 30 days`
}

function StatCards({ summary }: { summary: DashboardSummary }) {
    const { kpis, upcomingEndings } = summary
    const trialsThisWeek = upcomingEndings[0]?.trials ?? 0

    return (
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            <StatCard
                hero
                label="Active subscriptions"
                value={kpis.activeSubscriptions}
                note={plural(kpis.activeTenants, "active shop")}
                href="/subscriptions"
            />
            <StatCard
                label="Past due"
                value={kpis.pastDueSubscriptions}
                note={kpis.pastDueSubscriptions > 0 ? "Needs follow-up" : "None overdue"}
                noteClass={kpis.pastDueSubscriptions > 0 ? "font-medium text-destructive" : undefined}
                href="/subscriptions"
            />
            <StatCard
                label="On trial"
                value={kpis.trialingSubscriptions}
                note={
                    trialsThisWeek > 0
                        ? `${trialsThisWeek} ending within 7 days`
                        : "None ending within 7 days"
                }
                href="/subscriptions"
            />
            <StatCard
                label="New shops, last 30 days"
                value={kpis.newTenantsLast30Days}
                note={compareToPrevious(kpis.newTenantsLast30Days, kpis.newTenantsPrevious30Days)}
                href="/tenants"
            />
        </div>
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
    description?: string
    className?: string
    children: React.ReactNode
}) {
    return (
        <Card className={cn("rounded-xl [--card-spacing:--spacing(5)]", className)}>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
                {description && <CardDescription>{description}</CardDescription>}
            </CardHeader>
            <CardContent className="flex flex-1 flex-col">{children}</CardContent>
        </Card>
    )
}

const growthConfig = {
    count: {
        label: "New shops",
        color: "var(--color-chart-1)",
    },
} satisfies ChartConfig

function TenantGrowthChart({ data }: { data: DashboardSummary["tenantGrowth"] }) {
    const hasData = data.some((d) => d.count > 0)

    return (
        <ChartCard
            title="New shops"
            description="Shops created per month"
            className="lg:col-span-2"
        >
            {hasData ? (
                <ChartContainer config={growthConfig} className="h-64 w-full">
                    <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
                        <CartesianGrid vertical={false} />
                        <XAxis
                            dataKey="month"
                            tickLine={false}
                            axisLine={false}
                            tickMargin={8}
                            tickFormatter={(month: string) => monthShort.format(monthDate(month))}
                        />
                        <YAxis
                            allowDecimals={false}
                            tickLine={false}
                            axisLine={false}
                            width={32}
                        />
                        <ChartTooltip
                            content={
                                <ChartTooltipContent
                                    labelFormatter={(label) =>
                                        monthLong.format(monthDate(String(label)))
                                    }
                                />
                            }
                        />
                        <Bar
                            dataKey="count"
                            fill="var(--color-count)"
                            radius={[4, 4, 0, 0]}
                        />
                    </BarChart>
                </ChartContainer>
            ) : (
                <p className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
                    No shops yet
                </p>
            )}
        </ChartCard>
    )
}

const mixConfig = {
    active: {
        label: "Active",
        color: "var(--color-success)",
    },
    trialing: {
        label: "On trial",
        color: "var(--info)",
    },
    pastDue: {
        label: "Past due",
        color: "var(--color-destructive)",
    },
} satisfies ChartConfig

function SubscriptionMix({ kpis }: { kpis: DashboardSummary["kpis"] }) {
    const segments = [
        { key: "active", name: "Active", value: kpis.activeSubscriptions },
        { key: "trialing", name: "On trial", value: kpis.trialingSubscriptions },
        { key: "pastDue", name: "Past due", value: kpis.pastDueSubscriptions },
    ].filter((s) => s.value > 0)
    const total = segments.reduce((sum, s) => sum + s.value, 0)

    return (
        <ChartCard title="Subscriptions" description="By status">
            {total === 0 ? (
                <p className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
                    No subscriptions yet
                </p>
            ) : (
                <>
                    <div className="relative">
                        <ChartContainer config={mixConfig} className="mx-auto aspect-square h-44">
                            <PieChart>
                                <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                                <Pie
                                    data={segments}
                                    dataKey="value"
                                    nameKey="name"
                                    innerRadius="65%"
                                    outerRadius="90%"
                                    paddingAngle={3}
                                    strokeWidth={0}
                                >
                                    {segments.map((s) => (
                                        <Cell key={s.key} fill={`var(--color-${s.key})`} />
                                    ))}
                                </Pie>
                            </PieChart>
                        </ChartContainer>
                        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-3xl font-semibold tracking-tight tabular-nums">{total}</span>
                            <span className="text-xs text-muted-foreground">total</span>
                        </div>
                    </div>
                    <ul className="mt-4 flex flex-col gap-2 text-sm">
                        {segments.map((s) => (
                            <li key={s.key} className="flex items-center gap-2">
                                <span
                                    className="size-2.5 rounded-full"
                                    style={{ backgroundColor: `var(--color-${s.key})` }}
                                />
                                <span className="flex-1">{s.name}</span>
                                <span className="font-medium tabular-nums">{s.value}</span>
                                <span className="w-10 text-right text-xs tabular-nums text-muted-foreground">
                                    {Math.round((s.value / total) * 100)}%
                                </span>
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </ChartCard>
    )
}

const WEEK_LABELS = ["0–6d", "7–13d", "14–20d", "21–27d"]

const endingsConfig = {
    trials: {
        label: "Trials ending",
        color: "var(--info)",
    },
    billingPeriods: {
        label: "Subscriptions ending",
        color: "var(--color-primary)",
    },
} satisfies ChartConfig

function EndingSoonChart({ weeks }: { weeks: DashboardSummary["upcomingEndings"] }) {
    const hasData = weeks.some((w) => w.trials + w.billingPeriods > 0)
    const data = weeks.map((week, i) => ({
        week: WEEK_LABELS[i],
        trials: week.trials,
        billingPeriods: week.billingPeriods,
    }))

    return (
        <ChartCard title="Trials & subscriptions ending" description="Ending in the next 4 weeks">
            {hasData ? (
                <ChartContainer config={endingsConfig} className="h-44 w-full">
                    <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -24 }}>
                        <CartesianGrid vertical={false} />
                        <XAxis
                            dataKey="week"
                            tickLine={false}
                            axisLine={false}
                            tickMargin={8}
                        />
                        <YAxis
                            allowDecimals={false}
                            tickLine={false}
                            axisLine={false}
                            width={28}
                        />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <ChartLegend content={<ChartLegendContent />} />
                        <Bar
                            dataKey="trials"
                            fill="var(--color-trials)"
                            radius={[3, 3, 0, 0]}
                        />
                        <Bar
                            dataKey="billingPeriods"
                            fill="var(--color-billingPeriods)"
                            radius={[3, 3, 0, 0]}
                        />
                    </BarChart>
                </ChartContainer>
            ) : (
                <p className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
                    Nothing ends in the next 4 weeks
                </p>
            )}
        </ChartCard>
    )
}

/* ---------- attention ---------- */

const GROUPS: {
    type: DashboardAttentionItem["type"]
    title: string
    icon: LucideIcon
    iconClass: string
}[] = [
    { type: "TENANT_MIGRATION", title: "Migrations", icon: Database, iconClass: "text-warning" },
    { type: "SUBSCRIPTION_PAST_DUE", title: "Past due", icon: CreditCard, iconClass: "text-destructive" },
    { type: "SUBSCRIPTION_ENDING_SOON", title: "Ending within 7 days", icon: Clock, iconClass: "text-info" },
]

/** Backend detail strings say "tenant" — show "shop" instead, keep the rest literal. */
function attentionDetail(item: DashboardAttentionItem): string {
    if (item.type === "TENANT_MIGRATION") {
        switch (item.migrationState) {
            case "FAILED":
                return "Shop migration failed"
            case "UNAVAILABLE":
                return "Shop database unavailable"
            case "PENDING_MIGRATIONS":
                return item.detail.replace("tenant migration(s)", "migrations")
            default:
                return item.detail
        }
    }
    return item.detail
}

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
                                    {attentionDetail(item)}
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
        <Card className={cn("rounded-xl [--card-spacing:--spacing(5)]", className)}>
            <CardHeader>
                <CardTitle>Needs attention</CardTitle>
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
        <Card className="rounded-xl [--card-spacing:--spacing(5)]">
            <CardHeader className="flex items-center justify-between gap-4">
                <CardTitle>Recent shops</CardTitle>
                <Link to="/tenants" className="text-xs font-medium text-primary hover:underline">
                    View all
                </Link>
            </CardHeader>
            <CardContent>
                {tenants.length === 0 ? (
                    <p className="py-4 text-sm text-muted-foreground">No shops yet</p>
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

    return (
        <>
            <StatCards summary={summary} />

            <div className="grid items-start gap-4 lg:grid-cols-3">
                <TenantGrowthChart data={tenantGrowth} />
                <SubscriptionMix kpis={kpis} />
            </div>

            <div className="grid items-start gap-4 lg:grid-cols-3">
                <Attention items={attention} className="lg:col-span-2" />
                <div className="flex flex-col gap-4">
                    <EndingSoonChart weeks={upcomingEndings} />
                    <RecentTenants tenants={recentTenants} />
                </div>
            </div>
        </>
    )
}

function DashboardSkeleton() {
    return (
        <>
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-36 rounded-xl" />
                ))}
            </div>
            <div className="grid gap-4 lg:grid-cols-3">
                <Skeleton className="h-72 rounded-xl lg:col-span-2" />
                <Skeleton className="h-72 rounded-xl" />
            </div>
            <div className="grid gap-4 lg:grid-cols-3">
                <Skeleton className="h-80 rounded-xl lg:col-span-2" />
                <div className="flex flex-col gap-4">
                    <Skeleton className="h-44 rounded-xl" />
                    <Skeleton className="h-64 rounded-xl" />
                </div>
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
