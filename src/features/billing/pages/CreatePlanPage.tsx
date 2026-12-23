import { PageBreadcrumb } from "@/components/PageBreadcrumb"

import { PlanForm } from "../components/PlanForm"

export default function CreatePlanPage() {
    return (
        <div className="flex flex-col gap-4">
            <PageBreadcrumb />

            <PlanForm />
        </div>
    )
}
