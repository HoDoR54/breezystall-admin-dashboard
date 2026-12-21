import { Loader2 } from "lucide-react"
import { Link, useParams } from "react-router-dom"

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
                <div>
                    <h1 className="text-2xl font-medium tracking-tight">
                        Edit plan
                    </h1>
                </div>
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
            <div>
                <h1 className="text-2xl font-medium tracking-tight">
                    Edit plan
                </h1>
                <p className="text-sm text-muted-foreground">
                    Update {plan.name} — prices and features are replaced as a
                    whole
                </p>
            </div>

            <PlanForm key={plan.id} plan={plan} />
        </div>
    )
}
