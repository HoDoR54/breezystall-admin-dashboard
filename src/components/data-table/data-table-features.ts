import { tableFeatures } from "@tanstack/react-table"

// Core-only feature set: rendering, header groups and the core row model are
// always included. Register additional features (rowSortingFeature,
// columnFilteringFeature, rowSelectionFeature, ...) here as screens need them —
// anything not registered is tree-shaken out of the bundle.
export const features = tableFeatures({})

export type DataTableFeatures = typeof features
