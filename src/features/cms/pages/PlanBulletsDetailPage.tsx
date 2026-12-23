import { ArrowLeft } from "lucide-react"
import { useMemo } from "react"
import { Link, useParams } from "react-router-dom"

import { Can } from "@/features/auth/hooks"
import { usePlans } from "@/features/billing/hooks"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { ApiError } from "@/lib/types"
import { toastApiError } from "@/lib/toast"

import type { CmsPlanItem } from "../api"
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

    return (
        <div className="flex flex-col gap-4">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-medium tracking-tight">
                        {planName} bullets
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Reorder this plan's website bullets and choose which
                        ones are shown. Bullet text is edited in Billing →
                        Plans.
                    </p>
                </div>
                <Button
                    variant="outline"
                    size="sm"
                    render={<Link to="/content/plan-bullets" />}
                >
                    <ArrowLeft />
                    All plans
                </Button>
            </div>

            {itemsQuery.isPending || plansQuery.isPending ? (
                <p className="text-sm text-muted-foreground">Loading…</p>
            ) : itemsQuery.isError ? (
                <p role="alert" className="text-sm text-destructive">
                    {itemsQuery.error instanceof ApiError
                        ? itemsQuery.error.message
                        : "Failed to load plan bullets."}
                </p>
            ) : plansQuery.isError ? (
                <p role="alert" className="text-sm text-destructive">
                    {plansQuery.error instanceof ApiError
                        ? plansQuery.error.message
                        : "Failed to load plans."}
                </p>
            ) : !plan ? (
                <p className="text-sm text-muted-foreground">
                    Plan not found.
                </p>
            ) : displayItems.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                    No website bullets for this plan yet — add labels to its
                    features in Billing → Plans.
                </p>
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
    )
}
