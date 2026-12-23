import { createColumnHelper } from "@tanstack/react-table"
import { Pencil, Trash2 } from "lucide-react"

import type { DataTableFeatures } from "@/components/data-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip"

import type { PlatformPermission, PlatformRole } from "./api"
import { Can } from "@/features/auth/hooks"

const roleColumnHelper =
    createColumnHelper<DataTableFeatures, PlatformRole>()
const permissionColumnHelper =
    createColumnHelper<DataTableFeatures, PlatformPermission>()

const stickyActionsClassName =
    "sticky right-0 w-px whitespace-nowrap border-l bg-background text-right group-hover/row:bg-muted/50"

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
        enableSorting: false,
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
        header: "Actions",
        cell: ({ row }) => (
            <div className="flex items-center justify-end">
                <Can
                    permission={[
                        "platform_role:update",
                        "platform_role:manage_permissions",
                    ]}
                >
                    <Tooltip>
                        <TooltipTrigger
                            render={
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label="Edit role"
                                    disabled={row.original.system}
                                    onClick={() => onUpdate(row.original)}
                                />
                            }
                        >
                            <Pencil className="size-4" />
                        </TooltipTrigger>
                        <TooltipContent>Edit</TooltipContent>
                    </Tooltip>
                </Can>
                <Can permission="platform_role:delete">
                    <Tooltip>
                        <TooltipTrigger
                            render={
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label="Delete role"
                                    disabled={row.original.system}
                                    className="text-destructive hover:bg-destructive/10"
                                    onClick={() => onDelete(row.original)}
                                />
                            }
                        >
                            <Trash2 className="size-4" />
                        </TooltipTrigger>
                        <TooltipContent>Delete</TooltipContent>
                    </Tooltip>
                </Can>
            </div>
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
        enableSorting: false,
    }),
    permissionColumnHelper.accessor("action", {
        header: "Action",
        enableSorting: false,
    }),
    permissionColumnHelper.accessor("description", {
        header: "Description",
        enableSorting: false,
        cell: ({ row }) => (
            <span className="text-muted-foreground">
                {row.original.description ?? "—"}
            </span>
        ),
    }),
])
