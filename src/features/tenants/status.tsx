import { StatusTag } from "@/components/StatusTag"

import type { TenantMigrationState, TenantStatus } from "./api"

export function tenantStatusTag(status: TenantStatus) {
    if (status === "ACTIVE") {
        return <StatusTag tone="done">Active</StatusTag>
    }
    if (status === "SUSPENDED") {
        return <StatusTag tone="problem">Suspended</StatusTag>
    }
    return <StatusTag tone="paused">Inactive</StatusTag>
}

export function migrationStateTag(state: TenantMigrationState) {
    switch (state) {
        case "UP_TO_DATE":
            return <StatusTag tone="done">Up to date</StatusTag>
        case "PENDING_MIGRATIONS":
            return <StatusTag tone="planned">Pending migrations</StatusTag>
        case "FAILED":
            return <StatusTag tone="problem">Failed</StatusTag>
        default:
            return <StatusTag tone="problem">Unavailable</StatusTag>
    }
}

export function migrationEntryTag(state: string | null) {
    if (state === "SUCCESS") {
        return <StatusTag tone="done">Success</StatusTag>
    }
    if (state === "FAILED") {
        return <StatusTag tone="problem">Failed</StatusTag>
    }
    if (state === "PENDING" || state === "RUNNING") {
        return (
            <StatusTag tone="planned">
                {state === "PENDING" ? "Pending" : "Running"}
            </StatusTag>
        )
    }
    return <StatusTag tone="draft">{state ?? "Unknown"}</StatusTag>
}
