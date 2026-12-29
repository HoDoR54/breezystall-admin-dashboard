import {
    ArrowRight,
    ArrowUpRight,
    TriangleAlert,
    X,
} from "lucide-react"
import { useState } from "react"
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
import { tenantStatusTag } from "@/features/tenants/status"
import {
    Card,
    CardAction,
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
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip"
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
    return (
        <Link
            to={href}
            className={cn(
                "group relative flex min-h-36 flex-col rounded-xl p-5 ring-1 ring-foreground/10 transition-shadow duration-300 hover:ring-foreground/25",
                hero && "xl:col-span-2",
                focusRing
            )}
        >
            <div className="flex items-start justify-between gap-2">
                <span className="text-sm font-medium text-muted-foreground">{label}</span>
                <ArrowUpRight className="size-4 text-muted-foreground transition-colors group-hover:text-foreground" />
            </div>
            <span
                className={cn(
                    "mt-auto tracking-tight tabular-nums",
                    hero ? "text-5xl font-semibold text-primary" : "text-3xl font-medium"
                )}
            >
                {value}
            </span>
            <span className={cn("mt-1.5 text-xs text-muted-foreground", noteClass)}>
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
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-5">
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
        <ChartCard title="New shops" className="lg:col-span-2">
            {hasData ? (
                <ChartContainer config={growthConfig} className="h-64 w-full">
                    <BarChart
                        data={data}
                        margin={{ top: 8, right: 8, bottom: 0, left: -16 }}
                    >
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
                            tickCount={4}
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
        <ChartCard title="Subscriptions">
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
        <ChartCard title="Ending soon" description="Trials and subscriptions, next 4 weeks">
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

const GROUP_ORDER: DashboardAttentionItem["type"][] = [
    "TENANT_MIGRATION",
    "SUBSCRIPTION_PAST_DUE",
    "SUBSCRIPTION_ENDING_SOON",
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

function isProblem(item: DashboardAttentionItem) {
    return (
        item.type === "SUBSCRIPTION_PAST_DUE" ||
        item.migrationState === "FAILED" ||
        item.migrationState === "UNAVAILABLE"
    )
}

function AttentionList({ items }: { items: DashboardAttentionItem[] }) {
    const [expanded, setExpanded] = useState(false)
    const visible = expanded ? items : items.slice(0, PREVIEW_ROWS)
    const hidden = items.length - PREVIEW_ROWS

    return (
        <>
            <ul className="flex flex-col">
                {visible.map((item, index) => (
                    <li key={`${item.tenantId}-${index}`}>
                        <Tooltip>
                            <TooltipTrigger
                                render={
                                    <Link
                                        to={
                                            item.type === "TENANT_MIGRATION"
                                                ? `/tenants/${item.tenantId}/edit`
                                                : "/subscriptions"
                                        }
                                        className={cn(
                                            "block rounded-md px-3 py-2.5 transition-colors hover:bg-muted",
                                            focusRing
                                        )}
                                    />
                                }
                            >
                                <span className="flex items-baseline justify-between gap-3">
                                    <span className="truncate text-sm">
                                        {item.tenantName}
                                    </span>
                                    {item.date && (
                                        <span className="shrink-0 text-xs text-muted-foreground">
                                            {dateFormatter.format(new Date(item.date))}
                                        </span>
                                    )}
                                </span>
                                <span
                                    className={cn(
                                        "block truncate text-xs",
                                        isProblem(item)
                                            ? "font-medium text-destructive"
                                            : "text-muted-foreground"
                                    )}
                                >
                                    {attentionDetail(item)}
                                </span>
                            </TooltipTrigger>
                            <TooltipContent
                                side="left"
                                sideOffset={8}
                                className="flex-col items-start gap-0.5"
                            >
                                <span>{attentionDetail(item)}</span>
                                {item.date && (
                                    <span className="text-background/70">
                                        {dateFormatter.format(new Date(item.date))}
                                    </span>
                                )}
                            </TooltipContent>
                        </Tooltip>
                    </li>
                ))}
            </ul>
            {hidden > 0 && (
                <button
                    type="button"
                    onClick={() => setExpanded((v) => !v)}
                    className={cn("rounded-sm px-3 py-1.5 text-xs font-medium text-primary hover:underline", focusRing)}
                >
                    {expanded ? "Show fewer" : `Show ${hidden} more`}
                </button>
            )}
        </>
    )
}

function AttentionPanel({
    items,
    onClose,
}: {
    items: DashboardAttentionItem[]
    onClose: () => void
}) {
    return (
        <Card className="w-full rounded-xl [--card-spacing:--spacing(5)]">
            <CardHeader>
                <CardTitle>Needs attention</CardTitle>
                <CardAction>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className={cn(
                            "rounded-sm p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                            focusRing
                        )}
                    >
                        <X className="size-4" />
                    </button>
                </CardAction>
            </CardHeader>
            <CardContent>
                <AttentionList
                    items={GROUP_ORDER.flatMap((type) =>
                        items.filter((i) => i.type === type)
                    )}
                />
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
                                        {tenant.status !== "ACTIVE" && tenantStatusTag(tenant.status)}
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
    const [showAttention, setShowAttention] = useState(false)

    return (
        <div className="flex items-start">
            <div className="flex min-w-0 flex-1 flex-col gap-4">
                {attention.length > 0 && (
                    <button
                        type="button"
                        onClick={() => setShowAttention((v) => !v)}
                        aria-expanded={showAttention}
                        className={cn(
                            "flex w-full items-center justify-between gap-3 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-left text-sm font-medium text-destructive transition-colors hover:bg-destructive/15",
                            focusRing
                        )}
                    >
                        <span className="flex items-center gap-2">
                            <TriangleAlert className="size-4 shrink-0" />
                            {attention.length === 1
                                ? "1 item needs attention"
                                : `${attention.length} items need attention`}
                        </span>
                        <ArrowRight
                            className={cn(
                                "size-4 shrink-0 transition-transform",
                                showAttention && "rotate-90"
                            )}
                        />
                    </button>
                )}

                <StatCards summary={summary} />

                <div className="grid items-start gap-4 lg:grid-cols-3">
                    <TenantGrowthChart data={tenantGrowth} />
                    <SubscriptionMix kpis={kpis} />
                </div>

                <div className="grid items-start gap-4 lg:grid-cols-3">
                    <EndingSoonChart weeks={upcomingEndings} />
                    <RecentTenants tenants={recentTenants} />
                </div>
            </div>

            {attention.length > 0 && (
                <div
                    className={cn(
                        "shrink-0 overflow-hidden transition-[width] duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none",
                        showAttention ? "w-[31rem]" : "w-0"
                    )}
                >
                    <div className="ml-4 w-[30rem]">
                        <AttentionPanel
                            items={attention}
                            onClose={() => setShowAttention(false)}
                        />
                    </div>
                </div>
            )}
        </div>
    )
}

function DashboardSkeleton() {
    return (
        <>
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-5">
                {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton
                        key={i}
                        className={cn("h-36 rounded-xl", i === 0 && "xl:col-span-2")}
                    />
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
