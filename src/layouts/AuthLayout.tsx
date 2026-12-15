import { Outlet } from "react-router-dom"

import { ThemeToggle } from "@/components/theme/ThemeToggle"

export default function AuthLayout() {
    return (
        <main className="relative flex min-h-screen items-center justify-center p-6">
            <div className="absolute top-4 right-4">
                <ThemeToggle />
            </div>
            <Outlet />
        </main>
    )
}
