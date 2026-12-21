import { Plus, Search } from "lucide-react"
import { useCallback, useMemo, useState } from "react"
import { Link, useNavigate } from "react-router-dom"

import { ConfirmDialog } from "@/components/ConfirmDialog"
import { DataTable } from "@/components/data-table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Can } from "@/features/auth/hooks"
import { ApiError } from "@/lib/types"
import { toastApiError, toastSuccess } from "@/lib/toast"

import type { Tenant } from "../api"
import { TenantDetailDialog } from "../components/TenantDetailDialog"
import { createTenantColumns, type TenantAction } from "../columns"
import {
  useMigrateTenant,
  useSuspendTenant,
  useTenants,
  useUnsuspendTenant,
} from "../hooks"

type StatusFilter = "all" | Tenant["status"]

const ACTION_COPY = {
  suspend: {
    title: "Suspend tenant",
    confirmLabel: "Suspend tenant",
    success: "Tenant suspended",
    fallback: "Failed to suspend tenant.",
    description:
      "Tenant users will be unable to sign in until the tenant is reactivated.",
  },
  unsuspend: {
    title: "Reactivate tenant",
    confirmLabel: "Reactivate tenant",
    success: "Tenant reactivated",
    fallback: "Failed to reactivate tenant.",
    description: "Tenant users will be able to sign in again.",
  },
  migrate: {
    title: "Migrate tenant database",
    confirmLabel: "Run migrations",
    success: "Tenant migrations completed",
    fallback: "Failed to migrate tenant database.",
    description:
      "Run pending tenant database migrations. This is safe to repeat.",
  },
} as const

export default function TenantsPage() {
  const navigate = useNavigate()
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(20)
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState<StatusFilter>("all")
  const [actionTarget, setActionTarget] = useState<{
    tenant: Tenant
    action: TenantAction
  } | null>(null)
  const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null)

  const tenantsQuery = useTenants({ page, size })
  const suspendTenant = useSuspendTenant()
  const unsuspendTenant = useUnsuspendTenant()
  const migrateTenant = useMigrateTenant()

  const handleAction = useCallback(
    (tenant: Tenant, action: TenantAction) => {
      setActionTarget({ tenant, action })
    },
    []
  )

  const columns = useMemo(
    () =>
      createTenantColumns({
        onView: (tenant) => navigate(`/tenants/${tenant.id}`),
        onUpdate: (tenant) => navigate(`/tenants/${tenant.id}/edit`),
        onAction: handleAction,
      }),
    [navigate, handleAction]
  )

  const tenants = useMemo(() => tenantsQuery.data?.data ?? [], [tenantsQuery.data])
  const pageMeta = tenantsQuery.data?.pageMetadata

  const filteredTenants = useMemo(() => {
    const query = search.trim().toLowerCase()
    return tenants.filter((tenant) => {
      if (
        query &&
        !`${tenant.name} ${tenant.slug} ${tenant.contactEmail} ${tenant.databaseName}`
          .toLowerCase()
          .includes(query)
      ) {
        return false
      }
      if (status !== "all" && tenant.status !== status) return false
      return true
    })
  }, [tenants, search, status])

  const hasFilters = search.trim() !== "" || status !== "all"
  const actionCopy = actionTarget ? ACTION_COPY[actionTarget.action] : null
  const isActionPending =
    suspendTenant.isPending || unsuspendTenant.isPending || migrateTenant.isPending

  const handleConfirm = async () => {
    if (!actionTarget || !actionCopy) return

    try {
      if (actionTarget.action === "suspend") {
        await suspendTenant.mutateAsync(actionTarget.tenant.id)
      } else if (actionTarget.action === "unsuspend") {
        await unsuspendTenant.mutateAsync(actionTarget.tenant.id)
      } else {
        await migrateTenant.mutateAsync(actionTarget.tenant.id)
      }
      toastSuccess(actionCopy.success)
    } catch (error) {
      toastApiError(error, actionCopy.fallback)
      throw error
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">Tenants</h1>
          <p className="text-sm text-muted-foreground">
            Organization workspaces and their databases
          </p>
        </div>
        <Can permission="tenant:create">
          <Button render={<Link to="/tenants/new" />}>
            <Plus />
            New tenant
          </Button>
        </Can>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full max-w-xs">
          <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(0)
            }}
            placeholder="Search name, slug, email, or database…"
            className="pl-8"
          />
        </div>

        <Select
          value={status}
          onValueChange={(value) => {
            setStatus(value as StatusFilter)
            setPage(0)
          }}
        >
          <SelectTrigger className="w-40">
            <SelectValue>
              {(value: StatusFilter) =>
                value === "all"
                  ? "All statuses"
                  : value === "ACTIVE"
                    ? "Active"
                    : value === "SUSPENDED"
                      ? "Suspended"
                      : "Inactive"
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="ACTIVE">Active</SelectItem>
            <SelectItem value="SUSPENDED">Suspended</SelectItem>
            <SelectItem value="INACTIVE">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {tenantsQuery.isError ? (
        <p role="alert" className="text-sm text-destructive">
          {tenantsQuery.error instanceof ApiError
            ? tenantsQuery.error.message
            : "Failed to load tenants."}
        </p>
      ) : (
        <DataTable
          columns={columns}
          data={filteredTenants}
          isLoading={tenantsQuery.isPending}
          getRowId={(tenant) => tenant.id}
          onRowClick={setSelectedTenant}
          emptyMessage={
            hasFilters
              ? "No tenants match the current filters."
              : "No tenants found."
          }
          pagination={
            pageMeta
              ? {
                  pageMeta,
                  onPageChange: setPage,
                  onPageSizeChange: (nextSize) => {
                    setSize(nextSize)
                    setPage(0)
                  },
                }
              : undefined
          }
        />
      )}

      <TenantDetailDialog
        tenant={selectedTenant}
        onClose={() => setSelectedTenant(null)}
      />

      <ConfirmDialog
        open={actionTarget !== null}
        onOpenChange={(open) => {
          if (!open) setActionTarget(null)
        }}
        title={actionCopy?.title ?? "Tenant action"}
        description={actionCopy?.description}
        confirmLabel={actionCopy?.confirmLabel ?? "Confirm"}
        variant={actionTarget?.action === "suspend" ? "destructive" : "default"}
        loading={isActionPending}
        onConfirm={handleConfirm}
      >
        {actionTarget && (
          <div className="flex flex-col gap-3 text-sm">
            <div className="flex flex-col gap-1">
              <span className="text-muted-foreground">Tenant</span>
              <span className="font-medium">{actionTarget.tenant.name}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-muted-foreground">Slug</span>
              <span className="font-medium">{actionTarget.tenant.slug}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-muted-foreground">Database</span>
              <span className="font-medium">
                {actionTarget.tenant.databaseName}
              </span>
            </div>
          </div>
        )}
      </ConfirmDialog>
    </div>
  )
}
