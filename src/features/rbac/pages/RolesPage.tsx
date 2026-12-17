import { Plus, Search } from "lucide-react"
import { useMemo, useState } from "react"
import { Link } from "react-router-dom"

import { Can } from "@/features/auth/hooks"
import { DataTable } from "@/components/data-table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { ApiError } from "@/lib/types"

import { roleColumns } from "../columns"
import { useRoles } from "../hooks"

type TypeFilter = "all" | "system" | "custom"
type StatusFilter = "all" | "active" | "inactive"

export default function RolesPage() {
    const [page, setPage] = useState(0)
    const [size, setSize] = useState(20)
    const [search, setSearch] = useState("")
    const [type, setType] = useState<TypeFilter>("all")
    const [status, setStatus] = useState<StatusFilter>("all")

    const rolesQuery = useRoles({ page, size })

    const roles = useMemo(
        () => rolesQuery.data?.data ?? [],
        [rolesQuery.data]
    )
    const pageMeta = rolesQuery.data?.pageMetadata

    const filteredRoles = useMemo(() => {
        const query = search.trim().toLowerCase()
        return roles.filter((role) => {
            if (
                query &&
                !`${role.name} ${role.description ?? ""}`
                    .toLowerCase()
                    .includes(query)
            ) {
                return false
            }
            if (type === "system" && !role.system) return false
            if (type === "custom" && role.system) return false
            if (status === "active" && !role.active) return false
            if (status === "inactive" && role.active) return false
            return true
        })
    }, [roles, search, type, status])

    const hasFilters =
        search.trim() !== "" || type !== "all" || status !== "all"

    return (
        <div className="flex flex-col gap-4">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Roles
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Platform roles and their permissions
                    </p>
                </div>
                <Can permission="platform_role:create">
                    <Button render={<Link to="/roles/new" />}>
                        <Plus />
                        New role
                    </Button>
                </Can>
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
                        placeholder="Search name or description…"
                        className="pl-8"
                    />
                </div>

                <Select
                    value={type}
                    onValueChange={(value) => {
                        setType(value as TypeFilter)
                        setPage(0)
                    }}
                >
                    <SelectTrigger className="w-36">
                        <SelectValue>
                            {(value: TypeFilter) =>
                                value === "all"
                                    ? "All types"
                                    : value === "system"
                                      ? "Built-in"
                                      : "Custom"
                            }
                        </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All types</SelectItem>
                        <SelectItem value="system">Built-in</SelectItem>
                        <SelectItem value="custom">Custom</SelectItem>
                    </SelectContent>
                </Select>

                <Select
                    value={status}
                    onValueChange={(value) => {
                        setStatus(value as StatusFilter)
                        setPage(0)
                    }}
                >
                    <SelectTrigger className="w-36">
                        <SelectValue>
                            {(value: StatusFilter) =>
                                value === "all"
                                    ? "All statuses"
                                    : value === "active"
                                      ? "Active"
                                      : "Inactive"
                            }
                        </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All statuses</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {rolesQuery.isError ? (
                <p role="alert" className="text-sm text-destructive">
                    {rolesQuery.error instanceof ApiError
                        ? rolesQuery.error.message
                        : "Failed to load roles."}
                </p>
            ) : (
                <DataTable
                    columns={roleColumns}
                    data={filteredRoles}
                    isLoading={rolesQuery.isPending}
                    getRowId={(role) => role.id}
                    emptyMessage={
                        hasFilters
                            ? "No roles match the current filters."
                            : "No roles found."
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
