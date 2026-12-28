import { NavLink, useLocation } from "react-router-dom"

import {
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarSeparator,
} from "@/components/ui/sidebar"

import { prefetchForPath } from "@/app/routePrefetch"
import { usePendingDemoRequestCount } from "@/features/demo-requests/hooks"

import { navigation } from "./navigation"

export function NavMain() {
    const { pathname } = useLocation()
    const pendingDemoRequests = usePendingDemoRequestCount().data ?? 0

    const badgeCounts: Record<string, number> = {
        demo_requests_pending: pendingDemoRequests,
    }

    return (
        <>
            {navigation.map((section, index) => (
                <SidebarGroup key={section.title} className="py-1">
                    {index > 0 && <SidebarSeparator className="mb-2" />}

                    <SidebarGroupLabel className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground/70">
                        {section.title}
                    </SidebarGroupLabel>

                    <SidebarGroupContent>
                        <SidebarMenu className="gap-2">
                            {section.items.map((item) => {
                                const Icon = item.icon
                                const isActive =
                                    item.href === "/"
                                        ? pathname === "/"
                                        : pathname.startsWith(item.href!) &&
                                          !(item.excludePaths ?? []).some(
                                              (excluded) =>
                                                  pathname.startsWith(excluded)
                                          )

                                return (
                                    <SidebarMenuItem key={item.title}>
                                        <SidebarMenuButton
                                            render={
                                                <NavLink
                                                    to={item.href!}
                                                    onMouseEnter={() =>
                                                        prefetchForPath(item.href!)
                                                    }
                                                    onFocus={() =>
                                                        prefetchForPath(item.href!)
                                                    }
                                                />
                                            }
                                            size="sm"
                                            isActive={isActive}
                                            className="text-sm font-medium pl-3 py-5"
                                        >
                                            <Icon className="h-4 w-4 shrink-0" />
                                            <span>{item.title}</span>
                                            {item.badgeKey &&
                                                (badgeCounts[item.badgeKey] ??
                                                    0) > 0 && (
                                                    <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-semibold text-primary-foreground">
                                                        {badgeCounts[item.badgeKey]! >
                                                        99
                                                            ? "99+"
                                                            : badgeCounts[
                                                                  item.badgeKey
                                                              ]}
                                                    </span>
                                                )}
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                )
                            })}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            ))}
        </>
    )
}