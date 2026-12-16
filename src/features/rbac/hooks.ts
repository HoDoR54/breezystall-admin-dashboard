import { useQuery } from "@tanstack/react-query"

import type { PageParams } from "@/lib/types"

import { permissionsApi, rolesApi } from "./api"

export function useRoles(params: PageParams) {
    return useQuery({
        queryKey: ["roles", params],
        queryFn: () => rolesApi.getAll(params),
    })
}

export function usePermissionCatalog(params: PageParams) {
    return useQuery({
        queryKey: ["permissions", params],
        queryFn: () => permissionsApi.getAll(params),
    })
}
