import { useMemo, useRef, useState } from "react"

import { toastApiError, toastSuccess } from "@/lib/toast"

/**
 * Drag-and-drop reordering for a vertical list with live preview: while
 * dragging, `displayItems` reorders in real time; dropping persists the
 * current order via `onReorder`. Pass items already in display order,
 * memoized so the array identity is stable between renders.
 */
export function useDragReorder<T extends { id: string }>(
    items: T[],
    onReorder: (ids: string[]) => Promise<void>
) {
    const [preview, setPreview] = useState<{
        base: T[]
        ids: string[]
    } | null>(null)
    const [draggingId, setDraggingId] = useState<string | null>(null)
    const dragId = useRef<string | null>(null)
    const didDrop = useRef(false)

    const displayItems = useMemo(() => {
        if (!preview || preview.base !== items) return items
        const byId = new Map(items.map((item) => [item.id, item]))
        return preview.ids
            .map((id) => byId.get(id))
            .filter((item): item is T => item !== undefined)
    }, [items, preview])

    const edgeAt = (event: React.DragEvent<HTMLElement>) => {
        const rect = event.currentTarget.getBoundingClientRect()
        return event.clientY < rect.top + rect.height / 2 ? "before" : "after"
    }

    const previewMove = (target: T, edge: "before" | "after") => {
        const from = displayItems.findIndex(
            (item) => item.id === dragId.current
        )
        if (from < 0) return
        const to =
            displayItems.findIndex((item) => item.id === target.id) +
            (edge === "after" ? 1 : 0)
        if (to === from || to === from + 1) return

        const next = [...displayItems]
        const [moved] = next.splice(from, 1)
        next.splice(to > from ? to - 1 : to, 0, moved)
        setPreview({ base: items, ids: next.map((item) => item.id) })
    }

    const persist = async (ids: string[]) => {
        try {
            await onReorder(ids)
            toastSuccess("Order updated")
        } catch (error) {
            setPreview(null)
            toastApiError(error, "Failed to reorder items.")
        }
    }

    const rowProps = (item: T) => ({
        onDragOver: (event: React.DragEvent<HTMLLIElement>) => {
            if (!dragId.current) return
            // Always cancel dragover during a drag — otherwise dropping on
            // the dragged row itself is rejected and `drop` never fires.
            event.preventDefault()
            event.dataTransfer.dropEffect = "move"
            if (dragId.current !== item.id) {
                previewMove(item, edgeAt(event))
            }
        },
        onDrop: (event: React.DragEvent<HTMLLIElement>) => {
            event.preventDefault()
            didDrop.current = true
            const ids = displayItems.map((entry) => entry.id)
            if (ids.every((id, i) => items[i]?.id === id)) {
                setPreview(null)
                return
            }
            void persist(ids)
        },
    })

    const handleProps = (item: T) => ({
        draggable: true,
        onDragStart: (event: React.DragEvent<HTMLDivElement>) => {
            dragId.current = item.id
            didDrop.current = false
            setDraggingId(item.id)
            event.dataTransfer.effectAllowed = "move"
            event.dataTransfer.setData("text/plain", item.id)
        },
        onDragEnd: () => {
            dragId.current = null
            setDraggingId(null)
            if (!didDrop.current) setPreview(null)
        },
    })

    return {
        items: displayItems,
        draggingId,
        rowProps,
        handleProps,
    }
}
