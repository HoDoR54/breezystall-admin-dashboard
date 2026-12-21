import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import type { PageParams } from "@/lib/types"

import { permissionsApi, rolesApi } from "./api"
import type { CreateRoleRequest, UpdateRoleRequest } from "./api"

export function useRoles(params: PageParams) {
    return useQuery({
        queryKey: ["roles", params],
        queryFn: () => rolesApi.getAll(params),
    })
}

export function useRole(id: string | undefined) {
    return useQuery({
        queryKey: ["roles", "detail", id],
        queryFn: () => rolesApi.getById(id as string),
        enabled: id !== undefined,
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

export function useUpdateRole() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ id, body }: { id: string; body: UpdateRoleRequest }) =>
            rolesApi.update(id, body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["roles"] })
        },
    })
}

export function useRolePermissions(
    id: string | undefined,
    enabled = true
) {
    return useQuery({
        queryKey: ["roles", "permissions", id],
        queryFn: () => rolesApi.getPermissions(id as string),
        enabled: id !== undefined && enabled,
    })
}

export function useSyncRolePermissions() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({
            id,
            permissionIds,
        }: {
            id: string
            permissionIds: string[]
        }) => rolesApi.syncPermissions(id, permissionIds),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["roles"] })
        },
    })
}

export function useDeleteRole() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (id: string) => rolesApi.remove(id),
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
