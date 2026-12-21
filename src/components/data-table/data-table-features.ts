import {
    createSortedRowModel,
    rowSortingFeature,
    sortFn_alphanumeric,
    sortFn_datetime,
    sortFn_text,
    tableFeatures,
} from "@tanstack/react-table"

// Core + client-side sorting: accessor columns get clickable sortable headers
// automatically; display columns (no accessor value) stay unsortable. Register
// additional features (columnFilteringFeature, rowSelectionFeature, ...) here
// as screens need them — anything not registered is tree-shaken out.
export const features = tableFeatures({
    rowSortingFeature,
    sortedRowModel: createSortedRowModel(),
    // 'auto' sort resolution only finds functions registered here.
    sortFns: {
        alphanumeric: sortFn_alphanumeric,
        datetime: sortFn_datetime,
        text: sortFn_text,
    },
})

export type DataTableFeatures = typeof features
