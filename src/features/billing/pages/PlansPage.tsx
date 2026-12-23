import { Plus, Search } from "lucide-react"
import { useCallback, useMemo, useState } from "react"
import { Link, useNavigate } from "react-router-dom"

import { Can } from "@/features/auth/hooks"
import { ConfirmDialog } from "@/components/ConfirmDialog"
import { DataTable } from "@/components/data-table"
import { Button } from "@/components/ui/button"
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

import type { Plan } from "../api"
import { createPlanColumns } from "../columns"
import {
    useDeletePlan,
    usePlans,
    useSetPlanActive,
    useTogglePlanRecommended,
} from "../hooks"

type StatusFilter = "all" | "active" | "inactive"

export default function PlansPage() {
    const navigate = useNavigate()
    const [page, setPage] = useState(0)
    const [size, setSize] = useState(20)
    const [search, setSearch] = useState("")
    const [status, setStatus] = useState<StatusFilter>("all")
    const [deleteTarget, setDeleteTarget] = useState<Plan | null>(null)

    const plansQuery = usePlans({ page, size })
    const deletePlan = useDeletePlan()
    const { mutateAsync: setPlanActive } = useSetPlanActive()
    const { mutateAsync: togglePlanRecommendedApi } =
        useTogglePlanRecommended()

    const toggleActive = useCallback(
        (plan: Plan) => {
            setPlanActive({ id: plan.id, active: !plan.active })
                .then(() =>
                    toastSuccess(
                        plan.active
                            ? "Plan deactivated"
                            : "Plan activated"
                    )
                )
                .catch((error) =>
                    toastApiError(error, "Failed to update plan.")
                )
        },
        [setPlanActive]
    )

    const toggleRecommended = useCallback(
        (plan: Plan) => {
            togglePlanRecommendedApi(plan.id)
                .then(() =>
                    toastSuccess(
                        plan.isRecommended
                            ? "Plan is no longer recommended"
                            : "Plan marked as recommended"
                    )
                )
                .catch((error) =>
                    toastApiError(error, "Failed to update plan.")
                )
        },
        [togglePlanRecommendedApi]
    )

    const columns = useMemo(
        () =>
            createPlanColumns({
                onEdit: (plan) => navigate(`/plans/${plan.id}/edit`),
                onDelete: setDeleteTarget,
                onToggleActive: toggleActive,
                onToggleRecommended: toggleRecommended,
            }),
        [navigate, toggleActive, toggleRecommended]
    )

    const plans = useMemo(() => plansQuery.data?.data ?? [], [plansQuery.data])
    const pageMeta = plansQuery.data?.pageMetadata

    const filteredPlans = useMemo(() => {
        const query = search.trim().toLowerCase()
        return plans.filter((plan) => {
            if (
                query &&
                !`${plan.name} ${plan.slug} ${plan.description ?? ""}`
                    .toLowerCase()
                    .includes(query)
            ) {
                return false
            }
            if (status === "active" && !plan.active) return false
            if (status === "inactive" && plan.active) return false
            return true
        })
    }, [plans, search, status])

    const hasFilters = search.trim() !== "" || status !== "all"

    return (
        <div className="flex flex-col gap-4">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-medium tracking-tight">
                        Plans
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Subscription plans with prices and included features
                    </p>
                </div>
                <Can permission="plan:create">
                    <Button render={<Link to="/plans/new" />}>
                        <Plus />
                        New plan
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
                        placeholder="Search name or slug…"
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
                    <SelectTrigger className="w-36">
                        <SelectValue>
                            {(value: StatusFilter) =>
                                value === "all"
                                    ? "All statuses"
                                    : value === "active"
                                      ? "Active"
                                      : "Inactive"
                            }
                        </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All statuses</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {plansQuery.isError ? (
                <p role="alert" className="text-sm text-destructive">
                    {plansQuery.error instanceof ApiError
                        ? plansQuery.error.message
                        : "Failed to load plans."}
                </p>
            ) : (
                <DataTable
                    columns={columns}
                    data={filteredPlans}
                    isLoading={plansQuery.isPending}
                    getRowId={(plan) => plan.id}
                    emptyMessage={
                        hasFilters
                            ? "No plans match the current filters."
                            : "No plans found."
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

            <ConfirmDialog
                open={deleteTarget !== null}
                onOpenChange={(open) => {
                    if (!open) setDeleteTarget(null)
                }}
                title="Delete plan"
                description="This action cannot be undone. Plans with tenant subscriptions cannot be deleted."
                confirmLabel="Delete plan"
                variant="destructive"
                onConfirm={async () => {
                    if (!deleteTarget) return
                    try {
                        await deletePlan.mutateAsync(deleteTarget.id)
                        toastSuccess("Plan deleted")
                    } catch (error) {
                        toastApiError(error, "Failed to delete plan.")
                        throw error
                    }
                }}
            >
                {deleteTarget && (
                    <div className="flex flex-col gap-3 text-sm">
                        <div className="flex flex-col gap-1">
                            <span className="text-muted-foreground">
                                Name
                            </span>
                            <span className="font-medium">
                                {deleteTarget.name}
                            </span>
                        </div>
                        <div className="flex flex-col gap-1">
                            <span className="text-muted-foreground">
                                Slug
                            </span>
                            <code className="w-fit rounded bg-muted px-1.5 py-0.5 text-xs">
                                {deleteTarget.slug}
                            </code>
                        </div>
                    </div>
                )}
            </ConfirmDialog>
        </div>
    )
}
