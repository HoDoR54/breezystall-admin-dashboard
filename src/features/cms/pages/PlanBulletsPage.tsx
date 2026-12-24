import { createColumnHelper } from "@tanstack/react-table"
import { useMemo } from "react"
import { useQueries } from "@tanstack/react-query"
import { useNavigate } from "react-router-dom"

import type { Plan } from "@/features/billing/api"
import { usePlans } from "@/features/billing/hooks"
import { DataTable, type DataTableFeatures } from "@/components/data-table"
import { ErrorState } from "@/components/ErrorState"
import { PageBreadcrumb } from "@/components/PageBreadcrumb"
import { Badge } from "@/components/ui/badge"

import { cmsApi, type CmsPlanItem } from "../api"
import { PricingPreview } from "../components/preview/PricingPreview"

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

    // Same queries as the detail page — shared cache, no extra requests.
    const planIds = useMemo(() => plans.map((p) => p.id), [plans])
    const allPlanItems = useQueries({
        queries: planIds.map((id) => ({
            queryKey: ["cms", "plan-items", id],
            queryFn: () => cmsApi.listPlanItems(id),
        })),
    })
    const itemsByPlan: Record<string, CmsPlanItem[]> = {}
    planIds.forEach((id, i) => {
        itemsByPlan[id] = allPlanItems[i]?.data ?? []
    })

    return (
        <div className="flex flex-col gap-4">
            <PageBreadcrumb />

            <div className="grid gap-4 lg:grid-cols-3">
                <div className="lg:col-span-1">
                    {plansQuery.isError ? (
                        <ErrorState
                            error={plansQuery.error}
                            fallback="Failed to load plans."
                        />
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
                <div className="lg:col-span-2">
                    <PricingPreview
                        plans={plansQuery.data?.data}
                        itemsByPlan={itemsByPlan}
                    />
                </div>
            </div>
        </div>
    )
}
