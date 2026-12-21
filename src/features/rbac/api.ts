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

export interface UpdateRoleRequest {
    name: string
    description: string | null
    active: boolean
}

export const rolesApi = {
    getAll: (params: PageParams) =>
        api
            .get<PageResponse<PlatformRole>>("/platform/roles", { params })
            .then((res) => res.data),

    getById: (id: string) =>
        api
            .get<ApiResponse<PlatformRole>>(`/platform/roles/${id}`)
            .then((res) => res.data.data),

    create: (body: CreateRoleRequest) =>
        api
            .post<ApiResponse<PlatformRole>>("/platform/roles", body)
            .then((res) => res.data.data),

    update: (id: string, body: UpdateRoleRequest) =>
        api
            .put<ApiResponse<PlatformRole>>(`/platform/roles/${id}`, body)
            .then((res) => res.data.data),

    getPermissions: (id: string) =>
        api
            .get<ApiResponse<string[]>>(`/platform/roles/${id}/permissions`)
            .then((res) => res.data.data),

    syncPermissions: (id: string, permissionIds: string[]) =>
        api
            .put<ApiResponse<string[]>>(`/platform/roles/${id}/permissions`, {
                permissionIds,
            })
            .then((res) => res.data.data),

    remove: (id: string) => api.delete(`/platform/roles/${id}`),
}

export const permissionsApi = {
    getAll: (params: PageParams) =>
        api
            .get<PageResponse<PlatformPermission>>("/platform/permissions", {
                params,
            })
            .then((res) => res.data),
}
