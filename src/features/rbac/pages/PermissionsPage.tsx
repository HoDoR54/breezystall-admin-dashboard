import { Search } from "lucide-react"
import { useMemo, useState } from "react"

import { DataTable } from "@/components/data-table"
import { Input } from "@/components/ui/input"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { ApiError } from "@/lib/types"

import { permissionColumns } from "../columns"
import { usePermissionCatalog } from "../hooks"

export default function PermissionsPage() {
    const [page, setPage] = useState(0)
    const [size, setSize] = useState(100)
    const [search, setSearch] = useState("")
    const [resource, setResource] = useState("all")

    const permissionsQuery = usePermissionCatalog({ page, size })

    const permissions = useMemo(
        () => permissionsQuery.data?.data ?? [],
        [permissionsQuery.data]
    )
    const pageMeta = permissionsQuery.data?.pageMetadata

    const resources = useMemo(
        () => [...new Set(permissions.map((p) => p.resource))].sort(),
        [permissions]
    )

    const filteredPermissions = useMemo(() => {
        const query = search.trim().toLowerCase()
        return permissions.filter((permission) => {
            if (
                query &&
                !`${permission.permission} ${permission.resource} ${permission.action} ${permission.description ?? ""}`
                    .toLowerCase()
                    .includes(query)
            ) {
                return false
            }
            if (resource !== "all" && permission.resource !== resource) {
                return false
            }
            return true
        })
    }, [permissions, search, resource])

    const hasFilters = search.trim() !== "" || resource !== "all"

    return (
        <div className="flex flex-col gap-4">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">
                    Permissions
                </h1>
                <p className="text-sm text-muted-foreground">
                    Read-only catalog of platform permissions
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
                        placeholder="Search permissions…"
                        className="pl-8"
                    />
                </div>

                {resources.length > 0 && (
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
                                    value === "all"
                                        ? "All resources"
                                        : value
                                }
                            </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All resources</SelectItem>
                            {resources.map((name) => (
                                <SelectItem key={name} value={name}>
                                    {name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                )}
            </div>

            {permissionsQuery.isError ? (
                <p role="alert" className="text-sm text-destructive">
                    {permissionsQuery.error instanceof ApiError
                        ? permissionsQuery.error.message
                        : "Failed to load permissions."}
                </p>
            ) : (
                <DataTable
                    columns={permissionColumns}
                    data={filteredPermissions}
                    isLoading={permissionsQuery.isPending}
                    getRowId={(permission) => permission.id}
                    emptyMessage={
                        hasFilters
                            ? "No permissions match the current filters."
                            : "No permissions found."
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
        </div>
    )
}
