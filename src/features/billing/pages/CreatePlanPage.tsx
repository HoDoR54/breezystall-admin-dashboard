import { PlanForm } from "../components/PlanForm"

export default function CreatePlanPage() {
    return (
        <div className="flex flex-col gap-4">
            <div>
                <h1 className="text-2xl font-medium tracking-tight">
                    Create plan
                </h1>
                <p className="text-sm text-muted-foreground">
                    Define a subscription plan with prices and included features
                </p>
            </div>

            <PlanForm />
        </div>
    )
}
