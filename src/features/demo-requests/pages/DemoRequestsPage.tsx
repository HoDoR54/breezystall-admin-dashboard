import { Copy, Search } from "lucide-react"
import { useCallback, useMemo, useState } from "react"

import { ConfirmDialog } from "@/components/ConfirmDialog"
import { DataTable } from "@/components/data-table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ErrorState } from "@/components/ErrorState"
import { PageBreadcrumb } from "@/components/PageBreadcrumb"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toastApiError, toastError, toastSuccess } from "@/lib/toast"

import type { DemoRequest, DemoRequestApproval, DemoRequestStatus } from "../api"
import { createDemoRequestColumns, type DemoRequestAction } from "../columns"
import {
  useApproveDemoRequest,
  useDemoRequests,
  useRejectDemoRequest,
} from "../hooks"

type StatusFilter = "all" | DemoRequestStatus

const ACTION_COPY = {
  approve: {
    title: "Approve demo request",
    description:
      "This creates a tenant workspace and owner account, then emails the sign-in credentials to the requester.",
    confirmLabel: "Approve & provision",
    success: "Demo request approved — workspace provisioned",
    fallback: "Failed to approve demo request.",
  },
  reject: {
    title: "Reject demo request",
    description:
      "The requester will be emailed that their demo request was declined.",
    confirmLabel: "Reject request",
    success: "Demo request rejected",
    fallback: "Failed to reject demo request.",
  },
} as const

const STATUS_LABELS: Record<StatusFilter, string> = {
  all: "All statuses",
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
}

export default function DemoRequestsPage() {
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(20)
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState<StatusFilter>("all")
  const [actionTarget, setActionTarget] = useState<{
    demoRequest: DemoRequest
    action: DemoRequestAction
  } | null>(null)
  const [approval, setApproval] = useState<DemoRequestApproval | null>(null)

  const demoRequestsQuery = useDemoRequests({ page, size })
  const approveDemoRequest = useApproveDemoRequest()
  const rejectDemoRequest = useRejectDemoRequest()

  const handleAction = useCallback(
    (demoRequest: DemoRequest, action: DemoRequestAction) => {
      setActionTarget({ demoRequest, action })
    },
    []
  )

  const columns = useMemo(
    () => createDemoRequestColumns({ onAction: handleAction }),
    [handleAction]
  )

  const demoRequests = useMemo(
    () => demoRequestsQuery.data?.data ?? [],
    [demoRequestsQuery.data]
  )
  const pageMeta = demoRequestsQuery.data?.pageMetadata

  const filteredRequests = useMemo(() => {
    const query = search.trim().toLowerCase()
    return demoRequests.filter((request) => {
      if (
        query &&
        !`${request.name} ${request.shopName} ${request.email} ${request.phone}`
          .toLowerCase()
          .includes(query)
      ) {
        return false
      }
      if (status !== "all" && request.status !== status) return false
      return true
    })
  }, [demoRequests, search, status])

  const hasFilters = search.trim() !== "" || status !== "all"
  const actionCopy = actionTarget ? ACTION_COPY[actionTarget.action] : null
  const isActionPending =
    approveDemoRequest.isPending || rejectDemoRequest.isPending

  const handleConfirm = async () => {
    if (!actionTarget || !actionCopy) return

    try {
      if (actionTarget.action === "approve") {
        const result = await approveDemoRequest.mutateAsync(
          actionTarget.demoRequest.id
        )
        setApproval(result)
      } else {
        await rejectDemoRequest.mutateAsync(actionTarget.demoRequest.id)
      }
      toastSuccess(actionCopy.success)
    } catch (error) {
      toastApiError(error, actionCopy.fallback)
      throw error
    }
  }

  const copyToClipboard = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      toastSuccess("Copied to clipboard")
    } catch {
      toastError("Unable to copy to clipboard")
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <PageBreadcrumb />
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
            placeholder="Search name, shop, email, or phone…"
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
            <SelectValue>{(value: StatusFilter) => STATUS_LABELS[value]}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="PENDING">Pending</SelectItem>
            <SelectItem value="APPROVED">Approved</SelectItem>
            <SelectItem value="REJECTED">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {demoRequestsQuery.isError ? (
        <ErrorState
          error={demoRequestsQuery.error}
          fallback="Failed to load demo requests."
        />
      ) : (
        <DataTable
          columns={columns}
          data={filteredRequests}
          isLoading={demoRequestsQuery.isPending}
          getRowId={(demoRequest) => demoRequest.id}
          emptyMessage={
            hasFilters
              ? "No demo requests match the current filters."
              : "No demo requests yet."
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

      <ConfirmDialog
        open={actionTarget !== null}
        onOpenChange={(open) => {
          if (!open) setActionTarget(null)
        }}
        title={actionCopy?.title ?? ""}
        confirmLabel={actionCopy?.confirmLabel}
        variant={actionTarget?.action === "reject" ? "destructive" : "default"}
        loading={isActionPending}
        onConfirm={handleConfirm}
      >
        {actionTarget && (
          <div className="flex flex-col gap-2 text-sm text-muted-foreground">
            <p>
              <span className="font-medium text-foreground">
                {actionTarget.demoRequest.name}
              </span>{" "}
              · {actionTarget.demoRequest.shopName} ·{" "}
              {actionTarget.demoRequest.email}
            </p>
            {actionCopy?.description}
          </div>
        )}
      </ConfirmDialog>

      <Dialog
        open={approval !== null}
        onOpenChange={(open) => {
          if (!open) setApproval(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              Workspace provisioned
              <Badge className="border-success/30 bg-success/10 text-success">
                Approved
              </Badge>
            </DialogTitle>
            <DialogDescription>
              {approval?.request.shopName} is ready. Credentials were also
              emailed to {approval?.request.email}.
            </DialogDescription>
          </DialogHeader>

          {approval && (
            <div className="flex flex-col gap-3 rounded-lg border p-4">
              <div>
                <p className="text-sm text-muted-foreground">Workspace slug</p>
                <div className="mt-1 flex items-center justify-between gap-3">
                  <code className="rounded bg-muted px-2 py-1 text-sm">
                    {approval.tenantSlug}
                  </code>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(approval.tenantSlug)}
                  >
                    <Copy />
                    Copy
                  </Button>
                </div>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">
                  Temporary password
                </p>
                <div className="mt-1 flex items-center justify-between gap-3">
                  <code className="rounded bg-muted px-2 py-1 text-sm">
                    {approval.temporaryPassword}
                  </code>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      copyToClipboard(approval.temporaryPassword)
                    }
                  >
                    <Copy />
                    Copy
                  </Button>
                </div>
              </div>

              <p className="text-sm text-muted-foreground">
                This password is shown once and cannot be retrieved later.
              </p>
            </div>
          )}

          <DialogFooter>
            <Button onClick={() => setApproval(null)}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
