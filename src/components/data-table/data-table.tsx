import {
    FlexRender,
    useTable,
    type ColumnDef,
    type RowData,
} from "@tanstack/react-table"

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
                                        {header.isPlaceholder ? null : (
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
                                <TableCell
                                    colSpan={columnCount}
                                    className="h-24 text-center text-muted-foreground"
                                >
                                    {emptyMessage}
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
