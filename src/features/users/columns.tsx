import { createColumnHelper } from "@tanstack/react-table";
import { MoreVertical, Pencil, Trash2 } from "lucide-react";

import type { DataTableFeatures } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Can } from "@/features/auth/hooks";

import type { PlatformUser } from "./api";

const columnHelper = createColumnHelper<DataTableFeatures, PlatformUser>();

const dateFormatter = new Intl.DateTimeFormat("en", { dateStyle: "medium" });

const stickyActionsClassName =
  "sticky right-0 border-l bg-background group-hover/row:bg-muted/50";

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
      header: () => null,
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="ghost" size="icon" aria-label="User actions" />
            }
          >
            <MoreVertical className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <Can permission="platform_user:update">
              <DropdownMenuItem onClick={() => onUpdate(row.original)}>
                <Pencil />
                Update
              </DropdownMenuItem>
            </Can>
            <Can permission="platform_user:delete">
              <DropdownMenuItem
                variant="destructive"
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
  ]);
}
