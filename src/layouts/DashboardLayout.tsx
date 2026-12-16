import { Outlet } from "react-router-dom"

import { AppSidebar } from "@/components/navigation/AppSidebar"
import { Header } from "@/components/navigation/Header"

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"

export default function DashboardLayout() {
    return (
        <SidebarProvider>

            <AppSidebar />

            <SidebarInset className="min-w-0">

                <Header />

                <main className="flex-1 p-6">
                    <Outlet />
                </main>

            </SidebarInset>

        </SidebarProvider>
    )
}