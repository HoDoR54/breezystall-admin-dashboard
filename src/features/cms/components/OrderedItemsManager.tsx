import { Inbox, Pencil, Plus, Trash2 } from "lucide-react"
import { useMemo, useState, type ReactNode } from "react"

import { Can } from "@/features/auth/hooks"
import { ConfirmDialog } from "@/components/ConfirmDialog"
import { ErrorState } from "@/components/ErrorState"
import { PageBreadcrumb } from "@/components/PageBreadcrumb"
import { PageState } from "@/components/PageState"
import { Button } from "@/components/ui/button"
import { toastApiError, toastSuccess } from "@/lib/toast"

import { DragHandle } from "./drag-reorder"
import { useDragReorder } from "./use-drag-reorder"
import {
    ItemFormDialog,
    type ItemFormValues,
    type OrderedEntry,
} from "./ItemFormDialog"

interface OrderedItemsManagerProps {
    items: OrderedEntry[] | undefined
    isPending: boolean
    error?: unknown
    emptyMessage: string
    headingLabel: string
    bodyLabel: string
    onCreate: (values: ItemFormValues) => Promise<void>
    onUpdate: (id: string, values: ItemFormValues) => Promise<void>
    onDelete: (id: string) => Promise<void>
    onReorder: (ids: string[]) => Promise<void>
    preview?: ReactNode
}

export function OrderedItemsManager({
    items,
    isPending,
    error,
    emptyMessage,
    headingLabel,
    bodyLabel,
    onCreate,
    onUpdate,
    onDelete,
    onReorder,
    preview,
}: OrderedItemsManagerProps) {
    const [formTarget, setFormTarget] = useState<
        { mode: "create" } | { mode: "edit"; item: OrderedEntry } | null
    >(null)
    const [deleteTarget, setDeleteTarget] = useState<OrderedEntry | null>(null)

    const sorted = useMemo(
        () =>
            [...(items ?? [])].sort((a, b) => a.sortOrder - b.sortOrder),
        [items]
    )
    const {
        items: displayItems,
        draggingId,
        rowProps,
        handleProps,
    } = useDragReorder(sorted, onReorder)

    const handleSubmit = async (values: ItemFormValues) => {
        if (formTarget?.mode === "edit") {
            await onUpdate(formTarget.item.id, values)
            toastSuccess("Item updated")
        } else {
            await onCreate(values)
            toastSuccess("Item created")
        }
    }

    const listContent = error ? (
        <ErrorState error={error} fallback="Failed to load items." />
    ) : isPending ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
    ) : displayItems.length === 0 ? (
        <PageState icon={Inbox} title={emptyMessage} />
    ) : (
        <ul className="flex flex-col gap-2">
            {displayItems.map((item) => (
                        <li
                            key={item.id}
                            {...rowProps(item)}
                            className={`flex items-start gap-3 rounded-lg border px-4 py-3 transition-opacity ${
                                draggingId === item.id
                                    ? "border-dashed opacity-50"
                                    : ""
                            }`}
                        >
                            <Can permission="cms:update">
                                <DragHandle
                                    {...handleProps(item)}
                                    dragging={draggingId === item.id}
                                    aria-label="Drag to reorder"
                                />
                            </Can>

                            <div className="min-w-0 flex-1">
                                <p className="font-medium">{item.heading}</p>
                                {item.body && (
                                    <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">
                                        {item.body}
                                    </p>
                                )}
                            </div>

                            <div className="flex shrink-0 items-center gap-1">
                                <Can permission="cms:update">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        aria-label="Edit"
                                        onClick={() =>
                                            setFormTarget({
                                                mode: "edit",
                                                item,
                                            })
                                        }
                                    >
                                        <Pencil className="size-4" />
                                    </Button>
                                </Can>
                                <Can permission="cms:delete">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        aria-label="Delete"
                                        className="text-destructive hover:bg-destructive/10"
                                        onClick={() => setDeleteTarget(item)}
                                    >
                                        <Trash2 className="size-4" />
                                    </Button>
                                </Can>
                            </div>
                        </li>
                    ))}
        </ul>
    )

    return (
        <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
                <PageBreadcrumb />
                <Can permission="cms:create">
                    <Button onClick={() => setFormTarget({ mode: "create" })}>
                        <Plus />
                        New item
                    </Button>
                </Can>
            </div>

            {preview ? (
                <div className="grid gap-4 lg:grid-cols-3">
                    <div className="lg:col-span-1">{listContent}</div>
                    <div className="lg:col-span-2">{preview}</div>
                </div>
            ) : (
                listContent
            )}

            <ItemFormDialog
                item={formTarget?.mode === "edit" ? formTarget.item : null}
                open={formTarget !== null}
                onOpenChange={(open) => {
                    if (!open) setFormTarget(null)
                }}
                headingLabel={headingLabel}
                bodyLabel={bodyLabel}
                onSubmit={handleSubmit}
            />

            <ConfirmDialog
                open={deleteTarget !== null}
                onOpenChange={(open) => {
                    if (!open) setDeleteTarget(null)
                }}
                title={`Delete ${headingLabel.toLowerCase()}`}
                confirmLabel="Delete"
                variant="destructive"
                onConfirm={async () => {
                    if (!deleteTarget) return
                    try {
                        await onDelete(deleteTarget.id)
                        toastSuccess("Item deleted")
                    } catch (deleteError) {
                        toastApiError(deleteError, "Failed to delete item.")
                        throw deleteError
                    }
                }}
            >
                {deleteTarget && (
                    <p className="text-sm font-medium">
                        {deleteTarget.heading}
                    </p>
                )}
            </ConfirmDialog>
        </div>
    )
}
