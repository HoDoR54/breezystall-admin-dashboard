import { CreditCard } from "lucide-react"

import {
    Card,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

export default function PaymentsPage() {
    return (
        <div className="flex flex-col gap-4">
            <div>
                <h1 className="text-2xl font-medium tracking-tight">
                    Payments
                </h1>
                <p className="text-sm text-muted-foreground">
                    Billing invoices and payment history
                </p>
            </div>

            <Card className="max-w-xl">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <CreditCard className="size-4" />
                        Coming soon
                    </CardTitle>
                    <CardDescription>
                        Payments and invoices arrive with the MMQR integration.
                        The merchant application is in progress — once approved,
                        invoices will be generated per subscription period and
                        tenants will pay by scanning an MMQR code.
                    </CardDescription>
                </CardHeader>
            </Card>
        </div>
    )
}
