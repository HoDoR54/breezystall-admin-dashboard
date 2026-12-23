import { SearchX } from "lucide-react"

import { PageBreadcrumb } from "@/components/PageBreadcrumb"
import { PageState } from "@/components/PageState"

export default function NotFoundPage() {
    return (
        <div className="flex flex-col gap-4">
            <PageBreadcrumb />

            <PageState
                icon={SearchX}
                title="Page not found"
                description="The page you're looking for doesn't exist or may have been moved."
            />
        </div>
    )
}
