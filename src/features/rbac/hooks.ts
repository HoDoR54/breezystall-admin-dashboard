import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import type { PageParams } from "@/lib/types"

import { permissionsApi, rolesApi } from "./api"
import type { CreateRoleRequest } from "./api"

export function useRoles(params: PageParams) {
    return useQuery({
        queryKey: ["roles", params],
        queryFn: () => rolesApi.getAll(params),
    })
}

export function useCreateRole() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (body: CreateRoleRequest) => rolesApi.create(body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["roles"] })
        },
    })
}

export function usePermissionCatalog(params: PageParams) {
    return useQuery({
        queryKey: ["permissions", params],
        queryFn: () => permissionsApi.getAll(params),
    })
}
