import { createColumnHelper } from "@tanstack/react-table"
import {
  CirclePause,
  CirclePlay,
  Eye,
  MoreVertical,
  Pencil,
  RefreshCw,
} from "lucide-react"

import type { DataTableFeatures } from "@/components/data-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

import { Can } from "@/features/auth/hooks"

import type {
  Tenant,
  TenantMigrationCatalogEntry,
  TenantStatus,
} from "./api"

const columnHelper = createColumnHelper<DataTableFeatures, Tenant>()

const catalogColumnHelper =
  createColumnHelper<DataTableFeatures, TenantMigrationCatalogEntry>()

const dateFormatter = new Intl.DateTimeFormat("en", { dateStyle: "medium" })

const stickyActionsClassName =
  "sticky right-0 w-px whitespace-nowrap border-l bg-background group-hover/row:bg-muted/50"

export type TenantAction = "suspend" | "unsuspend" | "migrate"

interface TenantColumnActions {
  onView: (tenant: Tenant) => void
  onUpdate: (tenant: Tenant) => void
  onAction: (tenant: Tenant, action: TenantAction) => void
}

function statusBadge(status: TenantStatus) {
  if (status === "ACTIVE") {
    return (
      <Badge className="border-success/30 bg-success/10 text-success">
        Active
      </Badge>
    )
  }
  if (status === "SUSPENDED") {
    return <Badge variant="destructive">Suspended</Badge>
  }
  return <Badge variant="outline">Inactive</Badge>
}

export function createTenantColumns({
  onView,
  onUpdate,
  onAction,
}: TenantColumnActions) {
  return columnHelper.columns([
    columnHelper.accessor("name", {
      header: "Name",
      cell: ({ row }) => (
        <span className="font-medium">{row.original.name}</span>
      ),
    }),
    columnHelper.accessor("status", {
      header: "Status",
      cell: ({ row }) => statusBadge(row.original.status),
    }),
    columnHelper.accessor("createdAt", {
      header: "Created",
      cell: ({ row }) =>
        dateFormatter.format(new Date(row.original.createdAt)),
    }),
    columnHelper.display({
      id: "actions",
      header: () => null,
      cell: ({ row }) => (
        <div
          className="flex items-center justify-end"
          onClick={(event) => event.stopPropagation()}
        >
          <Can permission="tenant:read">
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="View tenant"
                    onClick={() => onView(row.original)}
                  />
                }
              >
                <Eye className="size-4" />
              </TooltipTrigger>
              <TooltipContent>View</TooltipContent>
            </Tooltip>
          </Can>
          <Can permission="tenant:update">
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Edit tenant"
                    onClick={() => onUpdate(row.original)}
                  />
                }
              >
                <Pencil className="size-4" />
              </TooltipTrigger>
              <TooltipContent>Edit</TooltipContent>
            </Tooltip>
          </Can>
          <Tooltip>
            <TooltipTrigger render={<span className="inline-flex" />}>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button variant="ghost" size="icon" aria-label="Tenant actions" />
                  }
                >
                  <MoreVertical className="size-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <Can permission="tenant:suspend">
                    {row.original.status === "SUSPENDED" ? (
                      <DropdownMenuItem
                        onClick={() => onAction(row.original, "unsuspend")}
                      >
                        <CirclePlay />
                        Reactivate
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem
                        onClick={() => onAction(row.original, "suspend")}
                      >
                        <CirclePause />
                        Suspend
                      </DropdownMenuItem>
                    )}
                  </Can>
                  <Can permission="tenant:migrate">
                    <DropdownMenuItem onClick={() => onAction(row.original, "migrate")}>
                      <RefreshCw />
                      Migrate database
                    </DropdownMenuItem>
                  </Can>
                </DropdownMenuContent>
              </DropdownMenu>
            </TooltipTrigger>
            <TooltipContent>More</TooltipContent>
          </Tooltip>
        </div>
      ),
      meta: { className: stickyActionsClassName },
    }),
  ])
}

export function createMigrationCatalogColumns() {
  return catalogColumnHelper.columns([
    catalogColumnHelper.accessor("version", {
      header: "Version",
      cell: ({ row }) =>
        row.original.version ? (
          <span className="font-mono text-xs">
            V{row.original.version}
          </span>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    }),
    catalogColumnHelper.accessor("description", {
      header: "Description",
      cell: ({ row }) => row.original.description ?? "—",
    }),
    catalogColumnHelper.accessor("type", {
      header: "Type",
      cell: ({ row }) => (
        <Badge variant="outline">{row.original.type ?? "—"}</Badge>
      ),
    }),
    catalogColumnHelper.accessor("script", {
      header: "Script",
      cell: ({ row }) =>
        row.original.script ? (
          <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
            {row.original.script}
          </code>
        ) : (
          "—"
        ),
    }),
  ])
}
