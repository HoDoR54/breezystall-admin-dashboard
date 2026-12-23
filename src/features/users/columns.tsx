import { createColumnHelper } from "@tanstack/react-table";
import { Pencil, Trash2 } from "lucide-react";

import type { DataTableFeatures } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { Can } from "@/features/auth/hooks";

import type { PlatformUser } from "./api";

const columnHelper = createColumnHelper<DataTableFeatures, PlatformUser>();

const dateFormatter = new Intl.DateTimeFormat("en", { dateStyle: "medium" });

const stickyActionsClassName =
  "sticky right-0 w-px whitespace-nowrap border-l bg-background text-right group-hover/row:bg-muted/50";

interface UserColumnActions {
  onUpdate: (user: PlatformUser) => void;
  onDelete: (user: PlatformUser) => void;
}

export function createUserColumns({ onUpdate, onDelete }: UserColumnActions) {
  return columnHelper.columns([
    columnHelper.accessor((row) => `${row.firstName} ${row.lastName}`, {
      id: "name",
      header: "Name",
      cell: ({ row }) => (
        <span className="font-medium">
          {row.original.firstName} {row.original.lastName}
        </span>
      ),
    }),
    columnHelper.accessor("email", {
      header: "Email",
    }),
    columnHelper.accessor((row) => row.role.name, {
      id: "role",
      header: "Role",
      cell: ({ row }) => row.original.role.name,
    }),
    columnHelper.accessor("emailVerified", {
      header: "Verification",
      cell: ({ row }) =>
        row.original.emailVerified ? (
          <Badge className="border-success/30 bg-success/10 text-success">
            Verified
          </Badge>
        ) : (
          <Badge variant="outline">Unverified</Badge>
        ),
    }),
    columnHelper.accessor("createdAt", {
      header: "Joined",
      cell: ({ row }) => dateFormatter.format(new Date(row.original.createdAt)),
    }),
    columnHelper.display({
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex items-center justify-end">
          <Can permission="platform_user:update">
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Edit user"
                    onClick={() => onUpdate(row.original)}
                  />
                }
              >
                <Pencil className="size-4" />
              </TooltipTrigger>
              <TooltipContent>Edit</TooltipContent>
            </Tooltip>
          </Can>
          <Can permission="platform_user:delete">
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Delete user"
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
  ]);
}
