import { api } from "@/lib/api"
import type { PageParams, PageResponse } from "@/lib/types"

export interface UserRoleRef {
    id: string
    name: string
}

export interface PlatformUser {
    id: string
    firstName: string
    lastName: string
    email: string
    role: UserRoleRef
    enabled: boolean
    emailVerified: boolean
    createdAt: string
    updatedAt: string
}

export const usersApi = {
    getAll: (params: PageParams) =>
        api
            .get<PageResponse<PlatformUser>>("/platform/users", { params })
            .then((res) => res.data),
}
