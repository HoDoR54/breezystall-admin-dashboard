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

import { navigation } from "./navigation"

export function NavMain() {
    const { pathname } = useLocation()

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