import { useQuery } from "@tanstack/react-query"

import type { PageParams } from "@/lib/types"

import { auditApi, type AuditFilters } from "./api"

export function useAuditLogs(params: PageParams, filters: AuditFilters) {
    return useQuery({
        queryKey: ["audit-logs", params, filters],
        queryFn: () => auditApi.getAll(params, filters),
    })
}

export function useAuditResources() {
    return useQuery({
        queryKey: ["audit-resources"],
        queryFn: () => auditApi.getResources(),
        staleTime: 60_000,
    })
}
