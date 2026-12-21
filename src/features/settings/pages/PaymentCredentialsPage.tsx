import { KeyRound } from "lucide-react"

import {
    Card,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

export default function PaymentCredentialsPage() {
    return (
        <div className="flex flex-col gap-4">
            <div>
                <h1 className="text-2xl font-medium tracking-tight">
                    Payment Credentials
                </h1>
                <p className="text-sm text-muted-foreground">
                    MMQR merchant account details used to collect payments
                </p>
            </div>

            <Card className="max-w-xl">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <KeyRound className="size-4" />
                        Coming soon
                    </CardTitle>
                    <CardDescription>
                        Payment credentials will be stored here once the MMQR
                        merchant account is approved. They will follow the same
                        encrypted platform-settings pattern as SMTP.
                    </CardDescription>
                </CardHeader>
            </Card>
        </div>
    )
}
