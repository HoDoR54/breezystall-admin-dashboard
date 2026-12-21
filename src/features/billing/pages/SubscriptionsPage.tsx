import { Plus, Search } from "lucide-react"
import { useMemo, useState } from "react"

import { Can } from "@/features/auth/hooks"
import { ConfirmDialog } from "@/components/ConfirmDialog"
import { DataTable } from "@/components/data-table"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { ApiError } from "@/lib/types"
import { toastApiError, toastSuccess } from "@/lib/toast"

import type { Subscription, SubscriptionStatus } from "../api"
import { createSubscriptionColumns } from "../columns"
import {
    AssignSubscriptionDialog,
    SubscriptionDetailDialog,
    SubscriptionStatusDialog,
} from "../components/SubscriptionDialogs"
import {
    useCancelSubscription,
    useSubscriptions,
} from "../hooks"

type StatusFilter = "all" | SubscriptionStatus

const STATUS_LABELS: Record<SubscriptionStatus, string> = {
    PENDING: "Pending",
    TRIALING: "Trialing",
    ACTIVE: "Active",
    PAST_DUE: "Past due",
    CANCELED: "Canceled",
    EXPIRED: "Expired",
}

export default function SubscriptionsPage() {
    const [page, setPage] = useState(0)
    const [size, setSize] = useState(20)
    const [search, setSearch] = useState("")
    const [status, setStatus] = useState<StatusFilter>("all")
    const [assignOpen, setAssignOpen] = useState(false)
    const [statusTarget, setStatusTarget] =
        useState<Subscription | null>(null)
    const [detailTarget, setDetailTarget] =
        useState<Subscription | null>(null)
    const [cancelTarget, setCancelTarget] =
        useState<Subscription | null>(null)
    const [cancelImmediate, setCancelImmediate] = useState(false)
    const cancelSubscription = useCancelSubscription()

    const subscriptionsQuery = useSubscriptions({ page, size })

    const columns = useMemo(
        () =>
            createSubscriptionColumns({
                onView: setDetailTarget,
                onUpdateStatus: setStatusTarget,
                onCancel: (subscription) => {
                    setCancelImmediate(false)
                    setCancelTarget(subscription)
                },
            }),
        []
    )

    const subscriptions = useMemo(
        () => subscriptionsQuery.data?.data ?? [],
        [subscriptionsQuery.data]
    )
    const pageMeta = subscriptionsQuery.data?.pageMetadata

    const filteredSubscriptions = useMemo(() => {
        const query = search.trim().toLowerCase()
        return subscriptions.filter((subscription) => {
            if (
                query &&
                !`${subscription.tenantName} ${subscription.tenantSlug} ${subscription.planName}`
                    .toLowerCase()
                    .includes(query)
            ) {
                return false
            }
            if (status !== "all" && subscription.status !== status) {
                return false
            }
            return true
        })
    }, [subscriptions, search, status])

    const hasFilters = search.trim() !== "" || status !== "all"

    return (
        <div className="flex flex-col gap-4">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-medium tracking-tight">
                        Subscriptions
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Tenant plan assignments and billing periods
                    </p>
                </div>
                <Can permission="subscription:create">
                    <Button onClick={() => setAssignOpen(true)}>
                        <Plus />
                        Assign plan
                    </Button>
                </Can>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                <div className="relative w-full max-w-xs">
                    <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        value={search}
                        onChange={(event) => {
                            setSearch(event.target.value)
                            setPage(0)
                        }}
                        placeholder="Search tenant or plan…"
                        className="pl-8"
                    />
                </div>

                <Select
                    value={status}
                    onValueChange={(value) => {
                        setStatus(value as StatusFilter)
                        setPage(0)
                    }}
                >
                    <SelectTrigger className="w-40">
                        <SelectValue>
                            {(value: StatusFilter) =>
                                value === "all"
                                    ? "All statuses"
                                    : STATUS_LABELS[value]
                            }
                        </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All statuses</SelectItem>
                        {(Object.keys(STATUS_LABELS) as SubscriptionStatus[]).map(
                            (option) => (
                                <SelectItem key={option} value={option}>
                                    {STATUS_LABELS[option]}
                                </SelectItem>
                            )
                        )}
                    </SelectContent>
                </Select>
            </div>

            {subscriptionsQuery.isError ? (
                <p role="alert" className="text-sm text-destructive">
                    {subscriptionsQuery.error instanceof ApiError
                        ? subscriptionsQuery.error.message
                        : "Failed to load subscriptions."}
                </p>
            ) : (
                <DataTable
                    columns={columns}
                    data={filteredSubscriptions}
                    isLoading={subscriptionsQuery.isPending}
                    getRowId={(subscription) => subscription.id}
                    emptyMessage={
                        hasFilters
                            ? "No subscriptions match the current filters."
                            : "No subscriptions found."
                    }
                    pagination={
                        pageMeta
                            ? {
                                  pageMeta,
                                  onPageChange: setPage,
                                  onPageSizeChange: (nextSize) => {
                                      setSize(nextSize)
                                      setPage(0)
                                  },
                              }
                            : undefined
                    }
                />
            )}

            <AssignSubscriptionDialog
                open={assignOpen}
                onOpenChange={setAssignOpen}
            />

            <SubscriptionStatusDialog
                key={statusTarget?.id ?? "closed"}
                subscription={statusTarget}
                onClose={() => setStatusTarget(null)}
            />

            <SubscriptionDetailDialog
                subscription={detailTarget}
                onClose={() => setDetailTarget(null)}
            />

            <ConfirmDialog
                open={cancelTarget !== null}
                onOpenChange={(open) => {
                    if (!open) setCancelTarget(null)
                }}
                title="Cancel subscription"
                description={
                    cancelTarget
                        ? `${cancelTarget.tenantName} · ${cancelTarget.planName}`
                        : undefined
                }
                confirmLabel={
                    cancelImmediate ? "Cancel immediately" : "Cancel at period end"
                }
                variant="destructive"
                loading={cancelSubscription.isPending}
                onConfirm={async () => {
                    if (!cancelTarget) return
                    try {
                        await cancelSubscription.mutateAsync({
                            id: cancelTarget.id,
                            body: { immediate: cancelImmediate },
                        })
                        toastSuccess("Subscription canceled")
                    } catch (error) {
                        toastApiError(error, "Failed to cancel subscription.")
                        throw error
                    }
                }}
            >
                <label className="flex items-center gap-2 text-sm">
                    <Checkbox
                        checked={cancelImmediate}
                        onCheckedChange={(checked) =>
                            setCancelImmediate(checked === true)
                        }
                    />
                    Cancel immediately — otherwise the subscription stays
                    active until the end of the current period
                </label>
            </ConfirmDialog>
        </div>
    )
}
