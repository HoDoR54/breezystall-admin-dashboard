import { api } from "@/lib/api"
import type { ApiResponse, PageParams, PageResponse } from "@/lib/types"

export type TenantStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED"

export interface Tenant {
  id: string
  name: string
  slug: string
  status: TenantStatus
  contactEmail: string
  contactPhone: string | null
  databaseName: string
  createdAt: string
  updatedAt: string
}

export interface TenantRootUser {
  id: string
  email: string
  temporaryPassword: string
}

export interface TenantCreatedResponse extends Tenant {
  rootUser: TenantRootUser
}

export interface CreateTenantRequest {
  name: string
  contactEmail: string
  contactPhone: string | null
  databaseName: string
}

export interface UpdateTenantRequest {
  name: string
  contactEmail: string
  contactPhone: string | null
}

export const tenantsApi = {
  getAll: (params: PageParams) =>
    api
      .get<PageResponse<Tenant>>("/platform/tenants", { params })
      .then((res) => res.data),

  getById: (id: string) =>
    api
      .get<ApiResponse<Tenant>>(`/platform/tenants/${id}`)
      .then((res) => res.data.data),

  create: (body: CreateTenantRequest) =>
    api
      .post<ApiResponse<TenantCreatedResponse>>("/platform/tenants", body)
      .then((res) => res.data.data),

  update: (id: string, body: UpdateTenantRequest) =>
    api
      .put<ApiResponse<Tenant>>(`/platform/tenants/${id}`, body)
      .then((res) => res.data.data),

  suspend: (id: string) => api.patch(`/platform/tenants/${id}/suspend`),

  unsuspend: (id: string) => api.patch(`/platform/tenants/${id}/unsuspend`),

  migrate: (id: string) =>
    api
      .post<ApiResponse<Tenant>>(`/platform/tenants/${id}/migrate`)
      .then((res) => res.data.data),
}
