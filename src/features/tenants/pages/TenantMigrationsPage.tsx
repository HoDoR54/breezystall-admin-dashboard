import { useMemo } from "react"

import { ErrorState } from "@/components/ErrorState"
import { PageBreadcrumb } from "@/components/PageBreadcrumb"
import { DataTable } from "@/components/data-table"

import { createMigrationCatalogColumns } from "../columns"
import { useMigrationCatalog } from "../hooks"

export default function TenantMigrationsPage() {
  const catalogQuery = useMigrationCatalog()

  const columns = useMemo(() => createMigrationCatalogColumns(), [])

  return (
    <div className="flex flex-col gap-4">
      <PageBreadcrumb />

      {catalogQuery.isError ? (
        <ErrorState
          error={catalogQuery.error}
          fallback="Failed to load migrations."
        />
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
