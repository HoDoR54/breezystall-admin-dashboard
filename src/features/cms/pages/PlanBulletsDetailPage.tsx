import { ArrowLeft, ListChecks, SearchX } from "lucide-react"
import { useMemo } from "react"
import { useQueries } from "@tanstack/react-query"
import { Link, useParams } from "react-router-dom"

import { Can } from "@/features/auth/hooks"
import { usePlans } from "@/features/billing/hooks"
import { ErrorState } from "@/components/ErrorState"
import { PageBreadcrumb } from "@/components/PageBreadcrumb"
import { PageState } from "@/components/PageState"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { toastApiError } from "@/lib/toast"

import { cmsApi, type CmsPlanItem } from "../api"
import { PricingPreview } from "../components/preview/PricingPreview"
import { DragHandle } from "../components/drag-reorder"
import { useDragReorder } from "../components/use-drag-reorder"
import {
    useCmsPlanItems,
    useReorderCmsPlanItems,
    useUpdateCmsPlanItem,
} from "../hooks"

const ALL_PLANS_PARAMS = { page: 0, size: 100 }

export default function PlanBulletsDetailPage() {
    const { planId } = useParams<{ planId: string }>()

    const plansQuery = usePlans(ALL_PLANS_PARAMS)
    const plan = plansQuery.data?.data.find((p) => p.id === planId)

    const itemsQuery = useCmsPlanItems(planId)
    const updateItem = useUpdateCmsPlanItem()
    const reorderItems = useReorderCmsPlanItems()

    const items = useMemo(
        () =>
            [...(itemsQuery.data ?? [])].sort(
                (a, b) => a.sortOrder - b.sortOrder
            ),
        [itemsQuery.data]
    )

    const {
        items: displayItems,
        draggingId,
        rowProps,
        handleProps,
    } = useDragReorder(items, async (ids) => {
        if (!planId) return
        await reorderItems.mutateAsync({ planId, ids })
    })

    const toggleVisible = async (item: CmsPlanItem, visible: boolean) => {
        try {
            await updateItem.mutateAsync({
                id: item.id,
                body: {
                    planId: item.planId,
                    featureId: item.featureId,
                    label: item.label,
                    visible,
                },
            })
        } catch (error) {
            toastApiError(error, "Failed to update bullet.")
        }
    }

    const planName = plan?.name ?? "Plan"

    // The pricing preview shows every plan, so fetch bullets for all of them.
    const planIds = useMemo(
        () => (plansQuery.data?.data ?? []).map((p) => p.id),
        [plansQuery.data]
    )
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
            <div className="flex items-center justify-between gap-4">
                <PageBreadcrumb currentLabel={`${planName} bullets`} />
                <Button
                    variant="outline"
                    size="sm"
                    render={<Link to="/content/plan-bullets" />}
                >
                    <ArrowLeft />
                    All plans
                </Button>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
                <div className="lg:col-span-1">
            {itemsQuery.isPending || plansQuery.isPending ? (
                <p className="text-sm text-muted-foreground">Loading…</p>
            ) : itemsQuery.isError ? (
                <ErrorState
                    error={itemsQuery.error}
                    fallback="Failed to load plan bullets."
                />
            ) : plansQuery.isError ? (
                <ErrorState
                    error={plansQuery.error}
                    fallback="Failed to load plans."
                />
            ) : !plan ? (
                <PageState
                    icon={SearchX}
                    title="Plan not found."
                />
            ) : displayItems.length === 0 ? (
                <PageState
                    icon={ListChecks}
                    title="No website bullets yet"
                    description="Add labels to this plan's features in Billing → Plans."
                />
            ) : (
                <ul className="flex flex-col gap-2">
                    {displayItems.map((item) => (
                        <li
                            key={item.id}
                            {...rowProps(item)}
                            className={`flex items-start gap-3 rounded-lg border px-4 py-3 transition-opacity ${
                                draggingId === item.id
                                    ? "border-dashed opacity-50"
                                    : ""
                            }`}
                        >
                            <Can permission="cms:update">
                                <DragHandle
                                    {...handleProps(item)}
                                    dragging={draggingId === item.id}
                                    aria-label="Drag to reorder"
                                />
                            </Can>

                            <div className="min-w-0 flex-1">
                                <p className="font-medium">
                                    {item.label ?? item.featureName}
                                </p>
                                <p className="mt-0.5 text-sm text-muted-foreground">
                                    {item.featureName}{" "}
                                    <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
                                        {item.featureCode}
                                    </code>
                                </p>
                            </div>

                            <div className="flex shrink-0 items-center gap-2 self-center">
                                <Can permission="cms:update">
                                    <label className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <Checkbox
                                            checked={item.visible}
                                            onCheckedChange={(checked) =>
                                                toggleVisible(
                                                    item,
                                                    checked === true
                                                )
                                            }
                                        />
                                        Visible
                                    </label>
                                </Can>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
                </div>
                <div className="lg:col-span-2">
                    <PricingPreview
                        plans={plansQuery.data?.data}
                        itemsByPlan={itemsByPlan}
                        highlightPlanId={planId}
                    />
                </div>
            </div>
        </div>
    )
}
