import { Plus, Search } from "lucide-react"
import { useMemo, useState } from "react"
import { Link } from "react-router-dom"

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
import { Can } from "@/features/auth/hooks"
import { useRoles } from "@/features/rbac/hooks"

import { userColumns } from "../columns"
import { useUsers } from "../hooks"

export default function UsersPage() {
    const [page, setPage] = useState(0)
    const [size, setSize] = useState(20)
    const [search, setSearch] = useState("")
    const [roleId, setRoleId] = useState("all")

    const usersQuery = useUsers({ page, size })
    const rolesQuery = useRoles({ page: 0, size: 100 })

    const users = useMemo(
        () => usersQuery.data?.data ?? [],
        [usersQuery.data]
    )
    const pageMeta = usersQuery.data?.pageMetadata
    const roles = rolesQuery.data?.data ?? []

    const filteredUsers = useMemo(() => {
        const query = search.trim().toLowerCase()
        return users.filter((user) => {
            if (
                query &&
                !`${user.firstName} ${user.lastName} ${user.email}`
                    .toLowerCase()
                    .includes(query)
            ) {
                return false
            }
            if (roleId !== "all" && user.role.id !== roleId) return false
            return true
        })
    }, [users, search, roleId])

    const hasFilters = search.trim() !== "" || roleId !== "all"

    return (
        <div className="flex flex-col gap-4">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Users
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Platform user accounts
                    </p>
                </div>
                <Can permission="platform_user:create">
                    <Button render={<Link to="/users/new" />}>
                        <Plus />
                        New user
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
                        placeholder="Search name or email…"
                        className="pl-8"
                    />
                </div>

                {roles.length > 0 && (
                    <Select
                        value={roleId}
                        onValueChange={(value) => {
                            setRoleId(value ?? "all")
                            setPage(0)
                        }}
                    >
                        <SelectTrigger className="w-44">
                            <SelectValue>
                                {(value: string) =>
                                    value === "all"
                                        ? "All roles"
                                        : (roles.find((r) => r.id === value)
                                              ?.name ?? value)
                                }
                            </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All roles</SelectItem>
                            {roles.map((role) => (
                                <SelectItem key={role.id} value={role.id}>
                                    {role.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                )}
            </div>

            {usersQuery.isError ? (
                <p role="alert" className="text-sm text-destructive">
                    {usersQuery.error instanceof ApiError
                        ? usersQuery.error.message
                        : "Failed to load users."}
                </p>
            ) : (
                <DataTable
                    columns={userColumns}
                    data={filteredUsers}
                    isLoading={usersQuery.isPending}
                    getRowId={(user) => user.id}
                    emptyMessage={
                        hasFilters
                            ? "No users match the current filters."
                            : "No users found."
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
