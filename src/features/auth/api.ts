import { api } from "@/lib/api"
import type { ApiResponse } from "@/lib/types"

export interface RoleRef {
    id: string
    name: string
}

export interface AuthUser {
    id: string
    firstName: string
    lastName: string
    email: string
    role: RoleRef
    mustChangePassword: boolean
    permissions: string[]
}

export interface AuthSession {
    accessToken: string
    refreshToken: string
    expiresIn: number
    user: AuthUser
}

export interface LoginRequest {
    email: string
    password: string
}

export interface ChangePasswordRequest {
    currentPassword: string
    newPassword: string
}

export const authApi = {
    login: (body: LoginRequest) =>
        api
            .post<ApiResponse<AuthSession>>("/platform/auth/login", body)
            .then((res) => res.data.data),

    me: () =>
        api
            .get<ApiResponse<AuthUser>>("/platform/auth/me")
            .then((res) => res.data.data),

    changePassword: (body: ChangePasswordRequest) =>
        api.post("/platform/auth/change-password", body),

    logout: (refreshToken: string) =>
        api.post("/platform/auth/logout", { refreshToken }),
}
