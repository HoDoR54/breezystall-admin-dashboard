import { createColumnHelper } from "@tanstack/react-table"
import { MoreVertical, Pencil, Trash2 } from "lucide-react"

import type { DataTableFeatures } from "@/components/data-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import type { PlatformPermission, PlatformRole } from "./api"
import { Can } from "@/features/auth/hooks"

const roleColumnHelper =
    createColumnHelper<DataTableFeatures, PlatformRole>()
const permissionColumnHelper =
    createColumnHelper<DataTableFeatures, PlatformPermission>()

const stickyActionsClassName =
    "sticky right-0 border-l bg-background group-hover/row:bg-muted/50"

interface RoleColumnActions {
    onUpdate: (role: PlatformRole) => void
    onDelete: (role: PlatformRole) => void
}

export function createRoleColumns({
    onUpdate,
    onDelete,
}: RoleColumnActions) {
    return roleColumnHelper.columns([
    roleColumnHelper.accessor("name", {
        header: "Name",
        cell: ({ row }) => (
            <span className="font-medium">{row.original.name}</span>
        ),
    }),
    roleColumnHelper.accessor("description", {
        header: "Description",
        cell: ({ row }) => (
            <span className="text-muted-foreground">
                {row.original.description ?? "—"}
            </span>
        ),
    }),
    roleColumnHelper.accessor("system", {
        header: "Type",
        cell: ({ row }) =>
            row.original.system ? (
                <Badge variant="secondary">Built-in</Badge>
            ) : (
                <Badge variant="outline">Custom</Badge>
            ),
    }),
    roleColumnHelper.accessor("active", {
        header: "Status",
        cell: ({ row }) =>
            row.original.active ? (
                <Badge className="border-success/30 bg-success/10 text-success">
                    Active
                </Badge>
            ) : (
                <Badge variant="outline">Inactive</Badge>
            ),
    }),
    roleColumnHelper.display({
        id: "actions",
        header: () => null,
        cell: ({ row }) => (
            <DropdownMenu>
                <DropdownMenuTrigger
                    render={
                        <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Role actions"
                        />
                    }
                >
                    <MoreVertical className="size-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <Can permission="platform_role:update">
                        <DropdownMenuItem
                            disabled={row.original.system}
                            onClick={() => onUpdate(row.original)}
                        >
                            <Pencil />
                            Update
                        </DropdownMenuItem>
                    </Can>
                    <Can permission="platform_role:delete">
                        <DropdownMenuItem
                            variant="destructive"
                            disabled={row.original.system}
                            onClick={() => onDelete(row.original)}
                        >
                            <Trash2 />
                            Delete
                        </DropdownMenuItem>
                    </Can>
                </DropdownMenuContent>
            </DropdownMenu>
        ),
        meta: { className: stickyActionsClassName },
    }),
    ])
}

export const permissionColumns = permissionColumnHelper.columns([
    permissionColumnHelper.accessor("permission", {
        header: "Permission",
        cell: ({ row }) => (
            <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
                {row.original.permission}
            </code>
        ),
    }),
    permissionColumnHelper.accessor("resource", {
        header: "Resource",
    }),
    permissionColumnHelper.accessor("action", {
        header: "Action",
    }),
    permissionColumnHelper.accessor("description", {
        header: "Description",
        cell: ({ row }) => (
            <span className="text-muted-foreground">
                {row.original.description ?? "—"}
            </span>
        ),
    }),
])
