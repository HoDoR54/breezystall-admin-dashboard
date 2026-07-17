import { SidebarTrigger } from "@/components/ui/sidebar"

import { ThemeToggle } from "@/components/theme/ThemeToggle"

export function Header() {
    return (
        <header className="flex h-16 items-center justify-between border-b px-6">

            <div className="flex items-center gap-2">
                <SidebarTrigger />
            </div>

            <div className="flex items-center gap-2">
                <ThemeToggle />
            </div>

        </header>
    )
}