import { Search, X } from "lucide-react"
import { useEffect, useMemo, useState } from "react"

import { DataTable } from "@/components/data-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { ApiError } from "@/lib/types"
import { Can } from "@/features/auth/hooks"

import type { AuditFilters, AuditLog, AuditRequestGroup } from "../api"
import { auditColumns } from "../columns"
import { useAuditLogs, useAuditResources } from "../hooks"

const dateTimeFormatter = new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
})

function useDebouncedValue<T>(value: T, delay = 300): T {
    const [debounced, setDebounced] = useState(value)
    useEffect(() => {
        const timer = setTimeout(() => setDebounced(value), delay)
        return () => clearTimeout(timer)
    }, [value, delay])
    return debounced
}

function startOfDayIso(date: string): string | undefined {
    return date ? new Date(`${date}T00:00:00`).toISOString() : undefined
}

function endOfDayIso(date: string): string | undefined {
    return date
        ? new Date(`${date}T23:59:59.999`).toISOString()
        : undefined
}

function prettyMetadata(metadata: string | null): string {
    if (!metadata) return "—"
    try {
        return JSON.stringify(JSON.parse(metadata), null, 2)
    } catch {
        return metadata
    }
}

function DetailRow({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex flex-col gap-0.5">
            <span className="text-xs text-muted-foreground">{label}</span>
            <span className="break-all font-mono text-xs">{value}</span>
        </div>
    )
}

function AuditItemCard({ item }: { item: AuditLog }) {
    return (
        <div className="flex flex-col gap-3 rounded-md border p-3">
            <div className="flex items-center gap-2">
                <Badge variant="outline" className="font-mono text-xs">
                    {item.action}
                </Badge>
                <Badge
                    className={
                        item.success
                            ? "border-success/30 bg-success/10 text-success"
                            : "border-destructive/30 bg-destructive/10 text-destructive"
                    }
                >
                    {item.success ? "Success" : "Failed"}
                </Badge>
                <span className="ml-auto text-xs text-muted-foreground">
                    {dateTimeFormatter.format(new Date(item.createdAt))}
                </span>
            </div>

            {item.description && (
                <p className="text-sm">{item.description}</p>
            )}

            <div className="grid grid-cols-2 gap-3">
                <DetailRow label="Resource" value={item.resource} />
                <DetailRow label="User ID" value={item.userId ?? "—"} />
                <DetailRow label="Entity ID" value={item.entityId ?? "—"} />
                <DetailRow label="IP address" value={item.ipAddress ?? "—"} />
            </div>

            {item.userAgent && (
                <div className="flex flex-col gap-0.5">
                    <span className="text-xs text-muted-foreground">
                        User agent
                    </span>
                    <span className="break-all font-mono text-xs">
                        {item.userAgent}
                    </span>
                </div>
            )}

            <div className="flex flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">
                    Metadata
                </span>
                <pre className="max-h-40 overflow-auto rounded-md bg-muted p-3 font-mono text-xs whitespace-pre-wrap">
                    {prettyMetadata(item.metadata)}
                </pre>
            </div>
        </div>
    )
}

type StatusFilter = "all" | "success" | "failed"

export default function AuditLogsPage() {
    const [page, setPage] = useState(0)
    const [size, setSize] = useState(20)
    const [search, setSearch] = useState("")
    const [status, setStatus] = useState<StatusFilter>("all")
    const [resource, setResource] = useState("all")
    const [dateFrom, setDateFrom] = useState("")
    const [dateTo, setDateTo] = useState("")
    const [requestFilter, setRequestFilter] = useState<string | null>(null)
    const [selected, setSelected] = useState<AuditRequestGroup | null>(null)

    const debouncedSearch = useDebouncedValue(search)
    const resourcesQuery = useAuditResources()
    const resources = resourcesQuery.data ?? []

    const filters = useMemo<AuditFilters>(
        () => ({
            requestId: requestFilter ?? undefined,
            success:
                status === "all" ? undefined : status === "success",
            resource: resource === "all" ? undefined : resource,
            dateFrom: startOfDayIso(dateFrom),
            dateTo: endOfDayIso(dateTo),
            search: debouncedSearch.trim() || undefined,
        }),
        [requestFilter, status, resource, dateFrom, dateTo, debouncedSearch]
    )

    const hasActiveFilters =
        requestFilter !== null ||
        status !== "all" ||
        resource !== "all" ||
        dateFrom !== "" ||
        dateTo !== "" ||
        debouncedSearch.trim() !== ""

    const auditQuery = useAuditLogs({ page, size }, filters)
    const groups = auditQuery.data?.data ?? []
    const pageMeta = auditQuery.data?.pageMetadata

    const columns = useMemo(
        () =>
            auditColumns((requestId) => {
                setRequestFilter(requestId)
                setPage(0)
            }),
        []
    )

    const clearFilters = () => {
        setSearch("")
        setStatus("all")
        setResource("all")
        setDateFrom("")
        setDateTo("")
        setRequestFilter(null)
        setPage(0)
    }

    return (
        <Can
            permission="platform_audit:read"
            fallback={
                <p className="text-sm text-muted-foreground">
                    You don&apos;t have permission to view audit logs.
                </p>
            }
        >
            <div className="flex flex-col gap-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Audit Logs
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Platform activity trail
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <div className="relative w-full max-w-xs">
                        <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={(event) => {
                                setSearch(event.target.value)
                                setPage(0)
                            }}
                            placeholder="Search user, description, IP, metadata…"
                            className="pl-8"
                        />
                    </div>

                    <Select
                        value={status}
                        onValueChange={(value) => {
                            setStatus(
                                (value as StatusFilter | null) ?? "all"
                            )
                            setPage(0)
                        }}
                    >
                        <SelectTrigger className="w-36">
                            <SelectValue>
                                {(value: string) =>
                                    value === "success"
                                        ? "Success"
                                        : value === "failed"
                                          ? "Failed"
                                          : "All statuses"
                                }
                            </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All statuses</SelectItem>
                            <SelectItem value="success">Success</SelectItem>
                            <SelectItem value="failed">Failed</SelectItem>
                        </SelectContent>
                    </Select>

                    <Select
                        value={resource}
                        onValueChange={(value) => {
                            setResource(value ?? "all")
                            setPage(0)
                        }}
                    >
                        <SelectTrigger className="w-44">
                            <SelectValue>
                                {(value: string) =>
                                    value === "all" ? "All resources" : value
                                }
                            </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All resources</SelectItem>
                            {resources.map((r) => (
                                <SelectItem key={r} value={r}>
                                    {r}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Input
                        type="date"
                        aria-label="Date from"
                        value={dateFrom}
                        onChange={(event) => {
                            setDateFrom(event.target.value)
                            setPage(0)
                        }}
                        className="w-40"
                    />

                    <Input
                        type="date"
                        aria-label="Date to"
                        value={dateTo}
                        onChange={(event) => {
                            setDateTo(event.target.value)
                            setPage(0)
                        }}
                        className="w-40"
                    />

                    {requestFilter && (
                        <Badge variant="secondary" className="gap-1 pr-1">
                            <span className="font-mono text-xs">
                                request: {requestFilter.slice(0, 8)}…
                            </span>
                            <button
                                type="button"
                                aria-label="Clear request filter"
                                className="rounded-sm p-0.5 hover:bg-foreground/10"
                                onClick={() => {
                                    setRequestFilter(null)
                                    setPage(0)
                                }}
                            >
                                <X className="size-3" />
                            </button>
                        </Badge>
                    )}

                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="ml-auto"
                        disabled={!hasActiveFilters}
                        onClick={clearFilters}
                    >
                        <X />
                        Clear filters
                    </Button>
                </div>

                {auditQuery.isError ? (
                    <p role="alert" className="text-sm text-destructive">
                        {auditQuery.error instanceof ApiError
                            ? auditQuery.error.message
                            : "Failed to load audit logs."}
                    </p>
                ) : (
                    <DataTable
                        columns={columns}
                        data={groups}
                        isLoading={auditQuery.isPending}
                        getRowId={(group) => group.requestId}
                        onRowClick={setSelected}
                        emptyMessage={
                            hasActiveFilters
                                ? "No audit logs match the current filters."
                                : "No audit logs found."
                        }
                        pagination={
                            pageMeta
                                ? {
                                      pageMeta,
                                      onPageChange: setPage,
                                      onPageSizeChange: (nextSize) => {
                                          setSize(nextSize)
                                          setPage(0)
                                      },
                                  }
                                : undefined
                        }
                    />
                )}

                <Dialog
                    open={selected !== null}
                    onOpenChange={(open) => {
                        if (!open) setSelected(null)
                    }}
                >
                    <DialogContent className="sm:max-w-2xl">
                        {selected && (
                            <>
                                <DialogHeader>
                                    <DialogTitle className="font-mono text-sm break-all">
                                        {selected.requestId}
                                    </DialogTitle>
                                    <DialogDescription>
                                        {selected.items.length} audit record
                                        {selected.items.length === 1
                                            ? ""
                                            : "s"}{" "}
                                        for this request
                                    </DialogDescription>
                                </DialogHeader>

                                <div className="flex max-h-[65vh] flex-col gap-3 overflow-y-auto pr-1">
                                    {selected.items.map((item) => (
                                        <AuditItemCard
                                            key={item.id}
                                            item={item}
                                        />
                                    ))}
                                </div>
                            </>
                        )}
                    </DialogContent>
                </Dialog>
            </div>
        </Can>
    )
}
