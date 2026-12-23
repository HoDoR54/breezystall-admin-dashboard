import { createColumnHelper } from "@tanstack/react-table"
import {
    CirclePause,
    CirclePlay,
    Eye,
    MoreVertical,
    Pencil,
    Star,
    Trash2,
} from "lucide-react"

import { Can } from "@/features/auth/hooks"
import type { DataTableFeatures } from "@/components/data-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip"

import type {
    BillingFeature,
    Plan,
    Subscription,
    SubscriptionStatus,
} from "./api"

const featureColumnHelper =
    createColumnHelper<DataTableFeatures, BillingFeature>()
const planColumnHelper = createColumnHelper<DataTableFeatures, Plan>()
const subscriptionColumnHelper =
    createColumnHelper<DataTableFeatures, Subscription>()

const stickyActionsClassName =
    "sticky right-0 w-px whitespace-nowrap border-l bg-background group-hover/row:bg-muted/50"

const dateTimeFormatter = new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
})

const amountFormatter = new Intl.NumberFormat("en-US")

export function formatMoney(amount: number, currency: string): string {
    return `${amountFormatter.format(amount)} ${currency}`
}

export function subscriptionStatusBadge(status: SubscriptionStatus) {
    switch (status) {
        case "ACTIVE":
            return (
                <Badge className="border-success/30 bg-success/10 text-success">
                    Active
                </Badge>
            )
        case "TRIALING":
            return (
                <Badge className="border-info/30 bg-info/10 text-info">
                    Trialing
                </Badge>
            )
        case "PENDING":
            return <Badge variant="outline">Pending</Badge>
        case "PAST_DUE":
            return (
                <Badge className="border-warning/30 bg-warning/10 text-warning">
                    Past due
                </Badge>
            )
        case "CANCELED":
            return <Badge variant="secondary">Canceled</Badge>
        case "EXPIRED":
            return <Badge variant="destructive">Expired</Badge>
    }
}

interface FeatureColumnActions {
    onEdit: (feature: BillingFeature) => void
    onDelete: (feature: BillingFeature) => void
}

export function createFeatureColumns({
    onEdit,
    onDelete,
}: FeatureColumnActions) {
    return featureColumnHelper.columns([
        featureColumnHelper.accessor("code", {
            header: "Code",
            cell: ({ row }) => (
                <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
                    {row.original.code}
                </code>
            ),
        }),
        featureColumnHelper.accessor("name", {
            header: "Name",
            cell: ({ row }) => (
                <span className="font-medium">{row.original.name}</span>
            ),
        }),
        featureColumnHelper.accessor("category", {
            header: "Category",
            enableSorting: false,
            cell: ({ row }) => (
                <span className="text-muted-foreground">
                    {row.original.category ?? "—"}
                </span>
            ),
        }),
        featureColumnHelper.accessor("description", {
            header: "Description",
            enableSorting: false,
            cell: ({ row }) => (
                <span className="text-muted-foreground">
                    {row.original.description ?? "—"}
                </span>
            ),
        }),
        featureColumnHelper.accessor("active", {
            header: "Status",
            cell: ({ row }) =>
                row.original.active ? (
                    <Badge className="border-success/30 bg-success/10 text-success">
                        Active
                    </Badge>
                ) : (
                    <Badge variant="outline">Inactive</Badge>
                ),
        }),
        featureColumnHelper.display({
            id: "actions",
            header: () => null,
            cell: ({ row }) => (
                <div className="flex items-center justify-end">
                    <Can permission="feature:update">
                        <Tooltip>
                            <TooltipTrigger
                                render={
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        aria-label="Edit feature"
                                        onClick={() => onEdit(row.original)}
                                    />
                                }
                            >
                                <Pencil className="size-4" />
                            </TooltipTrigger>
                            <TooltipContent>Edit</TooltipContent>
                        </Tooltip>
                    </Can>
                    <Can permission="feature:delete">
                        <Tooltip>
                            <TooltipTrigger
                                render={
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        aria-label="Delete feature"
                                        className="text-destructive hover:bg-destructive/10"
                                        onClick={() => onDelete(row.original)}
                                    />
                                }
                            >
                                <Trash2 className="size-4" />
                            </TooltipTrigger>
                            <TooltipContent>Delete</TooltipContent>
                        </Tooltip>
                    </Can>
                </div>
            ),
            meta: { className: stickyActionsClassName },
        }),
    ])
}

interface PlanColumnActions {
    onEdit: (plan: Plan) => void
    onDelete: (plan: Plan) => void
    onToggleActive: (plan: Plan) => void
    onToggleRecommended: (plan: Plan) => void
}

export function createPlanColumns({
    onEdit,
    onDelete,
    onToggleActive,
    onToggleRecommended,
}: PlanColumnActions) {
    return planColumnHelper.columns([
        planColumnHelper.accessor("name", {
            header: "Name",
            cell: ({ row }) => (
                <div className="flex flex-col">
                    <span className="flex items-center gap-2 font-medium">
                        {row.original.name}
                        {row.original.isRecommended && (
                            <Badge variant="secondary">Recommended</Badge>
                        )}
                    </span>
                    <code className="text-xs text-muted-foreground">
                        {row.original.slug}
                    </code>
                </div>
            ),
        }),
        planColumnHelper.accessor("prices", {
            header: "Prices",
            enableSorting: false,
            cell: ({ row }) => (
                <div className="flex flex-col gap-0.5">
                    {row.original.prices
                        .filter((price) => price.active)
                        .map((price) => (
                            <span
                                key={price.id}
                                className="text-sm whitespace-nowrap"
                            >
                                {formatMoney(price.amount, price.currency)}{" "}
                                <span className="text-muted-foreground">
                                    /{" "}
                                    {price.interval === "MONTHLY"
                                        ? "mo"
                                        : "yr"}
                                </span>
                            </span>
                        ))}
                    {row.original.prices.filter((p) => p.active).length ===
                        0 && <span className="text-muted-foreground">—</span>}
                </div>
            ),
        }),
        planColumnHelper.accessor("features", {
            header: "Features",
            enableSorting: false,
            cell: ({ row }) => (
                <Badge variant="secondary">
                    {row.original.features.length}
                </Badge>
            ),
        }),
        planColumnHelper.accessor("trialDays", {
            header: "Trial",
            enableSorting: false,
            cell: ({ row }) =>
                row.original.trialDays != null ? (
                    <span className="text-sm">
                        {row.original.trialDays} days
                    </span>
                ) : (
                    <span className="text-muted-foreground">—</span>
                ),
        }),
        planColumnHelper.accessor("active", {
            header: "Status",
            cell: ({ row }) =>
                row.original.active ? (
                    <Badge className="border-success/30 bg-success/10 text-success">
                        Active
                    </Badge>
                ) : (
                    <Badge variant="outline">Inactive</Badge>
                ),
        }),
        planColumnHelper.display({
            id: "actions",
            header: () => null,
            cell: ({ row }) => (
                <div className="flex items-center justify-end">
                    <Can permission="plan:update">
                        <Tooltip>
                            <TooltipTrigger
                                render={
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        aria-label="Edit plan"
                                        onClick={() => onEdit(row.original)}
                                    />
                                }
                            >
                                <Pencil className="size-4" />
                            </TooltipTrigger>
                            <TooltipContent>Edit</TooltipContent>
                        </Tooltip>
                    </Can>
                    <Can permission="plan:delete">
                        <Tooltip>
                            <TooltipTrigger
                                render={
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        aria-label="Delete plan"
                                        className="text-destructive hover:bg-destructive/10"
                                        onClick={() => onDelete(row.original)}
                                    />
                                }
                            >
                                <Trash2 className="size-4" />
                            </TooltipTrigger>
                            <TooltipContent>Delete</TooltipContent>
                        </Tooltip>
                    </Can>
                    <Can permission="plan:update">
                        <Tooltip>
                            <TooltipTrigger
                                render={<span className="inline-flex" />}
                            >
                                <DropdownMenu>
                                    <DropdownMenuTrigger
                                        render={
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                aria-label="Plan actions"
                                            />
                                        }
                                    >
                                        <MoreVertical className="size-4" />
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent
                                        align="end"
                                        className="w-52"
                                    >
                                        <DropdownMenuItem
                                            onClick={() =>
                                                onToggleActive(row.original)
                                            }
                                        >
                                            {row.original.active ? (
                                                <>
                                                    <CirclePause />
                                                    Deactivate
                                                </>
                                            ) : (
                                                <>
                                                    <CirclePlay />
                                                    Activate
                                                </>
                                            )}
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                            onClick={() =>
                                                onToggleRecommended(
                                                    row.original
                                                )
                                            }
                                        >
                                            <Star
                                                className={
                                                    row.original.isRecommended
                                                        ? "fill-warning text-warning"
                                                        : ""
                                                }
                                            />
                                            {row.original.isRecommended
                                                ? "Remove recommended"
                                                : "Mark as recommended"}
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </TooltipTrigger>
                            <TooltipContent>More</TooltipContent>
                        </Tooltip>
                    </Can>
                </div>
            ),
            meta: { className: stickyActionsClassName },
        }),
    ])
}

interface SubscriptionColumnActions {
    onView: (subscription: Subscription) => void
    onUpdateStatus: (subscription: Subscription) => void
    onCancel: (subscription: Subscription) => void
}

export function createSubscriptionColumns({
    onView,
    onUpdateStatus,
    onCancel,
}: SubscriptionColumnActions) {
    return subscriptionColumnHelper.columns([
        subscriptionColumnHelper.accessor("tenantName", {
            header: "Tenant",
            cell: ({ row }) => (
                <div className="flex flex-col">
                    <span className="font-medium">
                        {row.original.tenantName}
                    </span>
                    <span className="text-xs text-muted-foreground">
                        {row.original.tenantSlug}
                    </span>
                </div>
            ),
        }),
        subscriptionColumnHelper.accessor("planName", {
            header: "Plan",
            enableSorting: false,
            cell: ({ row }) => (
                <span className="text-sm">{row.original.planName}</span>
            ),
        }),
        subscriptionColumnHelper.accessor("interval", {
            header: "Interval",
            enableSorting: false,
            cell: ({ row }) => (
                <span className="text-sm">
                    {row.original.interval === "MONTHLY" ? "Monthly" : "Yearly"}
                </span>
            ),
        }),
        subscriptionColumnHelper.accessor("amount", {
            header: "Amount",
            enableSorting: false,
            cell: ({ row }) => (
                <span className="text-sm whitespace-nowrap">
                    {formatMoney(row.original.amount, row.original.currency)}
                </span>
            ),
        }),
        subscriptionColumnHelper.accessor("status", {
            header: "Status",
            cell: ({ row }) => subscriptionStatusBadge(row.original.status),
        }),
        subscriptionColumnHelper.accessor("currentPeriodEnd", {
            header: "Period ends",
            enableSorting: false,
            cell: ({ row }) => (
                <span className="text-sm whitespace-nowrap text-muted-foreground">
                    {row.original.currentPeriodEnd
                        ? dateTimeFormatter.format(
                              new Date(row.original.currentPeriodEnd)
                          )
                        : "—"}
                </span>
            ),
        }),
        subscriptionColumnHelper.display({
            id: "actions",
            header: () => null,
            cell: ({ row }) => {
                const subscription = row.original
                const cancellable = [
                    "PENDING",
                    "TRIALING",
                    "ACTIVE",
                    "PAST_DUE",
                ].includes(subscription.status)
                return (
                    <div className="flex items-center justify-end">
                        <Tooltip>
                            <TooltipTrigger
                                render={
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        aria-label="View subscription"
                                        onClick={() => onView(subscription)}
                                    />
                                }
                            >
                                <Eye className="size-4" />
                            </TooltipTrigger>
                            <TooltipContent>View</TooltipContent>
                        </Tooltip>
                        <Can permission="subscription:update">
                            <Tooltip>
                                <TooltipTrigger
                                    render={
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            aria-label="Update status"
                                            onClick={() =>
                                                onUpdateStatus(subscription)
                                            }
                                        />
                                    }
                                >
                                    <Pencil className="size-4" />
                                </TooltipTrigger>
                                <TooltipContent>Status</TooltipContent>
                            </Tooltip>
                            {cancellable && (
                                <Tooltip>
                                    <TooltipTrigger
                                        render={
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                aria-label="Cancel subscription"
                                                className="text-destructive hover:bg-destructive/10"
                                                onClick={() =>
                                                    onCancel(subscription)
                                                }
                                            />
                                        }
                                    >
                                        <Trash2 className="size-4" />
                                    </TooltipTrigger>
                                    <TooltipContent>Cancel</TooltipContent>
                                </Tooltip>
                            )}
                        </Can>
                    </div>
                )
            },
            meta: { className: stickyActionsClassName },
        }),
    ])
}
