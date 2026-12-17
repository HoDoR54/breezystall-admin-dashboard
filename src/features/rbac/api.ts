import { api } from "@/lib/api"
import type { ApiResponse, PageParams, PageResponse } from "@/lib/types"

export interface PlatformRole {
    id: string
    name: string
    description: string | null
    system: boolean
    active: boolean
}

export interface PlatformPermission {
    id: string
    resource: string
    action: string
    description: string | null
    permission: string
}

export interface CreateRoleRequest {
    name: string
    description: string | null
    system: boolean
    active: boolean
    permissionIds?: string[]
}

export const rolesApi = {
    getAll: (params: PageParams) =>
        api
            .get<PageResponse<PlatformRole>>("/platform/roles", { params })
            .then((res) => res.data),

    create: (body: CreateRoleRequest) =>
        api
            .post<ApiResponse<PlatformRole>>("/platform/roles", body)
            .then((res) => res.data.data),
}

export const permissionsApi = {
    getAll: (params: PageParams) =>
        api
            .get<PageResponse<PlatformPermission>>("/platform/permissions", {
                params,
            })
            .then((res) => res.data),
}
