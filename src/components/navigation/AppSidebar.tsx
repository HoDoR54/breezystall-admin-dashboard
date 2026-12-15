import { Brand } from "@/components/Brand"

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
} from "@/components/ui/sidebar"

import { NavMain } from "./NavMain"
import { NavUser } from "./NavUser"

export function AppSidebar() {
    return (
        <Sidebar>
            <SidebarHeader>
                <div className="px-2 py-2">
                    <Brand />
                </div>
            </SidebarHeader>

            <SidebarContent>
                <NavMain />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    )
}