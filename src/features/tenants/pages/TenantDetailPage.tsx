import { Pencil } from "lucide-react"
import type { ReactNode } from "react"
import { Link, useParams } from "react-router-dom"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Can } from "@/features/auth/hooks"
import { ApiError } from "@/lib/types"

import type { TenantMigrationState, TenantStatus } from "../api"
import { useTenant } from "../hooks"

const dateTimeFormatter = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeStyle: "short",
})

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

function migrationBadge(state: TenantMigrationState) {
  switch (state) {
    case "UP_TO_DATE":
      return (
        <Badge className="border-success/30 bg-success/10 text-success">
          Up to date
        </Badge>
      )
    case "PENDING_MIGRATIONS":
      return (
        <Badge className="border-warning/30 bg-warning/10 text-warning">
          Pending migrations
        </Badge>
      )
    case "FAILED":
      return <Badge variant="destructive">Failed</Badge>
    default:
      return <Badge variant="outline">Unavailable</Badge>
  }
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm">{children}</span>
    </div>
  )
}

export default function TenantDetailPage() {
  const { id } = useParams<{ id: string }>()
  const tenantQuery = useTenant(id)
  const tenant = tenantQuery.data

  return (
    <div className="flex max-w-2xl flex-col gap-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">
            {tenant?.name ?? "Tenant"}
          </h1>
          <p className="text-sm text-muted-foreground">{tenant?.slug}</p>
        </div>
        {tenant && (
          <Can permission="tenant:update">
            <Button
              variant="outline"
              size="sm"
              render={<Link to={`/tenants/${tenant.id}/edit`} />}
            >
              <Pencil />
              Edit
            </Button>
          </Can>
        )}
      </div>

      {tenantQuery.isPending ? (
        <Skeleton className="h-48 w-full" />
      ) : tenantQuery.isError ? (
        <p role="alert" className="text-sm text-destructive">
          {tenantQuery.error instanceof ApiError
            ? tenantQuery.error.message
            : "Failed to load tenant."}
        </p>
      ) : tenant ? (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <Field label="Status">{statusBadge(tenant.status)}</Field>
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
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Migrations</CardTitle>
              <CardDescription>
                Tenant database schema migration state
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <Field label="State">
                {migrationBadge(tenant.migration.state)}
              </Field>
              <Field label="Behind by">{tenant.migration.behindBy}</Field>
              <Field label="Last migration">
                {tenant.migration.lastMigrationId
                  ? `V${tenant.migration.lastMigrationId} — ${tenant.migration.lastMigration ?? ""}`
                  : "—"}
              </Field>
              <Field label="Applied">
                {tenant.migration.appliedCount}/{tenant.migration.totalCount}
              </Field>
              <Field label="Last migrated at">
                {tenant.migration.lastMigratedAt
                  ? dateTimeFormatter.format(
                      new Date(tenant.migration.lastMigratedAt)
                    )
                  : "—"}
              </Field>
            </CardContent>
          </Card>
        </>
      ) : null}
    </div>
  )
}
