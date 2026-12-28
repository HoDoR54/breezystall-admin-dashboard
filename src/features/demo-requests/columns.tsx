import { createColumnHelper } from "@tanstack/react-table"
import { Check, MoreVertical, X } from "lucide-react"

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

import type { DemoRequest, DemoRequestStatus } from "./api"

const columnHelper = createColumnHelper<DataTableFeatures, DemoRequest>()

const dateFormatter = new Intl.DateTimeFormat("en", { dateStyle: "medium" })

const stickyActionsClassName =
  "sticky right-0 w-px whitespace-nowrap border-l bg-background text-right group-hover/row:bg-muted/50"

export type DemoRequestAction = "approve" | "reject"

interface DemoRequestColumnActions {
  onAction: (demoRequest: DemoRequest, action: DemoRequestAction) => void
}

export function statusBadge(status: DemoRequestStatus) {
  if (status === "APPROVED") {
    return (
      <Badge className="border-success/30 bg-success/10 text-success">
        Approved
      </Badge>
    )
  }
  if (status === "REJECTED") {
    return <Badge variant="destructive">Rejected</Badge>
  }
  return <Badge variant="outline">Pending</Badge>
}

export function createDemoRequestColumns({
  onAction,
}: DemoRequestColumnActions) {
  return columnHelper.columns([
    columnHelper.accessor("name", {
      header: "Name",
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span className="font-medium">{row.original.name}</span>
          <span className="text-xs text-muted-foreground">
            {row.original.shopName}
          </span>
        </div>
      ),
    }),
    columnHelper.accessor("email", {
      id: "contact",
      header: "Contact",
      enableSorting: false,
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span>{row.original.phone}</span>
          <span className="text-xs text-muted-foreground">
            {row.original.email}
          </span>
        </div>
      ),
    }),
    columnHelper.accessor("message", {
      header: "Message",
      enableSorting: false,
      cell: ({ row }) =>
        row.original.message ? (
          <span
            className="block max-w-56 truncate text-sm text-muted-foreground"
            title={row.original.message}
          >
            {row.original.message}
          </span>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    }),
    columnHelper.accessor("status", {
      header: "Status",
      cell: ({ row }) => statusBadge(row.original.status),
    }),
    columnHelper.accessor("createdAt", {
      header: "Requested",
      cell: ({ row }) =>
        dateFormatter.format(new Date(row.original.createdAt)),
    }),
    columnHelper.display({
      id: "actions",
      header: "Actions",
      cell: ({ row }) =>
        row.original.status === "PENDING" ? (
          <div
            className="flex items-center justify-end"
            onClick={(event) => event.stopPropagation()}
          >
            <Tooltip>
              <TooltipTrigger render={<span className="inline-flex" />}>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Demo request actions"
                      />
                    }
                  >
                    <MoreVertical className="size-4" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-52">
                    <Can permission="demo_request:approve">
                      <DropdownMenuItem
                        onClick={() => onAction(row.original, "approve")}
                      >
                        <Check />
                        Approve &amp; create
                      </DropdownMenuItem>
                    </Can>
                    <Can permission="demo_request:reject">
                      <DropdownMenuItem
                        onClick={() => onAction(row.original, "reject")}
                      >
                        <X />
                        Reject
                      </DropdownMenuItem>
                    </Can>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TooltipTrigger>
              <TooltipContent>Review</TooltipContent>
            </Tooltip>
          </div>
        ) : (
          <div
            className="flex items-center justify-end"
            onClick={(event) => event.stopPropagation()}
          >
            {row.original.tenantSlug && (
              <span className="text-xs text-muted-foreground">
                {row.original.tenantSlug}
              </span>
            )}
          </div>
        ),
      meta: { className: stickyActionsClassName },
    }),
  ])
}
