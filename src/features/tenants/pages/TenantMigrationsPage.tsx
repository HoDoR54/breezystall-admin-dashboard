import { useMemo } from "react"

import { PageBreadcrumb } from "@/components/PageBreadcrumb"
import { DataTable } from "@/components/data-table"
import { ApiError } from "@/lib/types"

import { createMigrationCatalogColumns } from "../columns"
import { useMigrationCatalog } from "../hooks"

export default function TenantMigrationsPage() {
  const catalogQuery = useMigrationCatalog()

  const columns = useMemo(() => createMigrationCatalogColumns(), [])

  return (
    <div className="flex flex-col gap-4">
      <PageBreadcrumb />

      {catalogQuery.isError ? (
        <p role="alert" className="text-sm text-destructive">
          {catalogQuery.error instanceof ApiError
            ? catalogQuery.error.message
            : "Failed to load migrations."}
        </p>
      ) : (
        <DataTable
          columns={columns}
          data={catalogQuery.data ?? []}
          isLoading={catalogQuery.isPending}
          getRowId={(migration) => migration.script ?? migration.description ?? ""}
          emptyMessage="No migrations found."
        />
      )}
    </div>
  )
}
