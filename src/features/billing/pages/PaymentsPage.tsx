import { CreditCard } from "lucide-react"

import { PageBreadcrumb } from "@/components/PageBreadcrumb"
import { PageState } from "@/components/PageState"

export default function PaymentsPage() {
    return (
        <div className="flex flex-col gap-4">
            <PageBreadcrumb />

            <PageState
                icon={CreditCard}
                title="Coming soon"
                description="MMQR payments will be available soon. Maybe MyanMaynPay."
            />
        </div>
    )
}
