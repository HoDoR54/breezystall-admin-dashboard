import { createColumnHelper } from "@tanstack/react-table"

import type { DataTableFeatures } from "@/components/data-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

import type { AuditRequestGroup } from "./api"

const columnHelper = createColumnHelper<DataTableFeatures, AuditRequestGroup>()

const dateTimeFormatter = new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
})

function shortId(id: string | null): string {
    return id ? `${id.slice(0, 8)}…` : "—"
}

function latestItem(group: AuditRequestGroup) {
    return group.items.reduce<AuditRequestGroup["items"][number] | undefined>(
        (latest, item) =>
            !latest || item.createdAt > latest.createdAt ? item : latest,
        undefined
    )
}

function uniqueValues(group: AuditRequestGroup, pick: (item: AuditRequestGroup["items"][number]) => string) {
    return [...new Set(group.items.map(pick))]
}

export function auditColumns(onViewRequest: (requestId: string) => void) {
    return columnHelper.columns([
        columnHelper.display({
            id: "latestAt",
            header: "Latest activity",
            cell: ({ row }) => {
                const latest = latestItem(row.original)
                return latest
                    ? dateTimeFormatter.format(new Date(latest.createdAt))
                    : "—"
            },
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
        columnHelper.display({
            id: "items",
            header: "Items",
            cell: ({ row }) => (
                <Badge variant="secondary">{row.original.items.length}</Badge>
            ),
        }),
        columnHelper.display({
            id: "actions",
            header: "Actions",
            cell: ({ row }) => (
                <span className="line-clamp-2 max-w-56 font-mono text-xs">
                    {uniqueValues(row.original, (item) => item.action).join(", ")}
                </span>
            ),
        }),
        columnHelper.display({
            id: "resources",
            header: "Resources",
            cell: ({ row }) => (
                <span className="line-clamp-2 max-w-56 font-mono text-xs">
                    {uniqueValues(row.original, (item) => item.resource).join(", ")}
                </span>
            ),
        }),
        columnHelper.display({
            id: "status",
            header: "Status",
            cell: ({ row }) => {
                const failed = row.original.items.filter(
                    (item) => !item.success
                ).length
                if (failed === 0) {
                    return (
                        <Badge className="border-success/30 bg-success/10 text-success">
                            Success
                        </Badge>
                    )
                }
                return (
                    <Badge variant="destructive">
                        {failed === row.original.items.length
                            ? "Failed"
                            : `${failed} failed`}
                    </Badge>
                )
            },
        }),
        columnHelper.display({
            id: "description",
            header: "Latest description",
            cell: ({ row }) => (
                <span className="line-clamp-2 max-w-64">
                    {latestItem(row.original)?.description ?? "—"}
                </span>
            ),
        }),
    ])
}
