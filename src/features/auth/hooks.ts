import { useMutation } from "@tanstack/react-query"
import type { ReactNode } from "react"

import { authApi } from "./api"
import { useAuthStore } from "./store"
import { scheduleRefresh } from "@/lib/api"

export function useLogin() {
    const setSession = useAuthStore((s) => s.setSession)

    return useMutation({
        mutationFn: authApi.login,
        onSuccess: (session) => {
            setSession(session)
            scheduleRefresh(session.expiresIn)
        },
    })
}

export function useChangePassword() {
    const clear = useAuthStore((s) => s.clear)

    return useMutation({
        mutationFn: authApi.changePassword,
        onSuccess: () => {
            // The backend revokes every refresh token on password change, so
            // the session cannot be kept — send the user back to login.
            clear()
            window.location.assign("/login?passwordChanged=1")
        },
    })
}

export function useLogout() {
    const refreshToken = useAuthStore((s) => s.refreshToken)
    const clear = useAuthStore((s) => s.clear)

    return useMutation({
        mutationFn: () =>
            refreshToken
                ? authApi.logout(refreshToken).catch(() => {})
                : Promise.resolve(),
        onSettled: () => {
            clear()
            window.location.assign("/login")
        },
    })
}

export function usePermissions(): string[] {
    return useAuthStore((s) => s.user?.permissions ?? [])
}

export function useHasPermission(permission: string | string[]): boolean {
    const permissions = usePermissions()
    const required = Array.isArray(permission) ? permission : [permission]
    return required.every((p) => permissions.includes(p))
}

export function Can({
    permission,
    children,
    fallback = null,
}: {
    permission: string | string[]
    children: ReactNode
    fallback?: ReactNode
}) {
    return useHasPermission(permission) ? children : fallback
}
