import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import type { PageParams } from "@/lib/types"

import { tenantsApi } from "./api"
import type { CreateTenantRequest, UpdateTenantRequest } from "./api"

export function useTenants(params: PageParams) {
  return useQuery({
    queryKey: ["tenants", params],
    queryFn: () => tenantsApi.getAll(params),
  })
}

export function useTenant(id: string | undefined) {
  return useQuery({
    queryKey: ["tenants", "detail", id],
    queryFn: () => tenantsApi.getById(id as string),
    enabled: id !== undefined,
  })
}

export function useCreateTenant() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: CreateTenantRequest) => tenantsApi.create(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tenants"] })
    },
  })
}

export function useUpdateTenant() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdateTenantRequest }) =>
      tenantsApi.update(id, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tenants"] })
    },
  })
}

export function useSuspendTenant() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => tenantsApi.suspend(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tenants"] })
    },
  })
}

export function useUnsuspendTenant() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => tenantsApi.unsuspend(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tenants"] })
    },
  })
}

export function useMigrationCatalog() {
  return useQuery({
    queryKey: ["tenants", "migration-catalog"],
    queryFn: () => tenantsApi.getMigrationCatalog(),
  })
}

export function useTenantMigrations(id: string | undefined) {
  return useQuery({
    queryKey: ["tenants", "migrations", id],
    queryFn: () => tenantsApi.getMigrations(id as string),
    enabled: id !== undefined,
  })
}

export function useMigrateTenant() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => tenantsApi.migrate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tenants"] })
    },
  })
}
