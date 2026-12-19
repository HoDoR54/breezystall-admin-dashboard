import { api } from "@/lib/api"
import type { ApiResponse, PageParams, PageResponse } from "@/lib/types"

export interface AuditLog {
    id: string
    requestId: string
    userId: string | null
    action: string
    resource: string
    entityId: string | null
    description: string | null
    success: boolean
    ipAddress: string | null
    userAgent: string | null
    metadata: string | null
    createdAt: string
}

export interface AuditRequestGroup {
    requestId: string
    items: AuditLog[]
}

export interface AuditFilters {
    requestId?: string
    success?: boolean
    resource?: string
    dateFrom?: string
    dateTo?: string
    search?: string
}

export const auditApi = {
    getAll: (params: PageParams, filters: AuditFilters = {}) =>
        api
            .get<PageResponse<AuditRequestGroup>>("/platform/audits", {
                params: { ...params, ...filters },
            })
            .then((res) => res.data),

    getResources: () =>
        api
            .get<ApiResponse<string[]>>("/platform/audits/resources")
            .then((res) => res.data.data),
}
