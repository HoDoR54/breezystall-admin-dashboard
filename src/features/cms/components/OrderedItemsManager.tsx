import { Pencil, Plus, Trash2 } from "lucide-react"
import { useMemo, useState } from "react"

import { Can } from "@/features/auth/hooks"
import { ConfirmDialog } from "@/components/ConfirmDialog"
import { Button } from "@/components/ui/button"
import { ApiError } from "@/lib/types"
import { toastApiError, toastSuccess } from "@/lib/toast"

import { DragHandle } from "./drag-reorder"
import { useDragReorder } from "./use-drag-reorder"
import {
    ItemFormDialog,
    type ItemFormValues,
    type OrderedEntry,
} from "./ItemFormDialog"

interface OrderedItemsManagerProps {
    title: string
    description?: string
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
}

export function OrderedItemsManager({
    title,
    description,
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

    return (
        <div className="flex flex-col gap-4">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-medium tracking-tight">
                        {title}
                    </h1>
                    {description && (
                        <p className="text-sm text-muted-foreground">
                            {description}
                        </p>
                    )}
                </div>
                <Can permission="cms:create">
                    <Button onClick={() => setFormTarget({ mode: "create" })}>
                        <Plus />
                        New item
                    </Button>
                </Can>
            </div>

            {error ? (
                <p role="alert" className="text-sm text-destructive">
                    {error instanceof ApiError
                        ? error.message
                        : "Failed to load items."}
                </p>
            ) : isPending ? (
                <p className="text-sm text-muted-foreground">Loading…</p>
            ) : displayItems.length === 0 ? (
                <p className="text-sm text-muted-foreground">{emptyMessage}</p>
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
                description="This action cannot be undone."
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
