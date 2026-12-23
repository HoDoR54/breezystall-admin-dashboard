import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

interface PageStateProps {
    icon: LucideIcon
    title: string
    description?: string
    role?: "status" | "alert"
    className?: string
}

/**
 * Full-page centered state (errors, empty/placeholder conditions).
 * Big muted icon on top, larger grey text — not an inline alert.
 */
export function PageState({
    icon: Icon,
    title,
    description,
    role = "status",
    className,
}: PageStateProps) {
    return (
        <div
            role={role}
            className={cn(
                "flex min-h-[60vh] flex-1 flex-col items-center justify-center gap-1 py-16 text-center",
                className
            )}
        >
            <Icon className="size-12 text-muted-foreground" />
            <div className="flex flex-col gap-1.5 items-center">
                <p className="text-2xl mb-2 font-medium text-muted-foreground">
                    {title}
                </p>
                {description && (
                    <p className="max-w-md text-sm text-muted-foreground">
                        {description}
                    </p>
                )}
            </div>
        </div>
    )
}
