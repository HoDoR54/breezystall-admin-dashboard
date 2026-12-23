import { Link, useLocation } from "react-router-dom"

import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { navigation } from "@/components/navigation/navigation"

interface Crumb {
    label: string
    href?: string
}

function prettifySegment(segment: string) {
    const label = segment.replace(/[-_]/g, " ")
    return label.charAt(0).toUpperCase() + label.slice(1)
}

interface NavRoute {
    href: string
    labels: string[]
}

function buildRouteMap(): NavRoute[] {
    const routes: NavRoute[] = []
    for (const section of navigation) {
        for (const item of section.items) {
            if (item.children?.length) {
                for (const child of item.children) {
                    routes.push({
                        href: child.href,
                        labels: [section.title, item.title, child.title],
                    })
                }
            }
            if (item.href) {
                routes.push({
                    href: item.href,
                    labels: [section.title, item.title],
                })
            }
        }
    }
    return routes.map((route) => ({
        ...route,
        labels: route.labels.filter(
            (label, index) => index === 0 || label !== route.labels[index - 1]
        ),
    }))
}

const ROUTES = buildRouteMap()

function isPathPrefix(base: string, path: string) {
    return path === base || (base !== "/" && path.startsWith(`${base}/`))
}

const UUID_RE =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function PageBreadcrumb({
    currentLabel,
}: {
    /** Overrides the label of the last crumb (e.g. an entity name instead of an id). */
    currentLabel?: string
}) {
    const { pathname } = useLocation()

    const match = ROUTES.filter((route) =>
        isPathPrefix(route.href, pathname)
    ).sort((a, b) => b.href.length - a.href.length)[0]

    const crumbs: Crumb[] = []
    let restSegments: string[] = []

    if (match) {
        const base = match.href === "/" ? "" : match.href
        restSegments = pathname
            .slice(base.length)
            .split("/")
            .filter(Boolean)

        match.labels.slice(0, -1).forEach((label) =>
            crumbs.push({ label })
        )
        crumbs.push({
            label: match.labels[match.labels.length - 1],
            href: restSegments.length > 0 ? match.href : undefined,
        })
    } else {
        const segments = pathname.split("/").filter(Boolean)
        segments.forEach((segment, index) => {
            const isLast = index === segments.length - 1
            crumbs.push({
                label: prettifySegment(segment),
                href: isLast
                    ? undefined
                    : `/${segments.slice(0, index + 1).join("/")}`,
            })
        })
        if (crumbs.length === 0) {
            crumbs.push({ label: "Dashboard" })
        }
        restSegments = []
    }

    const matchedHref = match && match.href !== "/" ? match.href : ""
    restSegments.forEach((segment, index) => {
        const isLast = index === restSegments.length - 1
        const href = `/${[matchedHref, ...restSegments.slice(0, index + 1)]
            .filter(Boolean)
            .join("/")}`
        // Skip id segments (e.g. /users/:id/edit) — they're noise in a breadcrumb.
        if (UUID_RE.test(segment) && !isLast) return
        crumbs.push({
            label: isLast && currentLabel ? currentLabel : prettifySegment(segment),
            href: isLast ? undefined : href,
        })
    })

    return (
        <Breadcrumb>
            <BreadcrumbList>
                {crumbs.map((crumb, index) => {
                    const isLast = index === crumbs.length - 1
                    return (
                        <BreadcrumbItem key={`${crumb.label}-${index}`}>
                            {index > 0 && <BreadcrumbSeparator />}
                            {isLast ? (
                                <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                            ) : crumb.href ? (
                                <BreadcrumbLink
                                    render={<Link to={crumb.href} />}
                                >
                                    {crumb.label}
                                </BreadcrumbLink>
                            ) : (
                                <span className="text-muted-foreground">
                                    {crumb.label}
                                </span>
                            )}
                        </BreadcrumbItem>
                    )
                })}
            </BreadcrumbList>
        </Breadcrumb>
    )
}
