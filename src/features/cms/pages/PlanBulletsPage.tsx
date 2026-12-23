import { createColumnHelper } from "@tanstack/react-table"
import { useMemo } from "react"
import { useNavigate } from "react-router-dom"

import type { Plan } from "@/features/billing/api"
import { usePlans } from "@/features/billing/hooks"
import { DataTable, type DataTableFeatures } from "@/components/data-table"
import { PageBreadcrumb } from "@/components/PageBreadcrumb"
import { Badge } from "@/components/ui/badge"
import { ApiError } from "@/lib/types"

const ALL_PLANS_PARAMS = { page: 0, size: 100 }

const planColumnHelper = createColumnHelper<DataTableFeatures, Plan>()

const planColumns = planColumnHelper.columns([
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
    planColumnHelper.accessor("description", {
        header: "Description",
        enableSorting: false,
        cell: ({ row }) => (
            <span className="text-muted-foreground">
                {row.original.description ?? "—"}
            </span>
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
])

export default function PlanBulletsPage() {
    const navigate = useNavigate()
    const plansQuery = usePlans(ALL_PLANS_PARAMS)
    const plans = useMemo(() => plansQuery.data?.data ?? [], [plansQuery.data])

    return (
        <div className="flex flex-col gap-4">
            <PageBreadcrumb />

            {plansQuery.isError ? (
                <p role="alert" className="text-sm text-destructive">
                    {plansQuery.error instanceof ApiError
                        ? plansQuery.error.message
                        : "Failed to load plans."}
                </p>
            ) : (
                <DataTable
                    columns={planColumns}
                    data={plans}
                    isLoading={plansQuery.isPending}
                    getRowId={(plan) => plan.id}
                    emptyMessage="No plans found — create plans under Billing first."
                    onRowClick={(plan) =>
                        navigate(`/content/plan-bullets/${plan.id}`)
                    }
                />
            )}
        </div>
    )
}
