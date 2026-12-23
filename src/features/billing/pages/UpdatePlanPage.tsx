import { Loader2 } from "lucide-react"
import { Link, useParams } from "react-router-dom"

import { PageBreadcrumb } from "@/components/PageBreadcrumb"
import { Button } from "@/components/ui/button"
import { ApiError } from "@/lib/types"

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
                <p role="alert" className="text-sm text-destructive">
                    {planQuery.error instanceof ApiError
                        ? planQuery.error.message
                        : "Failed to load plan."}
                </p>
                <div>
                    <Button variant="outline" render={<Link to="/plans" />}>
                        Back to plans
                    </Button>
                </div>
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
