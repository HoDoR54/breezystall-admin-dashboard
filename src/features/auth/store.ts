import { create } from "zustand"
import { persist } from "zustand/middleware"

import type { AuthSession, AuthUser } from "./api"

interface AuthState {
    accessToken: string | null
    refreshToken: string | null
    expiresAt: number | null
    user: AuthUser | null
    setSession: (session: AuthSession) => void
    setUser: (user: AuthUser) => void
    clear: () => void
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            accessToken: null,
            refreshToken: null,
            expiresAt: null,
            user: null,
            setSession: (session) =>
                set({
                    accessToken: session.accessToken,
                    refreshToken: session.refreshToken,
                    expiresAt: Date.now() + session.expiresIn * 1000,
                    user: session.user,
                }),
            setUser: (user) => set({ user }),
            clear: () =>
                set({
                    accessToken: null,
                    refreshToken: null,
                    expiresAt: null,
                    user: null,
                }),
        }),
        { name: "breezystall-auth" }
    )
)
