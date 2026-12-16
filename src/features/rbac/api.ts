import { api } from "@/lib/api"
import type { PageParams, PageResponse } from "@/lib/types"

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

export const rolesApi = {
    getAll: (params: PageParams) =>
        api
            .get<PageResponse<PlatformRole>>("/platform/roles", { params })
            .then((res) => res.data),
}

export const permissionsApi = {
    getAll: (params: PageParams) =>
        api
            .get<PageResponse<PlatformPermission>>("/platform/permissions", {
                params,
            })
            .then((res) => res.data),
}
