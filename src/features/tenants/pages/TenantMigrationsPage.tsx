import { useMemo, useState } from "react"

import { DataTable } from "@/components/data-table"
import { Button } from "@/components/ui/button"
import { ApiError } from "@/lib/types"

import type { TenantMigrationCatalogEntry } from "../api"
import { createMigrationCatalogColumns } from "../columns"
import { useMigrationCatalog } from "../hooks"

type SortOrder = "asc" | "desc"

function compareVersions(a: string | null, b: string | null): number {
  if (a === null && b === null) return 0
  if (a === null) return 1
  if (b === null) return -1
  const aParts = a.split(".").map(Number)
  const bParts = b.split(".").map(Number)
  for (let i = 0; i < Math.max(aParts.length, bParts.length); i++) {
    const diff = (aParts[i] ?? 0) - (bParts[i] ?? 0)
    if (diff !== 0) return diff
  }
  return 0
}

export default function TenantMigrationsPage() {
  const catalogQuery = useMigrationCatalog()
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc")

  const columns = useMemo(() => createMigrationCatalogColumns(), [])

  const migrations = useMemo(() => {
    const entries = [...(catalogQuery.data ?? [])]
    entries.sort((a: TenantMigrationCatalogEntry, b: TenantMigrationCatalogEntry) => {
      const diff = compareVersions(a.version, b.version)
      if (a.version === null || b.version === null) return diff
      return sortOrder === "asc" ? diff : -diff
    })
    return entries
  }, [catalogQuery.data, sortOrder])

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-medium tracking-tight">Migrations</h1>
        <p className="text-sm text-muted-foreground">
          Tenant database schema migrations
        </p>
      </div>

      <div className="flex items-center gap-1 rounded-lg border p-0.5 w-fit">
        {(["asc", "desc"] as const).map((order) => (
          <Button
            key={order}
            variant={sortOrder === order ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setSortOrder(order)}
          >
            {order === "asc" ? "Version ↑" : "Version ↓"}
          </Button>
        ))}
      </div>

      {catalogQuery.isError ? (
        <p role="alert" className="text-sm text-destructive">
          {catalogQuery.error instanceof ApiError
            ? catalogQuery.error.message
            : "Failed to load migrations."}
        </p>
      ) : (
        <DataTable
          columns={columns}
          data={migrations}
          isLoading={catalogQuery.isPending}
          getRowId={(migration) => migration.script ?? migration.description ?? ""}
          emptyMessage="No migrations found."
        />
      )}
    </div>
  )
}
