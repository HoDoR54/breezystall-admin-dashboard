import { api } from "@/lib/api"
import type { ApiResponse, PageParams, PageResponse } from "@/lib/types"

export type DemoRequestStatus = "PENDING" | "APPROVED" | "REJECTED"

export interface DemoRequest {
  id: string
  name: string
  shopName: string
  phone: string
  email: string
  message: string | null
  status: DemoRequestStatus
  tenantSlug: string | null
  reviewedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface DemoRequestApproval {
  request: DemoRequest
  tenantSlug: string
  temporaryPassword: string
}

export const demoRequestsApi = {
  getAll: (params: PageParams) =>
    api
      .get<PageResponse<DemoRequest>>("/platform/demo-requests", { params })
      .then((res) => res.data),

  getPendingCount: () =>
    api
      .get<ApiResponse<number>>("/platform/demo-requests/pending-count")
      .then((res) => res.data.data),

  approve: (id: string) =>
    api
      .post<ApiResponse<DemoRequestApproval>>(
        `/platform/demo-requests/${id}/approve`
      )
      .then((res) => res.data.data),

  reject: (id: string) =>
    api
      .post<ApiResponse<DemoRequest>>(`/platform/demo-requests/${id}/reject`)
      .then((res) => res.data.data),
}
