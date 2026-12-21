import { Plus, Search } from "lucide-react"
import { useMemo, useState } from "react"

import { Can } from "@/features/auth/hooks"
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
import { ApiError } from "@/lib/types"
import { toastApiError, toastSuccess } from "@/lib/toast"

import type { BillingFeature } from "../api"
import { createFeatureColumns } from "../columns"
import { FeatureFormDialog } from "../components/FeatureFormDialog"
import { useDeleteFeature, useFeatures } from "../hooks"

type StatusFilter = "all" | "active" | "inactive"

export default function FeaturesPage() {
    const [page, setPage] = useState(0)
    const [size, setSize] = useState(20)
    const [search, setSearch] = useState("")
    const [status, setStatus] = useState<StatusFilter>("all")
    const [formTarget, setFormTarget] = useState<
        { mode: "create" } | { mode: "edit"; feature: BillingFeature } | null
    >(null)
    const [deleteTarget, setDeleteTarget] = useState<BillingFeature | null>(
        null
    )

    const featuresQuery = useFeatures({ page, size })
    const deleteFeature = useDeleteFeature()

    const columns = useMemo(
        () =>
            createFeatureColumns({
                onEdit: (feature) =>
                    setFormTarget({ mode: "edit", feature }),
                onDelete: setDeleteTarget,
            }),
        []
    )

    const features = useMemo(
        () => featuresQuery.data?.data ?? [],
        [featuresQuery.data]
    )
    const pageMeta = featuresQuery.data?.pageMetadata

    const filteredFeatures = useMemo(() => {
        const query = search.trim().toLowerCase()
        return features.filter((feature) => {
            if (
                query &&
                !`${feature.code} ${feature.name} ${feature.category ?? ""} ${feature.description ?? ""}`
                    .toLowerCase()
                    .includes(query)
            ) {
                return false
            }
            if (status === "active" && !feature.active) return false
            if (status === "inactive" && feature.active) return false
            return true
        })
    }, [features, search, status])

    const hasFilters = search.trim() !== "" || status !== "all"

    return (
        <div className="flex flex-col gap-4">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-medium tracking-tight">
                        Features
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        The feature catalog that subscription plans grant to
                        tenants
                    </p>
                </div>
                <Can permission="feature:create">
                    <Button onClick={() => setFormTarget({ mode: "create" })}>
                        <Plus />
                        New feature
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
                        placeholder="Search code, name, or category…"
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
                    <SelectTrigger className="w-36">
                        <SelectValue>
                            {(value: StatusFilter) =>
                                value === "all"
                                    ? "All statuses"
                                    : value === "active"
                                      ? "Active"
                                      : "Inactive"
                            }
                        </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All statuses</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {featuresQuery.isError ? (
                <p role="alert" className="text-sm text-destructive">
                    {featuresQuery.error instanceof ApiError
                        ? featuresQuery.error.message
                        : "Failed to load features."}
                </p>
            ) : (
                <DataTable
                    columns={columns}
                    data={filteredFeatures}
                    isLoading={featuresQuery.isPending}
                    getRowId={(feature) => feature.id}
                    emptyMessage={
                        hasFilters
                            ? "No features match the current filters."
                            : "No features found."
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

            <FeatureFormDialog
                feature={
                    formTarget?.mode === "edit" ? formTarget.feature : null
                }
                open={formTarget !== null}
                onOpenChange={(open) => {
                    if (!open) setFormTarget(null)
                }}
            />

            <ConfirmDialog
                open={deleteTarget !== null}
                onOpenChange={(open) => {
                    if (!open) setDeleteTarget(null)
                }}
                title="Delete feature"
                description="This action cannot be undone. Features assigned to plans cannot be deleted."
                confirmLabel="Delete feature"
                variant="destructive"
                onConfirm={async () => {
                    if (!deleteTarget) return
                    try {
                        await deleteFeature.mutateAsync(deleteTarget.id)
                        toastSuccess("Feature deleted")
                    } catch (error) {
                        toastApiError(error, "Failed to delete feature.")
                        throw error
                    }
                }}
            >
                {deleteTarget && (
                    <div className="flex flex-col gap-3 text-sm">
                        <div className="flex flex-col gap-1">
                            <span className="text-muted-foreground">
                                Code
                            </span>
                            <code className="w-fit rounded bg-muted px-1.5 py-0.5 text-xs">
                                {deleteTarget.code}
                            </code>
                        </div>
                        <div className="flex flex-col gap-1">
                            <span className="text-muted-foreground">
                                Name
                            </span>
                            <span className="font-medium">
                                {deleteTarget.name}
                            </span>
                        </div>
                    </div>
                )}
            </ConfirmDialog>
        </div>
    )
}
