import { useEffect, useState } from "react"
import { Navigate, Outlet, useLocation } from "react-router-dom"

import { authApi } from "@/features/auth/api"
import { useAuthStore } from "@/features/auth/store"
import { scheduleRefreshAt } from "@/lib/api"
import { Skeleton } from "@/components/ui/skeleton"

interface ProtectedRouteProps {
    permission?: string
}

export default function ProtectedRoute({ permission }: ProtectedRouteProps) {
    const accessToken = useAuthStore((s) => s.accessToken)
    const expiresAt = useAuthStore((s) => s.expiresAt)
    const user = useAuthStore((s) => s.user)
    const setUser = useAuthStore((s) => s.setUser)
    const location = useLocation()
    const [hydrated, setHydrated] = useState(!!user)

    useEffect(() => {
        if (accessToken && expiresAt) {
            scheduleRefreshAt(expiresAt)
        }
    }, [accessToken, expiresAt])

    useEffect(() => {
        if (!accessToken || user) return

        let cancelled = false
        authApi
            .me()
            .then((me) => {
                if (!cancelled) {
                    setUser(me)
                    setHydrated(true)
                }
            })
            .catch(() => {
                // 401s are handled by the axios interceptor (refresh → /login);
                // other failures still let the route render with no user.
                if (!cancelled) setHydrated(true)
            })
        return () => {
            cancelled = true
        }
    }, [accessToken, user, setUser])

    if (!accessToken) {
        return <Navigate to="/login" replace />
    }

    if (!hydrated) {
        return (
            <div className="flex min-h-screen flex-col gap-4 p-6">
                <Skeleton className="h-10 w-48" />
                <Skeleton className="h-64 w-full" />
            </div>
        )
    }

    if (user?.mustChangePassword && location.pathname !== "/change-password") {
        return <Navigate to="/change-password" replace />
    }

    if (permission && !user?.permissions.includes(permission)) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <p className="text-muted-foreground">
                    You don&apos;t have permission to view this page.
                </p>
            </div>
        )
    }

    return <Outlet />
}
