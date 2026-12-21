import { ChevronRight } from "lucide-react"
import { NavLink, useLocation } from "react-router-dom"

import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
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

                                // Item with children -> collapsible sub-menu
                                if (item.children) {
                                    const isChildActive = item.children.some(
                                        (child) => pathname === child.href
                                    )

                                    return (
                                        <Collapsible
                                            key={item.title}
                                            defaultOpen={isChildActive}
                                        >
                                            <SidebarMenuItem>
                                                <CollapsibleTrigger
                                                    className="group/collapsible cursor-pointer"
                                                    render={
                                                        <SidebarMenuButton
                                                            size="sm"
                                                            isActive={isChildActive}
                                                            className="text-sm font-medium pl-3 py-5"
                                                        />
                                                    }
                                                >
                                                    <Icon className="h-4 w-4 shrink-0" />
                                                    <span>{item.title}</span>
                                                    <ChevronRight className="ml-auto h-3.5 w-3.5 transition-transform group-data-[panel-open]/collapsible:rotate-90" />
                                                </CollapsibleTrigger>

                                                <CollapsibleContent>
                                                    <SidebarMenuSub>
                                                        {item.children.map((child) => (
                                                            <SidebarMenuSubItem key={child.title}>
                                                                <SidebarMenuSubButton
                                                                    size="sm"
                                                                    render={
                                                                        <NavLink
                                                                            to={child.href}
                                                                            onMouseEnter={() =>
                                                                                prefetchForPath(child.href)
                                                                            }
                                                                            onFocus={() =>
                                                                                prefetchForPath(child.href)
                                                                            }
                                                                        />
                                                                    }
                                                                    isActive={pathname === child.href}
                                                                    className="text-sm font-normal pl-3 py-3 h-full"
                                                                >
                                                                    <span>{child.title}</span>
                                                                </SidebarMenuSubButton>
                                                            </SidebarMenuSubItem>
                                                        ))}
                                                    </SidebarMenuSub>
                                                </CollapsibleContent>
                                            </SidebarMenuItem>
                                        </Collapsible>
                                    )
                                }

                                // Plain leaf item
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