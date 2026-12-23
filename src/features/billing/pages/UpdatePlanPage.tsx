import { Loader2 } from "lucide-react"
import { useParams } from "react-router-dom"

import { ErrorState } from "@/components/ErrorState"
import { PageBreadcrumb } from "@/components/PageBreadcrumb"

import { PlanForm } from "../components/PlanForm"
import { usePlan } from "../hooks"

export default function UpdatePlanPage() {
    const { id } = useParams<{ id: string }>()
    const planQuery = usePlan(id)
    const plan = planQuery.data

    if (planQuery.isPending) {
        return (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="animate-spin" />
                Loading plan…
            </div>
        )
    }

    if (planQuery.isError || !plan) {
        return (
            <div className="flex flex-col gap-4">
                <PageBreadcrumb />
                <ErrorState
                    error={planQuery.error}
                    fallback="Failed to load plan."
                />
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-4">
            <PageBreadcrumb />

            <PlanForm key={plan.id} plan={plan} />
        </div>
    )
}
