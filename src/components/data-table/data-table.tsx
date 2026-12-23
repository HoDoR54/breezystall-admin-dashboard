import {
    FlexRender,
    useTable,
    type ColumnDef,
    type RowData,
} from "@tanstack/react-table"
import { ArrowDown, ArrowUp, ArrowUpDown, Inbox } from "lucide-react"

import { Skeleton } from "@/components/ui/skeleton"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

import { features, type DataTableFeatures } from "./data-table-features"
import {
    DataTablePagination,
    type DataTablePaginationProps,
} from "./data-table-pagination"

function columnClassName(
    column: { columnDef: { meta?: unknown } }
): string | undefined {
    return (column.columnDef.meta as { className?: string } | undefined)
        ?.className
}

function SortIndicator({ sorted }: { sorted: false | "asc" | "desc" }) {
    if (sorted === "asc") {
        return <ArrowUp className="size-3.5" />
    }
    if (sorted === "desc") {
        return <ArrowDown className="size-3.5" />
    }
    return <ArrowUpDown className="size-3.5 opacity-40" />
}

export interface DataTableProps<TData extends RowData> {
    columns: ColumnDef<DataTableFeatures, TData>[]
    data: TData[]
    isLoading?: boolean
    /** Rows rendered as skeletons while `isLoading` — defaults to the page size or 5. */
    skeletonRows?: number
    emptyMessage?: string
    className?: string
    /** Server-side pagination driven by the API's `pageMetadata` envelope. */
    pagination?: DataTablePaginationProps
    getRowId?: (row: TData, index: number) => string
    /** Called when a body row is clicked — adds pointer cursor and hover affordance. */
    onRowClick?: (row: TData) => void
}

export function DataTable<TData extends RowData>({
    columns,
    data,
    isLoading = false,
    skeletonRows,
    emptyMessage = "No results.",
    className,
    pagination,
    getRowId,
    onRowClick,
}: DataTableProps<TData>) {
    const table = useTable({
        features,
        data,
        columns,
        getRowId,
    })

    const headerGroups = table.getHeaderGroups()
    const columnCount = headerGroups[0]?.headers.length ?? columns.length ?? 1
    const loadingRowCount =
        skeletonRows ??
        pagination?.pageMeta.size ??
        (data.length > 0 ? Math.min(data.length, 5) : 5)

    return (
        <div className={cn("space-y-0", className)}>
            <div className="overflow-x-auto rounded-md border">
                <Table>
                    <TableHeader>
                        {headerGroups.map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => (
                                    <TableHead
                                        key={header.id}
                                        className={columnClassName(
                                            header.column
                                        )}
                                    >
                                        {header.isPlaceholder ? null : header
                                            .column.getCanSort() ? (
                                            <button
                                                type="button"
                                                className="inline-flex cursor-pointer items-center gap-1 select-none"
                                                onClick={
                                                    header.column
                                                        .getToggleSortingHandler()
                                                }
                                            >
                                                <FlexRender header={header} />
                                                <SortIndicator
                                                    sorted={
                                                        header.column
                                                            .getIsSorted()
                                                    }
                                                />
                                            </button>
                                        ) : (
                                            <FlexRender header={header} />
                                        )}
                                    </TableHead>
                                ))}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            Array.from({ length: loadingRowCount }).map(
                                (_, rowIndex) => (
                                    <TableRow key={`skeleton-${rowIndex}`}>
                                        {Array.from({
                                            length: columnCount,
                                        }).map((_, cellIndex) => (
                                            <TableCell key={cellIndex}>
                                                <Skeleton className="h-4 w-full max-w-32" />
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                )
                            )
                        ) : table.getRowModel().rows.length ? (
                            table.getRowModel().rows.map((row) => (
                                <TableRow
                                    key={row.id}
                                    className={cn(
                                        "group/row",
                                        onRowClick &&
                                            "cursor-pointer"
                                    )}
                                    onClick={
                                        onRowClick
                                            ? () => onRowClick(row.original)
                                            : undefined
                                    }
                                >
                                    {row.getAllCells().map((cell) => (
                                        <TableCell
                                            key={cell.id}
                                            className={columnClassName(
                                                cell.column
                                            )}
                                        >
                                            <FlexRender cell={cell} />
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={columnCount}>
                                    <div className="flex flex-col items-center justify-center gap-4 py-16 text-center text-muted-foreground">
                                        <Inbox className="size-12" />
                                        <p className="text-lg font-medium">
                                            {emptyMessage}
                                        </p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            {pagination && (
                <DataTablePagination
                    pageMeta={pagination.pageMeta}
                    onPageChange={pagination.onPageChange}
                    onPageSizeChange={pagination.onPageSizeChange}
                    pageSizeOptions={pagination.pageSizeOptions}
                />
            )}
        </div>
    )
}
