import type { ReactNode } from "react"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ApiError } from "@/lib/types"

import type { Tenant, TenantMigration } from "../api"
import { useTenantMigrations } from "../hooks"
import {
  migrationEntryTag,
  migrationStateTag,
  tenantStatusTag,
} from "../status"

const dateTimeFormatter = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeStyle: "short",
})

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm">{children}</span>
    </div>
  )
}

export function TenantDetailDialog({
  tenant,
  onClose,
}: {
  tenant: Tenant | null
  onClose: () => void
}) {
  const migrationsQuery = useTenantMigrations(tenant?.id)
  const migrations = migrationsQuery.data ?? []

  return (
    <Dialog
      open={tenant !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent className="sm:max-w-3xl">
        {tenant && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {tenant.name}
                {tenantStatusTag(tenant.status)}
              </DialogTitle>
            </DialogHeader>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <Field label="Shop link">{tenant.slug}</Field>
              <Field label="Database">
                <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
                  {tenant.databaseName}
                </code>
              </Field>
              <Field label="Contact email">{tenant.contactEmail}</Field>
              <Field label="Contact phone">
                {tenant.contactPhone ?? "—"}
              </Field>
              <Field label="Created">
                {dateTimeFormatter.format(new Date(tenant.createdAt))}
              </Field>
              <Field label="Updated">
                {dateTimeFormatter.format(new Date(tenant.updatedAt))}
              </Field>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-medium">Migrations</h3>
                {migrationStateTag(tenant.migration.state)}
                <span className="text-xs text-muted-foreground">
                  {tenant.migration.appliedCount}/
                  {tenant.migration.totalCount} applied
                  {tenant.migration.behindBy > 0 &&
                    ` · ${tenant.migration.behindBy} pending`}
                </span>
              </div>

              {migrationsQuery.isPending ? (
                <div className="flex flex-col gap-2">
                  <Skeleton className="h-8 w-full" />
                  <Skeleton className="h-8 w-full" />
                  <Skeleton className="h-8 w-full" />
                </div>
              ) : migrationsQuery.isError ? (
                <p role="alert" className="text-sm text-destructive">
                  {migrationsQuery.error instanceof ApiError
                    ? migrationsQuery.error.message
                    : "Failed to load migrations."}
                </p>
              ) : migrations.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No migrations found for this shop's database.
                </p>
              ) : (
                <div className="max-h-64 overflow-auto rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Version</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>State</TableHead>
                        <TableHead>Installed</TableHead>
                        <TableHead className="text-right">Time</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {migrations.map((migration: TenantMigration, index) => (
                        <TableRow key={migration.version ?? index}>
                          <TableCell className="font-mono text-xs">
                            {migration.version
                              ? `V${migration.version}`
                              : "—"}
                          </TableCell>
                          <TableCell>{migration.description}</TableCell>
                          <TableCell>
                            {migrationEntryTag(migration.state)}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {migration.installedOn
                              ? dateTimeFormatter.format(
                                  new Date(migration.installedOn)
                                )
                              : "—"}
                          </TableCell>
                          <TableCell className="text-right text-muted-foreground">
                            {migration.executionTime != null
                              ? `${migration.executionTime} ms`
                              : "—"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
