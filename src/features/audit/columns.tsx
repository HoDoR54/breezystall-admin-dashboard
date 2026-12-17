import { createColumnHelper } from "@tanstack/react-table"

import type { DataTableFeatures } from "@/components/data-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

import type { AuditLog } from "./api"

const columnHelper = createColumnHelper<DataTableFeatures, AuditLog>()

const dateTimeFormatter = new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
})

function shortId(id: string | null): string {
    return id ? `${id.slice(0, 8)}…` : "—"
}

export function auditColumns(onViewRequest: (requestId: string) => void) {
    return columnHelper.columns([
        columnHelper.accessor("createdAt", {
            header: "Time",
            cell: ({ row }) =>
                dateTimeFormatter.format(new Date(row.original.createdAt)),
        }),
        columnHelper.accessor("action", {
            header: "Action",
            cell: ({ row }) => (
                <Badge variant="outline" className="font-mono text-xs">
                    {row.original.action}
                </Badge>
            ),
        }),
        columnHelper.accessor("resource", {
            header: "Resource",
            cell: ({ row }) => (
                <span className="font-mono text-xs">
                    {row.original.resource}
                </span>
            ),
        }),
        columnHelper.accessor("description", {
            header: "Description",
            cell: ({ row }) => (
                <span className="line-clamp-2 max-w-64">
                    {row.original.description ?? "—"}
                </span>
            ),
        }),
        columnHelper.accessor("userId", {
            header: "User",
            cell: ({ row }) => (
                <span
                    className="font-mono text-xs"
                    title={row.original.userId ?? undefined}
                >
                    {shortId(row.original.userId)}
                </span>
            ),
        }),
        columnHelper.accessor("success", {
            header: "Status",
            cell: ({ row }) =>
                row.original.success ? (
                    <Badge className="border-success/30 bg-success/10 text-success">
                        Success
                    </Badge>
                ) : (
                    <Badge variant="destructive">Failed</Badge>
                ),
        }),
        columnHelper.display({
            id: "requestId",
            header: "Request",
            cell: ({ row }) => (
                <Button
                    variant="ghost"
                    size="xs"
                    className="font-mono text-xs"
                    title={row.original.requestId}
                    onClick={(event) => {
                        event.stopPropagation()
                        onViewRequest(row.original.requestId)
                    }}
                >
                    {shortId(row.original.requestId)}
                </Button>
            ),
        }),
    ])
}
