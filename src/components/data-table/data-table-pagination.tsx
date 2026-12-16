import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import type { PageMetadata } from "@/lib/types"
import { cn } from "@/lib/utils"

export interface DataTablePaginationProps {
    pageMeta: PageMetadata
    onPageChange: (page: number) => void
    onPageSizeChange?: (size: number) => void
    pageSizeOptions?: number[]
}

function getPageItems(
    current: number,
    total: number
): (number | "ellipsis")[] {
    if (total <= 7) {
        return Array.from({ length: total }, (_, i) => i)
    }

    const items: (number | "ellipsis")[] = [0]
    const start = Math.max(1, current - 1)
    const end = Math.min(total - 2, current + 1)

    if (start > 1) items.push("ellipsis")
    for (let i = start; i <= end; i++) items.push(i)
    if (end < total - 2) items.push("ellipsis")
    items.push(total - 1)

    return items
}

export function DataTablePagination({
    pageMeta,
    onPageChange,
    onPageSizeChange,
    pageSizeOptions = [10, 20, 50],
}: DataTablePaginationProps) {
    const { page, size, totalElements, totalPages, first, last } = pageMeta
    const rangeStart = totalElements === 0 ? 0 : page * size + 1
    const rangeEnd = Math.min((page + 1) * size, totalElements)

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 px-2 py-3">
            <p className="text-sm text-muted-foreground">
                {totalElements === 0
                    ? "No results"
                    : `${rangeStart}–${rangeEnd} of ${totalElements} item${
                          totalElements === 1 ? "" : "s"
                      }`}
            </p>

            <div className="flex items-center gap-2">
                {onPageSizeChange && (
                    <div className="flex items-center gap-1.5">
                        <span className="text-sm text-muted-foreground">
                            Rows per page
                        </span>
                        <Select
                            value={String(size)}
                            onValueChange={(value) =>
                                onPageSizeChange(Number(value))
                            }
                        >
                            <SelectTrigger size="sm" className="w-20">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {pageSizeOptions.map((option) => (
                                    <SelectItem
                                        key={option}
                                        value={String(option)}
                                    >
                                        {option}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                )}

                <div className="flex items-center gap-1">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onPageChange(page - 1)}
                        disabled={first}
                        aria-label="Previous page"
                    >
                        <ChevronLeft className="size-4" />
                        <span className="sr-only sm:not-sr-only">Prev</span>
                    </Button>

                    {getPageItems(page, Math.max(totalPages, 1)).map(
                        (item, index) =>
                            item === "ellipsis" ? (
                                <span
                                    key={`ellipsis-${index}`}
                                    className="px-1 text-sm text-muted-foreground"
                                >
                                    …
                                </span>
                            ) : (
                                <Button
                                    key={item}
                                    variant={
                                        item === page ? "default" : "outline"
                                    }
                                    size="sm"
                                    className={cn(
                                        "size-8 p-0",
                                        item === page &&
                                            "bg-primary text-primary-foreground"
                                    )}
                                    onClick={() => onPageChange(item)}
                                    aria-label={`Page ${item + 1}`}
                                    aria-current={
                                        item === page ? "page" : undefined
                                    }
                                >
                                    {item + 1}
                                </Button>
                            )
                    )}

                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onPageChange(page + 1)}
                        disabled={last}
                        aria-label="Next page"
                    >
                        <span className="sr-only sm:not-sr-only">Next</span>
                        <ChevronRight className="size-4" />
                    </Button>
                </div>
            </div>
        </div>
    )
}
