import { KeyRound } from "lucide-react"

import { PageBreadcrumb } from "@/components/PageBreadcrumb"
import { PageState } from "@/components/PageState"

export default function PaymentCredentialsPage() {
    return (
        <div className="flex flex-col gap-4">
            <PageBreadcrumb />

            <PageState
                icon={KeyRound}
                title="Coming soon"
                description="MMQR payment credentials will be available soon. Maybe MyanMaynPay."
            />
        </div>
    )
}
