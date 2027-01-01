import { SearchX } from "lucide-react"
import { useNavigate } from "react-router-dom"

import { ThemeToggle } from "@/components/theme/ThemeToggle"
import { Button } from "@/components/ui/button"

export default function NotFoundPage() {
    const navigate = useNavigate()

    return (
        <main className="relative flex min-h-screen flex-col items-center justify-center gap-6 p-6 text-center">
            <div className="absolute top-4 right-4">
                <ThemeToggle />
            </div>
            <SearchX className="size-12 text-muted-foreground" />
            <div className="flex flex-col gap-1.5">
                <h1 className="text-2xl font-medium text-muted-foreground">
                    Page not found
                </h1>
                <p className="max-w-md text-sm text-muted-foreground">
                    The page you&apos;re looking for doesn&apos;t exist or may
                    have been moved.
                </p>
            </div>
            <Button onClick={() => navigate("/")}>Back to dashboard</Button>
        </main>
    )
}
