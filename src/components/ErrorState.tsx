import { TriangleAlert } from "lucide-react"

import { PageState } from "@/components/PageState"
import { ApiError } from "@/lib/types"

interface ErrorStateProps {
    error: unknown
    /** Friendly page-level message, e.g. "Failed to load plans." */
    fallback: string
    className?: string
}

/**
 * Full-page error state. Shows the API error message when available,
 * otherwise the fallback — both in large muted (grey) text.
 */
export function ErrorState({ error, fallback, className }: ErrorStateProps) {
    const apiMessage =
        error instanceof ApiError && error.message ? error.message : null
    const title = apiMessage ?? fallback
    const description = apiMessage ? fallback : undefined

    return (
        <PageState
            role="alert"
            icon={TriangleAlert}
            title={title}
            description={description}
            className={className}
        />
    )
}
