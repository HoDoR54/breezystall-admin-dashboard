import logoDark from "@/assets/images/logo-dark.png"
import logo from "@/assets/images/logo.png"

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
                <div className="flex items-center gap-3 px-2 py-2">
                    {/* Light mode */}
                    <img
                        src={logoDark}
                        alt="SCM Logo"
                        className="h-8 w-8 object-contain dark:hidden"
                    />

                    {/* Dark mode */}
                    <img
                        src={logo}
                        alt="SCM Logo"
                        className="hidden h-8 w-8 object-contain dark:block"
                    />

                    <span className="text-lg font-bold">SCM</span>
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